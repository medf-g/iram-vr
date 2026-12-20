import type { CityLayout, Structure, Tier } from "./data"
import { mulberry32 } from "./data"
import { drawSymbol, GATE_HALF, PLATE_FORWARD, PLATE_R, PLATE_SIDE, type Gate, type Occupant, type PuzzleManager } from "./puzzle"

export interface CompanionState {
  id: string
  name: string
  hue: number
  x: number
  y: number
  vx: number
  vy: number
  pointing: number // timestamp ms until which pointing gesture shows
}

export interface HudState {
  progress: number // 0..1
  foundCount: number
  totalCount: number
  seconds: number
}

export interface ProximityInfo {
  index: number
  tier: Tier
}

export interface EngineHooks {
  onHud: (h: HudState) => void
  onProximity: (p: ProximityInfo | null) => void
  onDiscover: (index: number, tier: Tier) => void
}

export type CameraMode = "map" | "walk" | "gyro" | "vr"

const TIER_HUE: Record<Tier, number> = { basic: 145, intermediate: 235, advanced: 320 }

function struHeight(s: Structure): number {
  switch (s.kind) {
    case "palace":
      return 90
    case "pillar":
      return 120
    case "room":
      return 50
    case "arch":
      return 70
    case "plaza":
      return 4
  }
}

export class IramEngine {
  private canvas: HTMLCanvasElement
  private ctx: CanvasRenderingContext2D
  private layout: CityLayout
  private hooks: EngineHooks
  private raf = 0
  private running = false
  private dpr = 1
  private W = 0
  private H = 0

  // camera
  private scale = 0.6

  // player
  px: number
  py: number
  private pvx = 0
  private pvy = 0
  private facing = 0
  private moveX = 0
  private moveY = 0

  private companions: CompanionState[] = []
  private stars: { x: number; y: number; r: number; p: number }[] = []
  private elapsed = 0
  private lastTs = 0
  private lastHud = 0
  private proxIndex = -1
  private pointFlash = 0
  private puzzle: PuzzleManager | null = null

  setPuzzle(p: PuzzleManager | null) {
    this.puzzle = p
  }

  private occupants(): Occupant[] {
    const list: Occupant[] = [{ id: "me", x: this.px, y: this.py }]
    for (const c of this.companions) list.push({ id: c.id, x: c.x, y: c.y, ref: c })
    return list
  }

  constructor(canvas: HTMLCanvasElement, layout: CityLayout, companions: CompanionState[], hooks: EngineHooks) {
    this.canvas = canvas
    this.layout = layout
    this.hooks = hooks
    const ctx = canvas.getContext("2d")
    if (!ctx) throw new Error("no ctx")
    this.ctx = ctx
    this.px = layout.size / 2
    this.py = layout.size / 2 + 120
    this.companions = companions

    // starfield (screen space, generated deterministically)
    const rng = mulberry32(layout.seed ^ 0x9e3779b9)
    for (let i = 0; i < 90; i++) {
      this.stars.push({ x: rng(), y: rng() * 0.6, r: rng() * 1.4 + 0.4, p: rng() })
    }
  }

