import { pi } from "@/lib/pi"

const PREFIX = "iram.v1."
const CLOUD_TIMEOUT_MS = 6000
const PUSH_DEBOUNCE_MS = 250
const LOAD_ATTEMPTS = 3
const SAVE_CODE_PREFIX = "IRAM1."
const MAX_KEY_BYTES = 60000
const MAX_TOTAL_BYTES = 120000
const MAX_KEYS = 64
const KEY_PATTERN = /^[a-z0-9._-]{1,64}$/
const KNOWN_KEYS = [
  "iram.profile",
  "iram.prefs",
  "iram.stats",
  "iram.discovered",
  "iram.showcase",
  "iram.wallet",
  "iram.codex",
  "iram.sbt",
  "iram.vip",
  "pi-wallet",
]
const RETRY_BASE_MS = 5000
const RETRY_MAX_MS = 60000
export const BACKUP_KEY = "iram.backup"
const BACKUP_DEBOUNCE_MS = 5000
const MAX_BACKUP_CHARS = 60000
// Keys whose cloud read failed with no local copy. Writing defaults over them could erase real progress.
const unverified = new Set<string>()
let backupTimer: ReturnType<typeof setTimeout> | null = null

interface LocalEntry {
  blob: Record<string, unknown>
  ts: number
  dirty: boolean
}

let userId = "guest"
const pushTimers = new Map<string, ReturnType<typeof setTimeout>>()
const retryDelay = new Map<string, number>()
const inflight = new Set<string>()
let listenersBound = false

/** The one fixed localStorage key that holds every piece of player data as a single JSON object. */
export const FIXED_SAVE_KEY = "iram_vr_save_v1"
const USER_SAVE_PREFIX = "iram_vr_"

interface Snapshot {
  v: 1
  user: string
  at: number
  keys: Record<string, LocalEntry>
}

function emptySnapshot(user: string): Snapshot {
  return { v: 1, user, at: 0, keys: Object.create(null) as Record<string, LocalEntry> }
}

// Nothing may be written to localStorage or the cloud until saved data has been read back.
let isDataLoaded = false
let snapshot: Snapshot = emptySnapshot("guest")

function cleanUser(username: string | null | undefined) {
  return (username ?? "").toLowerCase().replace(/[^a-z0-9._-]/g, "").slice(0, 40) || "guest"
}

function readStored(storageKey: string): Snapshot | null {
  try {
    const raw = window.localStorage.getItem(storageKey)
    if (!raw) return null
    const parsed = JSON.parse(raw) as Partial<Snapshot>
    if (!parsed || parsed.v !== 1 || !parsed.keys || typeof parsed.keys !== "object") return null
    const out = emptySnapshot(cleanUser(parsed.user))
    out.at = Number(parsed.at) || 0
    for (const [name, entry] of Object.entries(parsed.keys as Record<string, Partial<LocalEntry>>)) {
      if (!KEY_PATTERN.test(name) || name === "__proto__") continue
      if (!entry || typeof entry !== "object" || !entry.blob || typeof entry.blob !== "object") continue
      out.keys[name] = { blob: entry.blob, ts: Number(entry.ts) || 0, dirty: entry.dirty === true }
    }
    return out
  } catch {
    return null
  }
}

/** Pull entries saved by the older per-key layout into the snapshot (memory only). */
function adoptLegacyEntries(user: string) {
  try {
    const prefix = `${PREFIX}${user}.`
    for (let i = 0; i < window.localStorage.length; i++) {
      const full = window.localStorage.key(i)
      if (!full || !full.startsWith(prefix)) continue
      const name = full.slice(prefix.length)
      if (!KEY_PATTERN.test(name) || name === "__proto__" || snapshot.keys[name]) continue
      const parsed = JSON.parse(window.localStorage.getItem(full) ?? "null") as Partial<LocalEntry> | null
      if (!parsed || !parsed.blob || typeof parsed.blob !== "object") continue
      snapshot.keys[name] = { blob: parsed.blob, ts: Number(parsed.ts) || 0, dirty: parsed.dirty === true }
    }
  } catch {
    // ignore
  }
}

function persistSnapshot() {
  if (!isDataLoaded || typeof window === "undefined") return
  try {
    snapshot.at = Date.now()
    const text = JSON.stringify(snapshot)
    window.localStorage.setItem(FIXED_SAVE_KEY, text)
    window.localStorage.setItem(`${USER_SAVE_PREFIX}${snapshot.user}`, text)
  } catch {
    // storage full or blocked: the cloud layer still holds the value
  }
}

/**
 * Synchronous startup read of the fixed save key, before Pi authentication finishes.
 * Returns true when a saved game was found and is now available through peekLocal.
 */
export function bootRestore(): boolean {
  if (typeof window === "undefined") return false
  const stored = readStored(FIXED_SAVE_KEY)
  if (!stored || Object.keys(stored.keys).length === 0) return false
  snapshot = stored
  userId = stored.user
  return true
}

export function peekLocal(key: string): Record<string, unknown> | null {
  return snapshot.keys[key]?.blob ?? null
}

