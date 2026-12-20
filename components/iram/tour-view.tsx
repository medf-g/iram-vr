"use client"

import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { useIram } from "@/contexts/iram-context"
import {
  IramEngine,
  type CameraMode,
  type CompanionState,
  type EngineHooks,
  type HudState,
  type ProximityInfo,
} from "@/lib/iram/engine"
import type { Iram3D } from "@/lib/iram/engine3d"
import { requestGyroPermission } from "@/lib/iram/device-orientation"
import { IramAudio } from "@/lib/iram/audio"
import { PuzzleManager, type LoreCard } from "@/lib/iram/puzzle"
import { LoreCardModal } from "./lore-card"
import { NarrationButton } from "./narration-button"
import { CameraModeSwitcher } from "./camera-mode-switcher"
import {
  generateCity,
  discoveriesByTier,
  DISCOVERY_MAP,
  tierUnlocked,
  rankForTier,
  formatClock,
  type CityLayout,
  type Discovery,
  type Tier,
} from "@/lib/iram/data"
import { Button, IconButton, Pill, tierColor, cx } from "./ui-bits"
import {
  ChevronLeft,
  ChatIcon,
  SendIcon,
  MicIcon,
  HandIcon,
  CompassIcon,
  CloseIcon,
  BookIcon,
  StarIcon,
  UsersIcon,
  SoundOnIcon,
  SoundOffIcon,
} from "./icons"

type ActiveEngine = IramEngine | Iram3D

function handoff(from: ActiveEngine, to: ActiveEngine) {
  to.px = from.px
  to.py = from.py
  to.setElapsed(from.getElapsed())
}

export interface TourConfig {
  seed: string
  code: string
  companions: { name: string; hue: number }[]
}

interface ChatLine {
  id: string
  author: string
  hue: number
  text: string
  me?: boolean
}

const MATE_LINES: Record<string, string[]> = {
  ar: ["انظروا هنا!", "هذا النقش مذهل", "لنتابع من هذا الممر", "وجدت شيئاً", "أين أنتم؟"],
  en: ["Look over here!", "This carving is amazing", "Let's go this way", "Found something", "Where are you?"],
  fr: ["Regardez ici !", "Cette gravure est superbe", "Allons par là", "J'ai trouvé quelque chose", "Où êtes-vous ?"],
  zh: ["看这里！", "这个雕刻太美了", "我们走这边", "我发现了东西", "你们在哪？"],
  es: ["¡Miren aquí!", "Este grabado es increíble", "Vamos por aquí", "Encontré algo", "¿Dónde están?"],
}

// Assign discovery content to the procedurally-placed markers, by tier.
function assignDiscoveries(layout: CityLayout, seedNum: number) {
  const pools: Record<Tier, Discovery[]> = {
    basic: [...discoveriesByTier("basic")],
    intermediate: [...discoveriesByTier("intermediate")],
    advanced: [...discoveriesByTier("advanced")],
  }
  const idx: Record<Tier, number> = { basic: 0, intermediate: 0, advanced: 0 }
  for (const m of layout.markers) {
    const pool = pools[m.tier]
    if (pool.length === 0) {
      m.discoveryId = null
      continue
    }
    const d = pool[idx[m.tier] % pool.length]
    idx[m.tier] += 1
    m.discoveryId = d.id
  }
}