  resize() {
    const rect = this.canvas.getBoundingClientRect()
    this.dpr = Math.min(window.devicePixelRatio || 1, 2)
    this.W = rect.width
    this.H = rect.height
    this.canvas.width = Math.floor(this.W * this.dpr)
    this.canvas.height = Math.floor(this.H * this.dpr)
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0)
  }

  start() {
    if (this.running) return
    this.running = true
    this.lastTs = performance.now()
    this.raf = requestAnimationFrame(this.loop)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
  }

  setMove(x: number, y: number) {
    // x,y in -1..1
    const m = Math.hypot(x, y)
    if (m > 1) {
      x /= m
      y /= m
    }
    this.moveX = x
    this.moveY = y
  }

  point() {
    this.pointFlash = performance.now() + 900
  }

  interact(): boolean {
    if (this.proxIndex < 0) return false
    const marker = this.layout.markers[this.proxIndex]
    if (!marker || marker.found) return false
    marker.found = true
    this.hooks.onDiscover(this.proxIndex, marker.tier)
    this.emitHud(true)
    return true
  }

  private foundCount() {
    return this.layout.markers.filter((m) => m.found).length
  }

  private emitHud(force = false) {
    const now = performance.now()
    if (!force && now - this.lastHud < 250) return
    this.lastHud = now
    const total = this.layout.markers.length
    const found = this.foundCount()
    this.hooks.onHud({
      progress: total ? found / total : 0,
      foundCount: found,
      totalCount: total,
      seconds: Math.floor(this.elapsed),
    })
  }

  private loop = (ts: number) => {
    if (!this.running) return
    let dt = (ts - this.lastTs) / 1000
    this.lastTs = ts
    if (dt > 0.05) dt = 0.05
    this.elapsed += dt
    this.update(dt)
    this.render()
    this.emitHud()
    this.raf = requestAnimationFrame(this.loop)
  }

  private update(dt: number) {
    const speed = 260
    this.pvx = this.moveX * speed
    this.pvy = this.moveY * speed
    if (Math.hypot(this.pvx, this.pvy) > 1) {
      this.facing = Math.atan2(this.pvy, this.pvx)
    }
    this.px += this.pvx * dt
    this.py += this.pvy * dt

    const pad = 60
    this.px = Math.max(pad, Math.min(this.layout.size - pad, this.px))
    this.py = Math.max(pad, Math.min(this.layout.size - pad, this.py))

    this.puzzle?.update(dt, this.occupants())

    // companions wander
    for (const c of this.companions) {
      if (!this.puzzle?.isDriving(c.id) && Math.random() < 0.012) {
        const a = Math.random() * Math.PI * 2
        c.vx = Math.cos(a) * 70
        c.vy = Math.sin(a) * 70
      }
      c.x += c.vx * dt
      c.y += c.vy * dt
      c.x = Math.max(pad, Math.min(this.layout.size - pad, c.x))
      c.y = Math.max(pad, Math.min(this.layout.size - pad, c.y))
    }

    // proximity to nearest unfound marker
    let best = -1
    let bestD = 90
    this.layout.markers.forEach((m, i) => {
      if (m.found) return
      const d = Math.hypot(m.x - this.px, m.y - this.py)
      if (d < bestD) {
        bestD = d
        best = i
      }
    })
    if (best !== this.proxIndex) {
      this.proxIndex = best
      this.hooks.onProximity(best >= 0 ? { index: best, tier: this.layout.markers[best].tier } : null)
    }
  }

  // world -> screen (oblique with height applied at draw time)
  private toScreen(x: number, y: number) {
    const s = this.scale
    return {
      sx: this.W / 2 + (x - this.px) * s,
      sy: this.H / 2 + (y - this.py) * s,
    }
  }

  private render() {
    const ctx = this.ctx
    const now = performance.now()

    // sky
    const sky = ctx.createLinearGradient(0, 0, 0, this.H)
    sky.addColorStop(0, "#141230")
    sky.addColorStop(0.5, "#1d1a3a")
    sky.addColorStop(1, "#2a2140")
    ctx.fillStyle = sky
    ctx.fillRect(0, 0, this.W, this.H)

    // stars
    for (const st of this.stars) {
      const tw = 0.4 + 0.6 * (0.5 + 0.5 * Math.sin(now / 1000 + st.p * 10))
      ctx.globalAlpha = tw
      ctx.fillStyle = "#f4e9c8"
      ctx.beginPath()
      ctx.arc(st.x * this.W, st.y * this.H, st.r, 0, Math.PI * 2)
      ctx.fill()
    }
    ctx.globalAlpha = 1

    // moon glow
    const mg = ctx.createRadialGradient(this.W * 0.8, this.H * 0.16, 4, this.W * 0.8, this.H * 0.16, 90)
    mg.addColorStop(0, "rgba(240,232,200,0.85)")
    mg.addColorStop(1, "rgba(240,232,200,0)")
    ctx.fillStyle = mg
    ctx.fillRect(this.W * 0.8 - 90, this.H * 0.16 - 90, 180, 180)

    // ground (sand)
    const groundTop = this.toScreen(0, 0).sy
    const g = ctx.createLinearGradient(0, Math.max(0, groundTop), 0, this.H)
    g.addColorStop(0, "#3a2f24")
    g.addColorStop(1, "#54432f")
    ctx.fillStyle = g
    ctx.fillRect(0, 0, this.W, this.H)
    // re-draw sky above horizon-ish: keep it simple, sand fills; overlay subtle grid glow near player
    const pg = ctx.createRadialGradient(this.W / 2, this.H / 2, 10, this.W / 2, this.H / 2, this.W * 0.7)
    pg.addColorStop(0, "rgba(212,175,90,0.10)")
    pg.addColorStop(1, "rgba(0,0,0,0)")
    ctx.fillStyle = pg
    ctx.fillRect(0, 0, this.W, this.H)

    // pressure plates and energy beams lie on the ground, under everything else
    if (this.puzzle) for (const g of this.puzzle.gates) this.drawPlates(g, now)

    // collect drawables (structures + markers + avatars) and sort by world y for painter's order
    type Draw = { y: number; fn: () => void }
    const draws: Draw[] = []
    if (this.puzzle) {
      for (const g of this.puzzle.gates) draws.push({ y: g.y, fn: () => this.drawGate(g, now) })
      const guide = this.puzzle.guide
      if (guide.visible) {
        draws.push({
          y: guide.y,
          fn: () => {
            ctx.globalAlpha = 0.7
            this.drawAvatar(guide.x, guide.y, 85, false)
            ctx.globalAlpha = 1
          },
        })
      }
    }

    for (const s of this.layout.structures) {
      draws.push({ y: s.y + s.h, fn: () => this.drawStructure(s) })
    }
    this.layout.markers.forEach((m, i) => {
      draws.push({ y: m.y, fn: () => this.drawMarker(m.x, m.y, m.tier, m.found, i) })
    })
    for (const c of this.companions) {
      draws.push({ y: c.y, fn: () => this.drawAvatar(c.x, c.y, c.hue, c.pointing > now || false) })
    }
    draws.push({ y: this.py, fn: () => this.drawPlayer() })

    draws.sort((a, b) => a.y - b.y)
    for (const d of draws) d.fn()

    // vignette
    const vg = ctx.createRadialGradient(this.W / 2, this.H / 2, this.H * 0.4, this.W / 2, this.H / 2, this.H * 0.85)
    vg.addColorStop(0, "rgba(0,0,0,0)")
    vg.addColorStop(1, "rgba(0,0,0,0.4)")
    ctx.fillStyle = vg
    ctx.fillRect(0, 0, this.W, this.H)
  }

  private drawStructure(s: Structure) {
    const ctx = this.ctx
    const sc = this.scale
    const height = struHeight(s) * sc
    const { sx, sy } = this.toScreen(s.x, s.y)
    const w = s.w * sc
    const h = s.h * sc

    // cull
    if (sx + w < -50 || sx - 50 > this.W || sy + h < -50 || sy - height - 50 > this.H) return

    if (s.kind === "plaza") {
      ctx.fillStyle = `oklch(0.4 0.05 ${s.hue})`
      ctx.strokeStyle = `oklch(0.62 0.1 ${s.hue})`
      ctx.lineWidth = 2
      this.roundRect(sx, sy, w, h, 8)
      ctx.fill()
      ctx.stroke()
      // ornament cross lines
      ctx.strokeStyle = `oklch(0.55 0.08 ${s.hue} / 0.5)`
      ctx.beginPath()
      ctx.moveTo(sx + w / 2, sy)
      ctx.lineTo(sx + w / 2, sy + h)
      ctx.moveTo(sx, sy + h / 2)
      ctx.lineTo(sx + w, sy + h / 2)
      ctx.stroke()
      return
    }

    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.28)"
    this.roundRect(sx + 4, sy + 6, w, h, 6)
    ctx.fill()

    if (s.kind === "pillar") {
      // column: base ellipse + shaft + capital
      const cxp = sx + w / 2
      const topY = sy - height
      ctx.fillStyle = `oklch(0.5 0.07 ${s.hue})`
      ctx.beginPath()
      ctx.ellipse(cxp, sy + h / 2, w * 0.6, h * 0.35, 0, 0, Math.PI * 2)
      ctx.fill()
      // shaft
      const grd = ctx.createLinearGradient(sx, 0, sx + w, 0)
      grd.addColorStop(0, `oklch(0.6 0.09 ${s.hue})`)
      grd.addColorStop(0.5, `oklch(0.82 0.12 ${s.hue})`)
      grd.addColorStop(1, `oklch(0.55 0.08 ${s.hue})`)
      ctx.fillStyle = grd
      ctx.fillRect(sx + w * 0.15, topY, w * 0.7, height + h * 0.3)
      // capital
      ctx.fillStyle = `oklch(0.86 0.12 ${s.hue})`
      this.roundRect(sx, topY - h * 0.25, w, h * 0.5, 3)
      ctx.fill()
      return
    }

    // palace / room / arch: extruded block
    const topY = sy - height
    // front face
    ctx.fillStyle = `oklch(0.42 0.06 ${s.hue})`
    ctx.fillRect(sx, sy, w, -height + h)
    ctx.fillStyle = `oklch(0.38 0.05 ${s.hue})`
    ctx.fillRect(sx, sy + h - height, w, height * 0 + 0) // no-op guard
    // side gradient front
    const fg = ctx.createLinearGradient(0, topY, 0, sy + h)
    fg.addColorStop(0, `oklch(0.5 0.07 ${s.hue})`)
    fg.addColorStop(1, `oklch(0.34 0.05 ${s.hue})`)
    ctx.fillStyle = fg
    ctx.fillRect(sx, topY + h, w, height)
    // top face
    ctx.fillStyle = `oklch(0.66 0.09 ${s.hue})`
    this.roundRect(sx, topY, w, h, 5)
    ctx.fill()
    // roof ornament
    ctx.strokeStyle = `oklch(0.82 0.12 ${s.hue} / 0.6)`
    ctx.lineWidth = 1.5
    ctx.strokeRect(sx + 4, topY + 4, w - 8, h - 8)

    if (s.kind === "arch") {
      // arch opening on front
      ctx.fillStyle = "rgba(20,15,30,0.75)"
      ctx.beginPath()
      const aw = w * 0.5
      const ax = sx + w / 2 - aw / 2
      const ay = sy + h - 2
      ctx.moveTo(ax, ay)
      ctx.lineTo(ax, ay - height * 0.5)
      ctx.quadraticCurveTo(ax + aw / 2, ay - height * 0.85, ax + aw, ay - height * 0.5)
      ctx.lineTo(ax + aw, ay)
      ctx.fill()
    } else if (s.kind === "palace") {
      // windows
      ctx.fillStyle = `oklch(0.78 0.13 82 / 0.5)`
      const cols = 3
      for (let i = 0; i < cols; i++) {
        const wx = sx + (w / (cols + 1)) * (i + 1) - 4
        ctx.fillRect(wx, topY + h + height * 0.35, 8, height * 0.3)
      }
    }
  }

  private drawMarker(x: number, y: number, tier: Tier, found: boolean, index: number) {
    const ctx = this.ctx
    const { sx, sy } = this.toScreen(x, y)
    const now = performance.now()
    const hue = TIER_HUE[tier]
    if (found) {
      ctx.strokeStyle = `oklch(0.7 0.1 ${hue} / 0.7)`
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(sx, sy, 8, 0, Math.PI * 2)
      ctx.stroke()
      ctx.beginPath()
      ctx.moveTo(sx - 3, sy)
      ctx.lineTo(sx - 1, sy + 3)
      ctx.lineTo(sx + 4, sy - 3)
      ctx.stroke()
      return
    }
    const pulse = 0.5 + 0.5 * Math.sin(now / 400 + index)
    const rr = 16 + pulse * 8
    const glow = ctx.createRadialGradient(sx, sy, 2, sx, sy, rr + 12)
    glow.addColorStop(0, `oklch(0.85 0.15 ${hue} / 0.9)`)
    glow.addColorStop(1, `oklch(0.85 0.15 ${hue} / 0)`)
    ctx.fillStyle = glow
    ctx.beginPath()
    ctx.arc(sx, sy, rr + 12, 0, Math.PI * 2)
    ctx.fill()
    // beam
    ctx.fillStyle = `oklch(0.9 0.15 ${hue} / ${0.15 + pulse * 0.15})`
    ctx.beginPath()
    ctx.moveTo(sx - 6, sy)
    ctx.lineTo(sx, sy - 60)
    ctx.lineTo(sx + 6, sy)
    ctx.fill()
    // core
    ctx.fillStyle = `oklch(0.92 0.14 ${hue})`
    ctx.beginPath()
    ctx.arc(sx, sy, 6, 0, Math.PI * 2)
    ctx.fill()
  }

  private drawAvatar(x: number, y: number, hue: number, pointing: boolean) {
    const ctx = this.ctx
    const { sx, sy } = this.toScreen(x, y)
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.3)"
    ctx.beginPath()
    ctx.ellipse(sx, sy + 8, 12, 5, 0, 0, Math.PI * 2)
    ctx.fill()
    // body
    const g = ctx.createLinearGradient(sx, sy - 24, sx, sy + 6)
    g.addColorStop(0, `oklch(0.8 0.12 ${hue})`)
    g.addColorStop(1, `oklch(0.5 0.1 ${hue})`)
    ctx.fillStyle = g
    this.roundRect(sx - 8, sy - 22, 16, 28, 7)
    ctx.fill()
    // head
    ctx.fillStyle = `oklch(0.86 0.09 ${hue})`
    ctx.beginPath()
    ctx.arc(sx, sy - 26, 7, 0, Math.PI * 2)
    ctx.fill()
    if (pointing) {
      ctx.fillStyle = "oklch(0.85 0.14 82)"
      ctx.beginPath()
      ctx.arc(sx + 14, sy - 30, 4, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  private drawPlayer() {
    const ctx = this.ctx
    const sx = this.W / 2
    const sy = this.H / 2
    const now = performance.now()
    // shadow
    ctx.fillStyle = "rgba(0,0,0,0.35)"
    ctx.beginPath()
    ctx.ellipse(sx, sy + 10, 14, 6, 0, 0, Math.PI * 2)
    ctx.fill()
    // ring
    ctx.strokeStyle = "oklch(0.82 0.13 82 / 0.7)"
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.arc(sx, sy + 8, 18, 0, Math.PI * 2)
    ctx.stroke()
    // body
    const g = ctx.createLinearGradient(sx, sy - 30, sx, sy + 8)
    g.addColorStop(0, "oklch(0.88 0.13 82)")
    g.addColorStop(1, "oklch(0.6 0.12 82)")
    ctx.fillStyle = g
    this.roundRect(sx - 10, sy - 28, 20, 36, 9)
    ctx.fill()
    // head
    ctx.fillStyle = "oklch(0.9 0.09 82)"
    ctx.beginPath()
    ctx.arc(sx, sy - 34, 9, 0, Math.PI * 2)
    ctx.fill()
    // facing indicator
    const fx = sx + Math.cos(this.facing) * 22
    const fy = sy + Math.sin(this.facing) * 22
    ctx.fillStyle = "oklch(0.92 0.14 82)"
    ctx.beginPath()
    ctx.arc(fx, fy, 3.5, 0, Math.PI * 2)
    ctx.fill()
    // point flash
    if (this.pointFlash > now) {
      ctx.strokeStyle = "oklch(0.85 0.14 82 / 0.8)"
      ctx.lineWidth = 2
      ctx.beginPath()
      ctx.arc(sx, sy - 4, 26 + (1 - (this.pointFlash - now) / 900) * 20, 0, Math.PI * 2)
      ctx.stroke()
    }
  }

  private drawPlates(g: Gate, now: number) {
    const ctx = this.ctx
    const sc = this.scale
    const gate = this.toScreen(g.x, g.y)
    const r = PLATE_R * sc
    if (Math.abs(gate.sx - this.W / 2) > this.W + 400 || Math.abs(gate.sy - this.H / 2) > this.H + 400) return

    for (const p of g.plates) {
      const { sx, sy } = this.toScreen(p.x, p.y)
      const glow = p.glow
      if (glow > 0.02) {
        const gl = ctx.createRadialGradient(sx, sy, r * 0.3, sx, sy, r * 2.2)
        gl.addColorStop(0, `rgba(240,200,90,${0.55 * glow})`)
        gl.addColorStop(1, "rgba(240,200,90,0)")
        ctx.fillStyle = gl
        ctx.beginPath()
        ctx.arc(sx, sy, r * 2.2, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = glow > 0.5 ? "#6b5326" : "#3a3024"
      ctx.strokeStyle = `rgba(232,200,114,${0.35 + glow * 0.65})`
      ctx.lineWidth = 2
      this.roundRect(sx - r, sy - r, r * 2, r * 2, 6)
      ctx.fill()
      ctx.stroke()
      drawSymbol(ctx, p.symbol, sx, sy, r * 0.72, `rgba(240,205,110,${0.45 + glow * 0.55})`)
    }

    if (g.charge > 0.02) {
      const gs = this.toScreen(g.x, g.y)
      for (const p of g.plates) {
        const { sx, sy } = this.toScreen(p.x, p.y)
        const pulse = 0.6 + 0.4 * Math.sin(now / 90)
        ctx.strokeStyle = `rgba(255,224,130,${0.25 + 0.6 * g.charge * pulse})`
        ctx.lineWidth = 2 + g.charge * 4
        ctx.beginPath()
        ctx.moveTo(sx, sy)
        ctx.lineTo(gs.sx, gs.sy)
        ctx.stroke()
      }
    }
  }

  private drawGate(g: Gate, now: number) {
    const ctx = this.ctx
    const sc = this.scale
    const { sx, sy } = this.toScreen(g.x, g.y)
    if (sx < -200 || sx > this.W + 200 || sy < -200 || sy > this.H + 200) return

    ctx.save()
    ctx.translate(sx, sy)
    ctx.rotate(Math.atan2(-g.fx, g.fy))
    const half = GATE_HALF * sc
    const thick = 26 * sc
    // stone jambs
    ctx.fillStyle = "#6a5638"
    ctx.strokeStyle = "rgba(232,200,114,0.7)"
    ctx.lineWidth = 1.5
    for (const side of [-1, 1]) {
      this.roundRect(side * half - 9 * sc, -thick / 2 - 4 * sc, 18 * sc, thick + 8 * sc, 3)
      ctx.fill()
      ctx.stroke()
    }
    // sliding door halves
    const gap = g.open * (half - 9 * sc)
    const shake = g.status === "opening" ? Math.sin(now / 25) * 1.5 : 0
    const doorW = half - 9 * sc
    ctx.fillStyle = g.charge > 0.05 ? "#8a6c34" : "#4e3f2c"
    for (const side of [-1, 1]) {
      const x0 = side < 0 ? -doorW - gap : gap
      ctx.fillRect(x0 + shake, -thick / 2, doorW, thick)
      ctx.strokeRect(x0 + shake, -thick / 2, doorW, thick)
    }
    if (g.open < 0.9) {
      ctx.globalAlpha = 1 - g.open
      drawSymbol(ctx, g.symbol, 0, 0, Math.min(thick * 0.8, 30), `rgba(240,205,110,${0.5 + g.charge * 0.5})`)
      ctx.globalAlpha = 1
    } else {
      const gl = ctx.createRadialGradient(0, 0, 2, 0, 0, 40 * sc)
      gl.addColorStop(0, "rgba(255,230,150,0.8)")
      gl.addColorStop(1, "rgba(255,230,150,0)")
      ctx.fillStyle = gl
      ctx.fillRect(-40 * sc, -40 * sc, 80 * sc, 80 * sc)
    }
    ctx.restore()
  }

  private roundRect(x: number, y: number, w: number, h: number, r: number) {
    const ctx = this.ctx
    const rr = Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)
    ctx.beginPath()
    ctx.moveTo(x + rr, y)
    ctx.arcTo(x + w, y, x + w, y + h, rr)
    ctx.arcTo(x + w, y + h, x, y + h, rr)
    ctx.arcTo(x, y + h, x, y, rr)
    ctx.arcTo(x, y, x + w, y, rr)
    ctx.closePath()
  }

  getElapsed() {
    return this.elapsed
  }

  setElapsed(v: number) {
    this.elapsed = v
  }

  // for minimap
  getMinimap() {
    return {
      size: this.layout.size,
      player: { x: this.px, y: this.py },
      heading: this.facing,
      companions: this.companions.map((c) => ({ x: c.x, y: c.y, hue: c.hue })),
      markers: this.layout.markers.map((m) => ({ x: m.x, y: m.y, found: m.found, tier: m.tier })),
      gates: (this.puzzle?.gates ?? []).map((g) => ({ x: g.x, y: g.y, open: g.status === "open" })),
    }
  }
}
