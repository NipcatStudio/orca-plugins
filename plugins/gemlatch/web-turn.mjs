import { setTimeout as delay } from 'node:timers/promises'

const ENTRY = 'https://gemini.google.com/app'
export const codes = {
  completed: 0,
  failed: 2,
  login_required: 3,
  needs_human: 4,
  timeout: 5,
  completed_unreported: 7,
  session_conflict: 11,
  cdp_unavailable: 12,
  rate_limited: 15,
  quota_exceeded: 16
}

export function limitStatus(notice) {
  if (
    /quota (?:exceeded|reached)|(?:reached|hit|used up|out of).{0,60}(?:limit|quota)|limit (?:reached|resets)|(?:已达|达到|用完|耗尽|超出|超过).{0,30}(?:上限|限额|配额|额度)|(?:限额|额度|配额).{0,20}(?:用完|耗尽|重置|不足)/iu.test(
      notice
    )
  ) {
    return 'quota_exceeded'
  }
  if (
    /too many requests|rate limit|try again later|请求过于频繁|请求过多|稍后再试|请稍后重试/iu.test(
      notice
    )
  ) {
    return 'rate_limited'
  }
  return null
}

export function classifyTurn(state, { stable, expired }) {
  if (state.approval_card_visible) {
    return stable || expired ? 'needs_human' : null
  }
  if (state.login) {
    return 'login_required'
  }
  if (state.conflict) {
    return 'session_conflict'
  }
  const limit = limitStatus(state.notice)
  if (limit) {
    return limit
  }
  if (state.error) {
    return 'failed'
  }
  if (expired) {
    return 'timeout'
  }
  if (!state.generating && state.finished && stable) {
    if (!state.bound || !state.text?.trim() || /<<<GL_RESULT/i.test(state.text)) {
      return 'completed_unreported'
    }
    return 'completed'
  }
  return null
}

// Runs only inside the newly created target. No page-derived code is evaluated.
function inspectPage(action, prompt) {
  const visible = (el) => el && el.getClientRects().length && el.checkVisibility()
  const all = (selector) => [...document.querySelectorAll(selector)].filter(visible)
  const labels = all('button, [role=button]').map((el) => ({
    el,
    label: (el.getAttribute('aria-label') || el.innerText || '').trim()
  }))
  const approval = labels.some(({ label }) =>
    /^(?:allow|deny|allow once|always allow|don.t allow|允许|拒绝|始终允许|仅允许一次|不允许)$/i.test(
      label
    )
  )
  const generating = labels.some(({ label }) =>
    /^(?:stop(?: generating| response)?|停止(?:生成|回复|回答)?)$/i.test(label)
  )
  const editor = all('rich-textarea .ql-editor[contenteditable=true]')[0]
  const users = all('user-query')
  const responses = all('model-response')
  const response = responses.at(-1)
  const text =
    response?.querySelector('message-content .markdown, message-content')?.innerText?.trim() || ''
  const notices = all(
    '[role=alert], [role=status], [role=dialog], mat-snack-bar-container, [class*=quota], [class*=limit-banner], [class*=error-message], [class*=usage-limit]'
  ).filter((el) => !el.closest('user-query, message-content'))
  const login =
    location.hostname === 'accounts.google.com' || all('a[href*="ServiceLogin"]').length > 0
  const fresh =
    /^\/(?:u\/\d+\/)?app\/?$/.test(location.pathname) && !users.length && !responses.length
  const ready =
    fresh &&
    editor &&
    document.querySelector('a[href*="SignOutOptions"]') &&
    !generating &&
    !approval &&
    !login
  const normalize = (s) => s.trim().replace(/\s+/gu, ' ')
  let acted = false
  let point
  if (ready && action === 'focus' && !editor.innerText.trim()) {
    editor.focus()
    acted = document.activeElement === editor
  }
  if (ready && action === 'send' && editor.innerText.trim().replace(/\n\n/g, '\n') === prompt) {
    const button = labels.find(
      ({ el, label }) =>
        el.tagName === 'BUTTON' &&
        /^(?:发送|发送消息|send|send message|submit)$/i.test(label) &&
        !el.disabled &&
        el.getAttribute('aria-disabled') !== 'true'
    )
    if (button) {
      const rect = button.el.getBoundingClientRect()
      const x = rect.x + rect.width / 2
      const y = rect.y + rect.height / 2
      if (button.el.contains(document.elementFromPoint(x, y))) {
        point = { x, y }
        acted = true
      }
    }
  }
  const query = users[0]?.querySelector('.query-text') ?? users[0]
  return {
    acted,
    point,
    path: location.pathname,
    login,
    generating,
    approval_card_visible: approval,
    conflict:
      users.length > 1 ||
      responses.length > 1 ||
      (action !== 'read' && !fresh) ||
      (action === 'focus' && !!editor?.innerText.trim()),
    notice: `${notices.map((el) => el.innerText).join('\n')}\n${text}`,
    error: notices.some((el) => /something went wrong|出现错误|出了点问题/i.test(el.innerText)),
    bound:
      !!query &&
      [query.innerText, query.textContent].some(
        (value) =>
          normalize(value).includes(normalize(prompt)) ||
          normalize(value).includes(normalize(prompt.replace('\n', '')))
      ),
    finished: !!response?.querySelector(
      'message-actions copy-button, message-actions button[aria-label="复制"], message-actions button[aria-label="Copy"]'
    ),
    text
  }
}

