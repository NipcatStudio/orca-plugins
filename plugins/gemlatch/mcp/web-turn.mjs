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

// Gemini can render a service failure as a finished message with Copy.
// Match the entire reply so an explanation quoting the message is still an answer.
const serviceErrors = new Set([
  'I seem to be encountering an error. Can I try something else for you?',
  "I'm having a hard time fulfilling your request. Can I help you with something else instead?",
  'I encountered an error doing what you asked. Could you try again?',
  'Something went wrong',
  'Something went wrong. Please try again',
  'There was an error generating a response',
  'Unable to process your request',
  '出了点问题',
  '出了点问题，请重试',
  '发生错误，请重试',
  '出现错误，请重试',
  '我遇到了一些问题'
])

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
  const limit = limitStatus(state.notice) || limitStatus(state.text)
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
    const text = state.text?.trim()
    if (!state.bound || !text || /<<<GL_RESULT/i.test(text)) {
      return 'completed_unreported'
    }
    return serviceErrors.has(text.replace(/[.。]$/u, '')) ? 'failed' : 'completed'
  }
  return null
}

// Runs only inside the newly created target. No page-derived code is evaluated.
function inspectPage(action, prompt, expanded) {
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
  const editors = all('rich-textarea .ql-editor[contenteditable=true]')
  const editor = editors.length === 1 ? editors[0] : null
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
    document.readyState === 'complete' &&
    editor &&
    document.querySelector('a[href*="SignOutOptions"]') &&
    !generating &&
    !approval &&
    !login &&
    !notices.some(el => el.innerText?.trim() && el.matches('[role=alert], [role=dialog], mat-snack-bar-container'))
  const normalize = (s) => s.trim().replace(/\s+/gu, ' ')
  let acted = false
  if (ready && action === 'focus' && !editor.innerText.trim()) {
    editor.focus()
    acted = document.activeElement === editor
  }
  // Compare the entire editor, allowing only Quill's paragraph separator.
  if (ready && (action === 'send' || action === 'submit') &&
      editor.innerText.trim().replace(/\n\n/g, '\n') === prompt) {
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
        // A background tab can drop coordinate input. Activate only the verified send control.
        if (action === 'submit') button.el.click()
        acted = true
      }
    }
  }
  const query = users[0]?.querySelector('.query-text') ?? users[0]
  // Gemini prepends a screen-reader heading containing a shortened duplicate.
  // Its collapsed paragraphs still carry the full body, even below the clip.
  const lines = query ? [...query.querySelectorAll(':scope > .query-text-line')] : []
  const values = lines.length
    ? [lines.map(line => line.textContent).join('\n')]
    : query ? [query.innerText, query.textContent] : []
  const expected = normalize(prompt)
  const bound = values.some(value => normalize(value) === expected ||
    (!lines.length && normalize(value) === normalize(prompt.replace('\n', ''))))
  // A truncated preview can justify expanding the query, never accepting a reply.
  if (!bound && !expanded && action === 'read' && users.length === 1 &&
      !login && !approval && responses.length <= 1 && prompt.length > 1024) {
    const prefix = normalize(values[0]).replace(/(?:…|\.{3})$/, '').trimEnd()
    if (prefix.length >= 128 && expected.startsWith(prefix)) {
      const more = [...users[0].querySelectorAll('button[aria-expanded=false]')].find(el =>
        visible(el) && !el.disabled && /^(?:expand|show more|展开|显示更多)$/i.test(
          (el.getAttribute('aria-label') || el.innerText).trim()))
      if (more) {
        more.click()
        expanded = true
      }
    }
  }
  return {
    acted,
    expanded,
    path: location.pathname,
    login,
    generating,
    approval_card_visible: approval,
    conflict:
      users.length > 1 ||
      responses.length > 1 ||
      (action !== 'read' && !fresh) ||
      editors.length > 1 || (action === 'focus' && !!editor?.innerText.trim()),
    notice: notices.map((el) => el.innerText).join('\n'),
    error: notices.some((el) => /something went wrong|出现错误|出了点问题/i.test(el.innerText)),
    bound,
    finished: !!response?.querySelector(
      'message-actions copy-button, message-actions button[aria-label="复制"], message-actions button[aria-label="Copy"]'
    ),
    text
  }
}

