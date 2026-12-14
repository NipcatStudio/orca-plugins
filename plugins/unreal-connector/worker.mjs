// src/daemon-client.ts
async function fetchHealth(baseUrl, options = {}) {
  const fetcher = options.fetchImpl ?? fetch;
  const response = await fetcher(`${baseUrl.replace(/\/+$/, "")}/health`, {
    headers: {
      accept: "application/json",
      ...options.token === void 0 || options.token === null ? {} : { authorization: `Bearer ${options.token}` }
    },
    signal: AbortSignal.timeout(options.timeoutMs ?? 1500)
  });
  if (!response.ok) {
    throw new Error(`HTTP ${response.status}`);
  }
  return await response.json();
}
async function streamDaemonEvents(options) {
  const fetcher = options.fetchImpl ?? fetch;
  const initialBackoff = options.initialBackoffMs ?? 1e3;
  const maxBackoff = options.maxBackoffMs ?? 3e4;
  let backoff = initialBackoff;
  while (!options.signal.aborted) {
    try {
      const response = await fetcher(`${options.baseUrl.replace(/\/+$/, "")}/events`, {
        headers: {
          accept: "text/event-stream",
          ...options.token === void 0 || options.token === null ? {} : { authorization: `Bearer ${options.token}` }
        },
        signal: options.signal
      });
      if (!response.ok || response.body === null) {
        throw new Error(`HTTP ${response.status}`);
      }
      options.onStateChange(true);
      backoff = initialBackoff;
      await consumeSse(response.body, options);
      options.onStateChange(false);
    } catch (error) {
      if (options.signal.aborted) {
        return;
      }
      const message = error instanceof Error ? error.message : String(error);
      options.onStateChange(false, message);
      options.log?.(`ue-daemon event stream failed: ${message}; retrying in ${backoff} ms`);
    }
    if (options.signal.aborted) {
      return;
    }
    await delay(backoff, options.signal);
    backoff = Math.min(backoff * 2, maxBackoff);
  }
}
async function consumeSse(body, options) {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";
  try {
    for (; ; ) {
      const chunk = await reader.read();
      if (chunk.done) {
        return;
      }
      buffer += decoder.decode(chunk.value, { stream: true });
      const blocks = buffer.split("\n\n");
      buffer = blocks.pop() ?? "";
      for (const block of blocks) {
        const data = block.split("\n").filter((line) => line.startsWith("data:")).map((line) => line.slice("data:".length).trim()).join("\n");
        if (data === "") {
          continue;
        }
        try {
          const parsed = JSON.parse(data);
          if (typeof parsed.type === "string") {
            options.onEvent(parsed);
          }
        } catch {
        }
      }
    }
  } finally {
    await reader.cancel().catch(() => void 0);
  }
}
function delay(ms, signal) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      signal.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    timer.unref?.();
    const onAbort = () => {
      clearTimeout(timer);
      resolve();
    };
    signal.addEventListener("abort", onAbort, { once: true });
  });
}

// src/token.ts
import { readFileSync } from "node:fs";
import { homedir } from "node:os";
import path from "node:path";
function resolveTokenPath(env = process.env) {
  const explicit = env.UEC_STATE_DIR?.trim();
  const stateDir = explicit !== void 0 && explicit !== "" ? path.resolve(explicit) : process.platform === "win32" ? path.join(env.LOCALAPPDATA?.trim() || path.join(homedir(), "AppData", "Local"), "orca-unreal-connector") : path.join(env.XDG_STATE_HOME?.trim() || path.join(homedir(), ".local", "state"), "orca-unreal-connector");
  return path.join(stateDir, "token");
}
function readPluginToken(env = process.env) {
  const explicit = env.UEC_TOKEN?.trim();
  if (explicit !== void 0 && explicit !== "") {
    return explicit;
  }
  try {
    const token = readFileSync(resolveTokenPath(env), "utf8").trim();
    return token === "" ? null : token;
  } catch {
    return null;
  }
}

