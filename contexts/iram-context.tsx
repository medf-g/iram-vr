"use client"

import React, { createContext, useContext, useEffect, useRef, useState, useCallback, type ReactNode } from "react"
import { usePiAuth } from "@/contexts/pi-auth-context"
import { makeT, type Lang, type TFn, LANGS } from "@/lib/iram/i18n"
import { pi } from "@/lib/pi"
import {
  loadKey,
  saveKey,
  setPersistUser,
  flushDirty,
  isUnverified,
  bootRestore,
  peekLocal,
  unlockSaving,
  getPersistUser,
} from "@/lib/iram/persist"
import {
  PROFILE_KEY,
  PREFS_KEY,
  STATS_KEY,
  DISCOVERED_KEY,
  SHOWCASE_KEY,
  WALLET_KEY,
  CODEX_KEY,
  DEFAULT_CODEX,
  sanitizeCodex,
  codexToBlob,
  getRank,
  type CodexState,
  type RankInfo,
  DEFAULT_PROFILE,
  DEFAULT_PREFS,
  DEFAULT_STATS,
  DEFAULT_WALLET,
  sanitizeProfile,
  profileToBlob,
  sanitizePrefs,
  prefsToBlob,
  sanitizeStats,
  statsToBlob,
  sanitizeDiscovered,
  discoveredToBlob,
  sanitizeShowcaseState,
  showcaseStateToBlob,
  sanitizeWallet,
  walletToBlob,
  uid,
  BADGES,
  DISCOVERY_MAP,
  TOTAL_DISCOVERIES,
  type Profile,
  type Prefs,
  type Stats,
  type Toast,
  type JourneyRecord,
  type UserShowcaseState,
  type WalletState,
  type Transaction,
  type TransactionType,
} from "@/lib/iram/data"

interface IramContextType {
  ready: boolean
  storageWarning: boolean
  t: TFn
  lang: Lang
  dir: "rtl" | "ltr"
  profile: Profile
  prefs: Prefs
  stats: Stats
  discovered: string[]
  showcase: UserShowcaseState
  wallet: WalletState
  codex: CodexState
  rank: RankInfo
  unlockLoreCard: (r: { symbol: string; code: string; players: number; solo: boolean }) => void
  toasts: Toast[]
  pushToast: (text: string) => void
  setLang: (lang: Lang) => void
  setSound: (on: boolean) => void
  saveProfile: (patch: Partial<Profile>) => void
  finishOnboarding: (p: { name: string; hue: number; symbol: Profile["symbol"]; lang: Lang }) => void
  recordDiscovery: (discoveryId: string) => boolean
  completeJourney: (r: { code: string; discovered: number; seconds: number; players: number; fullyMapped: boolean }) => string[]
  toggleLiked: (creationId: string) => void
  toggleSaved: (creationId: string) => void
  isLiked: (creationId: string) => boolean
  isSaved: (creationId: string) => boolean
  rewardPi: (amount: number, type: TransactionType, description: string) => void
  syncBlockchain: () => void
}

const IramContext = createContext<IramContextType | undefined>(undefined)

const KEYS = [PROFILE_KEY, PREFS_KEY, STATS_KEY, DISCOVERED_KEY, SHOWCASE_KEY, WALLET_KEY, CODEX_KEY]
// badges and VIP status are owned by their own components; loading them here pulls the saved copy into the local mirror before the first screen
const EXTRA_KEYS = ["iram.sbt", "iram.vip"]
const DEFAULT_SHOWCASE: UserShowcaseState = { liked: [], saved: [] }

type Blob = Record<string, unknown> | null

function buildState(blobs: Blob[], fallbackName: string, forceHome: boolean) {
  const [p, pr, st, dc, sh, w, cx] = blobs
  const profile = sanitizeProfile(p)
  const stats = sanitizeStats(st)
  const discovered = sanitizeDiscovered(dc)
  const codex = sanitizeCodex(cx)
  const hasProgress =
    discovered.length > 0 ||
    stats.journeys.length > 0 ||
    stats.badges.length > 0 ||
    codex.cards.length > 0 ||
    codex.gates.length > 0
  // a returning player must land on Home, never on onboarding
  let repaired = false
  if (!profile.onboarded && (hasProgress || forceHome)) {
    profile.onboarded = true
    if (!profile.name) profile.name = fallbackName
    repaired = true
  }
  return {
    profile,
    prefs: sanitizePrefs(pr),
    stats,
    discovered,
    showcase: sanitizeShowcaseState(sh),
    wallet: sanitizeWallet(w),
    codex,
    repaired,
  }
}

