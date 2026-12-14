#!/usr/bin/env node
import { randomBytes } from 'node:crypto'
import { once } from 'node:events'
import { createServer } from 'node:http'
import { pathToFileURL } from 'node:url'
import { parseArgs } from 'node:util'
import { askBot, askTool, configuredBotIds } from './bot-ask.mjs'

const HOST = '127.0.0.1'
const MAX_BODY = 256 * 1024
const versions = ['2025-11-25', '2025-06-18', '2025-03-26']

function rpcError(id, code, message) {
  return { jsonrpc: '2.0', id, error: { code, message } }
}

async function dispatch(bot, message, env) {
  const { id, method, params } = message ?? {}
  if (
    message?.jsonrpc !== '2.0' ||
    typeof method !== 'string' ||
    (id !== undefined && typeof id !== 'string' && !Number.isSafeInteger(id))
  ) {
    return rpcError(null, -32600, 'Invalid Request')
  }
  if (id === undefined) {
    // Notifications never invoke a tool, even if a caller supplies a tools/call payload.
    return null
  }
  const ok = (result) => ({ jsonrpc: '2.0', id, result })
  switch (method) {
    case 'initialize':
      return ok({
        protocolVersion: versions.includes(params?.protocolVersion)
          ? params.protocolVersion
          : versions[0],
        capabilities: { tools: {} },
        serverInfo: { name: `gemlatch:${bot}`, version: '1.0.0' },
        instructions: askTool.description
      })
    case 'ping':
      return ok({})
    case 'tools/list':
      return ok({ tools: [askTool] })
    case 'tools/call': {
      const args = params?.arguments
      if (
        params?.name !== askTool.name ||
        Object.hasOwn(params, 'bot') ||
        !args ||
        typeof args !== 'object' ||
        Array.isArray(args)
      ) {
        return rpcError(id, -32602, 'Expected gemlatch_ask with arguments')
      }
      const result = await askBot(bot, args, { env })
      return ok({
        content: [{ type: 'text', text: JSON.stringify(result) }],
        isError: result.exit_code !== 0
      })
    }
    default:
      return rpcError(id, -32601, 'Method not found')
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify(data))
}

async function handle(req, res, routes, env) {
  res.setHeader('Cache-Control', 'no-store')
  const port = req.socket.localPort
  const host = req.headers.host
  if (
    req.headersDistinct.host?.length !== 1 ||
    (host !== `${HOST}:${port}` && host !== `localhost:${port}`) ||
    req.headers.origin
  ) {
    return res.writeHead(403).end()
  }
  const bot = routes.get(req.url)
  if (!bot) {
    return res.writeHead(404).end()
  }
  // Stateless Streamable HTTP has no server-initiated stream or session to terminate.
  if (req.method !== 'POST') {
    return res.writeHead(405, { Allow: 'POST' }).end()
  }
  if (req.headers['content-type']?.split(';')[0].trim().toLowerCase() !== 'application/json') {
    return res.writeHead(415).end()
  }
  const version = req.headers['mcp-protocol-version']
  if (version && !versions.includes(version)) {
    return res.writeHead(400).end()
  }
  const chunks = []
  let size = 0
  for await (const chunk of req.iterator({ destroyOnReturn: false })) {
    size += chunk.length
    if (size > MAX_BODY) {
      return res.writeHead(413, { Connection: 'close' }).end()
    }
    chunks.push(chunk)
  }
  let message
  try {
    message = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(Buffer.concat(chunks)))
  } catch {
    return sendJson(res, 400, rpcError(null, -32700, 'Parse error'))
  }
  const answer = await dispatch(bot, message, env)
  if (!answer) {
    return res.writeHead(202).end()
  }
  sendJson(res, answer.id === null ? 400 : 200, answer)
}

export async function startHttpMcpServer({ host = HOST, port = 0, bot, env = process.env } = {}) {
  if (host !== HOST) {
    throw new Error(`Only ${HOST} is allowed`)
  }
  if (!Number.isInteger(port) || port < 0 || port > 65535) {
    throw new Error('Invalid port')
  }
  const routes = new Map()
  for (const id of configuredBotIds(env, bot)) {
    const token = randomBytes(32).toString('base64url')
    routes.set(`/mcp/${token}/bots/${id}`, id)
  }
  const server = createServer(
    { headersTimeout: 10_000, requestTimeout: 15_000, connectionsCheckingInterval: 1000 },
    (req, res) => {
      handle(req, res, routes, env).catch(() => {
        if (!res.headersSent) {
          res.writeHead(500)
        }
        res.end()
      })
    }
  )
  server.maxHeadersCount = 0 // Inspect all headers within Node's byte limit, including a late Origin.
  server.setTimeout(930_000) // Allow the maximum 900-second explicit send.
  server.listen(port, HOST)
  await once(server, 'listening')
  const origin = `http://${HOST}:${server.address().port}`
  const urls = Object.fromEntries([...routes].map(([path, id]) => [id, origin + path]))
  return { server, urls }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const { values } = parseArgs({
      options: {
        host: { type: 'string' },
        port: { type: 'string', default: '0' },
        bot: { type: 'string' },
        help: { type: 'boolean', short: 'h' }
      }
    })
    if (values.help) {
      process.stdout.write('node http-mcp-server.mjs [--host 127.0.0.1] [--port 0] [--bot ID]\n')
    } else {
      const { urls } = await startHttpMcpServer({ ...values, port: Number(values.port) })
      process.stdout.write(`${JSON.stringify({ auto_send: false, urls })}\n`)
    }
  } catch (error) {
    const reason = error instanceof SyntaxError ? 'Invalid configuration JSON' : error.message
    process.stderr.write(`GemLatch HTTP MCP: ${reason}\n`)
    process.exitCode = 1
  }
}
