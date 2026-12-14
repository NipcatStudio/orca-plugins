#!/usr/bin/env node
// The GemLatch connector: GemLatch's two modes as MCP tools an Orca agent calls directly.
// Mode 1 registers the loopback gateway that makes Gemini Web a local coding agent; mode 2 dispatches
// work to Gemini Web through `gemlatch delegate` and reports exactly how each run ended.
import { TOOLS } from './mcp-tools.mjs'
import { createInterface } from 'node:readline'
import { askBot, askTool, runAsk } from './bot-ask.mjs'
import { pathToFileURL } from 'node:url'
import { describeConfig, resolveConnectorConfig } from './config.mjs'
import {
  buildDelegateArgs,
  buildDoctorArgs,
  buildTaskStatusArgs,
  buildWaitArgs,
  GemlatchArgumentError,
  retryAfterOf,
  readTaskId,
  runGemlatch
} from './gemlatch-cli.mjs'
import { connectorRegistration, gatewayRegistration, probeGateway } from './gateway.mjs'
import { readGatewayKey } from './secrets.mjs'

export const SERVER_NAME = 'gemlatch-connector'
export const SERVER_VERSION = '1.0.0'
const SERVER_INSTRUCTIONS =
  "GemLatch keeps Gemini Web as a coding agent. Use gemlatch_delegate to hand a task to Gemini Web, gemlatch_wait or gemlatch_task_status to follow it, gemlatch_doctor to check the gateway and Chrome CDP, and gemlatch_gateway_registration to wire mode 1. A run that exits 4 stopped on Gemini Web's native Allow/Deny card: ask your user to answer it, and never click it yourself."

/** The verified behaviour of GemLatch v0.6.1, repeated in the tools so no agent has to guess. */
export const VERIFIED_FACTS = {
  auto_approved_tools: [
    'workspace_snapshot',
    'code_outline',
    'code_search',
    'batch_read',
    'git_diff',
    'get_pending_task'
  ],
  report_task_done:
    "always raises Gemini Web's native Allow/Deny card; CLI delegation then exits 4 needs_human",
  unreported_turns:
    'Gemini Web may skip the nonce protocol; delegation then exits 7 completed_unreported',
  new_chat:
    '--new-chat does not start a new chat while the previous Gemini Web turn is still generating; the task lands in the same chat_url',
  rate_limited: 'exit code 15 carries retry_after_sec'
}

function textResult(payload, { isError = false } = {}) {
  return {
    content: [{ type: 'text', text: JSON.stringify(payload, null, 2) }],
    ...(isError ? { isError: true } : {})
  }
}

function delegateNextStep(result) {
  if (result.outcome === 'success') {
    return 'Read the report, then verify the change in the workspace.'
  }
  if (result.reason === 'needs_human') {
    return 'Ask your user to answer the Allow/Deny card in the Gemini Web tab. Do not click it, script it or bypass it.'
  }
  if (result.reason === 'completed_unreported') {
    return 'Gemini Web answered without report_task_done. Read the last Gemini Web turn and either re-dispatch or accept the work by hand.'
  }
  if (result.reason === 'rate_limited') {
    const wait = retryAfterOf(result)
    return wait === null
      ? 'Gemini Web is rate limiting; wait before retrying.'
      : `Gemini Web is rate limiting; retry in ${wait}s.`
  }
  if (result.reason === 'connector_timeout') {
    return 'The connector stopped waiting. Call gemlatch_wait with this task id; the gateway still holds the task.'
  }
  return 'Read stderr, then run gemlatch_doctor.'
}

async function runCliTool(input, buildArgs, { followsTask = false } = {}) {
  const config = resolveConnectorConfig()
  let args
  try {
    args = buildArgs(input, config)
  } catch (error) {
    if (error instanceof GemlatchArgumentError) {
      return textResult(
        { ok: false, reason: 'invalid_arguments', message: error.message },
        { isError: true }
      )
    }
    throw error
  }
  const result = await runGemlatch(config, args)
  return textResult({
    ok: result.exit_code === 0,
    ...result,
    needs_human: result.exit_code === 4,
    task_id: readTaskId(result),
    ...(followsTask
      ? { next_step: delegateNextStep(result) }
      : { next_step: 'Read the tool output, then run gemlatch_doctor if it looks wrong.' })
  })
}
const boundBot = process.argv[2] === '--bot' ? process.argv[3] : process.env.ORCA_GEMLATCH_BOT
const diagnosticsOnly = process.argv[2] === '--host'
const activeTools = boundBot ? [askTool] : diagnosticsOnly ? TOOLS.slice(0, 2) : TOOLS