export function IramProvider({ children }: { children: ReactNode }) {
  const { sdk, isAuthenticated } = usePiAuth()

  const [ready, setReady] = useState(false)
  const [storageWarning, setStorageWarning] = useState(false)
  const [profile, setProfile] = useState<Profile>(DEFAULT_PROFILE)
  const [prefs, setPrefs] = useState<Prefs>(DEFAULT_PREFS)
  const [stats, setStats] = useState<Stats>(DEFAULT_STATS)
  const [discovered, setDiscovered] = useState<string[]>([])
  const [showcase, setShowcase] = useState<UserShowcaseState>(DEFAULT_SHOWCASE)
  const [wallet, setWallet] = useState<WalletState>(DEFAULT_WALLET)
  const [codex, setCodex] = useState<CodexState>(DEFAULT_CODEX)
  const [toasts, setToasts] = useState<Toast[]>([])

  // latest values for flush-on-unload
  const latest = useRef({ profile, prefs, stats, discovered, showcase, wallet, codex })
  useEffect(() => {
    latest.current = { profile, prefs, stats, discovered, showcase, wallet, codex }
  }, [profile, prefs, stats, discovered, showcase, wallet, codex])

  const pushToast = useCallback((text: string) => {
    const id = uid()
    setToasts((prev) => [...prev, { id, text }])
    setTimeout(() => setToasts((prev) => prev.filter((x) => x.id !== id)), 3200)
  }, [])

  // Saves land in localStorage immediately and sync to the cloud in the background;
  // cloud failures are retried silently.
  const scheduleSave = useCallback(
    (key: string, blob: Record<string, unknown>) => saveKey(key, blob, { immediate: true }),
    [],
  )

  const applyState = useCallback((s: ReturnType<typeof buildState>) => {
    setProfile(s.profile)
    setPrefs(s.prefs)
    setStats(s.stats)
    setDiscovered(s.discovered)
    setShowcase(s.showcase)
    setWallet(s.wallet)
    setCodex(s.codex)
  }, [])

  // ---- instant restore: read the fixed save key synchronously, before Pi authentication finishes ----
  const bootUser = useRef<string | null>(null)
  useEffect(() => {
   // if (!bootRestore()) return
    const user = getPersistUser() || "medfaouzi"

setPersistUser(user)

    bootUser.current = user
    const s = buildState(KEYS.map(peekLocal), user, true)
    applyState(s)
    setReady(true)
    unlockSaving()
    if (s.repaired) saveKey(PROFILE_KEY, profileToBlob(s.profile), { immediate: true })
  }, [applyState])

  // ---- initial load ----
  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false

    const run = async () => {
      // the Pi username is the permanent save key, so wait for it before loading anything
      let username: string | null = null
      for (let attempt = 0; attempt < 20 && !username; attempt++) {
        try {
          username = pi.auth.getUser()?.username ?? null
        } catch {
          username = null
        }
        if (!username) await new Promise((r) => setTimeout(r, 400))
        if (cancelled) return
      }
      setPersistUser(username)

      // the instant restore already put this player on Home with saved data: never overwrite it
      if (bootUser.current && bootUser.current === getPersistUser()) {
        flushDirty()
        const missing = KEYS.filter((k) => !peekLocal(k))
        if (missing.length > 0) {
          await Promise.all([...missing, ...EXTRA_KEYS].map(loadKey))
          if (cancelled) return
          setStorageWarning(KEYS.some((k) => isUnverified(k)))
        }
        return
      }

      const blobs = await Promise.all(KEYS.map(loadKey))
      await Promise.all(EXTRA_KEYS.map(loadKey))
      if (cancelled) return

      const s = buildState(blobs, username ?? "Explorer", false)
      applyState(s)
      setStorageWarning(KEYS.some((k) => isUnverified(k)))
      setReady(true)
      // saving opens only now that saved data has been read and applied
      unlockSaving()
      if (s.repaired) saveKey(PROFILE_KEY, profileToBlob(s.profile), { immediate: true })
    }

    run()
    return () => {
      cancelled = true
    }
  }, [isAuthenticated, sdk, applyState])

  // ---- flush on hide ----
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") flushDirty()
    }
    window.addEventListener("pagehide", flushDirty)
    document.addEventListener("visibilitychange", onHide)
    return () => {
      window.removeEventListener("pagehide", flushDirty)
      document.removeEventListener("visibilitychange", onHide)
    }
  }, [])

  // ---- document dir/lang ----
  useEffect(() => {
    const meta = LANGS.find((l) => l.id === prefs.lang)
    if (meta && typeof document !== "undefined") {
      document.documentElement.lang = meta.id
      document.documentElement.dir = meta.dir
    }
  }, [prefs.lang])

  const t = makeT(prefs.lang)
  const dir = LANGS.find((l) => l.id === prefs.lang)?.dir ?? "rtl"

  // ---- actions ----
  const commitProfile = useCallback(
    (next: Profile) => {
      setProfile(next)
      scheduleSave(PROFILE_KEY, profileToBlob(next))
    },
    [scheduleSave],
  )
  const commitPrefs = useCallback(
    (next: Prefs) => {
      setPrefs(next)
      scheduleSave(PREFS_KEY, prefsToBlob(next))
    },
    [scheduleSave],
  )
  const commitStats = useCallback(
    (next: Stats) => {
      setStats(next)
      scheduleSave(STATS_KEY, statsToBlob(next))
    },
    [scheduleSave],
  )
  const commitDiscovered = useCallback(
    (next: string[]) => {
      setDiscovered(next)
      scheduleSave(DISCOVERED_KEY, discoveredToBlob(next))
    },
    [scheduleSave],
  )
  const commitShowcase = useCallback(
    (next: UserShowcaseState) => {
      setShowcase(next)
      scheduleSave(SHOWCASE_KEY, showcaseStateToBlob(next))
    },
    [scheduleSave],
  )
  const commitWallet = useCallback(
    (next: WalletState) => {
      setWallet(next)
      scheduleSave(WALLET_KEY, walletToBlob(next))
    },
    [scheduleSave],
  )

  const commitCodex = useCallback(
    (next: CodexState) => {
      setCodex(next)
      scheduleSave(CODEX_KEY, codexToBlob(next))
    },
    [scheduleSave],
  )

  const unlockLoreCard = useCallback(
    (r: { symbol: string; code: string; players: number; solo: boolean }) => {
      const cur = latest.current.codex
      const cards = cur.cards.includes(r.symbol) ? cur.cards : [...cur.cards, r.symbol]
      const gates = [
        { id: uid(), symbol: r.symbol, at: Date.now(), code: r.code.slice(0, 8), players: r.players, solo: r.solo },
        ...cur.gates,
      ].slice(0, 40)
      commitCodex({ cards, gates })
    },
    [commitCodex],
  )

  const setLang = useCallback((l: Lang) => commitPrefs({ ...latest.current.prefs, lang: l }), [commitPrefs])
  const setSound = useCallback((on: boolean) => commitPrefs({ ...latest.current.prefs, sound: on }), [commitPrefs])

  const saveProfile = useCallback(
    (patch: Partial<Profile>) => commitProfile({ ...latest.current.profile, ...patch }),
    [commitProfile],
  )

  const finishOnboarding = useCallback(
    (p: { name: string; hue: number; symbol: Profile["symbol"]; lang: Lang }) => {
      commitPrefs({ ...latest.current.prefs, lang: p.lang })
      commitProfile({ name: p.name, hue: p.hue, symbol: p.symbol, onboarded: true })
    },
    [commitPrefs, commitProfile],
  )

  const recordDiscovery = useCallback(
    (discoveryId: string): boolean => {
      if (!DISCOVERY_MAP[discoveryId]) return false
      const cur = latest.current.discovered
      if (cur.includes(discoveryId)) return false
      commitDiscovered([...cur, discoveryId])
      const before = getRank(cur.length)
      const after = getRank(cur.length + 1)
      if (after.index > before.index) {
        const l = latest.current.prefs.lang
        pushToast(`${makeT(l)("rankUp")} ${after.def.label[l]}`)
      }
      return true
    },
    [commitDiscovered, pushToast],
  )

  const completeJourney = useCallback(
    (r: { code: string; discovered: number; seconds: number; players: number; fullyMapped: boolean }): string[] => {
      const prevStats = latest.current.stats
      const record: JourneyRecord = {
        id: uid(),
        code: r.code,
        at: Date.now(),
        discovered: r.discovered,
        seconds: r.seconds,
        players: r.players,
      }
      const journeys = [record, ...prevStats.journeys].slice(0, 30)
      const totalSeconds = prevStats.totalSeconds + r.seconds

      // evaluate badges
      const owned = new Set(prevStats.badges)
      const newlyEarned: string[] = []
      const grant = (id: string) => {
        if (!owned.has(id)) {
          owned.add(id)
          newlyEarned.push(id)
        }
      }
      const totalDiscovered = latest.current.discovered.length
      if (journeys.length >= 1) grant("first_journey")
      if (journeys.length >= 5) grant("wanderer")
      if (totalDiscovered >= 10) grant("explorer")
      if (totalDiscovered >= TOTAL_DISCOVERIES) grant("chronicler")
      if (r.fullyMapped) grant("cartographer")
      const sawRare = latest.current.discovered.some((id) => DISCOVERY_MAP[id]?.tier === "advanced")
      if (sawRare) grant("loremaster")

      commitStats({ journeys, totalSeconds, badges: Array.from(owned) })
      return newlyEarned
    },
    [commitStats],
  )

  const toggleLiked = useCallback(
    (creationId: string) => {
      const cur = latest.current.showcase.liked
      const next = cur.includes(creationId) ? cur.filter((id) => id !== creationId) : [...cur, creationId]
      commitShowcase({ ...latest.current.showcase, liked: next })
    },
    [commitShowcase],
  )

  const toggleSaved = useCallback(
    (creationId: string) => {
      const cur = latest.current.showcase.saved
      const next = cur.includes(creationId) ? cur.filter((id) => id !== creationId) : [...cur, creationId]
      commitShowcase({ ...latest.current.showcase, saved: next })
    },
    [commitShowcase],
  )

  const isLiked = useCallback((creationId: string) => latest.current.showcase.liked.includes(creationId), [])
  const isSaved = useCallback((creationId: string) => latest.current.showcase.saved.includes(creationId), [])

  const rewardPi = useCallback(
    (amount: number, type: TransactionType, description: string) => {
      const current = latest.current.wallet
      const tx: Transaction = {
        id: uid(),
        type,
        status: "completed",
        amount,
        description: {
          ar: description,
          en: description,
          fr: description,
          zh: description,
          es: description,
        },
        timestamp: Date.now(),
      }
      const txs = [tx, ...current.transactions].slice(0, 200)
      commitWallet({
        ...current,
        piBalance: current.piBalance + amount,
        transactions: txs,
      })
    },
    [commitWallet],
  )

  const syncBlockchain = useCallback(() => {
    const current = latest.current.wallet
    commitWallet({
      ...current,
      blockchainSynced: true,
      lastSyncAt: Date.now(),
    })
  }, [commitWallet])

  const value: IramContextType = {
    ready,
    storageWarning,
    t,
    lang: prefs.lang,
    dir,
    profile,
    prefs,
    stats,
    discovered,
    showcase,
    wallet,
    codex,
    rank: getRank(discovered.length),
    unlockLoreCard,
    toasts,
    pushToast,
    setLang,
    setSound,
    saveProfile,
    finishOnboarding,
    recordDiscovery,
    completeJourney,
    toggleLiked,
    toggleSaved,
    isLiked,
    isSaved,
    rewardPi,
    syncBlockchain,
  }

  return <IramContext.Provider value={value}>{children}</IramContext.Provider>
}

export function useIram() {
  const ctx = useContext(IramContext)
  if (!ctx) throw new Error("useIram must be used within IramProvider")
  return ctx
}

export { BADGES }