async function connect(port, deadline) {
  const response = await fetch(`http://127.0.0.1:${port}/json/version`, {
    redirect: 'error',
    signal: AbortSignal.timeout(Math.max(1, deadline - Date.now()))
  })
  const url = new URL((await response.json()).webSocketDebuggerUrl)
  if (url.origin !== `ws://127.0.0.1:${port}` || !url.pathname.startsWith('/devtools/browser/')) {
    throw new Error('Expected local Chrome')
  }
  const socket = new WebSocket(url)
  const pending = new Map()
  let sequence = 0
  const closed = () => {
    for (const cb of pending.values()) {
      cb({ error: true })
    }
    pending.clear()
  }
  socket.onclose = closed
  socket.onmessage = ({ data }) => {
    const message = JSON.parse(data)
    pending.get(message.id)?.(message)
  }
  await new Promise((resolve, reject) => {
    const timer = setTimeout(
      () => {
        socket.close()
        reject(new Error('CDP timeout'))
      },
      Math.max(1, deadline - Date.now())
    )
    socket.onopen = () => {
      clearTimeout(timer)
      resolve()
    }
    socket.onerror = () => {
      clearTimeout(timer)
      reject(new Error('CDP unavailable'))
    }
  })
  function call(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const id = ++sequence
      const timer = setTimeout(
        () => pending.get(id)?.({ error: true }),
        Math.max(1, deadline - Date.now())
      )
      pending.set(id, (message) => {
        clearTimeout(timer)
        pending.delete(id)
        if (message.error || message.result?.exceptionDetails) {
          reject(
            new Error(
              `CDP call failed: ${method} ${message.error?.code ?? message.result?.exceptionDetails?.text}`
            )
          )
        } else {
          resolve(message.result)
        }
      })
      socket.send(JSON.stringify({ id, method, params, sessionId }))
    })
  }
  return { call, close: () => socket.close() }
}

function chatId(url) {
  if (!URL.canParse(url)) {
    return null
  }
  const parsed = new URL(url)
  return (
    parsed.origin === 'https://gemini.google.com' &&
    /^\/(?:u\/\d+\/)?app\/([a-z0-9_-]+)\/?$/i.exec(parsed.pathname)?.[1]
  )
}

export async function askGeminiWeb({ port, prompt, timeoutMs }, open = connect) {
  const deadline = Date.now() + timeoutMs
  let browser, targetId, chat, finalStatus
  let submitted = false
  let sent = false
  const done = (status, text) => {
    finalStatus = status
    return {
      status,
      exit_code: codes[status],
      sent,
      chat_url: chat ? `${ENTRY}/${chat}` : null,
      text
    }
  }
  try {
    browser = await open(port, deadline)
    const { call } = browser
    const { targetInfos } = await call('Target.getTargets')
    const existing = new Set(
      targetInfos
        .filter((t) => t.type === 'page')
        .map((t) => chatId(t.url))
        .filter(Boolean)
    )
    ;({ targetId } = await call('Target.createTarget', { url: 'about:blank', background: true }))
    const { sessionId } = await call('Target.attachToTarget', { targetId, flatten: true })
    // Let Gemini render animation frames in the background without activating the user's window.
    await call('Emulation.setFocusEmulationEnabled', { enabled: true }, sessionId)
    await call('Page.navigate', { url: ENTRY, transitionType: 'typed' }, sessionId)
    let action = 'focus'
    let last,
      since = 0,
      insertedAt = 0
    while (Date.now() < deadline) {
      const { targetInfo } = await call('Target.getTargetInfo', { targetId })
      if (targetInfo.url && targetInfo.url !== 'about:blank') {
        const url = new URL(targetInfo.url)
        if (url.origin === 'https://accounts.google.com') {
          return done('login_required')
        }
        if (url.origin !== 'https://gemini.google.com') {
          return done('session_conflict')
        }
        const id = chatId(targetInfo.url)
        if ((id && (!submitted || existing.has(id))) || (chat && chat !== id)) {
          return done('session_conflict')
        }
        if (id) {
          chat = id
        }
        const { result } = await call(
          'Runtime.evaluate',
          {
            expression: `location.origin === 'https://gemini.google.com' && (${inspectPage.toString()})('${action}',${JSON.stringify(prompt)})`,
            returnByValue: true
          },
          sessionId
        )
        const state = result.value
        if (state) {
          if (submitted && state.bound) {
            sent = true
          }
          const key = state.approval_card_visible
            ? 'approval'
            : JSON.stringify([state.finished, state.text, state.generating, state.bound, chat])
          if (key !== last) {
            last = key
            since = Date.now()
          }
          const status = classifyTurn(
            {
              ...state,
              bound:
                sent &&
                chat &&
                state.bound &&
                chat === chatId(`https://gemini.google.com${state.path}`)
            },
            { stable: Date.now() - since >= 1500, expired: Date.now() >= deadline }
          )
          if (status) {
            return done(status, state.text)
          }
          if (state.acted && action === 'send' && Date.now() - insertedAt >= 1800) {
            const click = { ...state.point, button: 'left', clickCount: 1 }
            await call('Input.dispatchMouseEvent', { ...click, type: 'mousePressed' }, sessionId)
            await call('Input.dispatchMouseEvent', { ...click, type: 'mouseReleased' }, sessionId)
            submitted = true
            action = 'read'
          }
          if (state.acted && action === 'focus') {
            await call('Input.insertText', { text: prompt }, sessionId)
            insertedAt = Date.now()
            action = 'send'
          }
        }
      }
      await delay(Math.min(350, Math.max(0, deadline - Date.now())))
    }
    return done(last === 'approval' ? 'needs_human' : 'timeout')
  } catch {
    return done(Date.now() >= deadline ? 'timeout' : 'cdp_unavailable')
  } finally {
    if (targetId && finalStatus !== 'needs_human' && (!submitted || finalStatus === 'completed')) {
      await browser.call('Target.closeTarget', { targetId }).catch(() => {})
    }
    browser?.close()
  }
}