export function TourView({
  config,
  onExit,
}: {
  config: TourConfig
  onExit: (result: { discovered: number; seconds: number; players: number; fullyMapped: boolean; code: string }) => void
}) {
  const { t, lang, dir, profile, recordDiscovery, pushToast, rank, unlockLoreCard } = useIram()
  const rtl = dir === "rtl"
  const rankRef = useRef(rank)
  rankRef.current = rank

  const rootRef = useRef<HTMLDivElement | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const glCanvasRef = useRef<HTMLCanvasElement | null>(null)
  const engineRef = useRef<IramEngine | null>(null)
  const engine3Ref = useRef<Iram3D | null>(null)
  const activeRef = useRef<ActiveEngine | null>(null)
  const layoutRef = useRef<CityLayout | null>(null)
  const hooksRef = useRef<EngineHooks | null>(null)
  const compsRef = useRef<CompanionState[]>([])
  const switchingRef = useRef(false)
  const lookRef = useRef<{ id: number; x: number; y: number; sx: number; sy: number; t: number } | null>(null)
  const autoWalkRef = useRef(false)
  const audioRef = useRef<IramAudio | null>(null)
  const justUnlockedRef = useRef(false)
  const [soundMuted, setSoundMuted] = useState(false)
  const puzzleRef = useRef<PuzzleManager | null>(null)
  const [loreCard, setLoreCard] = useState<LoreCard | null>(null)
  const [gatesOpened, setGatesOpened] = useState(0)
  const [gateHint, setGateHint] = useState<string | null>(null)

  const [mode, setMode] = useState<CameraMode>("map")
  const [loading3d, setLoading3d] = useState(false)
  const [autoWalk, setAutoWalk] = useState(false)
  const modeRef = useRef<CameraMode>("map")
  modeRef.current = mode

  const [hud, setHud] = useState<HudState>({ progress: 0, foundCount: 0, totalCount: 0, seconds: 0 })
  const [prox, setProx] = useState<ProximityInfo | null>(null)
  const [activeDiscovery, setActiveDiscovery] = useState<Discovery | null>(null)
  const [chatOpen, setChatOpen] = useState(false)
  const [talking, setTalking] = useState(false)
  const [lines, setLines] = useState<ChatLine[]>([])
  const [draft, setDraft] = useState("")
  const [minimap, setMinimap] = useState<ReturnType<IramEngine["getMinimap"]> | null>(null)
  const [completed, setCompleted] = useState(false)

  const hudRef = useRef(hud)
  hudRef.current = hud
  const chatEndRef = useRef<HTMLDivElement | null>(null)

  const companions = useMemo(() => config.companions, [config.companions])
  const players = companions.length + 1

  // joystick
  const joyRef = useRef<HTMLDivElement | null>(null)
  const [knob, setKnob] = useState({ x: 0, y: 0 })

  // ---- set up engine ----
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const layout = generateCity(config.seed)
    assignDiscoveries(layout, layout.seed)
    layoutRef.current = layout

    const comps: CompanionState[] = companions.map((c, i) => ({
      id: `c${i}`,
      name: c.name,
      hue: c.hue,
      x: layout.size / 2 + Math.cos((i / players) * Math.PI * 2) * 160,
      y: layout.size / 2 + Math.sin((i / players) * Math.PI * 2) * 160,
      vx: 0,
      vy: 0,
      pointing: 0,
    }))

    const hooks: EngineHooks = {
      onHud: (h) => setHud(h),
      onProximity: (p) => setProx(p),
      onDiscover: (index, _tier) => {
        const marker = layout.markers[index]
        const id = marker?.discoveryId
        if (!id) return
        const disc = DISCOVERY_MAP[id]
        if (!disc) return
        if (!tierUnlocked(disc.tier, rankRef.current.index)) {
          pushToast(`${t("zoneSealed")}: ${rankForTier(disc.tier).zone[lang]}`)
          return
        }
        recordDiscovery(id)
        setActiveDiscovery(disc)
      },
    }
    hooksRef.current = hooks
    compsRef.current = comps

    const audio = new IramAudio()
    audioRef.current = audio
    setSoundMuted(false)

    const puzzle = new PuzzleManager(layout, comps.length + 1, {
      onPlate: () => audio.plate(),
      onSync: () => audio.chime(),
      onRumble: () => audio.rumble(),
      onSolved: (_gate, card) => {
        setGatesOpened((n) => n + 1)
        setLoreCard(card)
        unlockLoreCard({ symbol: card.symbol, code: config.code, players, solo: !!puzzleRef.current?.solo })
        pushToast(`${t("gateSolvedToast")} ${t("teamProgressBoost")}`)
      },
    })
    puzzleRef.current = puzzle
    setGatesOpened(0)
    setLoreCard(null)

    const engine = new IramEngine(canvas, layout, comps, hooks)
    engine.setPuzzle(puzzle)
    engineRef.current = engine
    activeRef.current = engine
    engine.resize()
    engine.start()

    const onResize = () => {
      engine.resize()
      engine3Ref.current?.resize()
    }
    window.addEventListener("resize", onResize)

    // minimap refresh
    const miniIv = setInterval(() => {
      setMinimap(engine.getMinimap())
      const f = puzzle.focusGate
      setGateHint(
        !f || f.status === "open"
          ? null
          : f.status === "opening"
            ? "gateRumbling"
            : f.status === "charging"
              ? "gateCharging"
              : puzzle.solo
                ? "gateSoloHint"
                : "gateCoopHint",
      )
    }, 400)

    return () => {
      window.removeEventListener("resize", onResize)
      clearInterval(miniIv)
      engine.stop()
      engineRef.current = null
      engine3Ref.current?.dispose()
      engine3Ref.current = null
      audio.dispose()
      audioRef.current = null
      puzzleRef.current = null
      activeRef.current = null
      if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.seed])

  // detect full completion
  useEffect(() => {
    if (hud.totalCount > 0 && hud.foundCount >= hud.totalCount && !completed) {
      setCompleted(true)
    }
  }, [hud, completed])

  // simulated companion chatter
  useEffect(() => {
    if (companions.length === 0) return
    const iv = setInterval(() => {
      const c = companions[Math.floor(Math.random() * companions.length)]
      const pool = MATE_LINES[lang] ?? MATE_LINES.en
      const text = pool[Math.floor(Math.random() * pool.length)]
      setLines((prev) => [...prev.slice(-40), { id: `${Date.now()}-${Math.random()}`, author: c.name, hue: c.hue, text }])
    }, 7000)
    return () => clearInterval(iv)
  }, [companions, lang])

  useEffect(() => {
    if (chatOpen) chatEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [lines, chatOpen])

  // ---- joystick handlers ----
  const applyStick = useCallback((clientX: number, clientY: number) => {
    const el = joyRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    const cx0 = rect.left + rect.width / 2
    const cy0 = rect.top + rect.height / 2
    let dx = (clientX - cx0) / (rect.width / 2)
    let dy = (clientY - cy0) / (rect.height / 2)
    const mag = Math.hypot(dx, dy)
    if (mag > 1) {
      dx /= mag
      dy /= mag
    }
    activeRef.current?.setMove(dx, dy)
    setKnob({ x: dx, y: dy })
  }, [])

  const releaseStick = useCallback(() => {
    activeRef.current?.setMove(0, 0)
    setKnob({ x: 0, y: 0 })
  }, [])

  const doInteract = useCallback(() => {
    const ok = activeRef.current?.interact()
    if (!ok) pushToast(t("approachPoint"))
  }, [pushToast, t])

  const doPoint = useCallback(() => {
    activeRef.current?.point()
    pushToast(`${t("you")} — ${t("pointed")}`)
  }, [pushToast, t])

  const sendChat = useCallback(() => {
    const text = draft.trim()
    if (!text) return
    setLines((prev) => [...prev.slice(-40), { id: `${Date.now()}`, author: t("you"), hue: profile.hue, text, me: true }])
    setDraft("")
  }, [draft, t, profile.hue])

  const leave = useCallback(() => {
    onExit({
      discovered: hudRef.current.foundCount,
      seconds: hudRef.current.seconds,
      players,
      fullyMapped: hudRef.current.totalCount > 0 && hudRef.current.foundCount >= hudRef.current.totalCount,
      code: config.code,
    })
  }, [onExit, players, config.code])

  const enterImmersive = useCallback(() => {
    rootRef.current?.requestFullscreen?.().catch(() => {})
    try {
      const orientation = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }
      orientation?.lock?.("landscape").catch(() => {})
    } catch {}
  }, [])

  const leaveImmersive = useCallback(() => {
    if (document.fullscreenElement) document.exitFullscreen?.().catch(() => {})
    try {
      screen.orientation?.unlock?.()
    } catch {}
  }, [])

  const updateAutoWalk = useCallback((on: boolean) => {
    autoWalkRef.current = on
    setAutoWalk(on)
    engine3Ref.current?.setAutoWalk(on)
  }, [])

  const selectMode = useCallback(
    async (next: CameraMode) => {
      if (next === modeRef.current || switchingRef.current) return
      switchingRef.current = true
      // The motion permission prompt must run inside the tap, before any await.
      const permission = next === "gyro" || next === "vr" ? requestGyroPermission() : null
      try {
        const eng2 = engineRef.current
        if (!eng2) return
        const from = activeRef.current

        if (next === "map") {
          const eng3 = engine3Ref.current
          if (eng3) {
            eng3.setMove(0, 0)
            handoff(eng3, eng2)
            eng3.stop()
          }
          updateAutoWalk(false)
          leaveImmersive()
          eng2.resize()
          eng2.start()
          activeRef.current = eng2
          setMode("map")
          return
        }

        let eng3 = engine3Ref.current
        if (!eng3) {
          const glCanvas = glCanvasRef.current
          const layout = layoutRef.current
          const hooks = hooksRef.current
          if (!glCanvas || !layout || !hooks) return
          setLoading3d(true)
          try {
            const mod = await import("@/lib/iram/engine3d")
            eng3 = new mod.Iram3D(glCanvas, layout, compsRef.current, hooks)
            engine3Ref.current = eng3
            eng3.setAudio(audioRef.current)
            eng3.setPuzzle(puzzleRef.current)
          } catch {
            pushToast(t("webglUnavailable"))
            return
          } finally {
            setLoading3d(false)
          }
        }

        let finalMode: CameraMode = next
        if (permission) {
          const result = await permission
          if (result === "granted") {
            const ok = await eng3.enableGyro()
            if (!ok) pushToast(t("gyroUnavailable"))
            if (!ok && next === "gyro") finalMode = "walk"
          } else {
            pushToast(t(result === "denied" ? "gyroDenied" : "gyroUnavailable"))
            if (next === "gyro") finalMode = "walk"
          }
        }

        from?.setMove(0, 0)
        if (from === eng2) {
          handoff(eng2, eng3)
          eng2.stop()
        }
        activeRef.current = eng3
        eng3.setMode(finalMode)
        eng3.setAutoWalk(false)
        setAutoWalk(false)
        autoWalkRef.current = false
        eng3.start()
        setMode(finalMode)

        if (finalMode === "vr") {
          enterImmersive()
          pushToast(t("vrHint"))
        } else {
          leaveImmersive()
          pushToast(t(finalMode === "gyro" ? "gyroHint" : "dragToLook"))
        }
      } finally {
        switchingRef.current = false
      }
    },
    [pushToast, t, updateAutoWalk, enterImmersive, leaveImmersive],
  )

  // Browsers only allow audio after a tap; the first tap anywhere starts the soundscape.
  const unlockAudio = useCallback(() => {
    const a = audioRef.current
    if (!a || a.running) return
    const first = !a.started
    a.unlock()
    if (first) {
      justUnlockedRef.current = true
      setTimeout(() => {
        justUnlockedRef.current = false
      }, 500)
    }
  }, [])

  const toggleSound = useCallback(() => {
    const a = audioRef.current
    if (!a || justUnlockedRef.current) return
    const next = !a.muted
    a.setMuted(next)
    setSoundMuted(next)
  }, [])

  const onLookDown = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    if (modeRef.current === "map") return
    e.currentTarget.setPointerCapture(e.pointerId)
    lookRef.current = { id: e.pointerId, x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY, t: performance.now() }
  }, [])

  const onLookMove = useCallback((e: React.PointerEvent<HTMLCanvasElement>) => {
    const l = lookRef.current
    if (!l || l.id !== e.pointerId) return
    engine3Ref.current?.look((e.clientX - l.x) * 0.005, (e.clientY - l.y) * 0.005)
    l.x = e.clientX
    l.y = e.clientY
  }, [])

  const onLookEnd = useCallback(
    (e: React.PointerEvent<HTMLCanvasElement>) => {
      const l = lookRef.current
      if (!l || l.id !== e.pointerId) return
      lookRef.current = null
      const isTap = Math.hypot(e.clientX - l.sx, e.clientY - l.sy) < 8 && performance.now() - l.t < 350
      if (isTap && modeRef.current === "vr") updateAutoWalk(!autoWalkRef.current)
    },
    [updateAutoWalk],
  )

  // Gaze to interact in VR: staring at a discovery point for a moment triggers it.
  useEffect(() => {
    if (mode !== "vr" || !prox || activeDiscovery) return
    const id = setTimeout(() => doInteract(), 1600)
    return () => clearTimeout(id)
  }, [mode, prox, activeDiscovery, doInteract])

  useEffect(() => {
    if (activeDiscovery && autoWalkRef.current) updateAutoWalk(false)
  }, [activeDiscovery, updateAutoWalk])

  const progressPct = Math.round(hud.progress * 100)

  return (
    <div
      ref={rootRef}
      className="fixed inset-0 z-50 bg-iram-night text-foreground"
      onPointerDownCapture={unlockAudio}
      onPointerUpCapture={unlockAudio}
    >
      <canvas ref={canvasRef} className={cx("absolute inset-0 h-full w-full touch-none", mode !== "map" && "invisible")} />
      <canvas
        ref={glCanvasRef}
        className={cx("absolute inset-0 h-full w-full touch-none", mode === "map" && "invisible")}
        onPointerDown={onLookDown}
        onPointerMove={onLookMove}
        onPointerUp={onLookEnd}
        onPointerCancel={onLookEnd}
      />

      {/* top bar */}
      <div
        className={cx(
          "iram-safe-top pointer-events-none absolute inset-x-0 top-0 z-20 flex items-start justify-between gap-2 p-3",
          mode === "vr" && "hidden",
        )}
      >
        <div className="pointer-events-auto flex items-center gap-2">
          <IconButton aria-label={t("leaveTour")} onClick={leave} className="bg-card/70 backdrop-blur">
            <ChevronLeft className={cx("size-5", rtl && "-scale-x-100")} />
          </IconButton>
          <div className="flex items-center gap-1.5 rounded-full bg-card/70 px-3 py-2 text-xs backdrop-blur">
            <UsersIcon className="size-3.5 text-primary" />
            <span className="iram-nums">{players}/4</span>
          </div>
          <div className="flex items-center gap-1.5 rounded-full bg-card/70 px-3 py-2 text-xs backdrop-blur">
            <span className="iram-nums font-semibold tracking-widest">{config.code}</span>
          </div>
          <IconButton
            aria-label={t(soundMuted ? "unmuteSound" : "muteSound")}
            aria-pressed={soundMuted}
            onClick={toggleSound}
            className="size-8 bg-card/70 text-primary backdrop-blur"
          >
            {soundMuted ? <SoundOffIcon className="size-4" /> : <SoundOnIcon className="size-4" />}
          </IconButton>
        </div>
        <div className="pointer-events-auto rounded-2xl bg-card/70 px-3 py-2 backdrop-blur">
          <div className="mb-1 flex items-center gap-2 text-xs">
            <CompassIcon className="size-3.5 text-primary" />
            <span className="text-muted-foreground">{t("progress")}</span>
            <span className="iram-nums font-semibold text-primary">{progressPct}%</span>
            <span className="iram-nums text-muted-foreground">· {formatClock(hud.seconds)}</span>
          </div>
          <div className="h-1.5 w-32 overflow-hidden rounded-full bg-secondary">
            <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${progressPct}%` }} />
          </div>
        </div>
      </div>

      {/* camera mode switcher */}
      {mode !== "vr" && (
        <div className="iram-safe-top pointer-events-none absolute inset-x-0 top-16 z-30 px-3">
          <div className="pointer-events-auto inline-block">
            <CameraModeSwitcher mode={mode} loading={loading3d} onSelect={selectMode} />
          </div>
        </div>
      )}

      {/* stereoscopic overlay */}
      {mode === "vr" && (
        <VrOverlay
          progressPct={progressPct}
          nearDiscovery={!!prox && !activeDiscovery}
          autoWalk={autoWalk}
          muted={soundMuted}
          onToggleSound={toggleSound}
          onExit={() => selectMode("walk")}
        />
      )}

      {/* minimap */}
      {minimap && mode !== "vr" && (
        <div className={cx("iram-safe-top absolute top-24 z-20", rtl ? "left-3" : "right-3")}>
          <MiniMap data={minimap} />
        </div>
      )}

      {/* proximity hint */}
      {prox && !activeDiscovery && mode !== "vr" && (
        <div className="iram-toast-in pointer-events-none absolute left-1/2 top-28 z-20 -translate-x-1/2">
          <div className="flex items-center gap-2 rounded-full bg-card/85 px-4 py-2 text-sm backdrop-blur">
            <StarIcon className={cx("size-4", tierColor(prox.tier).text)} />
            <span>{t("interact")}</span>
          </div>
        </div>
      )}

      {/* gate puzzle hint and counter */}
      {gateHint && !prox && !activeDiscovery && mode !== "vr" && (
        <div className="iram-toast-in pointer-events-none absolute left-1/2 top-28 z-20 w-max max-w-[88%] -translate-x-1/2">
          <div className="rounded-full border border-primary/50 bg-card/85 px-4 py-2 text-center text-sm text-primary backdrop-blur">
            {t(gateHint as Parameters<typeof t>[0])}
          </div>
        </div>
      )}
      {gatesOpened > 0 && mode !== "vr" && (
        <div className={cx("pointer-events-none absolute top-36 z-20", rtl ? "right-3" : "left-3")}>
          <div className="rounded-full border border-primary/40 bg-card/80 px-3 py-1 text-xs text-primary backdrop-blur">
            {t("gatesOpened")}: {gatesOpened}/4
          </div>
        </div>
      )}

      {/* talking */}
      {talking && (
        <div className="iram-toast-in pointer-events-none absolute left-1/2 top-44 z-20 -translate-x-1/2 rounded-full bg-primary px-4 py-1.5 text-sm font-medium text-primary-foreground">
          {t("talking")}
        </div>
      )}

      {/* controls */}
      <div className="iram-safe-bottom pointer-events-none absolute inset-x-0 bottom-0 z-20">
        <div className="flex items-end justify-between p-4">
          {/* joystick */}
          <div
            ref={joyRef}
            className="pointer-events-auto relative size-32 touch-none rounded-full border border-border/60 bg-card/40 backdrop-blur"
            onPointerDown={(e) => {
              e.currentTarget.setPointerCapture(e.pointerId)
              applyStick(e.clientX, e.clientY)
            }}
            onPointerMove={(e) => {
              if (e.buttons > 0 || e.pointerType === "touch") applyStick(e.clientX, e.clientY)
            }}
            onPointerUp={releaseStick}
            onPointerCancel={releaseStick}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <CompassIcon className="size-6 text-muted-foreground/30" />
            </div>
            <div
              className="absolute left-1/2 top-1/2 size-12 rounded-full bg-primary/90 shadow-lg"
              style={{ transform: `translate(calc(-50% + ${knob.x * 34}px), calc(-50% + ${knob.y * 34}px))` }}
            />
          </div>

          {/* action cluster */}
          <div className="pointer-events-auto flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <IconButton aria-label={t("point")} onClick={doPoint} className="size-12 bg-card/70 backdrop-blur">
                <HandIcon className="size-5" />
              </IconButton>
              <button
                className={cx(
                  "iram-press flex size-12 items-center justify-center rounded-xl border backdrop-blur",
                  talking ? "iram-pulse-ring border-primary bg-primary text-primary-foreground" : "border-border bg-card/70",
                )}
                aria-label={t("holdToTalk")}
                onPointerDown={() => setTalking(true)}
                onPointerUp={() => setTalking(false)}
                onPointerLeave={() => setTalking(false)}
              >
                <MicIcon className="size-5" />
              </button>
              <IconButton aria-label={t("chat")} onClick={() => setChatOpen(true)} className="size-12 bg-card/70 backdrop-blur">
                <ChatIcon className="size-5" />
              </IconButton>
            </div>
            <button
              className="iram-press flex h-16 w-16 flex-col items-center justify-center gap-0.5 rounded-full bg-primary text-primary-foreground shadow-xl shadow-primary/30 disabled:opacity-40"
              onClick={doInteract}
              aria-label={t("interact")}
            >
              <StarIcon className="size-6" />
              <span className="text-[10px] font-semibold">{t("interact")}</span>
            </button>
          </div>
        </div>
      </div>

      {/* discovery modal */}
      {activeDiscovery && (
        <DiscoveryModal discovery={activeDiscovery} lang={lang} onClose={() => setActiveDiscovery(null)} />
      )}

      {loreCard && <LoreCardModal card={loreCard} solo={!!puzzleRef.current?.solo} onClose={() => setLoreCard(null)} />}

      {/* chat panel */}
      {chatOpen && (
        <div className="absolute inset-0 z-40 flex flex-col justify-end bg-black/40" onClick={() => setChatOpen(false)}>
          <div
            className="iram-slide-up flex max-h-[72%] flex-col rounded-t-3xl border-t border-border bg-card"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-border/60 p-4">
              <div className="flex items-center gap-2">
                <ChatIcon className="size-5 text-primary" />
                <span className="font-semibold">{t("chat")}</span>
              </div>
              <IconButton aria-label={t("close")} onClick={() => setChatOpen(false)}>
                <CloseIcon className="size-5" />
              </IconButton>
            </div>
            <div className="iram-no-scrollbar flex-1 space-y-2 overflow-y-auto p-4">
              {lines.length === 0 && (
                <p className="py-8 text-center text-sm text-muted-foreground">{t("sendMessage")}</p>
              )}
              {lines.map((l) => (
                <div key={l.id} className={cx("flex", l.me ? "justify-end" : "justify-start")}>
                  <div
                    className={cx(
                      "max-w-[75%] rounded-2xl px-3 py-2 text-sm",
                      l.me ? "bg-primary text-primary-foreground" : "bg-secondary text-secondary-foreground",
                    )}
                  >
                    {!l.me && (
                      <div className="mb-0.5 text-[11px] font-medium" style={{ color: `oklch(0.8 0.12 ${l.hue})` }}>
                        {l.author}
                      </div>
                    )}
                    <div className="whitespace-pre-wrap break-words">{l.text}</div>
                  </div>
                </div>
              ))}
              <div ref={chatEndRef} />
            </div>
            <div className="flex items-center gap-2 border-t border-border/60 p-3 iram-safe-bottom">
              <input
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.nativeEvent.isComposing && (e as unknown as { keyCode: number }).keyCode !== 229) {
                    e.preventDefault()
                    sendChat()
                  }
                }}
                placeholder={t("sendMessage")}
                className="min-w-0 flex-1 rounded-full border border-input bg-background px-4 py-2.5 text-sm outline-none focus:ring-2 focus:ring-primary/50"
              />
              <IconButton aria-label={t("send")} onClick={sendChat} className="bg-primary text-primary-foreground">
                <SendIcon className={cx("size-5", rtl && "-scale-x-100")} />
              </IconButton>
            </div>
          </div>
        </div>
      )}

      {/* completion overlay */}
      {completed && (
        <div className="absolute inset-0 z-[45] flex items-center justify-center bg-black/60 p-4">
          <div className="iram-pop w-full max-w-sm rounded-3xl border border-primary/40 bg-card p-6 text-center">
            <div className="iram-float mx-auto mb-4 flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <StarIcon className="size-8" />
            </div>
            <h3 className="text-xl font-bold">{t("tourComplete")}</h3>
            <p className="mt-2 text-sm text-muted-foreground">{t("tourCompleteDesc")}</p>
            <Button className="mt-5 w-full" onClick={leave}>
              {t("leaveTour")}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

/* ---------- MiniMap ---------- */
function MiniMap({ data }: { data: ReturnType<IramEngine["getMinimap"]> }) {
  const S = 92
  const toPx = (x: number, y: number) => ({ x: (x / data.size) * S, y: (y / data.size) * S })
  return (
    <div className="rounded-2xl border border-border/60 bg-card/70 p-1.5 backdrop-blur">
      <div className="relative overflow-hidden rounded-lg bg-iram-night/80" style={{ width: S, height: S }}>
        {data.markers.map((m, i) => {
          const p = toPx(m.x, m.y)
          return (
            <div
              key={i}
              className="absolute size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full"
              style={{ left: p.x, top: p.y, background: m.found ? "var(--iram-gold)" : "oklch(0.5 0.03 262)" }}
            />
          )
        })}
        {data.gates?.map((g, i) => {
          const p = toPx(g.x, g.y)
          return (
            <div
              key={`g${i}`}
              className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rotate-45 border border-primary"
              style={{ left: p.x, top: p.y, background: g.open ? "var(--iram-gold)" : "transparent" }}
            />
          )
        })}
        {data.companions.map((c, i) => {
          const p = toPx(c.x, c.y)
          return (
            <div
              key={i}
              className="absolute size-2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/40"
              style={{ left: p.x, top: p.y, background: `oklch(0.7 0.12 ${c.hue})` }}
            />
          )
        })}
        {(() => {
          const p = toPx(data.player.x, data.player.y)
          return (
            <>
              <div className="absolute size-0" style={{ left: p.x, top: p.y, transform: `rotate(${data.heading}rad)` }}>
                <div className="absolute left-0 top-0 h-0.5 w-4 -translate-y-1/2 rounded-full bg-primary" />
              </div>
              <div
                className="absolute size-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white bg-primary"
                style={{ left: p.x, top: p.y }}
              />
            </>
          )
        })()}
      </div>
    </div>
  )
}

/* ---------- Stereoscopic (Cardboard) overlay ---------- */
function VrOverlay({
  progressPct,
  nearDiscovery,
  autoWalk,
  muted,
  onToggleSound,
  onExit,
}: {
  progressPct: number
  nearDiscovery: boolean
  autoWalk: boolean
  muted: boolean
  onToggleSound: () => void
  onExit: () => void
}) {
  const { t } = useIram()
  return (
    <div className="pointer-events-none absolute inset-0 z-30">
      <div className="absolute inset-y-0 left-1/2 w-0.5 -translate-x-1/2 bg-black" />
      {[0, 50].map((left) => (
        <div
          key={left}
          className="absolute inset-y-0 flex w-1/2 flex-col items-center justify-between py-3"
          style={{ left: `${left}%` }}
        >
          <div className="rounded-full bg-card/70 px-3 py-1 text-xs backdrop-blur">
            <span className="iram-nums font-semibold text-primary">{progressPct}%</span>
          </div>
          <div className="flex flex-col items-center gap-2">
            <div
              className={cx(
                "size-3 rounded-full border-2 border-primary/90",
                nearDiscovery && "iram-pulse-ring bg-primary/70",
              )}
            />
            {nearDiscovery && (
              <div className="iram-toast-in rounded-full bg-card/80 px-3 py-1 text-xs backdrop-blur">{t("interact")}</div>
            )}
          </div>
          <div className="rounded-full bg-card/60 px-3 py-1 text-[11px] text-muted-foreground backdrop-blur">
            {t(autoWalk ? "autoWalkOn" : "autoWalkOff")}
          </div>
        </div>
      ))}
      <button
        type="button"
        aria-label={t("exitVr")}
        onClick={onExit}
        className="iram-press pointer-events-auto absolute left-1/2 top-3 flex size-9 -translate-x-1/2 items-center justify-center rounded-full border border-primary/50 bg-card/85 text-primary backdrop-blur"
      >
        <CloseIcon className="size-4" />
      </button>
      <button
        type="button"
        aria-label={t(muted ? "unmuteSound" : "muteSound")}
        aria-pressed={muted}
        onClick={onToggleSound}
        className="iram-press pointer-events-auto absolute left-1/2 top-3 ml-7 flex size-9 items-center justify-center rounded-full border border-primary/30 bg-card/70 text-primary backdrop-blur"
      >
        {muted ? <SoundOffIcon className="size-4" /> : <SoundOnIcon className="size-4" />}
      </button>
    </div>
  )
}

/* ---------- Discovery modal ---------- */
function DiscoveryModal({
  discovery,
  lang,
  onClose,
}: {
  discovery: Discovery
  lang: "ar" | "en" | "fr" | "zh" | "es"
  onClose: () => void
}) {
  const { t } = useIram()
  const tc = tierColor(discovery.tier)
  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onClose}>
      <div
        className="iram-pop w-full max-w-sm overflow-hidden rounded-3xl border border-primary/40 bg-card shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="iram-hero relative p-6 pb-5">
          <div className="relative flex items-start justify-between">
            <div className="iram-pulse-ring flex size-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
              <BookIcon className="size-7" />
            </div>
            <Pill className={cx(tc.bg, tc.text)}>{t(`tier_${discovery.tier}`)}</Pill>
          </div>
          <p className="relative mt-4 text-xs font-medium uppercase tracking-wide text-primary">{t("newDiscovery")}</p>
          <h3 className="relative mt-1 text-xl font-bold text-balance">{discovery.title[lang]}</h3>
          <p className="relative mt-1 text-xs text-muted-foreground">{t(`cat_${discovery.category}`)}</p>
        </div>
        <div className="iram-no-scrollbar max-h-[38vh] overflow-y-auto p-6 pt-4">
          <p className="text-sm leading-relaxed text-muted-foreground">{discovery.body[lang]}</p>
          <NarrationButton className="mt-4" lang={lang} text={`${discovery.title[lang]}. ${discovery.body[lang]}`} />
        </div>
        <div className="p-4 pt-0">
          <Button className="w-full" onClick={onClose}>
            {t("close")}
          </Button>
        </div>
      </div>
    </div>
  )
}