async function callTool(name, args) {
  if (!activeTools.some((tool) => tool.name === name)) {
    return textResult({ ok: false, reason: 'unknown_tool' }, { isError: true })
  }
  if (boundBot) {
    const result = await askBot(boundBot, args ?? {})
    return textResult(result, { isError: result.exit_code !== 0 })
  }
  const input = args && typeof args === 'object' ? args : {}
  switch (name) {
    case 'gemlatch_gateway_status': {
      const config = resolveConnectorConfig()
      const health = await probeGateway(config)
      const key = readGatewayKey(config.keyFile)
      return textResult({
        ok: health.reachable,
        config: describeConfig(config),
        gateway: health,
        key_file: {
          path: key.path,
          found: Boolean(key.key),
          mode: key.mode === null ? null : `0${key.mode.toString(8)}`,
          ...(key.problem ? { problem: key.problem } : {})
        },
        verified_facts: VERIFIED_FACTS
      })
    }
    case 'gemlatch_gateway_registration': {
      const config = resolveConnectorConfig()
      const target = typeof input.target === 'string' ? input.target : 'both'
      const registrations = []
      if (target === 'both' || target === 'gemini-devmode') {
        registrations.push(gatewayRegistration(config))
      }
      if (target === 'both' || target === 'orca') {
        registrations.push(connectorRegistration(config))
      }
      return textResult({ ok: true, config: describeConfig(config), registrations })
    }
    case 'gemlatch_delegate':
      return await runCliTool(input, buildDelegateArgs, { followsTask: true })
    case 'gemlatch_wait':
      return await runCliTool(input, buildWaitArgs, { followsTask: true })
    case 'gemlatch_task_status':
      return await runCliTool(input, buildTaskStatusArgs)
    case 'gemlatch_doctor':
      return await runCliTool(input, buildDoctorArgs)
    default:
      return textResult(
        { ok: false, reason: 'unknown_tool', message: `No tool named ${name}.` },
        { isError: true }
      )
  }
}

function respond(message) {
  const { id, method, params } = message ?? {}
  if (method === undefined) {
    return null
  }
  if (id === undefined) {
    // A notification: `notifications/initialized` and friends need no answer.
    return null
  }
  const ok = (result) => ({ jsonrpc: '2.0', id, result })
  if (method === 'initialize') {
    const requested = params?.protocolVersion
    return ok({
      protocolVersion: typeof requested === 'string' ? requested : '2025-06-18',
      capabilities: { tools: {} },
      serverInfo: {
        name: boundBot ? `gemlatch:${boundBot}` : SERVER_NAME,
        version: SERVER_VERSION
      },
      instructions: boundBot
        ? askTool.description
        : diagnosticsOnly
          ? 'Gateway diagnostics only.'
          : SERVER_INSTRUCTIONS
    })
  }
  if (method === 'ping') {
    return ok({})
  }
  if (method === 'tools/list') {
    return ok({ tools: activeTools })
  }
  return { jsonrpc: '2.0', id, error: { code: -32601, message: `Method not found: ${method}` } }
}

async function respondToCall(message) {
  const { id, params } = message ?? {}
  try {
    const result = await callTool(params?.name, params?.arguments)
    return { jsonrpc: '2.0', id, result }
  } catch (error) {
    return {
      jsonrpc: '2.0',
      id,
      result: textResult(
        {
          ok: false,
          reason: 'connector_error',
          message: error instanceof Error ? error.message : String(error)
        },
        { isError: true }
      )
    }
  }
}

export async function serve({ input = process.stdin, output = process.stdout } = {}) {
  const lines = createInterface({ input, crlfDelay: Infinity })
  for await (const line of lines) {
    if (line.trim() === '') {
      continue
    }
    let message
    try {
      message = JSON.parse(line)
    } catch {
      output.write(
        `${JSON.stringify({ jsonrpc: '2.0', id: null, error: { code: -32700, message: 'Parse error' } })}\n`
      )
      continue
    }
    const answer =
      message?.method === 'tools/call' ? await respondToCall(message) : respond(message)
    if (answer) {
      output.write(`${JSON.stringify(answer)}\n`)
    }
  }
}

/** The operator's own view: the real endpoint with the key, printed to a terminal, never to an agent. */
async function printGatewayUrl() {
  const config = resolveConnectorConfig()
  const { key, path, problem } = readGatewayKey(config.keyFile)
  if (!key) {
    process.stderr.write(
      `gemlatch connector: no usable gateway key at ${path ?? 'an unset path'}. ${problem ?? ''}\n`
    )
    process.exitCode = 1
    return
  }
  if (problem) {
    process.stderr.write(`gemlatch connector: ${problem}\n`)
  }
  process.stdout.write(`${config.gatewayUrl.replace(/\/+$/, '')}/mcp/${key}\n`)
}

const invokedDirectly =
  process.argv[1] !== undefined && import.meta.url === pathToFileURL(process.argv[1]).href

if (invokedDirectly) {
  const flag = process.argv[2]
  if (flag === 'ask') {
    await runAsk(process.argv.slice(3))
  } else if (flag === '--bot' && (!boundBot || process.argv.length !== 4)) {
    process.exitCode = 1
  } else if (flag === '--print-gateway-url') {
    await printGatewayUrl()
  } else if (flag === '--print-config') {
    process.stdout.write(`${JSON.stringify(describeConfig(resolveConnectorConfig()), null, 2)}\n`)
  } else if (flag === '--help' || flag === '-h') {
    process.stdout.write(
      [
        'gemlatch-connector — GemLatch mode 1 and mode 2 as MCP tools.',
        '',
        'With no flag it speaks MCP over stdio (newline-delimited JSON-RPC 2.0).',
        '  --print-gateway-url  print the loopback MCP endpoint with its key for a human to paste',
        '  --print-config       print the resolved connector config, key masked',
        '  --bot ID             isolated stdio server with gemlatch_ask only',
        '  ask --help           preview (default) or send a question',
        '  --help               this text',
        ''
      ].join('\n')
    )
  } else if (!flag || flag === '--bot' || flag === '--host') {
    await serve()
  } else {
    process.exitCode = 1
  }
}
