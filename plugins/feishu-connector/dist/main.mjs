import { createRequire as makeRequire } from "node:module";
const require = makeRequire(import.meta.url);
import { BOT_FEISHU_MAX_CHATS, BOT_FEISHU_MAX_OPEN_IDS, BOT_FEISHU_MAX_RECENT_SENDERS, BOT_ITEM_OPEN_STATUSES, BotFeishuConfigSchema, FEISHU_ACK_EMOJI_PRESETS, FEISHU_BRANDS, FEISHU_CHAT_LISTEN_MODES, FEISHU_ITEM_TOPIC_NEW_THREAD_MODES, FEISHU_OTHER_CHATS_POLICIES, FeishuChannelRuntime, FeishuChatRuleSchema, FeishuStateStore, buildFeishuExternalId, defaultFeishuTransports, deleteFeishuSecret, formatFeishuRef, getFeishuConfigDir, hasFeishuSecret, installLeaveLines, isFeishuThreadExternalId, parseFeishuExternalId, parseFeishuInboundMessage, parseFeishuRef, readFeishuSecret, redactFeishuSecrets, saveFeishuSecret, upsertFeishuAppMetadata } from "./chunk-JA6ECL6O.mjs";
import { spawn } from "node:child_process";
import { readFile as readFile3 } from "node:fs/promises";
import path4 from "node:path";
import { fileURLToPath } from "node:url";
import { readFile, stat } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
function resolveConfigDir(overrideDir) {
  if (overrideDir?.trim()) {
    return path.resolve(overrideDir.trim());
  }
  const envDir = process.env.ORCA_FEISHU_CONFIG_DIR?.trim();
  if (envDir) {
    return path.resolve(envDir);
  }
  return path.join(os.homedir(), ".orca", "feishu");
}
async function fileExistsNonEmpty(filePath) {
  try {
    const s = await stat(filePath);
    return s.isFile() && s.size > 0;
  } catch {
    return false;
  }
}
async function inspectLocalFeishuStatus(options = {}) {
  const baseDir = resolveConfigDir(options.configDir);
  const appsFile = path.join(baseDir, "apps.json");
  const healthFile = path.join(baseDir, "runtime-health.json");
  const now = options.nowMs ?? Date.now();
  let registry = null;
  try {
    registry = JSON.parse(await readFile(appsFile, "utf8"));
  } catch {
    return { state: "disconnected", whitelistedChats: 0, allowProactiveWrites: false, readOnlyMode: false, hasSecret: false, detail: `Not configured (${appsFile} not found). Run \`feishu-conn config init\`.` };
  }
  const apps = registry?.apps ?? {};
  const appId = options.preferredAppId?.trim() || registry?.defaultAppId || Object.keys(apps)[0];
  const meta = appId ? apps[appId] : void 0;
  if (!appId || !meta) {
    return { state: "disconnected", whitelistedChats: 0, allowProactiveWrites: false, readOnlyMode: false, hasSecret: false, detail: "No Feishu app registered in apps.json. Run `feishu-conn config init`." };
  }
  const secretPath = path.join(baseDir, "secrets", `${Buffer.from(appId, "utf8").toString("base64url")}.enc`);
  const hasSecret = await fileExistsNonEmpty(secretPath);
  const whitelistedChats = Array.isArray(meta.chats) ? meta.chats.length : 0;
  const allowProactiveWrites = Boolean(meta.allowProactiveWrites);
  const readOnlyMode = Boolean(meta.readOnlyMode);
  if (!hasSecret) {
    return { state: "disconnected", appId, ...meta.brand ? { brand: meta.brand } : {}, ...meta.botName ? { botName: meta.botName } : {}, whitelistedChats, allowProactiveWrites, readOnlyMode, hasSecret: false, detail: `App ${appId} is missing its encrypted secret file. Run \`feishu-conn config init --app ${appId}\`.` };
  }
  try {
    const health = JSON.parse(await readFile(healthFile, "utf8"));
    const fresh = typeof health.updatedAt === "number" && now - health.updatedAt <= 9e4;
    if (health.wsConnected && fresh && (!health.appId || health.appId === appId)) {
      return { state: "connected", appId, ...meta.brand ? { brand: meta.brand } : {}, ...meta.botName ? { botName: meta.botName } : {}, whitelistedChats, allowProactiveWrites, readOnlyMode, hasSecret: true, detail: `Connected (${meta.botName ?? appId}, chats=${whitelistedChats}, proactiveWrites=${allowProactiveWrites}).` };
    }
  } catch {
  }
  return { state: "ready", appId, ...meta.brand ? { brand: meta.brand } : {}, ...meta.botName ? { botName: meta.botName } : {}, whitelistedChats, allowProactiveWrites, readOnlyMode, hasSecret: true, detail: `Credentials ready for ${meta.botName ?? appId} (chats=${whitelistedChats}, proactiveWrites=${allowProactiveWrites}).` };
}
function statusBarPatchFor(snapshot) {
  if (snapshot.state === "connected") {
    return { id: "feishu", text: "Feishu: Connected", icon: "check", tone: "success", tooltip: snapshot.detail };
  }
  if (snapshot.state === "ready") {
    return { id: "feishu", text: "Feishu: Ready", icon: "plug", tone: "accent", tooltip: snapshot.detail };
  }
  return { id: "feishu", text: "Feishu: Disconnected", icon: "plug", tone: "neutral", tooltip: snapshot.detail };
}
import { mkdir as mkdir2 } from "node:fs/promises";
import os2 from "node:os";
import path3 from "node:path";
function asTopicRecord(record) {
  return record;
}
function createItemTopicsRemote(input) {
  const now = input.now ?? (() => Date.now());
  return { ...input.items, getFeishuTopicByItem: async (itemUid) => {
    const row = input.state.getItemTopicByItem(itemUid);
    return row ? asTopicRecord(row) : null;
  }, getFeishuTopicByRoot: async (appId, chatId, rootMessageId) => {
    const row = input.state.getItemTopicByRoot(appId, chatId, rootMessageId);
    return row ? asTopicRecord(row) : null;
  }, getFeishuTopicByThread: async (appId, chatId, threadId) => {
    const row = input.state.getItemTopicByThread(appId, chatId, threadId);
    return row ? asTopicRecord(row) : null;
  }, listFeishuTopicsByChat: async (appId, chatId) => input.state.listItemTopicsByChat(appId, chatId).map(asTopicRecord), upsertFeishuTopic: async (record, at) => asTopicRecord(input.state.upsertItemTopic(record, at ?? now())), updateFeishuTopicSyncState: async (itemUid, patch, at) => {
    const row = input.state.updateItemTopicSyncState(itemUid, patch, at ?? now());
    return row ? asTopicRecord(row) : null;
  } };
}
var DEFAULT_LINK_CACHE_LIMIT = 512;
var DEFAULT_LINK_FRESH_MS = 5e3;
function asRecord(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : null;
}
function asString(value) {
  return typeof value === "string" ? value : void 0;
}
function asBoolean(value) {
  return typeof value === "boolean" ? value : void 0;
}
function asNumber(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : void 0;
}
var OrcaChannelHost = class {
  orca;
  source;
  bots = [];
  lanes = /* @__PURE__ */ new Map();
  links = /* @__PURE__ */ new Map();
  summaries = /* @__PURE__ */ new Map();
  now;
  log;
  linkCacheLimit;
  linkFreshMs;
  constructor(orca, source = "feishu", options = {}) {
    this.orca = orca;
    this.source = source;
    this.now = options.now ?? (() => Date.now());
    this.log = options.log ?? (() => void 0);
    this.linkCacheLimit = options.linkCacheLimit ?? DEFAULT_LINK_CACHE_LIMIT;
    this.linkFreshMs = options.linkFreshMs ?? DEFAULT_LINK_FRESH_MS;
  }
  get available() {
    return this.orca.channels !== void 0 && this.orca.host.has?.("channel.register") !== false;
  }
  async call(method, params) {
    return await this.orca.host.call(method, params ?? {});
  }
  async register(input) {
    const result = await this.call("channel.register", { source: this.source, ...input.accounts && input.accounts.length > 0 ? { accounts: [...input.accounts] } : {}, ...input.status ? { status: input.status } : {} });
    return { botIds: result?.botIds ?? [], displayName: result?.displayName ?? "Feishu" };
  }
  async statusChanged(status) {
    await this.call("channel.statusChanged", { source: this.source, status });
  }
  rememberSummary(botId, summary) {
    this.summaries.set(botId, summary);
  }
  summaryOf(botId) {
    return this.summaries.get(botId) ?? null;
  }
  async refreshBots() {
    const result = await this.call("channel.bots.list", { source: this.source });
    const bots = [];
    const raw = Array.isArray(result?.bots) ? result.bots : [];
    for (const entry of raw) {
      const record = asRecord(entry);
      const id = asString(record?.id);
      if (!record || !id) {
        continue;
      }
      const config = asRecord(record.config);
      bots.push({ id, name: asString(record.name) ?? id, paused: asBoolean(record.paused) ?? false, config });
    }
    this.bots = bots;
    return bots;
  }
  listBots() {
    return this.bots;
  }
  findBot(botId) {
    return this.bots.find((bot) => bot.id === botId) ?? null;
  }
  async saveConfig(botId, config) {
    await this.call("channel.bots.updateConfig", { botId, source: this.source, config });
  }
  async refreshLanes(botId) {
    const result = await this.call("channel.botItems.lanes", { botId });
    const lanes = [];
    for (const entry of Array.isArray(result?.lanes) ? result.lanes : []) {
      const record = asRecord(entry);
      const id = asString(record?.id);
      if (!record || !id) {
        continue;
      }
      lanes.push({ id, botId: asString(record.botId) ?? botId, slug: asString(record.slug) ?? id, name: asString(record.name) ?? asString(record.slug) ?? id, state: asString(record.state) ?? "active", sortOrder: asNumber(record.sortOrder) ?? 0 });
    }
    lanes.sort((left, right) => left.sortOrder - right.sortOrder || left.name.localeCompare(right.name));
    this.lanes.set(botId, lanes);
    return lanes;
  }
  lanesOf(botId) {
    return this.lanes.get(botId) ?? [];
  }
  async refreshLink(externalId) {
    try {
      const result = await this.call("channel.seam.readLink", { source: this.source, externalId });
      const botId = asString(result?.botId);
      const sessionId = asString(result?.sessionId);
      const state = { linked: asBoolean(result?.linked) ?? false, muted: asBoolean(result?.muted) ?? false, ...botId ? { botId } : {}, ...sessionId ? { sessionId } : {} };
      this.rememberLink(externalId, state);
      return state;
    } catch (error) {
      this.log(`channel.seam.readLink(${externalId}) failed: ${error instanceof Error ? error.message : String(error)}`);
      return this.links.get(externalId)?.state ?? null;
    }
  }
  linkOf(externalId) {
    return this.links.get(externalId)?.state ?? null;
  }
  isLinkFresh(externalId) {
    const entry = this.links.get(externalId);
    return entry !== void 0 && this.now() - entry.at <= this.linkFreshMs;
  }
  setMuted(externalId, muted) {
    const entry = this.links.get(externalId);
    if (entry) {
      this.rememberLink(externalId, { ...entry.state, muted });
      return;
    }
    this.rememberLink(externalId, { linked: false, muted });
  }
  rememberLink(externalId, state) {
    this.links.delete(externalId);
    this.links.set(externalId, { state, at: this.now() });
    while (this.links.size > this.linkCacheLimit) {
      const oldest = this.links.keys().next().value;
      if (oldest === void 0) {
        break;
      }
      this.links.delete(oldest);
    }
  }
  chatIdOfSession(sessionId) {
    for (const [externalId, entry] of this.links) {
      if (entry.state.linked && entry.state.sessionId === sessionId) {
        return externalId.split(":")[1] ?? null;
      }
    }
    return null;
  }
  async seamStart(input) {
    const result = await this.call("channel.seam.start", { source: this.source, ...input });
    return this.outcomeOf(result);
  }
  async seamSend(input) {
    const result = await this.call("channel.seam.send", { source: this.source, ...input });
    return this.outcomeOf(result);
  }
  async answerPrompt(input) {
    const result = await this.call("channel.seam.answerPrompt", { source: this.source, ...input });
    return this.outcomeOf(result);
  }
  async watch() {
    await this.call("channel.seam.watch", { source: this.source });
  }
  async unwatch() {
    await this.call("channel.seam.unwatch", { source: this.source });
  }
  async leaveLines(input) {
    await this.call("channel.seam.leaveLines", { source: this.source, ...input });
  }
  async readMute(externalId) {
    const result = await this.call("channel.seam.readMute", { source: this.source, externalId });
    const botId = asString(result?.botId);
    return { muted: asBoolean(result?.muted) ?? false, ...botId ? { botId } : {} };
  }
  async listItems(input) {
    const result = await this.call("channel.botItems.list", input);
    return this.rowsOf(result?.items);
  }
  async getItem(itemUid) {
    const result = await this.call("channel.botItems.get", { itemUid });
    const row = asRecord(result?.item);
    return row ? this.rowOf(row) : null;
  }
  async itemEvents(input) {
    const result = await this.call("channel.botItems.events", input);
    const events = [];
    for (const entry of Array.isArray(result?.events) ? result.events : []) {
      const record = asRecord(entry);
      const id = asNumber(record?.id);
      if (!record || id === void 0) {
        continue;
      }
      events.push({ id, kind: asString(record.kind) ?? "unknown", actor: asRecord(record.actor) ?? {}, data: asRecord(record.data) ?? {}, at: asNumber(record.at) ?? 0 });
    }
    return events;
  }
  async itemViews(itemUids) {
    if (itemUids.length === 0) {
      return [];
    }
    const result = await this.call("channel.botItems.views", { itemUids: [...itemUids] });
    return (Array.isArray(result?.items) ? result.items : []).flatMap((entry) => {
      const record = asRecord(entry);
      return record ? [record] : [];
    });
  }
  async addItem(input) {
    const result = await this.call("channel.botItems.add", input);
    const itemUid = asString(result?.itemUid);
    if (!itemUid) {
      throw new Error("channel.botItems.add answered without an item");
    }
    return { itemUid, eventId: asNumber(result?.eventId) ?? null };
  }
  async commentItem(input) {
    const result = await this.call("channel.botItems.comment", input);
    return { eventId: asNumber(result?.eventId) ?? null };
  }
  async storeAttachments(files) {
    const result = await this.call("channel.attachments.store", { files: [...files] });
    return (Array.isArray(result?.paths) ? result.paths : []).filter((path5) => typeof path5 === "string" && path5.length > 0);
  }
  async readAttachment(path5) {
    try {
      const result = await this.call("channel.attachments.read", { path: path5 });
      const bytes = asString(result?.bytes);
      if (!bytes) {
        return null;
      }
      const mimeType = asString(result?.mimeType);
      return { bytes, name: asString(result?.name) ?? "attachment", ...mimeType ? { mimeType } : {} };
    } catch (error) {
      this.log(`channel.attachments.read(${path5}) failed: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }
  outcomeOf(result) {
    const outcome = result?.outcome === "started" || result?.outcome === "queued" ? result.outcome : "refused";
    const reason = asString(result?.reason);
    const sessionId = asString(result?.sessionId);
    return { outcome, ...reason ? { reason } : {}, ...sessionId ? { sessionId } : {} };
  }
  rowsOf(raw) {
    return (Array.isArray(raw) ? raw : []).flatMap((entry) => {
      const record = asRecord(entry);
      return record ? [this.rowOf(record)] : [];
    });
  }
  rowOf(record) {
    const source = asRecord(record.source);
    const kind = asString(source?.kind);
    return { uid: asString(record.uid) ?? "", number: asNumber(record.number) ?? 0, ownerBotId: asString(record.ownerBotId) ?? "", chatId: asString(record.chatId) ?? "", laneId: asString(record.laneId) ?? null, source: { kind: kind === "home" || kind === "chat" || kind === "thread" || kind === "automation" ? kind : "thread", title: asString(source?.title) ?? null }, title: asString(record.title) ?? "", description: asString(record.description) ?? null, doneMeans: asString(record.doneMeans) ?? null, status: asString(record.status) ?? "planned", questionEvent: asNumber(record.questionEvent) ?? null, waitEvent: asNumber(record.waitEvent) ?? null, snoozedUntil: asNumber(record.snoozedUntil) ?? null, lastEventId: asNumber(record.lastEventId) ?? 0, lastActivityAt: asNumber(record.lastActivityAt) ?? 0, createdAt: asNumber(record.createdAt) ?? 0, updatedAt: asNumber(record.updatedAt) ?? 0, closedAt: asNumber(record.closedAt) ?? null };
  }
};
function parseBotFeishuConfig(raw) {
  if (!raw || Object.keys(raw).length === 0) {
    return { kind: "none" };
  }
  const parsed = BotFeishuConfigSchema.safeParse(raw);
  if (parsed.success) {
    return { kind: "valid", config: parsed.data };
  }
  const first = parsed.error.issues[0];
  const path5 = first?.path.join(".") ?? "";
  return { kind: "invalid", raw, error: `bot.localChannels.feishu is not a valid Feishu config${path5 ? ` at ${path5}` : ""}: ${first?.message ?? "invalid value"}` };
}
function engineBotOf(host, members, parsed = parseBotFeishuConfig(host.config)) {
  return { id: host.id, name: host.name, agent: "claude", paused: host.paused, members: members.map((member) => ({ id: member.openId, name: member.name, source: "feishu" })), ...parsed.kind === "valid" ? { feishu: parsed.config } : {} };
}
function configToHostPayload(config) {
  return JSON.parse(JSON.stringify(config));
}
function appIdOf(hostBot) {
  const parsed = parseBotFeishuConfig(hostBot.config);
  return parsed.kind === "valid" ? parsed.config.appId : null;
}
function muteKey(key) {
  return `thread-mute:${key.source}:${key.externalId}`;
}
var HostConversationLinkStore = class {
  host;
  state;
  constructor(host, state) {
    this.host = host;
    this.state = state;
  }
  findLink(key) {
    const state = this.host.linkOf(key.externalId);
    if (!state?.linked || !state.sessionId) {
      return null;
    }
    const link = { source: "feishu", externalId: key.externalId, sessionId: state.sessionId, agent: "claude", paneKey: state.sessionId, createdAt: 0, ...state.botId ? { bot: { kind: "bot", botId: state.botId } } : {}, ...this.isMuted(key) ? { muted: true } : {} };
    return { link, paneKey: state.sessionId };
  }
  readThreadMute(key) {
    if (!this.host.linkOf(key.externalId)) {
      return null;
    }
    return this.isMuted(key) ? { muted: true } : {};
  }
  writeLinkFact(key, fact) {
    if (fact.muted === true) {
      this.setMuted(key, true);
    } else if (fact.muted === void 0 && fact.leaveLine === void 0) {
      this.setMuted(key, false);
    }
    return true;
  }
  setMuted(key, muted) {
    try {
      this.state.setMeta(muteKey(key), muted ? "1" : "0");
    } catch {
    }
    this.host.setMuted(key.externalId, muted);
  }
  isMuted(key) {
    try {
      const overlay = this.state.getMeta(muteKey(key));
      if (overlay === "1") {
        return true;
      }
      if (overlay === "0") {
        return false;
      }
    } catch {
    }
    return this.host.linkOf(key.externalId)?.muted === true;
  }
  chatIdOfSession(sessionId) {
    return this.host.chatIdOfSession(sessionId);
  }
};
function asAskerRecord(asker) {
  if (typeof asker !== "object" || asker === null || Array.isArray(asker)) {
    return void 0;
  }
  return { ...asker };
}
function createHostSeam(input) {
  const listeners = /* @__PURE__ */ new Set();
  let watchRequested = false;
  let answeredWatch = false;
  let unwatchError = null;
  const startWatching = async () => {
    if (watchRequested) {
      return;
    }
    watchRequested = true;
    try {
      await input.host.watch();
      answeredWatch = true;
      unwatchError = null;
    } catch (error) {
      watchRequested = false;
      unwatchError = error instanceof Error ? error.message : String(error);
      input.log?.(`channel.seam.watch failed: ${unwatchError}`);
    }
  };
  return { linkedChat(key) {
    const linked = input.links.findLink(key);
    return linked ? { sessionId: linked.link.sessionId } : null;
  }, async start(_host, key, deliveryId, seamInput) {
    const laneId = seamInput.target.kind === "bot-lane" ? seamInput.target.laneId : void 0;
    const asker = asAskerRecord(seamInput.asker);
    const outcome = await input.host.seamStart({ externalId: key.externalId, deliveryId, botId: seamInput.target.botId, ...laneId !== void 0 ? { laneId } : {}, agent: seamInput.agent, prompt: seamInput.prompt, ...asker ? { asker } : {}, ...seamInput.reply.routeKind ? { routeKind: seamInput.reply.routeKind } : {} });
    await refreshLinked(key);
    return { outcome: outcome.outcome, ...outcome.reason ? { reason: outcome.reason } : {}, ...outcome.sessionId ? { sessionId: outcome.sessionId } : {} };
  }, async send(_host, key, deliveryId, seamInput) {
    const asker = asAskerRecord(seamInput.asker);
    const outcome = await input.host.seamSend({ externalId: key.externalId, deliveryId, text: seamInput.text, ...asker ? { asker } : {}, ...seamInput.reply.routeKind ? { routeKind: seamInput.reply.routeKind } : {} });
    await refreshLinked(key);
    if (outcome.outcome === "refused") {
      return { outcome: "refused", ...outcome.reason ? { reason: outcome.reason } : {} };
    }
    return outcome.outcome === "queued" ? { outcome: "queued" } : { outcome: "sent" };
  }, async answer(_host, key, promptId, answer) {
    const outcome = await input.host.answerPrompt({ externalId: key.externalId, promptId, ..."optionId" in answer ? { optionId: answer.optionId } : { text: answer.text } });
    return { outcome: outcome.outcome === "refused" ? "refused" : "started", ...outcome.reason ? { reason: outcome.reason } : {} };
  }, watch(_host, listener) {
    listeners.add(listener);
    void startWatching();
    let active = true;
    return () => {
      if (!active) {
        return;
      }
      active = false;
      listeners.delete(listener);
      if (listeners.size === 0 && answeredWatch) {
        answeredWatch = false;
        watchRequested = false;
        void input.host.unwatch().catch((error) => {
          input.log?.(`channel.seam.unwatch failed: ${error instanceof Error ? error.message : String(error)}`);
        });
      }
    };
  }, async dispatch(event) {
    if (event.kind !== "snapshot" && event.conversation.source === input.host.source) {
      await refreshLinked(event.conversation);
    }
    for (const listener of listeners) {
      try {
        listener(event);
      } catch (error) {
        input.log?.(`seam listener failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }, async startWatching() {
    if (listeners.size === 0) {
      await startWatching();
    }
  }, async stopWatching() {
    listeners.clear();
    if (answeredWatch) {
      answeredWatch = false;
      watchRequested = false;
      await input.host.unwatch().catch(() => void 0);
    }
  }, listenerCount() {
    return listeners.size;
  } };
  async function refreshLinked(key) {
    if (!input.links.findLink(key)) {
      await input.host.refreshLink(key.externalId);
    }
  }
}
import { mkdir, readFile as readFile2, rename, writeFile } from "node:fs/promises";
import path2 from "node:path";
function sanitizeAppId(appId) {
  return appId.replace(/[^A-Za-z0-9_.-]/g, "_") || "default";
}
var MemberBook = class {
  configDir;
  cache = /* @__PURE__ */ new Map();
  constructor(configDir) {
    this.configDir = configDir;
  }
  filePath(appId) {
    return path2.join(this.configDir, "members", `${sanitizeAppId(appId)}.json`);
  }
  list(appId) {
    return this.cache.get(appId) ?? [];
  }
  async load(appId) {
    try {
      const raw = JSON.parse(await readFile2(this.filePath(appId), "utf8"));
      const members = Array.isArray(raw.members) ? raw.members.filter((member) => typeof member?.openId === "string" && member.openId.length > 0 && typeof member.name === "string") : [];
      this.cache.set(appId, members);
      return members;
    } catch {
      this.cache.set(appId, []);
      return [];
    }
  }
  async merge(appId, members, now = () => Date.now()) {
    const existing = new Map((await this.load(appId)).map((member) => [member.openId, member]));
    let added = 0;
    let updated = 0;
    for (const member of members) {
      if (!member.openId) {
        continue;
      }
      const previous = existing.get(member.openId);
      if (!previous) {
        existing.set(member.openId, { openId: member.openId, name: member.name });
        added += 1;
        continue;
      }
      if (member.name && member.name !== previous.name) {
        existing.set(member.openId, { openId: member.openId, name: member.name });
        updated += 1;
      }
    }
    const merged = [...existing.values()].sort((left, right) => left.name.localeCompare(right.name));
    this.cache.set(appId, merged);
    await this.write(appId, merged, now());
    return { added, updated, total: merged.length };
  }
  async write(appId, members, at) {
    const file = this.filePath(appId);
    await mkdir(path2.dirname(file), { recursive: true });
    const payload = { version: 1, appId, updatedAt: at, chatIds: [], members: [...members] };
    const temp = `${file}.tmp`;
    await writeFile(temp, `${JSON.stringify(payload, null, 2)}
`, "utf8");
    await rename(temp, file);
  }
};
var OPEN_STATUSES = new Set(BOT_ITEM_OPEN_STATUSES);
function recordOfHostItem(row) {
  return { uid: row.uid, number: row.number, ownerBotId: row.ownerBotId, assigneeKind: null, reassignEvent: null, chatId: row.chatId, laneId: row.laneId ?? null, source: row.source, madeBy: null, actsForAccounts: null, title: row.title, description: row.description, doneMeans: row.doneMeans, status: row.status, questionEvent: row.questionEvent, waitEvent: row.waitEvent, closeNote: null, snoozedUntil: row.snoozedUntil, version: 0, lastEventId: row.lastEventId, lastActivityAt: row.lastActivityAt, createdAt: row.createdAt, updatedAt: row.updatedAt, closedAt: row.closedAt };
}
function eventOfHost(row, itemUid) {
  return { id: row.id, itemUid, kind: row.kind, actor: row.actor, data: row.data, createdAt: row.at };
}
function botLaneOfHost(lane) {
  return { id: lane.id, botId: lane.botId, homeOf: "owner", slug: lane.slug, name: lane.name, purpose: "", charterRevision: 0, currentChatId: null, state: lane.state === "archived" ? "archived" : "active", sortOrder: lane.sortOrder, version: 0, createdAt: 0, updatedAt: 0 };
}
function createHostItemsRemote(host, state) {
  const reads = { async get(uid) {
    const row = await host.getItem(uid);
    return row ? recordOfHostItem(row) : null;
  }, async list(query) {
    const openOnly = query.statuses.length === BOT_ITEM_OPEN_STATUSES.length && query.statuses.every((status) => OPEN_STATUSES.has(status));
    const rows = await host.listItems({ botId: query.botId, limit: query.limit, openOnly, ...query.cursor ? { cursor: query.cursor } : {} });
    return { items: rows.map(recordOfHostItem), counts: {} };
  }, async events(itemUid, afterEventId, limit) {
    const rows = await host.itemEvents({ itemUid, afterEventId, limit });
    return rows.map((row) => eventOfHost(row, itemUid));
  }, async links(itemUid) {
    const [view] = await host.itemViews([itemUid]);
    const links = Array.isArray(view?.links) ? view.links : [];
    return links.flatMap((entry) => {
      if (typeof entry !== "object" || entry === null) {
        return [];
      }
      const record = entry;
      const kind = typeof record.kind === "string" ? record.kind : null;
      const ref = typeof record.ref === "string" ? record.ref : null;
      if (!kind || !ref) {
        return [];
      }
      return [{ itemUid, kind, ref, addedEvent: typeof record.addedEvent === "number" ? record.addedEvent : 0 }];
    });
  }, async reportFact(uid) {
    const row = await host.getItem(uid);
    return row ? { item: recordOfHostItem(row), startedIn: null } : null;
  } };
  return createItemTopicsRemote({ items: reads, state });
}
async function hostItemViews(host, items) {
  if (items.length === 0) {
    return [];
  }
  const views = await host.itemViews(items.map((item) => item.uid));
  return views;
}
function inboundImageStore(host) {
  return async (input) => {
    if (input.buffer.length === 0) {
      throw new Error(`the inbound image ${input.fileName} is empty`);
    }
    const [path5] = await host.storeAttachments([{ name: input.fileName, bytes: input.buffer.toString("base64"), ...input.mimeType ? { mimeType: input.mimeType } : {} }]);
    if (!path5) {
      throw new Error("channel.attachments.store answered no path");
    }
    return path5;
  };
}
function commentImageReader(host) {
  return async (image) => {
    const read = await host.readAttachment(image.path);
    if (!read) {
      return null;
    }
    return { buffer: Buffer.from(read.bytes, "base64"), fileName: read.name || image.name };
  };
}
function createLinkPrefetchingTransports(options) {
  const now = options.now ?? (() => Date.now());
  const freshMs = options.freshMs ?? 5e3;
  const lastRefresh = /* @__PURE__ */ new Map();
  const prefetch = async (appId, payload) => {
    const message = parseFeishuInboundMessage(payload, {});
    if (!message) {
      return;
    }
    const isDirect = message.chatType === "p2p";
    const externalIds = /* @__PURE__ */ new Set();
    externalIds.add(buildFeishuExternalId({ appId, chatId: message.chatId, isDirect, ...message.rootId ? { rootId: message.rootId } : {}, messageId: message.messageId }));
    if (!(isDirect && !message.rootId)) {
      externalIds.add(`${appId}:${message.chatId}:dm`);
    }
    for (const externalId of externalIds) {
      const key = `${appId}|${externalId}`;
      const seen = lastRefresh.get(key);
      const at = now();
      if (seen !== void 0 && at - seen < freshMs) {
        continue;
      }
      lastRefresh.set(key, at);
      try {
        await options.refresh(externalId);
      } catch (error) {
        options.log?.(`link prefetch failed for ${externalId}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
    while (lastRefresh.size > 1024) {
      const oldest = lastRefresh.keys().next().value;
      if (oldest === void 0) {
        break;
      }
      lastRefresh.delete(oldest);
    }
  };
  return (params) => {
    const real = options.transports(params);
    const appId = params.appId;
    return { api: real.api, ws: { async connect(handler) {
      await real.ws.connect(async (kind, payload) => {
        if (kind === "im.message.receive_v1") {
          await prefetch(appId, payload);
        }
        return handler(kind, payload);
      });
    }, close: () => real.ws.close() } };
  };
}
var CONVERSATION_HOST = {};
var FeishuPluginRuntime = class {
  host;
  state;
  configDir;
  links;
  seam;
  members;
  channel;
  items;
  now;
  log;
  onStatusChanged;
  pollIntervalMs;
  transports;
  reconcileChain = Promise.resolve();
  timer = null;
  reconcileSoon = null;
  stopped = false;
  lastPublished = "";
  registered = false;
  registeredAccounts = "";
  identityWrites = /* @__PURE__ */ new Set();
  constructor(orca, options = {}) {
    this.now = options.now ?? (() => Date.now());
    this.log = options.log ?? (() => void 0);
    this.onStatusChanged = options.onStatusChanged ?? null;
    this.pollIntervalMs = options.pollIntervalMs ?? 15e3;
    this.configDir = getFeishuConfigDir(options.configDir ?? process.env.ORCA_FEISHU_CONFIG_DIR);
    this.host = new OrcaChannelHost(orca, "feishu", { now: this.now, log: this.log });
    this.state = new FeishuStateStore(path3.join(this.configDir, "state.db"));
    this.links = new HostConversationLinkStore(this.host, this.state);
    this.seam = createHostSeam({ host: this.host, links: this.links, log: this.log });
    this.members = new MemberBook(this.configDir);
    this.items = createHostItemsRemote(this.host, this.state);
    this.transports = options.createTransports ?? defaultFeishuTransports;
    this.channel = new FeishuChannelRuntime({ bots: () => this.engineBots(), botsEnabled: () => true, store: () => this.links, seam: () => this.seam, conversationHost: () => CONVERSATION_HOST, replyJournal: () => null, hostName: () => os2.hostname(), onStatusChanged: () => this.publishStatus(), onBotIdentityDiscovered: (botId, identity) => {
      void this.saveIdentity(botId, identity.botOpenId, identity.botName);
    }, credentialOptions: { baseDir: this.configDir }, createTransports: createLinkPrefetchingTransports({ transports: this.transports, refresh: async (externalId) => {
      await this.host.refreshLink(externalId);
    }, now: this.now, log: this.log }), now: this.now, ...options.outboxRetryMs !== void 0 ? { outboxRetryMs: options.outboxRetryMs } : {}, itemTopics: { itemsStore: () => this.items, itemViews: (records) => hostItemViews(this.host, records), lanes: (botId) => this.host.lanesOf(botId).map(botLaneOfHost), chatRootOf: (sessionId) => this.links.chatIdOfSession(sessionId) ?? sessionId, submitOwnerComment: async (input) => await this.host.commentItem({ botId: input.botId, itemUid: input.itemUid, text: clampText(input.text, 2e5), requestId: clampText(input.requestId, 256), ...input.imagePaths && input.imagePaths.length > 0 ? { imagePaths: [...input.imagePaths].slice(0, 16) } : {}, ...input.questionId ? { questionId: clampText(input.questionId, 128) } : {} }), createItemFromTopic: async (input) => {
      const created = await this.host.addItem({ botId: input.bot.id, laneId: input.laneId, title: clampText(input.title, 200), text: input.initialText.trim() ? clampText(input.initialText, 2e5) : "(image)", requestId: clampText(input.requestId, 256), ...input.imagePaths && input.imagePaths.length > 0 ? { imagePaths: [...input.imagePaths].slice(0, 16) } : {} });
      return { itemUid: created.itemUid };
    }, saveInboundImage: inboundImageStore(this.host), readCommentImage: commentImageReader(this.host) } });
    installLeaveLines({ turnEndsTaken: (events) => {
      for (const event of events) {
        const conversation = event.conversation;
        if (!conversation || conversation.source !== this.host.source) {
          continue;
        }
        if (event.kind !== "reply" && event.kind !== "turn-ended") {
          continue;
        }
        void this.host.leaveLines({ externalId: conversation.externalId, kind: event.kind, ...typeof event.turnId === "number" ? { turnId: event.turnId } : {} }).catch((error) => {
          this.log(`channel.seam.leaveLines failed: ${error instanceof Error ? error.message : String(error)}`);
        });
      }
    } });
  }
  async start() {
    await mkdir2(this.configDir, { recursive: true });
    if (!this.host.available) {
      this.log("this Orca does not implement the channel host API (needs 1.4.304 or newer)");
      return;
    }
    await this.reconcile();
    this.timer = setInterval(() => {
      void this.reconcile().catch(() => void 0);
    }, this.pollIntervalMs);
    this.timer.unref?.();
  }
  engineBots() {
    return this.host.listBots().map((bot) => {
      const appId = appIdOf(bot);
      return engineBotOf(bot, appId ? this.members.list(appId) : []);
    });
  }
  accounts() {
    const accounts = /* @__PURE__ */ new Set();
    for (const bot of this.host.listBots()) {
      const appId = appIdOf(bot);
      if (appId) {
        accounts.add(`feishu:${appId}`);
      }
    }
    return [...accounts];
  }
  async announceIfNeeded() {
    if (this.stopped) {
      return;
    }
    const accounts = this.accounts();
    const key = accounts.join(",");
    if (this.registered && key === this.registeredAccounts) {
      return;
    }
    try {
      const registered = await this.host.register({ accounts, status: this.aggregateStatus() });
      this.registered = true;
      this.registeredAccounts = key;
      this.lastPublished = "";
      this.log(`channel registered: ${registered.displayName} (bots=${registered.botIds.length}, accounts=${accounts.length})`);
    } catch (error) {
      this.registered = false;
      this.log(`channel.register failed (retrying on the next reconcile): ${error instanceof Error ? error.message : String(error)}`);
    }
  }
  scheduleReconcile() {
    if (this.stopped || this.reconcileSoon) {
      return;
    }
    this.reconcileSoon = setTimeout(() => {
      this.reconcileSoon = null;
      void this.reconcile().catch((error) => {
        this.log(`scheduled reconcile failed: ${error instanceof Error ? error.message : String(error)}`);
      });
    }, 500);
    this.reconcileSoon.unref?.();
  }
  reconcile() {
    this.reconcileChain = this.reconcileChain.catch(() => void 0).then(() => this.reconcileNow());
    return this.reconcileChain;
  }
  async reconcileNow() {
    if (this.stopped) {
      return;
    }
    await this.host.refreshBots();
    for (const bot of this.host.listBots()) {
      const appId = appIdOf(bot);
      if (appId) {
        await this.members.load(appId);
      }
      await this.host.refreshLanes(bot.id).catch(() => void 0);
    }
    await this.channel.reconcile();
    for (const bot of this.host.listBots()) {
      await this.statusSummary(bot.id).catch(() => null);
    }
    await this.announceIfNeeded();
    await this.publishStatus();
  }
  aggregateStatus() {
    const summaries = this.host.listBots().map((bot) => this.host.summaryOf(bot.id)).filter((summary) => summary !== null);
    if (summaries.length === 0) {
      return { configured: false, enabled: false, connected: false, state: "disconnected", badgeText: "Disconnected", subtitle: "Configure Feishu for a Bot to connect.", needsOwner: true };
    }
    const connected = summaries.filter((summary) => summary.connected);
    const configured = summaries.filter((summary) => summary.configured);
    const failed = summaries.find((summary) => summary.lastError);
    if (connected.length > 0) {
      return { configured: true, enabled: true, connected: true, state: "connected", badgeText: connected.length === 1 ? "Connected" : `Connected (${connected.length})`, subtitle: connected[0]?.subtitle ?? "Feishu is connected." };
    }
    if (configured.length > 0) {
      return { configured: true, enabled: configured.some((summary) => summary.enabled), connected: false, state: configured[0]?.state ?? "ready", badgeText: "Ready", ...configured[0]?.subtitle ? { subtitle: configured[0].subtitle } : {}, ...failed?.lastError ? { lastError: failed.lastError } : {} };
    }
    return { configured: false, enabled: false, connected: false, state: "disconnected", badgeText: "Disconnected", subtitle: "Configure Feishu for a Bot to connect.", needsOwner: true };
  }
  async publishStatus() {
    if (this.stopped) {
      return;
    }
    const summary = this.aggregateStatus();
    const serialized = JSON.stringify(summary);
    if (serialized !== this.lastPublished) {
      this.lastPublished = serialized;
      this.onStatusChanged?.(summary);
      if (!this.registered) {
        return;
      }
      try {
        await this.host.statusChanged(summary);
      } catch (error) {
        this.log(`channel.statusChanged failed: ${error instanceof Error ? error.message : String(error)}`);
      }
    }
  }
  async status(botId) {
    return await this.channel.status(botId);
  }
  async statusSummary(botId) {
    const bot = this.host.findBot(botId);
    if (!bot) {
      return null;
    }
    const parsed = parseBotFeishuConfig(bot.config);
    if (parsed.kind !== "valid") {
      const summary2 = { configured: false, enabled: false, connected: false, state: "disconnected", badgeText: "Set up", subtitle: "No Feishu app is connected to this Bot yet.", needsOwner: true, ...parsed.kind === "invalid" ? { lastError: clampText(parsed.error, 2e3) } : {} };
      this.host.rememberSummary(botId, summary2);
      return summary2;
    }
    const engineBot = this.engineBots().find((entry) => entry.id === botId);
    const status = engineBot ? await this.channel.botStatus(engineBot) : await this.channel.botStatus(engineBotOf(bot, []));
    const summary = summaryOfStatus(status);
    this.host.rememberSummary(botId, summary);
    return summary;
  }
  async botStatus(botId) {
    const engineBot = this.engineBots().find((entry) => entry.id === botId);
    if (!engineBot) {
      return null;
    }
    return await this.channel.botStatus(engineBot);
  }
  async testCredentials(input) {
    return await this.channel.testCredentials(input);
  }
  async syncOpenItems(botId) {
    return await this.channel.syncOpenItemsForBot(botId);
  }
  apiTransportFor(botId) {
    return this.channel.getApiTransport(botId);
  }
  async storedSecret(appId) {
    try {
      return await readFeishuSecret(appId, { baseDir: this.configDir });
    } catch (error) {
      this.log(`cannot read the stored App Secret for ${appId}: ${error instanceof Error ? error.message : String(error)}`);
      return null;
    }
  }
  createApi(appId, appSecret, brand) {
    return this.transports({ appId, appSecret, brand }).api;
  }
  sendReply(input) {
    return this.channel.sendReply(input);
  }
  act(input) {
    return this.channel.act(input);
  }
  react(input) {
    return this.channel.react(input);
  }
  downloadAskerImage(input, signal) {
    return this.channel.downloadAskerImage(input, signal);
  }
  threadKeyOfRef(messageRef) {
    const parsed = messageRef ? parseFeishuRef(messageRef) : null;
    const rootId = parsed?.rootId ?? parsed?.messageId;
    if (!parsed || !rootId) {
      return null;
    }
    return `${parsed.appId}:${parsed.chatId}:${rootId}`;
  }
  wakingMessageRef(conversation) {
    const parsed = parseFeishuExternalId(conversation.externalId);
    if (!parsed || parsed.isDmHome) {
      return null;
    }
    return formatFeishuRef({ appId: parsed.appId, chatId: parsed.chatId, rootId: parsed.topicKey, messageId: parsed.topicKey });
  }
  canLeaveThread(key) {
    return key.source === this.host.source && isFeishuThreadExternalId(key.externalId);
  }
  async onThreadMuteChanged(key, muted) {
    this.links.setMuted(key, muted);
    this.channel.onThreadMuteChanged(key, muted);
    await this.host.refreshLink(key.externalId).catch(() => void 0);
  }
  onItemsChanged(items) {
    this.channel.onItemsChanged(items);
  }
  async drainReplies() {
    await this.channel.drainReplies();
  }
  async dispatchSeamEvent(event) {
    await this.seam.dispatch(event);
  }
  async releaseLeaveLine(conversation) {
    await this.host.leaveLines({ externalId: conversation.externalId, kind: "reply" }).catch(() => void 0);
  }
  async stop() {
    if (this.stopped) {
      return;
    }
    this.stopped = true;
    if (this.timer) {
      clearInterval(this.timer);
      this.timer = null;
    }
    if (this.reconcileSoon) {
      clearTimeout(this.reconcileSoon);
      this.reconcileSoon = null;
    }
    installLeaveLines(null);
    await this.seam.stopWatching().catch(() => void 0);
    await this.channel.stop().catch(() => void 0);
    try {
      this.state.close();
    } catch {
    }
  }
  async saveBotConfig(botId, config, options = {}) {
    const next = BotFeishuConfigSchema.parse(config);
    await this.host.saveConfig(botId, configToHostPayload(next));
    await upsertFeishuAppMetadata({ appId: next.appId, brand: next.brand, botId, ...next.botOpenId ? { botOpenId: next.botOpenId } : {}, ...next.botName ? { botName: next.botName } : {}, directMessages: next.directMessages, otherChats: next.otherChats, activeTopicHours: next.activeTopicHours, allowProactiveWrites: next.allowProactiveWrites, readOnlyMode: next.readOnlyMode, ownerOpenIds: next.ownerOpenIds, allowedBots: next.allowedBotIds }, this.configDir).catch((error) => {
      this.log(`could not mirror Feishu app metadata: ${error instanceof Error ? error.message : String(error)}`);
    });
    if (options.reconcile !== false) {
      await this.reconcile();
    }
  }
  async saveIdentity(botId, botOpenId, botName) {
    const bot = this.host.findBot(botId);
    const parsed = bot ? parseBotFeishuConfig(bot.config) : { kind: "none" };
    if (parsed.kind !== "valid") {
      return;
    }
    if (parsed.config.botOpenId === botOpenId && parsed.config.botName === botName) {
      return;
    }
    if (this.identityWrites.has(botId)) {
      return;
    }
    this.identityWrites.add(botId);
    try {
      await this.saveBotConfig(botId, BotFeishuConfigSchema.parse({ ...parsed.config, botOpenId, botName }), { reconcile: false });
    } finally {
      this.identityWrites.delete(botId);
    }
  }
  membersBook() {
    return this.members;
  }
  linkStore() {
    return this.links;
  }
};
function clampText(value, max) {
  return value.length <= max ? value : `${value.slice(0, Math.max(0, max - 1))}…`;
}
function summaryOfStatus(status) {
  return { configured: status.configured, enabled: status.enabled, connected: status.connected, state: clampText(status.state, 32), badgeText: status.connected ? "Connected" : status.enabled ? "Ready" : "Off", subtitle: clampText(status.botName ? `${status.botName}${status.appId ? ` (${status.appId})` : ""}` : status.appId ?? "Feishu", 200), ...status.ownerOpenIds && status.ownerOpenIds.length > 0 ? {} : { needsOwner: true }, ...status.lastError ? { lastError: clampText(status.lastError, 2e3) } : {} };
}
function asRecord2(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : null;
}
function asString2(value) {
  return typeof value === "string" && value.trim() ? value.trim() : void 0;
}
function asBoolean2(value) {
  return typeof value === "boolean" ? value : void 0;
}
function asNumber2(value) {
  return typeof value === "number" && Number.isFinite(value) ? value : void 0;
}
function errorMessage(error) {
  return error instanceof Error ? error.message : String(error);
}
var PATCH_KEYS = ["enabled", "directMessages", "chats", "otherChats", "activeTopicHours", "allowProactiveWrites", "readOnlyMode", "ownerOpenIds", "allowedBotIds", "ackEmoji"];
function ensureItemTopicsChat(config, itemTopics) {
  const chatId = itemTopics?.enabled ? itemTopics.chatId : void 0;
  if (!chatId || config.chats.some((rule) => rule.chatId === chatId)) {
    return [...config.chats];
  }
  return [...config.chats, FeishuChatRuleSchema.parse({ chatId, ...itemTopics?.chatName ? { name: itemTopics.chatName } : {}, listen: "all" })];
}
function applySettingsPatch(prev, patch) {
  const merged = { ...prev };
  for (const key of PATCH_KEYS) {
    if (key in patch) {
      merged[key] = patch[key];
    }
  }
  if ("defaultInboundLaneId" in patch) {
    const laneId = asString2(patch.defaultInboundLaneId);
    if (laneId) {
      merged.defaultInboundLaneId = laneId;
    } else {
      delete merged.defaultInboundLaneId;
    }
  }
  if ("itemTopics" in patch) {
    const itemTopics = asRecord2(patch.itemTopics);
    if (itemTopics) {
      merged.itemTopics = itemTopics;
    } else {
      delete merged.itemTopics;
    }
  }
  const parsed = BotFeishuConfigSchema.parse(merged);
  const chats = ensureItemTopicsChat(parsed, parsed.itemTopics);
  return BotFeishuConfigSchema.parse({ ...parsed, chats });
}
async function resolveApi(deps, botId) {
  const live = deps.runtime.apiTransportFor(botId);
  if (live) {
    return { api: live, knownSecrets: [] };
  }
  const bot = deps.runtime.host.findBot(botId);
  const status = bot ? await deps.runtime.botStatus(botId) : null;
  const appId = status?.appId;
  if (!bot || !appId) {
    return { error: "Feishu is not configured for this bot." };
  }
  const secret = await deps.runtime.storedSecret(appId);
  if (!secret) {
    return { error: "No Feishu App Secret is readable on this computer. Save it again in the Feishu settings panel." };
  }
  return { api: deps.runtime.createApi(appId, secret, status.brand ?? "feishu"), knownSecrets: [secret] };
}
async function listChats(deps, botId, params) {
  const config = await configOf(deps, botId);
  if (!config) {
    return { ok: false, error: "Feishu is not configured for this bot." };
  }
  const resolved = await resolveApi(deps, botId);
  if ("error" in resolved) {
    return { ok: false, error: resolved.error };
  }
  try {
    const pageToken = asString2(params.pageToken);
    const listed = await resolved.api.listChats({ pageSize: asNumber2(params.pageSize) ?? 100, ...pageToken ? { pageToken } : {} });
    const rules = new Map(config.chats.map((rule) => [rule.chatId, rule]));
    const chats = listed.items.map((item) => {
      const rule = rules.get(item.chatId);
      return { chatId: item.chatId, name: item.name || rule?.name || item.chatId, ...item.description ? { description: item.description } : {}, ...item.chatMode ? { chatMode: item.chatMode } : {}, ...item.ownerId ? { ownerId: item.ownerId } : {}, whitelisted: Boolean(rule), ...rule ? { listen: rule.listen } : {}, ...rule?.allowProactiveWrites !== void 0 ? { allowProactiveWrites: rule.allowProactiveWrites } : {} };
    });
    return { ok: true, chats, hasMore: listed.hasMore, ...listed.pageToken ? { pageToken: listed.pageToken } : {} };
  } catch (error) {
    return { ok: false, error: redactFeishuSecrets(errorMessage(error), resolved.knownSecrets) };
  }
}
async function syncChatMembers(deps, botId, params) {
  const chatId = asString2(params.chatId);
  const bot = deps.runtime.host.findBot(botId);
  const status = bot ? await deps.runtime.botStatus(botId) : null;
  if (!bot || !status?.configured) {
    return { ok: false, error: "Feishu is not configured for this bot." };
  }
  if (!chatId) {
    return { ok: false, error: "Pick a whitelisted chat first." };
  }
  const resolved = await resolveApi(deps, botId);
  if ("error" in resolved) {
    return { ok: false, error: resolved.error };
  }
  const selfIds = new Set([status.appId, status.botOpenId].filter((id) => typeof id === "string"));
  try {
    const fetched = /* @__PURE__ */ new Map();
    let pageToken;
    let skippedSelf = 0;
    for (let page = 0; page < 10; page += 1) {
      const res = await resolved.api.listChatMembers(chatId, { pageSize: 100, ...pageToken ? { pageToken } : {} });
      for (const member of res.items) {
        if (!member.openId) {
          continue;
        }
        if (selfIds.has(member.openId)) {
          skippedSelf += 1;
          continue;
        }
        if (!fetched.has(member.openId) || member.name && !fetched.get(member.openId)) {
          fetched.set(member.openId, member.name || member.openId);
        }
      }
      if (!res.hasMore || !res.pageToken) {
        break;
      }
      pageToken = res.pageToken;
    }
    const appId = status.appId;
    if (!appId) {
      return { ok: false, error: "Feishu is not configured for this bot." };
    }
    const merged = await deps.runtime.membersBook().merge(appId, [...fetched].map(([openId, name]) => ({ openId, name })));
    return { ok: true, chatId, added: merged.added, updated: merged.updated, skippedSelf, totalFeishuMembers: merged.total };
  } catch (error) {
    return { ok: false, error: redactFeishuSecrets(errorMessage(error), resolved.knownSecrets) };
  }
}
async function configOf(deps, botId) {
  const status = await deps.runtime.botStatus(botId);
  if (!status?.configured) {
    return null;
  }
  const bot = deps.runtime.host.findBot(botId);
  if (!bot) {
    return null;
  }
  const parsed = BotFeishuConfigSchema.safeParse(bot.config);
  return parsed.success ? parsed.data : null;
}
async function connect(deps, botId, params) {
  const bot = deps.runtime.host.findBot(botId);
  if (!bot) {
    return { ok: false, error: `No Bot named ${botId}.` };
  }
  const prev = await configOf(deps, botId);
  const appId = asString2(params.appId) ?? prev?.appId;
  if (!appId) {
    return { ok: false, error: "This Bot has no Feishu app yet. Open the Feishu settings panel to add its App ID.", needsSetup: true };
  }
  const brand = asString2(params.brand) ?? prev?.brand ?? "feishu";
  const appSecret = asString2(params.appSecret);
  if (!appSecret && !await hasFeishuSecret(appId, deps.runtime.configDir)) {
    return { ok: false, error: `No encrypted Feishu App Secret is stored for ${appId}. Add the secret in the Feishu settings panel.`, needsSetup: true };
  }
  let botOpenId = prev?.appId === appId ? prev.botOpenId : void 0;
  let botName = prev?.appId === appId ? prev.botName : void 0;
  if (params.verify !== false) {
    const tested = await deps.runtime.testCredentials({ appId, ...appSecret ? { appSecret } : {}, brand });
    if (!tested.ok) {
      return { ok: false, error: tested.error ?? "Feishu credential check failed." };
    }
    botOpenId = tested.botOpenId ?? botOpenId;
    botName = tested.botName ?? botName;
  }
  if (appSecret) {
    await saveFeishuSecret(appId, appSecret, { baseDir: deps.runtime.configDir });
  }
  const next = BotFeishuConfigSchema.parse({ ...prev ?? {}, appId, brand, enabled: asBoolean2(params.enabled) ?? prev?.enabled ?? true, ...botOpenId ? { botOpenId } : {}, ...botName ? { botName } : {} });
  await deps.runtime.saveBotConfig(botId, next);
  const status = await deps.runtime.botStatus(botId);
  return { ok: true, status };
}
async function disconnect(deps, botId, params) {
  const prev = await configOf(deps, botId);
  if (!prev) {
    return { ok: true };
  }
  const next = BotFeishuConfigSchema.parse({ ...prev, enabled: false, directMessages: false, chats: [], ...prev.itemTopics ? { itemTopics: { ...prev.itemTopics, enabled: false } } : {} });
  await deps.runtime.saveBotConfig(botId, next);
  if (params.deleteSecret === true) {
    await deleteFeishuSecret(prev.appId, deps.runtime.configDir).catch(() => void 0);
  }
  return { ok: true };
}
async function updateConfig(deps, botId, params) {
  const prev = await configOf(deps, botId);
  if (!prev) {
    return { ok: false, error: "Connect a Feishu app before updating its settings." };
  }
  const next = applySettingsPatch(prev, params);
  await deps.runtime.saveBotConfig(botId, next);
  const status = await deps.runtime.botStatus(botId);
  return { ok: true, status };
}
async function runSettingsAction(deps, input) {
  const botId = input.botId;
  const params = input.params ?? {};
  try {
    switch (input.action) {
      case "status": {
        const status = await deps.runtime.botStatus(botId);
        return { ok: status !== null, status };
      }
      case "test": {
        const bot = deps.runtime.host.findBot(botId);
        const status = bot ? await deps.runtime.botStatus(botId) : null;
        const appId = asString2(params.appId) ?? status?.appId;
        if (!appId) {
          return { ok: false, error: "Missing Feishu App ID." };
        }
        const appSecret = asString2(params.appSecret);
        return await deps.runtime.testCredentials({ appId, ...appSecret ? { appSecret } : {}, brand: asString2(params.brand) ?? status?.brand ?? "feishu" });
      }
      case "connect":
        return await connect(deps, botId, params);
      case "disconnect":
        return await disconnect(deps, botId, params);
      case "listChats":
        return await listChats(deps, botId, params);
      case "updateConfig":
        return await updateConfig(deps, botId, params);
      case "syncChatMembers":
        return await syncChatMembers(deps, botId, params);
      case "itemTopics.syncOpen": {
        const result = await deps.runtime.syncOpenItems(botId);
        return result;
      }
      default:
        return { ok: false, error: `Unknown channel setting: ${input.action}` };
    }
  } catch (error) {
    deps.log?.(`settings action ${input.action} failed: ${errorMessage(error)}`);
    return { ok: false, error: redactFeishuSecrets(errorMessage(error)) };
  }
}
function asRecord3(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : null;
}
function asString3(value) {
  return typeof value === "string" && value ? value : void 0;
}
function conversationOf(value) {
  const record = asRecord3(value);
  const externalId = asString3(record?.externalId);
  if (!record || !externalId) {
    return null;
  }
  return { source: "feishu", externalId };
}
function filesOf(value) {
  if (!Array.isArray(value)) {
    return void 0;
  }
  const files = [];
  for (const entry of value) {
    const record = asRecord3(entry);
    const name = asString3(record?.name);
    if (!record || !name) {
      continue;
    }
    const raw = record.bytes;
    let bytes = null;
    if (raw instanceof Uint8Array) {
      bytes = Buffer.from(raw);
    } else if (typeof raw === "string") {
      bytes = Buffer.from(raw, "base64");
    } else if (Array.isArray(raw) && raw.every((part) => typeof part === "number")) {
      bytes = Buffer.from(raw);
    }
    if (!bytes) {
      continue;
    }
    const mimeType = asString3(record.mimeType);
    files.push({ name, bytes, ...mimeType ? { mimeType } : {} });
  }
  return files.length > 0 ? files : void 0;
}
function registerChannelHandlers(orca, runtime) {
  if (!orca.channels) {
    return [];
  }
  const registered = [];
  const settings = { runtime, log: (message) => orca.log?.(message) };
  const handle = (method, handler) => {
    registered.push(orca.channels.handle(method, async (raw, context) => {
      const params = asRecord3(raw) ?? {};
      return await handler(params, context.signal);
    }));
  };
  handle("status", async (params) => await runtime.status(asString3(params.botId)));
  handle("statusSummary", async (params) => {
    const botId = asString3(params.botId);
    return botId ? await runtime.statusSummary(botId) : null;
  });
  handle("sendReply", async (params) => {
    const conversation = conversationOf(params.conversation);
    const replyId = asString3(params.replyId);
    const text = typeof params.text === "string" ? params.text : "";
    if (!conversation || !replyId) {
      return { ok: false, error: "a reply needs a conversation and a replyId", status: null, permanent: true };
    }
    const files = filesOf(params.files);
    const choices = Array.isArray(params.choices) ? params.choices.filter((choice) => typeof choice === "string") : [];
    const turnFor = typeof params.turnFor === "string" ? params.turnFor : void 0;
    const answerDeliveryId = asString3(params.answerDeliveryId);
    const card = asRecord3(params.card);
    const nativeCard = asRecord3(params.nativeCard);
    const feishuCard = asRecord3(params.feishuCard);
    const input = { conversation, replyId, turnId: typeof params.turnId === "number" ? params.turnId : 0, text, ...turnFor ? { turnFor } : {}, ...answerDeliveryId ? { answerDeliveryId } : {}, ...choices.length > 0 ? { choices } : {}, ...files ? { files } : {}, ...params.proactive === true ? { proactive: true } : {}, ...card ? { card } : {}, ...nativeCard ? { nativeCard } : {}, ...feishuCard ? { feishuCard } : {} };
    return await runtime.sendReply(input);
  });
  handle("act", async (params) => {
    const botId = asString3(params.botId);
    const verb = asString3(params.verb);
    if (!botId || !verb) {
      return { ok: false, refusal: "connector_refused", message: "act needs botId and verb" };
    }
    const conversation = conversationOf(params.conversation);
    const ref = asString3(params.ref);
    const turnFor = typeof params.turnFor === "string" ? params.turnFor : void 0;
    const input = { botId, verb, args: asRecord3(params.args) ?? {}, ...ref ? { ref } : {}, ...conversation ? { conversation } : {}, ...typeof params.turnId === "number" ? { turnId: params.turnId } : {}, ...turnFor ? { turnFor } : {} };
    return await runtime.act(input);
  });
  handle("react", async (params) => {
    const botId = asString3(params.botId);
    const ref = asString3(params.ref);
    const emoji = asString3(params.emoji);
    if (!botId || !ref || !emoji) {
      return { ok: false, error: "react needs botId, ref and emoji" };
    }
    const input = { botId, ref, emoji, ...params.remove === true ? { remove: true } : {} };
    return await runtime.react(input);
  });
  handle("downloadAskerImage", async (params, signal) => {
    const botId = asString3(params.botId);
    const ref = asString3(params.ref);
    const fileId = asString3(params.fileId);
    const conversation = conversationOf(params.conversation);
    if (!botId || !ref || !fileId || !conversation) {
      return null;
    }
    return await runtime.downloadAskerImage({ botId, ref, fileId, conversation }, signal);
  });
  handle("threadKeyOfRef", (params) => runtime.threadKeyOfRef(asString3(params.messageRef)));
  handle("wakingMessageRef", (params) => {
    const conversation = conversationOf(params.conversation);
    return conversation ? runtime.wakingMessageRef(conversation) : null;
  });
  handle("canLeaveThread", (params) => {
    const conversation = conversationOf(params.conversation);
    return conversation ? runtime.canLeaveThread(conversation) : false;
  });
  handle("threadMuteChanged", async (params) => {
    const conversation = conversationOf(params.conversation);
    if (conversation) {
      await runtime.onThreadMuteChanged(conversation, params.muted === true);
    }
    return { ok: true };
  });
  handle("settingsInvoke", async (params) => {
    const botId = asString3(params.botId);
    const action = asString3(params.action);
    if (!botId || !action) {
      return { ok: false, error: "a settings action needs a Bot and an action" };
    }
    return await runSettingsAction(settings, { botId, action, params: asRecord3(params.params) ?? {} });
  });
  handle("botsChanged", () => {
    runtime.scheduleReconcile();
    return { ok: true };
  });
  handle("itemsChanged", (params) => {
    const items = Array.isArray(params) ? params : Array.isArray(params.items) ? params.items : [];
    const changed = items.flatMap((entry) => {
      const record = asRecord3(entry);
      const uid = asString3(record?.uid);
      if (!record || !uid) {
        return [];
      }
      const ownerBotId = asString3(record.ownerBotId) ?? "";
      return [{ uid, ownerBotId }];
    });
    if (changed.length > 0) {
      runtime.onItemsChanged(changed);
    }
    return { ok: true };
  });
  handle("drainReplies", async () => {
    await runtime.drainReplies();
    return { ok: true };
  });
  handle("seamEvent", async (params) => {
    const event = params;
    if (typeof event === "object" && event !== null && "kind" in event) {
      await runtime.dispatchSeamEvent(event);
    }
    return { ok: true };
  });
  handle("outboxSettled", async (params) => {
    const conversation = conversationOf(params);
    if (conversation) {
      await runtime.releaseLeaveLine(conversation);
    }
    return { ok: true };
  });
  handle("stop", async () => {
    await runtime.stop();
    return { ok: true };
  });
  return registered;
}
function asRecord4(value) {
  return typeof value === "object" && value !== null && !Array.isArray(value) ? value : null;
}
function asString4(value) {
  return typeof value === "string" && value.trim() ? value.trim() : void 0;
}
function errorMessage2(error) {
  return error instanceof Error ? error.message : String(error);
}
function publicStatus(status) {
  if (!status) {
    return null;
  }
  return { configured: status.configured, enabled: status.enabled, connected: status.connected, wsConnected: status.wsConnected, state: status.state, appId: status.appId ?? null, brand: status.brand ?? null, botOpenId: status.botOpenId ?? null, botName: status.botName ?? null, hasSecret: status.hasSecret, encryptedStorage: status.encryptedStorage, whitelistedChats: status.whitelistedChats, chats: status.chats, directMessages: status.directMessages, otherChats: status.otherChats, activeTopicHours: status.activeTopicHours, allowProactiveWrites: status.allowProactiveWrites, readOnlyMode: status.readOnlyMode, ackEmoji: status.ackEmoji ?? null, ownerOpenIds: status.ownerOpenIds ?? [], defaultInboundLaneId: status.defaultInboundLaneId ?? null, itemTopics: status.itemTopics ?? null, recentSenders: (status.recentSenders ?? []).slice(0, BOT_FEISHU_MAX_RECENT_SENDERS), lastEventAt: status.lastEventAt ?? null, lastError: status.lastError ?? null };
}
async function handlePanelRequest(deps, name, rawInput) {
  const input = asRecord4(rawInput) ?? {};
  const botId = asString4(input.botId);
  const runtime = deps.runtime;
  try {
    switch (name) {
      case "feishu.snapshot": {
        const bots = [];
        for (const bot of runtime.host.listBots()) {
          const status = await runtime.botStatus(bot.id);
          const appId = status?.appId;
          bots.push({ id: bot.id, name: bot.name, paused: bot.paused, status: publicStatus(status), lanes: runtime.host.lanesOf(bot.id).map((lane) => ({ id: lane.id, name: lane.name, slug: lane.slug, state: lane.state })), members: appId ? runtime.membersBook().list(appId) : [] });
        }
        return { ok: true, source: "feishu", bots, constants: { brands: FEISHU_BRANDS, listenModes: FEISHU_CHAT_LISTEN_MODES, otherChatsPolicies: FEISHU_OTHER_CHATS_POLICIES, ackEmojiPresets: FEISHU_ACK_EMOJI_PRESETS, newTopicModes: FEISHU_ITEM_TOPIC_NEW_THREAD_MODES }, limits: { maxChats: BOT_FEISHU_MAX_CHATS, maxOpenIds: BOT_FEISHU_MAX_OPEN_IDS } };
      }
      case "feishu.save": {
        if (!botId) {
          return { ok: false, error: "Pick a Bot first." };
        }
        return await runSettingsAction(deps, { botId, action: "updateConfig", params: asRecord4(input.patch) ?? {} });
      }
      case "feishu.connect": {
        if (!botId) {
          return { ok: false, error: "Pick a Bot first." };
        }
        return await runSettingsAction(deps, { botId, action: "connect", params: { ...asString4(input.appId) ? { appId: asString4(input.appId) } : {}, ...asString4(input.appSecret) ? { appSecret: asString4(input.appSecret) } : {}, ...asString4(input.brand) ? { brand: asString4(input.brand) } : {}, ...typeof input.enabled === "boolean" ? { enabled: input.enabled } : {}, ...input.verify === false ? { verify: false } : {} } });
      }
      case "feishu.disconnect": {
        if (!botId) {
          return { ok: false, error: "Pick a Bot first." };
        }
        return await runSettingsAction(deps, { botId, action: "disconnect", params: { ...input.deleteSecret === true ? { deleteSecret: true } : {} } });
      }
      case "feishu.test": {
        if (!botId) {
          return { ok: false, error: "Pick a Bot first." };
        }
        return await runSettingsAction(deps, { botId, action: "test", params: { ...asString4(input.appId) ? { appId: asString4(input.appId) } : {}, ...asString4(input.appSecret) ? { appSecret: asString4(input.appSecret) } : {}, ...asString4(input.brand) ? { brand: asString4(input.brand) } : {} } });
      }
      case "feishu.listChats": {
        if (!botId) {
          return { ok: false, error: "Pick a Bot first." };
        }
        return await runSettingsAction(deps, { botId, action: "listChats", params: { ...asString4(input.pageToken) ? { pageToken: asString4(input.pageToken) } : {} } });
      }
      case "feishu.syncChatMembers": {
        if (!botId) {
          return { ok: false, error: "Pick a Bot first." };
        }
        const chatId = asString4(input.chatId);
        if (!chatId) {
          return { ok: false, error: "Pick a whitelisted chat first." };
        }
        return await runSettingsAction(deps, { botId, action: "syncChatMembers", params: { chatId } });
      }
      case "feishu.syncOpenItems": {
        if (!botId) {
          return { ok: false, error: "Pick a Bot first." };
        }
        return await runSettingsAction(deps, { botId, action: "itemTopics.syncOpen", params: {} });
      }
      default:
        return { ok: false, error: `Unknown panel request: ${name}` };
    }
  } catch (error) {
    deps.log?.(`panel request ${name} failed: ${errorMessage2(error)}`);
    return { ok: false, error: errorMessage2(error) };
  }
}
function registerPanelRequests(orca, runtime) {
  if (!orca.panels) {
    return [];
  }
  const deps = { runtime, log: (message) => orca.log?.(message) };
  const registered = [];
  for (const name of ["feishu.snapshot", "feishu.save", "feishu.connect", "feishu.disconnect", "feishu.test", "feishu.listChats", "feishu.syncChatMembers", "feishu.syncOpenItems"]) {
    registered.push(orca.panels.handle(name, async (input) => await handlePanelRequest(deps, name, input)));
  }
  return registered;
}
var activeHandle = null;
async function loadStagedRuntime(pluginRootDir = fileURLToPath(new URL("..", import.meta.url))) {
  try {
    const raw = await readFile3(path4.join(pluginRootDir, "staged-runtime.json"), "utf8");
    const parsed = JSON.parse(raw);
    const nodePath = typeof parsed.nodePath === "string" && parsed.nodePath.trim() ? parsed.nodePath.trim() : void 0;
    const cliScript = typeof parsed.cliScript === "string" && parsed.cliScript.trim() ? path4.resolve(pluginRootDir, parsed.cliScript.trim()) : void 0;
    const mcpScript = typeof parsed.mcpScript === "string" && parsed.mcpScript.trim() ? path4.resolve(pluginRootDir, parsed.mcpScript.trim()) : void 0;
    if (!nodePath && !cliScript && !mcpScript) {
      return null;
    }
    return { ...nodePath ? { nodePath } : {}, ...cliScript ? { cliScript } : {}, ...mcpScript ? { mcpScript } : {} };
  } catch {
    return null;
  }
}
function splitSimpleCommandTokens(input) {
  const tokens = [];
  const re = /"([^"]+)"|'([^']+)'|(\S+)/g;
  let match;
  while ((match = re.exec(input)) !== null) {
    tokens.push(match[1] ?? match[2] ?? match[3] ?? "");
  }
  return tokens.filter(Boolean);
}
function resolveDoctorInvocation(input) {
  const doctorArgs = ["doctor", "--json", ...input.appId ? ["--app", input.appId] : []];
  const configured = input.cliCommand?.trim() ?? "";
  const staged = input.stagedRuntime ?? null;
  const execPath = input.execPath ?? process.execPath;
  const platform = input.platform ?? process.platform;
  if ((!configured || configured === "feishu-conn") && staged?.cliScript) {
    return { command: staged.nodePath || execPath, args: [staged.cliScript, ...doctorArgs], useShell: false };
  }
  if (configured && /\.(?:m?js|cjs)$/i.test(configured) && !/\s/.test(configured)) {
    return { command: staged?.nodePath || execPath, args: [configured, ...doctorArgs], useShell: false };
  }
  if (configured) {
    const tokens = splitSimpleCommandTokens(configured);
    if (tokens.length >= 2) {
      const [exe, ...prefixArgs] = tokens;
      return { command: exe === "node" ? staged?.nodePath || execPath : exe, args: [...prefixArgs, ...doctorArgs], useShell: false };
    }
    if (tokens.length === 1) {
      return { command: tokens[0], args: doctorArgs, useShell: platform === "win32" && !path4.isAbsolute(tokens[0]) };
    }
  }
  return { command: "feishu-conn", args: doctorArgs, useShell: platform === "win32" };
}
function defaultRunDoctor(cliCommand, appId, stagedRuntime) {
  const invocation = resolveDoctorInvocation({ cliCommand, appId, stagedRuntime });
  return new Promise((resolve) => {
    const child = spawn(invocation.command, [...invocation.args], { stdio: ["ignore", "pipe", "pipe"], windowsHide: true, shell: invocation.useShell });
    let stdout = "";
    let stderr = "";
    child.stdout.setEncoding("utf8");
    child.stderr.setEncoding("utf8");
    child.stdout.on("data", (chunk) => {
      stdout += chunk;
    });
    child.stderr.on("data", (chunk) => {
      stderr += chunk;
    });
    child.on("error", (error) => {
      resolve({ exitCode: 20, summary: `Failed to execute "${invocation.command}": ${error.message}` });
    });
    child.on("close", (code) => {
      const exitCode = typeof code === "number" ? code : 20;
      try {
        const parsed = JSON.parse(stdout);
        if (parsed.status === "ready") {
          resolve({ exitCode, summary: `Feishu Ready (${parsed.connectivity?.appName ?? "bot"}, openId=${parsed.connectivity?.botOpenId ?? "-"})` });
          return;
        }
        resolve({ exitCode, summary: parsed.error ? `Feishu doctor (${exitCode}): ${parsed.error}` : `Feishu doctor status=${parsed.status ?? "unknown"} (exit ${exitCode})` });
      } catch {
        resolve({ exitCode, summary: (stderr || stdout || `exit ${exitCode}`).trim().slice(0, 200) });
      }
    });
  });
}
async function notify(orca, title, body, tone = "info") {
  try {
    await orca.host.call("notifications.show", { title, body, tone });
  } catch {
    orca.log?.(`${title}: ${body}`);
  }
}
function snapshotFromSummary(summary) {
  const state = summary.connected ? "connected" : summary.configured ? "ready" : "disconnected";
  return { state, whitelistedChats: 0, allowProactiveWrites: false, readOnlyMode: false, hasSecret: summary.configured, detail: summary.lastError ?? summary.subtitle ?? (state === "connected" ? "Feishu is connected." : state === "ready" ? "Feishu credentials are ready." : "No Bot runs the Feishu channel yet.") };
}
async function activate(orca) {
  activeHandle?.stop();
  activeHandle = startFeishuPluginWorker(orca);
}
function startFeishuPluginWorker(orca, options = {}) {
  const disposables = [];
  const channelMethods = [];
  let stopped = false;
  let lastPatchJson = "";
  let stagedRuntimePromise = null;
  let current = { state: "disconnected", whitelistedChats: 0, allowProactiveWrites: false, readOnlyMode: false, hasSecret: false, detail: "Initializing Feishu connector status..." };
  const runtime = new FeishuPluginRuntime(orca, { ...options.configDir ? { configDir: options.configDir } : {}, ...options.pollIntervalMs !== void 0 ? { pollIntervalMs: options.pollIntervalMs } : {}, ...options.createTransports ? { createTransports: options.createTransports } : {}, ...options.now ? { now: options.now } : {}, log: (message) => orca.log?.(message), onStatusChanged: (summary) => {
    void publish(snapshotFromSummary(summary));
  } });
  for (const disposable of registerChannelHandlers(orca, runtime)) {
    disposables.push(disposable);
  }
  for (const disposable of registerPanelRequests(orca, runtime)) {
    disposables.push(disposable);
  }
  if (orca.channels) {
    for (const method of ["status", "statusSummary", "sendReply", "act", "react", "downloadAskerImage", "threadKeyOfRef", "wakingMessageRef", "canLeaveThread", "threadMuteChanged", "settingsInvoke", "botsChanged", "itemsChanged", "drainReplies", "seamEvent", "outboxSettled", "stop"]) {
      channelMethods.push(method);
    }
  }
  const getStagedRuntime = () => {
    if (options.stagedRuntime !== void 0) {
      return Promise.resolve(options.stagedRuntime);
    }
    if (!stagedRuntimePromise) {
      stagedRuntimePromise = loadStagedRuntime();
    }
    return stagedRuntimePromise;
  };
  const readSettingString = async (key) => {
    try {
      const val = await orca.settings?.get(key);
      return typeof val === "string" && val.trim() ? val.trim() : void 0;
    } catch {
      return void 0;
    }
  };
  const publish = async (snapshot) => {
    if (stopped) {
      return;
    }
    current = snapshot;
    const patch = statusBarPatchFor(snapshot);
    const serialized = JSON.stringify(patch);
    if (serialized === lastPatchJson) {
      return;
    }
    lastPatchJson = serialized;
    try {
      await orca.host.call("statusBar.update", { ...patch });
      orca.log?.(`status: ${patch.text} (channel=${runtime.host.available ? "hosted" : "not available"})`);
    } catch (error) {
      orca.log?.(`statusBar.update(feishu) failed: ${error instanceof Error ? error.message : String(error)}`);
    }
  };
  const refresh = async () => {
    if (runtime.host.available) {
      await runtime.reconcile().catch((error) => {
        orca.log?.(`reconcile failed: ${error instanceof Error ? error.message : String(error)}`);
      });
      const summary = runtime.aggregateStatus();
      await publish(snapshotFromSummary(summary));
      return current;
    }
    const preferredAppId = await readSettingString("defaultAppId");
    const snapshot = await inspectLocalFeishuStatus({ ...options.configDir ? { configDir: options.configDir } : {}, ...preferredAppId ? { preferredAppId } : {} });
    await publish(snapshot);
    return snapshot;
  };
  if (orca.commands) {
    disposables.push(orca.commands.register("feishu.doctor", async () => {
      const snapshot = await refresh();
      const cliCmd = await readSettingString("cliCommand");
      const staged = await getStagedRuntime();
      const result = options.runDoctorCommand ? await options.runDoctorCommand(cliCmd, snapshot.appId) : await defaultRunDoctor(cliCmd, snapshot.appId, staged);
      await notify(orca, "Feishu Connector Diagnostics", result.summary, result.exitCode === 0 ? "info" : "warning");
      return result;
    }));
    disposables.push(orca.commands.register("feishu.configSummary", async () => {
      const snapshot = await refresh();
      const summary = runtime.host.available ? [`Channel: ${runtime.host.available ? "hosted by this plugin" : "unavailable"}`, `Bots: ${runtime.host.listBots().length}`, `State: ${runtime.aggregateStatus().state}`, `Accounts: ${snapshot.hasSecret ? "secret ready" : "no secret"}`].join(" | ") : [`State: ${snapshot.state}`, `App ID: ${snapshot.appId ?? "(none)"}`, `Brand: ${snapshot.brand ?? "feishu"}`, `Secret stored: ${snapshot.hasSecret ? "encrypted" : "missing"}`, `Whitelisted chats: ${snapshot.whitelistedChats}`, `Proactive writes: ${snapshot.allowProactiveWrites}`, `Read-only mode: ${snapshot.readOnlyMode}`].join(" | ");
      await notify(orca, "Feishu Config Summary", summary, "info");
      return snapshot;
    }));
  }
  if (orca.settings?.onDidChange) {
    disposables.push(orca.settings.onDidChange(() => {
      void refresh();
    }));
  }
  void runtime.start().then(async () => {
    await refresh();
    orca.log?.(`Feishu channel worker ready: ${channelMethods.length} reverse methods, ${runtime.host.listBots().length} bots`);
  }).catch((error) => {
    orca.log?.(`Feishu channel worker failed to start: ${error instanceof Error ? error.message : String(error)}`);
  });
  return { runtime, stop() {
    stopped = true;
    void runtime.stop();
    for (const disposable of disposables) {
      disposable.dispose();
    }
    disposables.length = 0;
    if (activeHandle !== null) {
      activeHandle = null;
    }
  }, refresh, snapshot: () => current };
}
function pluginConfigDir(overrideDir) {
  return resolveConfigDir(overrideDir);
}
export { activate as default, loadStagedRuntime, pluginConfigDir, resolveDoctorInvocation, snapshotFromSummary, startFeishuPluginWorker };