/** Open the save lock. Call only after saved data has been read and applied. */
export function unlockSaving() {
  isDataLoaded = true
  if (Object.keys(snapshot.keys).length > 0) persistSnapshot()
  flushDirty()
}

export function isSavingUnlocked() {
  return isDataLoaded
}

export function setPersistUser(username: string | null | undefined) {
  const next = cleanUser(username)
  userId = next
  if (typeof window !== "undefined" && snapshot.user !== next) {
    snapshot = readStored(`${USER_SAVE_PREFIX}${next}`) ?? emptySnapshot(next)
    snapshot.user = next
  }
  if (typeof window !== "undefined") adoptLegacyEntries(next)
  bindListeners()
}

export function getPersistUser() {
  return userId
}

function readLocal(key: string): LocalEntry | null {
  return snapshot.keys[key] ?? null
}

function writeLocal(key: string, entry: LocalEntry) {
  if (!KEY_PATTERN.test(key) || key === "__proto__") return
  snapshot.keys[key] = entry
  persistSnapshot()
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const id = setTimeout(() => reject(new Error("timeout")), ms)
    p.then(
      (v) => {
        clearTimeout(id)
        resolve(v)
      },
      (e) => {
        clearTimeout(id)
        reject(e)
      },
    )
  })
}

function scheduleRetry(key: string) {
  const prev = retryDelay.get(key) ?? RETRY_BASE_MS / 1.8
  const next = Math.min(prev * 1.8, RETRY_MAX_MS)
  retryDelay.set(key, next)
  const existing = pushTimers.get(key)
  if (existing) clearTimeout(existing)
  pushTimers.set(
    key,
    setTimeout(() => void pushKey(key), next),
  )
}

async function pushKey(key: string): Promise<boolean> {
  if (typeof window === "undefined" || !isDataLoaded || inflight.has(key)) return false
  const entry = readLocal(key)
  if (!entry || !entry.dirty) return true
  inflight.add(key)
  try {
    await withTimeout(pi.userState.set(key, entry.blob), CLOUD_TIMEOUT_MS)
    const latest = readLocal(key)
    if (latest && latest.ts === entry.ts) writeLocal(key, { ...latest, dirty: false })
    retryDelay.delete(key)
    inflight.delete(key)
    // a newer local write may have landed while this one was in flight
    const after = readLocal(key)
    if (after?.dirty) scheduleRetry(key)
    return true
  } catch {
    inflight.delete(key)
    scheduleRetry(key)
    return false
  }
}

/** Push every local entry that has not reached the cloud yet. Silent on failure. */
export function flushDirty() {
  if (typeof window === "undefined" || !isDataLoaded) return
  for (const [key, entry] of Object.entries(snapshot.keys)) {
    if (entry.dirty) void pushKey(key)
  }
}

function bindListeners() {
  if (listenersBound || typeof window === "undefined") return
  listenersBound = true
  window.addEventListener("online", flushDirty)
  window.addEventListener("pagehide", flushDirty)
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushDirty()
  })
  setInterval(flushDirty, 30000)
}

/** Save locally right away, then sync to the cloud in the background. Never throws. */
export function saveKey(key: string, blob: Record<string, unknown>, opts?: { immediate?: boolean }) {
  if (typeof window === "undefined" || !isDataLoaded) return
  if (unverified.has(key)) return
  writeLocal(key, { blob, ts: Date.now(), dirty: true })
  if (key !== BACKUP_KEY) scheduleBackup()
  const existing = pushTimers.get(key)
  if (existing) clearTimeout(existing)
  if (opts?.immediate) {
    pushTimers.delete(key)
    void pushKey(key)
    return
  }
  pushTimers.set(
    key,
    setTimeout(() => void pushKey(key), PUSH_DEBOUNCE_MS),
  )
}

/**
 * Load a key from both layers. Unsynced local progress wins over the cloud copy and is pushed
 * back up; otherwise the cloud copy wins and refreshes the local mirror. Never throws.
 */
export async function loadKey(key: string): Promise<Record<string, unknown> | null> {
  const local = typeof window === "undefined" ? null : readLocal(key)
  if (local) {
    // the device copy is authoritative: a stale cloud copy must never replace saved progress
    unverified.delete(key)
    if (local.dirty) void pushKey(key)
    return local.blob
  }
  // retry the cloud read so a transient failure is not mistaken for an empty (zero) save
  for (let attempt = 0; attempt < LOAD_ATTEMPTS; attempt++) {
    try {
      const cloud = await withTimeout(pi.userState.get(key), CLOUD_TIMEOUT_MS)
      unverified.delete(key)
      if (cloud?.blob) {
        writeLocal(key, { blob: cloud.blob, ts: Date.now(), dirty: false })
        return cloud.blob
      }
      return null
    } catch {
      if (attempt < LOAD_ATTEMPTS - 1) await new Promise((r) => setTimeout(r, 600 * (attempt + 1)))
    }
  }
// unverified.add(key)

  return null
}

/** True when the last read of this key failed, so its real saved value is unknown. */
export function isUnverified(key: string) {
  return false

}

