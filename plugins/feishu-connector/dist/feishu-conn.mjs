#!/usr/bin/env node
import { createRequire as makeRequire } from "node:module";
const require = makeRequire(import.meta.url);
import { FeishuChannelAdapter, LarkSdkClient, importItemTopicsFromOrca, require_lib, resolveOrcaBotItemsPath } from "./chunk-IY6GA3SP.mjs";
import { EXIT_CODES, FeishuConnectorError, FeishuCredentialStore, FeishuStateStore, __toESM, createDefaultAppConfig, detectCardDocument, parseFeishuPlace, redactSecrets, validateFeishuCard2, validateSlackCard } from "./chunk-JA6ECL6O.mjs";
var lark = __toESM(require_lib(), 1);
import { stat, readFile } from "node:fs/promises";
import path from "node:path";
import readline from "node:readline";
function parseArgs(argv) {
  const positionals = [];
  const flags = /* @__PURE__ */ new Map();
  const multiFlags = /* @__PURE__ */ new Set(["chat", "owner", "allowed-user"]);
  const boolFlags = /* @__PURE__ */ new Set(["json", "dry-run", "execute", "secret-stdin", "allow-proactive-writes", "read-only", "verify-only", "help", "h"]);
  for (let i = 0; i < argv.length; i++) {
    const token = argv[i];
    if (!token.startsWith("-")) {
      positionals.push(token);
      continue;
    }
    const stripped = token.replace(/^-+/, "");
    const eqIdx = stripped.indexOf("=");
    if (eqIdx !== -1) {
      const key = stripped.slice(0, eqIdx);
      const val = stripped.slice(eqIdx + 1);
      if (multiFlags.has(key)) {
        const prev = flags.get(key) ?? [];
        prev.push(val);
        flags.set(key, prev);
      } else {
        flags.set(key, val);
      }
      continue;
    }
    if (boolFlags.has(stripped)) {
      flags.set(stripped, true);
      continue;
    }
    const next = argv[i + 1];
    if (next !== void 0 && !next.startsWith("-")) {
      i++;
      if (multiFlags.has(stripped)) {
        const prev = flags.get(stripped) ?? [];
        prev.push(next);
        flags.set(stripped, prev);
      } else {
        flags.set(stripped, next);
      }
    } else {
      flags.set(stripped, true);
    }
  }
  return { positionals, flags };
}
function getStringFlag(flags, key) {
  const v = flags.get(key);
  return typeof v === "string" ? v : void 0;
}
function getBoolFlag(flags, key) {
  return flags.get(key) === true;
}
function getStringListFlag(flags, key) {
  const v = flags.get(key);
  if (Array.isArray(v)) {
    return v;
  }
  if (typeof v === "string") {
    return [v];
  }
  return [];
}
async function readSecretFromStdin(promptLabel) {
  if (!process.stdin.isTTY) {
    const chunks = [];
    for await (const chunk of process.stdin) {
      chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
    }
    return Buffer.concat(chunks).toString("utf8").trim();
  }
  return new Promise((resolve) => {
    const rl = readline.createInterface({ input: process.stdin, output: process.stderr, terminal: true });
    const mutable = rl;
    mutable.stdoutMuted = true;
    mutable._writeToOutput = (str) => {
      if (!mutable.stdoutMuted) {
        process.stderr.write(str);
      }
    };
    process.stderr.write(promptLabel ?? "Enter Feishu App Secret (hidden): ");
    rl.question("", (answer) => {
      process.stderr.write("\n");
      rl.close();
      resolve(answer.trim());
    });
  });
}
async function isDirReadable(dirPath) {
  try {
    const info = await stat(dirPath);
    return info.isDirectory();
  } catch {
    return false;
  }
}
function defaultSdkFactory(input) {
  return new LarkSdkClient({ appId: input.appId, appSecret: input.appSecret, brand: input.brand });
}
function emitOutput(stdout, jsonMode, payload, humanText) {
  if (jsonMode) {
    stdout(JSON.stringify(payload, null, 2));
  } else {
    stdout(humanText);
  }
}
async function resolveAppAndSecret(store, requestedAppId) {
  const config = await store.getApp(requestedAppId);
  if (!config) {
    throw new FeishuConnectorError(requestedAppId ? `Feishu app "${requestedAppId}" is not configured. Run: feishu-conn config init --app ${requestedAppId}` : "No Feishu app configured under ~/.orca/feishu/. Run: feishu-conn config init --app cli_xxx", { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, code: "APP_NOT_CONFIGURED" });
  }
  const appSecret = await store.readSecret(config.appId);
  if (!appSecret) {
    throw new FeishuConnectorError(`Encrypted App Secret is missing for "${config.appId}". Run: feishu-conn config init --app ${config.appId}`, { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, code: "SECRET_MISSING" });
  }
  return { config, appSecret };
}
function printHelp(stdout) {
  stdout(["feishu-conn — Orca Feishu/Lark Connector CLI (Phase 0)", "", "Commands:", "  feishu-conn doctor [--app <appId>] [--json]", "  feishu-conn config show [--app <appId>] [--json]", "  feishu-conn config init --app <appId> [--brand feishu|lark] [--bot-id <id>] [--secret-stdin] [--chat <oc_xxx>] [--owner <ou_xxx>] [--allow-proactive-writes] [--json]", "  feishu-conn chats [--app <appId>] [--json]", "  feishu-conn read <place> [--app <appId>] [--limit <n>] [--json]", "  feishu-conn listen [--app <appId>] [--json]", "  feishu-conn send <place> (--text <text> | --card-file <path>) [--reply-to <om_xxx>] [--dry-run] [--execute] [--json]", "  feishu-conn migrate from-orca [--bot-items <bot-items.sqlite>] [--user-data <dir>] [--state-db <path>] [--dry-run|--verify-only] [--json]"].join("\n"));
}
async function runCli(argv, deps = {}) {
  const stdout = deps.stdout ?? ((line) => console.log(line));
  const stderr = deps.stderr ?? ((line) => console.error(line));
  const store = deps.credentialStore ?? new FeishuCredentialStore();
  const createSdk = deps.createSdk ?? defaultSdkFactory;
  const stateDbPath = deps.stateDbPath ?? path.join(store.baseDir, "state.db");
  const { positionals, flags } = parseArgs(argv);
  const jsonMode = getBoolFlag(flags, "json");
  const command = positionals[0];
  if (!command || command === "help" || getBoolFlag(flags, "help") || getBoolFlag(flags, "h")) {
    printHelp(stdout);
    return { exitCode: EXIT_CODES.OK };
  }
  try {
    if (command === "doctor") {
      const requestedApp = getStringFlag(flags, "app");
      const dirExists = await isDirReadable(store.baseDir);
      const sdkAvailable = typeof lark.Client === "function" && typeof lark.WSClient === "function";
      const summaries = await store.getRedactedSummaries();
      const selected = requestedApp ? summaries.apps.find((a) => a.appId === requestedApp) : summaries.apps.find((a) => a.isDefault) ?? summaries.apps[0];
      if (!selected || !selected.hasSecret) {
        const payload2 = { ok: false, status: "unconfigured", exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, configDir: store.baseDir, configDirExists: dirExists, isolatedFromLarkCli: true, sdkAvailable, configuredApps: summaries.apps, selectedApp: selected ?? null, connectivity: null, nextSteps: ["Create a self-built Feishu app with Bot capability and WebSocket long connection enabled.", "Run: feishu-conn config init --app <cli_xxx> --brand feishu", "Re-run: feishu-conn doctor --app <cli_xxx> --json"] };
        emitOutput(stdout, jsonMode, payload2, [`Feishu Connector Doctor: NOT CONFIGURED (exit ${EXIT_CODES.AUTH_OR_CONFIG_MISSING})`, `Config dir: ${store.baseDir} (exists=${dirExists}, isolated from ~/.lark-cli)`, `Lark SDK available: ${sdkAvailable}`, "Next step: run `feishu-conn config init --app <cli_xxx> --brand feishu`"].join("\n"));
        return { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, data: payload2 };
      }
      const appSecret = await store.readSecret(selected.appId);
      if (!appSecret) {
        const payload2 = { ok: false, status: "missing_secret", exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, configDir: store.baseDir, sdkAvailable, selectedApp: selected };
        emitOutput(stdout, jsonMode, payload2, `Missing secret for ${selected.appId}`);
        return { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, data: payload2 };
      }
      const sdk = createSdk({ appId: selected.appId, appSecret, brand: selected.brand });
      const botInfo = await sdk.probeBotInfo();
      const payload = { ok: true, status: "ready", exitCode: EXIT_CODES.OK, configDir: store.baseDir, configDirExists: dirExists, isolatedFromLarkCli: true, sdkAvailable, selectedApp: selected, connectivity: { tokenExchange: "ok", botOpenId: botInfo.botOpenId, appName: botInfo.appName } };
      emitOutput(stdout, jsonMode, payload, `Feishu Connector Doctor: READY (${botInfo.appName || selected.appId}, botOpenId=${botInfo.botOpenId})`);
      return { exitCode: EXIT_CODES.OK, data: payload };
    }
    if (command === "config") {
      const sub = positionals[1];
      if (sub === "show") {
        const requestedApp = getStringFlag(flags, "app");
        const summaries = await store.getRedactedSummaries();
        const filtered = requestedApp ? summaries.apps.filter((a) => a.appId === requestedApp) : summaries.apps;
        const payload = { ok: true, baseDir: summaries.baseDir, defaultAppId: summaries.defaultAppId ?? null, apps: filtered };
        emitOutput(stdout, jsonMode, payload, filtered.length === 0 ? `No Feishu apps configured in ${summaries.baseDir}` : filtered.map((a) => `${a.appId} (${a.brand}) secret=${a.hasSecret ? "encrypted" : "missing"} proactiveWrites=${a.allowProactiveWrites} readOnly=${a.readOnlyMode} dm=${a.directMessages} chats=${a.whitelistedChats} otherChats=${a.otherChats}`).join("\n"));
        return { exitCode: EXIT_CODES.OK, data: payload };
      }
      if (sub === "init") {
        const appId = getStringFlag(flags, "app")?.trim();
        if (!appId) {
          throw new FeishuConnectorError("Missing required --app <cli_xxx> option.", { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "MISSING_APP_ID" });
        }
        const brandRaw = getStringFlag(flags, "brand") ?? "feishu";
        if (brandRaw !== "feishu" && brandRaw !== "lark") {
          throw new FeishuConnectorError(`Invalid --brand "${brandRaw}". Expected "feishu" or "lark".`, { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "INVALID_BRAND" });
        }
        const botId = getStringFlag(flags, "bot-id");
        const existing = await store.getApp(appId);
        const base = existing ?? createDefaultAppConfig({ appId, brand: brandRaw, botId });
        const chats = getStringListFlag(flags, "chat").map((chatId) => ({ chatId, listen: "mentions" }));
        const owners = getStringListFlag(flags, "owner");
        const allowedUsers = getStringListFlag(flags, "allowed-user");
        const updated = { ...base, brand: brandRaw, ...botId ? { botId } : {}, ...getBoolFlag(flags, "allow-proactive-writes") ? { allowProactiveWrites: true } : {}, ...getBoolFlag(flags, "read-only") ? { readOnlyMode: true } : {}, ...chats.length > 0 ? { chats } : {}, ...owners.length > 0 ? { ownerOpenIds: owners } : {}, ...allowedUsers.length > 0 ? { allowedUsers } : {} };
        const secretReader = deps.readSecretPrompt ?? (() => readSecretFromStdin(`Enter App Secret for ${appId} (input hidden): `));
        const secret = await secretReader();
        if (!secret.trim()) {
          throw new FeishuConnectorError("App Secret cannot be empty.", { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "EMPTY_SECRET" });
        }
        await store.upsertApp(updated, { setDefault: true });
        const secretFile = await store.saveSecret(appId, secret);
        const payload = { ok: true, appId, brand: updated.brand, configFile: store.appsFilePath, secretFile, allowProactiveWrites: updated.allowProactiveWrites, readOnlyMode: updated.readOnlyMode, directMessages: updated.directMessages, otherChats: updated.otherChats };
        emitOutput(stdout, jsonMode, payload, `Saved encrypted Feishu credentials for ${appId} under ${store.baseDir} (secret not echoed).`);
        return { exitCode: EXIT_CODES.OK, data: payload };
      }
      throw new FeishuConnectorError(`Unknown config subcommand: "${sub ?? ""}". Expected "show" or "init".`, { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "UNKNOWN_SUBCOMMAND" });
    }
    if (command === "chats") {
      const { config, appSecret } = await resolveAppAndSecret(store, getStringFlag(flags, "app"));
      const sdk = createSdk({ appId: config.appId, appSecret, brand: config.brand });
      const stateStore = new FeishuStateStore(stateDbPath);
      try {
        const adapter = new FeishuChannelAdapter({ config, sdk, store: stateStore, enableBackfill: false });
        const result2 = await adapter.listChats();
        const payload = { ok: true, appId: config.appId, ...result2 };
        emitOutput(stdout, jsonMode, payload, result2.items.map((c) => `${c.chatId}	${c.name}`).join("\n") || "(no chats)");
        return { exitCode: EXIT_CODES.OK, data: payload };
      } finally {
        stateStore.close();
      }
    }
    if (command === "read") {
      const placeRaw = positionals[1];
      if (!placeRaw) {
        throw new FeishuConnectorError("Usage: feishu-conn read <place> [--limit <n>] [--json]", { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "MISSING_PLACE" });
      }
      const place = parseFeishuPlace(placeRaw);
      if (!place || !place.chatId && !place.rootId && !place.threadId) {
        throw new FeishuConnectorError(`Cannot resolve Feishu place: "${placeRaw}"`, { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "INVALID_PLACE" });
      }
      const { config, appSecret } = await resolveAppAndSecret(store, getStringFlag(flags, "app") ?? place.appId);
      const limitRaw = getStringFlag(flags, "limit");
      const limit = limitRaw ? Number.parseInt(limitRaw, 10) : 20;
      const sdk = createSdk({ appId: config.appId, appSecret, brand: config.brand });
      const stateStore = new FeishuStateStore(stateDbPath);
      try {
        const adapter = new FeishuChannelAdapter({ config, sdk, store: stateStore, enableBackfill: false });
        const result2 = await adapter.readMessages({ chatId: place.chatId ?? "", ...place.rootId ?? place.threadId ? { rootId: place.rootId ?? place.threadId } : {}, limit: Number.isFinite(limit) && limit > 0 ? limit : 20 });
        const payload = { ok: true, appId: config.appId, ...result2 };
        emitOutput(stdout, jsonMode, payload, result2.items.map((m) => `[${m.messageId}] ${m.senderId}: ${m.text}`).join("\n") || "(no messages)");
        return { exitCode: EXIT_CODES.OK, data: payload };
      } finally {
        stateStore.close();
      }
    }
    if (command === "send") {
      const placeRaw = positionals[1];
      if (!placeRaw) {
        throw new FeishuConnectorError("Usage: feishu-conn send <place> (--text <text> | --card-file <path>) [--dry-run] [--execute] [--json]", { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "MISSING_PLACE" });
      }
      const place = parseFeishuPlace(placeRaw);
      if (!place?.chatId) {
        throw new FeishuConnectorError(`Target place must resolve to a chatId: "${placeRaw}"`, { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "INVALID_PLACE" });
      }
      const text = getStringFlag(flags, "text");
      const cardFile = getStringFlag(flags, "card-file");
      if (!text && !cardFile || text && cardFile) {
        throw new FeishuConnectorError("Provide exactly one of --text or --card-file.", { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "INVALID_SEND_INPUT" });
      }
      const execute = getBoolFlag(flags, "execute") && !getBoolFlag(flags, "dry-run");
      const replyTo = getStringFlag(flags, "reply-to") ?? place.messageId ?? place.rootId;
      const { config, appSecret } = await resolveAppAndSecret(store, getStringFlag(flags, "app") ?? place.appId);
      const sdk = createSdk({ appId: config.appId, appSecret, brand: config.brand });
      const stateStore = new FeishuStateStore(stateDbPath);
      try {
        const adapter = new FeishuChannelAdapter({ config, sdk, store: stateStore, enableBackfill: false });
        const proactive = !replyTo;
        let result2;
        if (cardFile) {
          const rawCard = JSON.parse(await readFile(cardFile, "utf8"));
          const kind = detectCardDocument(rawCard);
          if (kind === "invalid") {
            const c2 = validateFeishuCard2(rawCard);
            const sc = validateSlackCard(rawCard);
            throw new FeishuConnectorError(`Invalid card JSON: ${(!c2.ok ? c2.issues : !sc.ok ? sc.issues : []).join("; ")}`, { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "INVALID_CARD" });
          }
          result2 = await adapter.outbound.sendCard({ chatId: place.chatId, ...replyTo ? { replyToMessageId: replyTo } : {}, card: rawCard, proactive }, { dryRun: !execute });
        } else {
          result2 = await adapter.outbound.sendReply({ chatId: place.chatId, ...replyTo ? { replyToMessageId: replyTo } : {}, text, proactive }, { dryRun: !execute });
        }
        const payload = { ok: true, appId: config.appId, dryRun: !execute, ...result2 };
        emitOutput(stdout, jsonMode, payload, execute ? `Sent (${result2.status}) messageId=${result2.messageId ?? "-"}` : `Dry-run passed (pass --execute to send). idempotencyKey=${result2.idempotencyKey}`);
        return { exitCode: EXIT_CODES.OK, data: payload };
      } finally {
        stateStore.close();
      }
    }
    if (command === "migrate") {
      const sub = positionals[1];
      if (sub !== "from-orca") {
        throw new FeishuConnectorError(`Unknown migrate subcommand: "${sub ?? ""}". Expected "from-orca".`, { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "UNKNOWN_SUBCOMMAND" });
      }
      const explicitPath = getStringFlag(flags, "bot-items");
      const userDataDir = getStringFlag(flags, "user-data");
      const sourcePath = resolveOrcaBotItemsPath({ ...explicitPath !== void 0 ? { explicitPath } : {}, ...userDataDir !== void 0 ? { userDataDir } : {} });
      if (!sourcePath) {
        throw new FeishuConnectorError("Could not find Orca bot-items.sqlite. Pass --bot-items <path> or --user-data <dir>.", { exitCode: EXIT_CODES.AUTH_OR_CONFIG_MISSING, code: "ORCA_DB_NOT_FOUND" });
      }
      const dryRun = getBoolFlag(flags, "dry-run") || getBoolFlag(flags, "verify-only");
      const stateDb = getStringFlag(flags, "state-db") ?? stateDbPath;
      const state = new FeishuStateStore(stateDb);
      try {
        const report = importItemTopicsFromOrca({ sourcePath, state, dryRun });
        const payload = { ...report, stateDb, ...dryRun ? { note: "dry run: state.db was not written" } : {} };
        emitOutput(stdout, jsonMode, payload, [report.ok ? `Migrated ${report.sourceCount} item topics from ${report.sourcePath}` : `Migration failed: ${report.errors.join("; ") || "see notes"}`, `  imported=${report.imported} merged=${report.merged} unchanged=${report.unchanged} target=${report.targetCount}`, `  source user_version=${report.sourceUserVersion ?? "-"} write_floor=${report.sourceWriteFloor ?? "-"} untouched=${String(report.sourceUntouched)}`, ...report.notes.map((note) => `  note: ${note}`), ...dryRun ? ["  dry run: state.db was not written"] : []].join(String.fromCharCode(10)));
        return { exitCode: report.ok ? EXIT_CODES.OK : EXIT_CODES.INVALID_OR_POLICY_DENIED, data: payload };
      } finally {
        state.close();
      }
    }
    if (command === "listen") {
      const { config, appSecret } = await resolveAppAndSecret(store, getStringFlag(flags, "app"));
      const sdk = createSdk({ appId: config.appId, appSecret, brand: config.brand });
      const stateStore = new FeishuStateStore(stateDbPath);
      const adapter = new FeishuChannelAdapter({ config, sdk, store: stateStore });
      adapter.onEvent((event) => {
        stdout(JSON.stringify(event));
      });
      await adapter.start();
      if (!jsonMode) {
        stderr(`Listening on Feishu WS for app ${config.appId} (Ctrl+C to stop)...`);
      }
      await new Promise((resolve) => {
        const shutdown = () => {
          void adapter.stop().finally(() => {
            stateStore.close();
            resolve();
          });
        };
        process.once("SIGINT", shutdown);
        process.once("SIGTERM", shutdown);
      });
      return { exitCode: EXIT_CODES.OK };
    }
    throw new FeishuConnectorError(`Unknown command: "${command}"`, { exitCode: EXIT_CODES.INVALID_OR_POLICY_DENIED, code: "UNKNOWN_COMMAND" });
  } catch (error) {
    const exitCode = error instanceof FeishuConnectorError ? error.exitCode : EXIT_CODES.TRANSIENT_UPSTREAM_ERROR;
    const code = error instanceof FeishuConnectorError ? error.code : "UNEXPECTED_ERROR";
    const message = redactSecrets(error instanceof Error ? error.message : String(error));
    const payload = { ok: false, exitCode, code, error: message };
    if (jsonMode) {
      stdout(JSON.stringify(payload, null, 2));
    } else {
      stderr(`Error [${code}] (exit ${exitCode}): ${message}`);
    }
    return { exitCode, data: payload };
  }
}
var result = await runCli(process.argv.slice(2));
process.exit(result.exitCode);
