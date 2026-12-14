# Feishu Connector 0.2.0

Install the trusted worker from the Nipcat Studio catalog on Orca 1.4.309 or later. Review the requested access and publisher before approving installation. No package installation or source checkout is needed.

In the Connectors section of a Bot, open **Feishu Settings**. Configure the app, enable the long connection, and select allowed chats and owners. The connector handles direct messages, threads, interactive cards and Item Topics. Keep credentials out of the manifest and plugin settings.

## Diagnostics and optional MCP server

Use Node.js 22.13+ on PATH for the bundled command-line tools. The **Feishu: Run Connector Diagnostics** command uses the local CLI. From this plugin directory, run `node dist/feishu-conn.mjs doctor --json` to check configuration; an unconfigured host returns status `unconfigured` (exit 20).

For MCP, configure a stdio server named `feishu` with command `node` and a single argument: the absolute path to `dist/feishu-mcp.mjs` in the installed release. Update that path after changing releases. The catalog does not register a machine-specific command or require a global `feishu-mcp` binary.

This distribution bundles the worker, CLI, MCP server and runtime dependencies. See `THIRD-PARTY-NOTICES.txt` for their licenses.