// src/status.ts
var STATUS_BAR_TEXT_MAX_LENGTH = 64;
var STATUS_BAR_TOOLTIP_MAX_LENGTH = 256;
function initialSnapshot() {
  return {
    reachable: false,
    version: null,
    leases: 0,
    queued: 0,
    instances: [],
    lastProbedAt: null,
    error: null
  };
}
function applyHealth(health) {
  return {
    reachable: true,
    version: health.version ?? null,
    leases: health.counts?.leases ?? 0,
    queued: health.counts?.queued ?? 0,
    instances: health.engine?.instances ?? [],
    lastProbedAt: health.engine?.lastProbedAt ?? null,
    error: null
  };
}
function applyDaemonDown(snapshot, message) {
  return { ...snapshot, reachable: false, error: message };
}
function clampDisplayText(text, max) {
  const singleLine = text.replace(/[\u0000-\u001f\u007f]+/g, " ").replace(/\s+/g, " ").trim();
  return singleLine.length <= max ? singleLine : `${singleLine.slice(0, Math.max(0, max - 1))}…`;
}
function countLabel(count, singular, plural) {
  return `${count} ${count === 1 ? singular : plural}`;
}
function statusPatches(snapshot) {
  return [daemonPatch(snapshot), enginePatch(snapshot)];
}
function daemonPatch(snapshot) {
  if (!snapshot.reachable) {
    const unauthorized = /401|unauthorized|token/i.test(snapshot.error ?? "");
    return {
      id: "daemon",
      text: clampDisplayText(unauthorized ? "daemon: auth" : "daemon: off", STATUS_BAR_TEXT_MAX_LENGTH),
      icon: "plug",
      tone: unauthorized ? "danger" : "warning",
      tooltip: clampDisplayText(
        unauthorized ? "ue-daemon refused the token. The plugin and the daemon must read the same token file; run `ue daemon --print-token` or set UEC_TOKEN." : snapshot.error === null ? "ue-daemon: not reachable. Start it with `ue daemon`." : `ue-daemon: ${snapshot.error}`,
        STATUS_BAR_TOOLTIP_MAX_LENGTH
      )
    };
  }
  const summary = `${countLabel(snapshot.leases, "lease", "leases")}, ${countLabel(snapshot.queued, "queued", "queued")}`;
  return {
    id: "daemon",
    text: clampDisplayText(`daemon: up`, STATUS_BAR_TEXT_MAX_LENGTH),
    icon: "plug",
    tone: snapshot.queued > 0 ? "accent" : "success",
    tooltip: clampDisplayText(
      `ue-daemon${snapshot.version === null ? "" : ` ${snapshot.version}`} — ${summary}. Click-free: use \`ue lease status\`.`,
      STATUS_BAR_TOOLTIP_MAX_LENGTH
    )
  };
}
function enginePatch(snapshot) {
  const instances = snapshot.instances;
  if (instances.length === 0) {
    return {
      id: "engine",
      text: clampDisplayText("UE: no editor", STATUS_BAR_TEXT_MAX_LENGTH),
      icon: "gauge",
      tone: snapshot.reachable ? "neutral" : "warning",
      tooltip: clampDisplayText(
        snapshot.reachable ? "No Unreal editor answers on its MCP port. Start it with the Model Context Protocol plugin enabled." : "ue-daemon is off, so the editor was not probed.",
        STATUS_BAR_TOOLTIP_MAX_LENGTH
      )
    };
  }
  const first = instances[0];
  const version = first?.engineVersion ?? null;
  const text = instances.length === 1 ? `UE: editor${version === null ? "" : ` ${version}`}` : `UE: ${instances.length} editors`;
  return {
    id: "engine",
    text: clampDisplayText(text, STATUS_BAR_TEXT_MAX_LENGTH),
    icon: "gauge",
    tone: instances.length > 1 ? "warning" : "success",
    tooltip: clampDisplayText(
      instances.map(
        (instance) => `${instance.projectName ?? instance.instanceId}${instance.engineVersion === null || instance.engineVersion === void 0 ? "" : ` ${instance.engineVersion}`} @ ${instance.mcpUrl}`
      ).join(" | "),
      STATUS_BAR_TOOLTIP_MAX_LENGTH
    )
  };
}