async function connect(port, deadline, shutdown) {
  const timeout = AbortSignal.timeout(Math.max(1, deadline - Date.now()))
  const signal = shutdown ? AbortSignal.any([shutdown, timeout]) : timeout
  const response = await fetch(`http://127.0.0.1:${port}/json/version`, {
    redirect: 'error',
    signal
  })
  if (!response.ok) throw new Error('CDP unavailable')
  const url = new URL((await response.json()).webSocketDebuggerUrl)
  signal.throwIfAborted()
  if (url.username || url.password || url.origin !== `ws://127.0.0.1:${port}` ||
      !url.pathname.startsWith('/devtools/browser/')) {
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
    try {
      const message = JSON.parse(data)
      pending.get(message.id)?.(message)
    } catch {
      closed()
      socket.close()
    }
  }
  await new Promise((resolve, reject) => {
    const abort = () => {
      socket.close()
      reject(new Error('CDP unavailable'))
    }
    signal.addEventListener('abort', abort, { once: true })
    socket.onopen = () => {
      signal.removeEventListener('abort', abort)
      resolve()
    }
    socket.onerror = () => {
      signal.removeEventListener('abort', abort)
      reject(new Error('CDP unavailable'))
    }
  })
  // Interrupt in-flight work on stdin EOF but allow the temporary tab to be closed.
  const interrupt = () => {
    for (const cb of pending.values()) if (!cb.cleanup) cb({ error: true })
  }
  shutdown?.addEventListener('abort', interrupt, { once: true })
  function call(method, params = {}, sessionId) {
    return new Promise((resolve, reject) => {
      const cleanup = method === 'Target.closeTarget'
      // Once creation is in flight, collect its ID even on EOF or deadline.
      const creating = method === 'Target.createTarget'
      if (!cleanup) signal.throwIfAborted()
      if (socket.readyState !== WebSocket.OPEN) throw new Error('CDP unavailable')
      const id = ++sequence
      const timer = setTimeout(
        () => pending.get(id)?.({ error: true }),
        cleanup ? 1000 : Math.max(creating ? 3000 : 1, deadline - Date.now())
      )
      pending.set(id, (message) => {
        clearTimeout(timer)
        pending.delete(id)
        if (message.error || message.result?.exceptionDetails) {
          reject(new Error('CDP call failed'))
        } else {
          resolve(message.result)
        }
      })
      pending.get(id).cleanup = cleanup || creating
      socket.send(JSON.stringify({ id, method, params, sessionId }))
    })
  }
  return {
    call,
    close() {
      shutdown?.removeEventListener('abort', interrupt)
      socket.close()
    }
  }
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

export async function askGeminiWeb({ port, prompt, timeoutMs, signal }) {
  const deadline = Date.now() + timeoutMs
  let browser, targetId, chat
  let submitted = false
  let expanded = false
  let sent = false
  const done = (status, text) => ({
    status,
    exit_code: codes[status],
    sent,
    chat_url: chat ? `${ENTRY}/${chat}` : null,
    ...(status === 'completed' ? { untrusted_text: text } : {})
  })
  try {
    browser = await connect(port, deadline, signal)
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
    const navigation = await call('Page.navigate', { url: ENTRY, transitionType: 'typed' }, sessionId)
    if (navigation?.errorText?.includes('TIMED_OUT')) return done('timeout')
    if (navigation?.errorText) return done('failed')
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
            expression: `location.origin === 'https://gemini.google.com' && (${inspectPage.toString()})('${action}',${JSON.stringify(prompt)},${expanded})`,
            returnByValue: true
          },
          sessionId
        )
        const state = result.value
        if (state) {
          expanded = state.expanded === true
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
            // Recheck the fresh chat, editor, approvals and hit test in the same DOM task as the click.
            const click = await call(
              'Runtime.evaluate',
              {
                expression: `location.origin === 'https://gemini.google.com' && (${inspectPage.toString()})('submit',${JSON.stringify(prompt)}).acted`,
                returnByValue: true
              },
              sessionId
            )
            if (click.result.value === true) {
              submitted = true
              action = 'read'
            }
          }
          if (state.acted && action === 'focus') {
            await call('Input.insertText', { text: prompt }, sessionId)
            insertedAt = Date.now()
            action = 'send'
          }
        }
      }
      await delay(Math.min(350, Math.max(0, deadline - Date.now())), undefined, { signal })
    }
    return done(last === 'approval' ? 'needs_human' : 'timeout')
  } catch {
    return done(Date.now() >= deadline ? 'timeout' : 'cdp_unavailable')
  } finally {
    if (targetId) {
      const result = await browser.call('Target.closeTarget', { targetId }).catch(() => null)
      if (!result?.success) {
        // A dropped WebSocket must not strand the owned tab.
        await fetch('http://127.0.0.1:' + port + '/json/close/' + encodeURIComponent(targetId), {
          redirect: 'error', signal: AbortSignal.timeout(1500)
        }).catch(() => {})
      }
    }
    browser?.close()
  }
}
