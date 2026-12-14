// Where the GemLatch connector finds GemLatch. A JSON config file wins over the environment, and the
// environment wins over auto-discovered local installs and loopback defaults, so no machine's gateway
// address is ever compiled in.
import { delimiter, dirname, isAbsolute, join, resolve } from 'node:path'
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs'
import { homedir } from 'node:os'

export const CONFIG_FILE_NAME = 'gemlatch-connector.json'
/** GemLatch's own defaults; the host is loopback so the gateway never leaves the machine. */
export const DEFAULT_GATEWAY_HOST = '127.0.0.1'
export const DEFAULT_GATEWAY_PORT = 3006
export const DEFAULT_CDP_PORT = 9222
/** The gateway can rotate a key; a stale file is a doctor problem, not a crash. */
export const KEY_FILE_NAMES = ['secret.key', join('.runtime', 'secret.key')]

const LOOPBACK_HOSTS = new Set(['127.0.0.1', 'localhost', '::1', '[::1]'])

function firstString(...values) {
  for (const value of values) {
    if (typeof value === 'string' && value.trim() !== '') {
      return value.trim()
    }
  }
  return undefined
}

function positiveInt(value) {
  const parsed = typeof value === 'number' ? value : Number.parseInt(String(value ?? ''), 10)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : undefined
}

function isRegularFile(filePath) {
  try {
    return statSync(filePath).isFile()
  } catch {
    return false
  }
}

/** Auto-discovers a local `gemlatch` binary on PATH or common user install/build locations. */
export function discoverGemlatchCli(
  env = process.env,
  home = homedir(),
  platform = process.platform
) {
  const binNames =
    platform === 'win32' ? ['gemlatch.exe', 'gemlatch.cmd', 'gemlatch'] : ['gemlatch']
  const pathEnv = firstString(env.PATH, env.Path) ?? ''
  for (const dir of pathEnv.split(delimiter).filter(Boolean)) {
    for (const bin of binNames) {
      const candidate = join(dir, bin)
      if (isRegularFile(candidate)) {
        return candidate
      }
    }
  }

  const staticDirs = [
    join(home, '.gemlatch', 'bin'),
    join(home, '.cargo', 'bin'),
    join(home, '.local', 'bin'),
    ...(platform === 'win32'
      ? [join(env.LOCALAPPDATA || join(home, 'AppData', 'Local'), 'Programs', 'gemlatch')]
      : ['/opt/gemlatch', '/usr/local/bin']),
    join(home, 'gemlatch', 'target', 'release')
  ]
  for (const dir of staticDirs) {
    for (const bin of binNames) {
      const candidate = join(dir, bin)
      if (isRegularFile(candidate)) {
        return candidate
      }
    }
  }

  // Generic 1-level scan under `<home>/orca/projects/*/gemlatch/target/release` for local builds.
  const projectsRoot = join(home, 'orca', 'projects')
  try {
    for (const entry of readdirSync(projectsRoot, { withFileTypes: true })) {
      if (!entry.isDirectory()) {
        continue
      }
      for (const bin of binNames) {
        const candidate = join(projectsRoot, entry.name, 'gemlatch', 'target', 'release', bin)
        if (isRegularFile(candidate)) {
          return candidate
        }
      }
    }
  } catch {
    // Ignore missing or unreadable projects directory.
  }

  return null
}

/** Every config file the connector reads, in order; the first that exists is the one it uses. */
export function configFileCandidates(env = process.env, home = homedir()) {
  const explicit = firstString(env.ORCA_GEMLATCH_CONFIG)
  const candidates = explicit ? [resolve(explicit)] : []
  candidates.push(join(home, '.orca', CONFIG_FILE_NAME))
  return candidates
}

export function readConfigFile(candidates) {
  for (const path of candidates) {
    if (!existsSync(path)) {
      continue
    }
    try {
      const parsed = JSON.parse(readFileSync(path, 'utf8'))
      const file = parsed && typeof parsed === 'object' ? parsed : {}
      return { path, file, error: null }
    } catch (error) {
      return { path, file: {}, error: error instanceof Error ? error.message : String(error) }
    }
  }
  return { path: null, file: {}, error: null }
}

export function isLoopbackHost(hostname) {
  return LOOPBACK_HOSTS.has(hostname)
}

