export const TOOLS = [
  {
    name: 'gemlatch_gateway_status',
    description:
      'Check the local GemLatch mode 1 gateway: its /health answer, which tools it exposes, whether delegate mode is on, its workspace root and filesystem mode, and whether the gateway key file exists with 0600 permissions. The key itself is never returned. Read-only tools (workspace_snapshot, code_outline, code_search, batch_read, git_diff, get_pending_task) are auto-approved in Gemini Web; report_task_done is not, it raises the native Allow/Deny card every time.',
    inputSchema: { type: 'object', properties: {}, additionalProperties: false }
  },
  {
    name: 'gemlatch_gateway_registration',
    description:
      "Return the two registrations that wire GemLatch up, both without the gateway key. `gemini-devmode` is the Streamable HTTP MCP app to paste into gemini.google.com Developer Mode (the endpoint is loopback with the key masked; run the printed command to read the real key yourself). `orca` is the stdio command server to add in Orca's MCP settings or a project MCP file; it holds no secret because the connector reads the key file at run time, so it may be committed. Not for Gemini Web: a public HTTPS endpoint is a Google requirement and the connector never opens a tunnel.",
    inputSchema: {
      type: 'object',
      properties: {
        target: {
          type: 'string',
          enum: ['both', 'gemini-devmode', 'orca'],
          description: 'Which registration to return. Default both.'
        }
      },
      additionalProperties: false
    }
  },
  {
    name: 'gemlatch_delegate',
    description:
      "Hand one task to Gemini Web through `gemlatch delegate` and report how it ended. Pass prompt or taskFile (never both), plus optional mention, template, acceptance commands, acceptance notes, constraints, timeoutSec, workspace and port. Returns exit_code, reason and next step: 0 completed, 4 needs_human (Gemini Web's native Allow/Deny card appeared; only a human may answer it, auto-clicking is forbidden), 7 completed_unreported (Gemini Web answered without report_task_done, so a person must read the turn), 15 rate_limited with retry_after_sec. Passing --new-chat (the default here) does not start a fresh chat while the previous Gemini Web turn is still generating: the task lands in the same chat_url, so compare chat_url before assuming a clean chat.",
    inputSchema: {
      type: 'object',
      properties: {
        prompt: { type: 'string', description: 'Inline task prompt.' },
        taskFile: {
          type: 'string',
          description: 'Path to a markdown/text task file; conflicts with prompt.'
        },
        mention: { type: 'string', description: 'Custom MCP App name to @-mention, without @.' },
        template: {
          type: 'string',
          enum: ['recon', 'build', 'test', 'review'],
          description: 'Task template GemLatch injects into get_pending_task.'
        },
        acceptance: {
          type: 'array',
          items: { type: 'string' },
          description:
            'Server-side acceptance commands run on report_task_done; preset:<name> works.'
        },
        acceptanceNote: {
          type: 'array',
          items: { type: 'string' },
          description: 'Plain-text acceptance criteria passed to Gemini Web.'
        },
        constraint: {
          type: 'array',
          items: { type: 'string' },
          description: 'Task constraints Gemini Web must respect.'
        },
        timeoutSec: { type: 'number', description: 'Overall delegation timeout in seconds.' },
        continueChat: {
          type: 'boolean',
          description:
            'Reuse the previous Gemini Web chat (--continue) instead of asking for a new one.'
        },
        workspace: { type: 'string', description: 'Workspace directory to delegate inside.' },
        port: {
          type: 'number',
          description: 'Local gateway port; defaults to the connector config.'
        }
      },
      additionalProperties: false
    }
  },
  {
    name: 'gemlatch_wait',
    description:
      'Wait for a delegated task and return its compact report (`gemlatch wait`). Use it after a delegate run that timed out at the connector or exited 4/7: the gateway keeps the task, so waiting never duplicates work.',
    inputSchema: {
      type: 'object',
      properties: {
        taskId: { type: 'string', description: 'Task id from gemlatch_delegate.' },
        timeoutSec: { type: 'number', description: 'How long to wait, in seconds.' },
        port: { type: 'number', description: 'Local gateway port.' }
      },
      required: ['taskId'],
      additionalProperties: false
    }
  },
  {
    name: 'gemlatch_task_status',
    description:
      'Read one task, or the latest tasks, from the gateway task bus: status, MCP heartbeat, chat_url and report path (`gemlatch task status`).',
    inputSchema: {
      type: 'object',
      properties: {
        taskId: { type: 'string', description: 'Task id; omit for the latest tasks.' },
        port: { type: 'number', description: 'Local gateway port.' }
      },
      additionalProperties: false
    }
  },
  {
    name: 'gemlatch_doctor',
    description:
      'Run `gemlatch doctor --format json`: gateway, tunnel, Chrome CDP and Gemini Web readiness as structured checks. Pass skipCdp to check only mode 1.',
    inputSchema: {
      type: 'object',
      properties: {
        skipCdp: { type: 'boolean', description: 'Skip the delegate and Chrome CDP checks.' },
        port: { type: 'number', description: 'Local gateway port.' },
        cdpPort: { type: 'number', description: 'Chrome DevTools Protocol port.' }
      },
      additionalProperties: false
    }
  }
]
