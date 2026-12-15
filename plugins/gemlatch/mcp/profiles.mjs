import { createHash } from 'node:crypto'
import {
  closeSync, constants, fstatSync, lstatSync, openSync, readSync, realpathSync
} from 'node:fs'
import { homedir } from 'node:os'
import { dirname, isAbsolute, join, resolve, sep } from 'node:path'

export const configPath = join(homedir(), '.orca', 'gemlatch-connector.json')
export const validBot = id => typeof id === 'string' && /^[a-zA-Z0-9][a-zA-Z0-9_.:-]{0,127}$/.test(id)
export const object = value => value !== null && typeof value === 'object' && !Array.isArray(value)
export const sha256 = bytes => createHash('sha256').update(bytes).digest('hex')

export class InputError extends Error {}

export function check(condition, message) {
  if (!condition) throw new InputError(message)
}

function port(value) {
  check(Number.isInteger(value) && value > 0 && value <= 65535, 'Invalid CDP port')
  return value
}

function absolute(path) {
  check(typeof path === 'string' && isAbsolute(path) && !/\p{Cc}/u.test(path) &&
    !path.split(/[\\/]/).includes('..'), 'Expected an absolute path without traversal')
  // macOS exposes its system temporary directory through this alias.
  if (process.platform === 'darwin' && path.startsWith('/tmp/') &&
      realpathSync('/tmp') === '/private/tmp') return resolve('/private' + path)
  return resolve(path)
}

function directory(path) {
  const root = absolute(path)
  const segments = []
  for (let dir = root; dirname(dir) !== dir; dir = dirname(dir)) segments.push(dir)
  for (const dir of segments.reverse()) {
    check(lstatSync(dir).isDirectory(), 'Use existing directories without symlinks')
  }
  return realpathSync(root)
}

// Compare directory identities too, including on case-insensitive filesystems.
function ancestors(path) {
  const ids = []
  for (let dir = path; ; dir = dirname(dir)) {
    const stat = lstatSync(dir, { bigint: true })
    ids.push(String(stat.dev) + ':' + stat.ino)
    if (dir === dirname(dir)) return ids
  }
}

function parts(name) {
  check(typeof name === 'string', 'Expected a relative file name')
  const segments = name.split('/')
  check(segments.every(s => s && !s.startsWith('.') && !/[\\:<>"|?*\p{Cc}]/u.test(s)),
    'Invalid material path')
  return segments
}

function readPrivate(path, max, limitMessage) {
  const stat = lstatSync(path, { bigint: true })
  check(stat.isFile() && stat.nlink === 1n, 'Expected a regular file without links')
  check(stat.size <= max, limitMessage)
  const fd = openSync(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK)
  try {
    const opened = fstatSync(fd, { bigint: true })
    check(opened.dev === stat.dev && opened.ino === stat.ino && opened.nlink === 1n &&
      opened.size === stat.size && directory(dirname(path)) === dirname(path), 'File changed')
    const size = Number(stat.size)
    const buffer = Buffer.alloc(size + 1)
    check(readSync(fd, buffer) === size, 'File changed')
    return buffer.subarray(0, size)
  } finally {
    closeSync(fd)
  }
}

export function loadProfiles() {
  const file = absolute(configPath)
  const parent = dirname(file)
  const bots = new Map()
  const empty = { exists: false, cdpPort: 9222, bots }
  if (!lstatSync(parent, { throwIfNoEntry: false })) return empty
  const folder = directory(parent)
  const config = join(folder, 'gemlatch-connector.json')
  if (!lstatSync(config, { throwIfNoEntry: false })) return empty
  const data = JSON.parse(readPrivate(config, 1024 * 1024, 'Configuration too large').toString('utf8'))
  check(object(data) && (data.bots === undefined || object(data.bots)), 'Invalid configuration')
  const cdpPort = port(data.cdpPort === undefined ? 9222 : data.cdpPort)
  const configDirs = ancestors(folder)
  const roots = []
  for (const [id, profile] of Object.entries(data.bots ?? {})) {
    check(validBot(id) && object(profile), 'Invalid bot ID or profile')
    const root = directory(profile.root)
    const dirs = ancestors(root)
    check(!configDirs.includes(dirs[0]) && !dirs.includes(configDirs[0]),
      'Use a dedicated directory outside the configuration tree')
    check(roots.every(other => !other.includes(dirs[0]) && !dirs.includes(other[0])),
      'Bot roots overlap')
    roots.push(dirs)
    const { allow } = profile
    check(Array.isArray(allow) && new Set(allow).size === allow.length, 'Expected distinct allowed files')
    for (const name of allow) parts(name)
    bots.set(id, { root, allow, cdpPort: profile.cdpPort === undefined ? cdpPort : port(profile.cdpPort) })
  }
  return { exists: true, cdpPort, bots }
}

export function materials(profile, files) {
  // Authorize the whole selection before opening the first file.
  for (const file of files) {
    parts(file)
    check(profile.allow.includes(file), 'Material not allowlisted for this bot')
  }
  let remaining = 32 * 1024
  return files.map(file => {
    const path = join(profile.root, ...parts(file))
    const parent = directory(dirname(path))
    check(parent === profile.root || parent.startsWith(profile.root + sep), 'Outside bot root')
    const bytes = readPrivate(path, remaining, 'Material limit is 32 KiB total')
    remaining -= bytes.length
    const text = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true }).decode(bytes)
    check(!text.includes('\0'), 'Expected UTF-8 text')
    return { file, text, bytes: bytes.length, sha256: sha256(bytes) }
  })
}