/** The gateway address as a base URL, without the MCP path and without the key. */
function resolveGatewayUrl(file, env, gatewayPort) {
  const configured = firstString(file.gatewayUrl, env.ORCA_GEMLATCH_GATEWAY_URL)
  if (!configured) {
    return { url: `http://${DEFAULT_GATEWAY_HOST}:${gatewayPort}`, origin: 'default' }
  }
  const url = new URL(configured)
  if (url.pathname !== '/' && url.pathname !== '') {
    // A pasted MCP endpoint still names the gateway: keep only its origin and port.
    return { url: url.origin, origin: 'configured' }
  }
  return { url: url.origin, origin: 'configured' }
}

/** The first key file that exists, from config, environment, beside the CLI, or repo root above target/release. */
export function resolveKeyFile(file, env, cli, home = homedir()) {
  const named = [firstString(file.keyFile, env.ORCA_GEMLATCH_KEY_FILE)]
  if (cli && isAbsolute(cli)) {
    const cliDir = dirname(cli)
    const searchRoots = [cliDir, resolve(cliDir, '..'), resolve(cliDir, '..', '..')]
    for (const root of searchRoots) {
      for (const name of KEY_FILE_NAMES) {
        named.push(join(root, name))
      }
    }
  }
  for (const name of KEY_FILE_NAMES) {
    named.push(join(home, '.gemlatch', name))
  }
  const seen = new Set()
  const candidates = []
  for (const raw of named) {
    if (!raw) {
      continue
    }
    const resolved = resolve(raw)
    if (!seen.has(resolved)) {
      seen.add(resolved)
      candidates.push(resolved)
    }
  }
  const found = candidates.find((path) => isRegularFile(path))
  return { path: found ?? null, candidates }
}

export function resolveConnectorConfig({ env = process.env, home = homedir() } = {}) {
  const read = readConfigFile(configFileCandidates(env, home))
  const file = read.file
  const gatewayPort =
    positiveInt(firstString(file.port, env.ORCA_GEMLATCH_PORT)) ?? DEFAULT_GATEWAY_PORT
  const cdpPort =
    positiveInt(firstString(file.cdpPort, env.ORCA_GEMLATCH_CDP_PORT)) ?? DEFAULT_CDP_PORT
  const configuredCli = firstString(file.cli, env.ORCA_GEMLATCH_CLI)
  const discoveredCli = configuredCli ? null : discoverGemlatchCli(env, home)
  const cli = configuredCli ?? discoveredCli ?? 'gemlatch'
  const cliArgs = Array.isArray(file.cliArgs) ? file.cliArgs.map((a) => String(a)) : []
  const gateway = resolveGatewayUrl(file, env, gatewayPort)
  const keyFile = resolveKeyFile(file, env, isAbsolute(cli) ? cli : null, home)
  const gatewayHost = new URL(gateway.url).hostname
  return {
    cli,
    cliArgs,
    cliFound: isAbsolute(cli) ? isRegularFile(cli) : Boolean(discoverGemlatchCli(env, home)),
    gatewayUrl: gateway.url,
    gatewayPort,
    gatewayUrlOrigin: gateway.origin,
    gatewayHost,
    gatewayIsLoopback: isLoopbackHost(gatewayHost),
    allowNonLoopback: file.allowNonLoopback === true,
    cdpPort,
    keyFile: keyFile.path,
    keyFileCandidates: keyFile.candidates,
    mention: firstString(file.mention, env.ORCA_GEMLATCH_MENTION),
    workspace: firstString(file.workspace, env.ORCA_GEMLATCH_WORKSPACE),
    cliTimeoutMs:
      positiveInt(firstString(file.cliTimeoutMs, env.ORCA_GEMLATCH_CLI_TIMEOUT_MS)) ?? 900_000,
    configFile: read.path,
    configFileError: read.error,
    home
  }
}

/** The config a tool reports: every field, with the key file path kept and the key itself absent. */
export function describeConfig(config) {
  return {
    configFile: config.configFile,
    configFileError: config.configFileError,
    cli: config.cli,
    cliArgs: config.cliArgs,
    cliFound: Boolean(config.cliFound),
    gatewayUrl: config.gatewayUrl,
    gatewayPort: config.gatewayPort,
    gatewayIsLoopback: config.gatewayIsLoopback,
    cdpPort: config.cdpPort,
    keyFile: config.keyFile ?? config.keyFileCandidates[0] ?? null,
    keyFileFound: Boolean(config.keyFile),
    mention: config.mention ?? null,
    workspace: config.workspace ?? null
  }
}