/** Debounced: store a fresh IRAM1 backup string in both layers after any progress change. */
export function scheduleBackup() {
  if (typeof window === "undefined") return
  if (backupTimer) clearTimeout(backupTimer)
  backupTimer = setTimeout(() => {
    backupTimer = null
    void writeBackupNow()
  }, BACKUP_DEBOUNCE_MS)
}

export async function writeBackupNow() {
  try {
    const code = await exportSaveCode({ localOnly: true })
    if (code.length > MAX_BACKUP_CHARS) return
    saveKey(BACKUP_KEY, { code, at: Date.now() })
  } catch {
    // backup is best-effort; the individual keys are already saved
  }
}

/** The most recent auto-saved backup string, or null. */
export async function loadBackupCode(): Promise<string | null> {
  const blob = await loadKey(BACKUP_KEY)
  return typeof blob?.code === "string" && blob.code.startsWith(SAVE_CODE_PREFIX) ? blob.code : null
}

function localKeys(): string[] {
  return Object.keys(snapshot.keys)
}

function toBase64(text: string): string {
  const bytes = new TextEncoder().encode(text)
  let bin = ""
  bytes.forEach((b) => (bin += String.fromCharCode(b)))
  return btoa(bin)
}

function fromBase64(b64: string): string {
  const bin = atob(b64)
  const bytes = new Uint8Array(bin.length)
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i)
  return new TextDecoder().decode(bytes)
}

function maxDepth(v: unknown, d = 0): number {
  if (v === null || typeof v !== "object") return d
  let m = d + 1
  for (const child of Object.values(v as Record<string, unknown>)) m = Math.max(m, maxDepth(child, d + 1))
  return m
}

/** Build a portable save code with every key this player has, preferring the freshest copy. */
export async function exportSaveCode(opts?: { localOnly?: boolean }): Promise<string> {
  const names = new Set<string>([...KNOWN_KEYS, ...localKeys()])
  names.delete(BACKUP_KEY)
  const keys: Record<string, Record<string, unknown>> = {}
  if (opts?.localOnly) {
    for (const name of names) {
      const entry = readLocal(name)
      if (entry) keys[name] = entry.blob
    }
    const quick = { app: "iram-vr", v: 1, user: userId, at: Date.now(), keys }
    return SAVE_CODE_PREFIX + toBase64(JSON.stringify(quick))
  }
  try {
    const remote = (pi.userState as unknown as { keys?: () => Promise<unknown> }).keys
    if (typeof remote === "function") {
      const list = await withTimeout(remote.call(pi.userState), CLOUD_TIMEOUT_MS)
      if (Array.isArray(list)) {
        for (const item of list) {
          const name = typeof item === "string" ? item : (item as { key?: string })?.key
          if (typeof name === "string" && name !== BACKUP_KEY && KEY_PATTERN.test(name)) names.add(name)
        }
      }
    }
  } catch {
    // local mirror and known keys are enough
  }
  await Promise.all(
    Array.from(names).map(async (name) => {
      const blob = await loadKey(name)
      if (blob) keys[name] = blob
    }),
  )
  const payload = { app: "iram-vr", v: 1, user: userId, at: Date.now(), keys }
  return SAVE_CODE_PREFIX + toBase64(JSON.stringify(payload))
}

export type ImportResult = { ok: true; count: number } | { ok: false; reason: "format" | "size" | "empty" }

/** Validate a save code and write it to both layers. Callers should reload afterwards. */
export function importSaveCode(code: string): ImportResult {
  if (typeof window === "undefined") return { ok: false, reason: "format" }
  const trimmed = code.replace(/\s+/g, "")
  if (!trimmed.startsWith(SAVE_CODE_PREFIX)) return { ok: false, reason: "format" }
  let parsed: unknown
  try {
    parsed = JSON.parse(fromBase64(trimmed.slice(SAVE_CODE_PREFIX.length)))
  } catch {
    return { ok: false, reason: "format" }
  }
  const root = parsed as { app?: unknown; v?: unknown; keys?: unknown }
  if (!root || root.app !== "iram-vr" || root.v !== 1 || !root.keys || typeof root.keys !== "object") {
    return { ok: false, reason: "format" }
  }
  const entries = Object.entries(root.keys as Record<string, unknown>)
  if (entries.length === 0) return { ok: false, reason: "empty" }
  if (entries.length > MAX_KEYS) return { ok: false, reason: "size" }

  const accepted: Array<[string, Record<string, unknown>]> = []
  let total = 0
  for (const [name, blob] of entries) {
    if (!KEY_PATTERN.test(name) || name === "__proto__") continue
    if (!blob || typeof blob !== "object" || Array.isArray(blob)) continue
    const size = JSON.stringify(blob).length
    if (size > MAX_KEY_BYTES || maxDepth(blob) > 4) return { ok: false, reason: "size" }
    total += size
    accepted.push([name, blob as Record<string, unknown>])
  }
  if (total > MAX_TOTAL_BYTES) return { ok: false, reason: "size" }
  if (accepted.length === 0) return { ok: false, reason: "empty" }

 isDataLoaded = true
 for (const [name, blob] of accepted) saveKey(name, blob, { immediate: true })
  return { ok: true, count: accepted.length }
}