// src/worker.ts
var DEFAULT_DAEMON_URL = "http://127.0.0.1:8787";
var DEFAULT_HEALTH_INTERVAL_MS = 5e3;
var active = null;
async function activate(orca) {
  active?.stop();
  active = startWorker(orca);
}
function startWorker(orca, options = {}) {
  const daemonUrl = options.daemonUrl ?? process.env.UEC_DAEMON_URL ?? DEFAULT_DAEMON_URL;
  const token = options.token === void 0 ? readPluginToken() : options.token;
  const healthIntervalMs = options.healthIntervalMs ?? DEFAULT_HEALTH_INTERVAL_MS;
  const snapshot = initialSnapshot();
  const controller = new AbortController();
  let healthTimer = null;
  let refreshTimer = null;
  let stopped = false;
  let lastPublished = "";
  const publish = async () => {
    if (stopped) {
      return;
    }
    const patches = statusPatches(snapshot);
    for (const patch of patches) {
      try {
        await orca.host.call("statusBar.update", { ...patch });
      } catch (error) {
        orca.log?.(
          `statusBar.update(${patch.id}) failed: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    }
    orca.log?.(`status: ${patches.map((patch) => `${patch.id}=${patch.text}`).join(" | ")} (${daemonUrl})`);
    lastPublished = JSON.stringify(snapshot);
  };
  const refresh = async () => {
    try {
      const health = await fetchHealth(daemonUrl, {
        ...options.timeoutMs === void 0 ? {} : { timeoutMs: options.timeoutMs },
        ...options.fetchImpl === void 0 ? {} : { fetchImpl: options.fetchImpl },
        token
      });
      Object.assign(snapshot, applyHealth(health));
    } catch (error) {
      Object.assign(
        snapshot,
        applyDaemonDown(snapshot, error instanceof Error ? error.message : String(error))
      );
    }
    if (JSON.stringify(snapshot) !== lastPublished) {
      await publish();
    }
  };
  const scheduleRefresh = () => {
    if (stopped || refreshTimer !== null) {
      return;
    }
    refreshTimer = setTimeout(() => {
      refreshTimer = null;
      void refresh();
    }, 250);
    refreshTimer.unref?.();
  };
  const onEvent = (_event) => {
    scheduleRefresh();
  };
  void refresh();
  healthTimer = setInterval(() => {
    void refresh();
  }, healthIntervalMs);
  healthTimer.unref?.();
  void streamDaemonEvents({
    baseUrl: daemonUrl,
    signal: controller.signal,
    onEvent,
    onStateChange: (connected, error) => {
      if (!connected) {
        Object.assign(snapshot, applyDaemonDown(snapshot, error ?? "event stream closed"));
        void publish();
      } else {
        scheduleRefresh();
      }
    },
    ...options.fetchImpl === void 0 ? {} : { fetchImpl: options.fetchImpl },
    token,
    ...orca.log === void 0 ? {} : { log: orca.log }
  });
  const stop = () => {
    stopped = true;
    controller.abort();
    if (healthTimer !== null) {
      clearInterval(healthTimer);
      healthTimer = null;
    }
    if (refreshTimer !== null) {
      clearTimeout(refreshTimer);
      refreshTimer = null;
    }
    if (active !== null) {
      active = null;
    }
  };
  return { stop, snapshot: () => snapshot };
}
function patchesFor(snapshot) {
  return statusPatches(snapshot);
}
export {
  activate as default,
  patchesFor,
  startWorker
};
