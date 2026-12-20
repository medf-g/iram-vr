import type { CityLayout, Localized } from "./data"
import { mulberry32 } from "./data"
import type { CompanionState } from "./engine"

export type PuzzleSymbol = "sun" | "pillars" | "palm" | "crescent"
export const PUZZLE_SYMBOLS: PuzzleSymbol[] = ["sun", "pillars", "palm", "crescent"]

export const SYMBOL_NAMES: Record<PuzzleSymbol, Localized> = {
  sun: { ar: "الشمس", en: "Sun", fr: "Soleil", zh: "太阳", es: "Sol" },
  pillars: { ar: "الأعمدة", en: "Pillars", fr: "Piliers", zh: "石柱", es: "Pilares" },
  palm: { ar: "النخلة", en: "Palm", fr: "Palmier", zh: "棕榈", es: "Palma" },
  crescent: { ar: "الهلال", en: "Crescent", fr: "Croissant", zh: "新月", es: "Creciente" },
}

export interface LoreCard {
  symbol: PuzzleSymbol
  title: Localized
  body: Localized
}

export const LORE_CARDS: Record<PuzzleSymbol, LoreCard> = {
  sun: {
    symbol: "sun",
    title: { ar: "بوابة الشمس", en: "The Sun Gate", fr: "La Porte du Soleil", zh: "太阳之门", es: "La Puerta del Sol" },
    body: {
      ar: "ضبط كهنة الفلك في إرم هذه البوابة بحيث يلامس أول شعاع من فجر العام قرصها المنحوت، إيذاناً ببدء موسم القوافل.",
      en: "Iram's astronomer-priests aligned this gate so the first dawn of the year struck its carved disc, opening the season of caravans.",
      fr: "Les prêtres-astronomes d'Iram alignèrent cette porte pour que la première aube de l'année frappe son disque sculpté et ouvre la saison des caravanes.",
      zh: "伊拉姆的天文祭司精心校准此门，使一年中的第一缕晨光照在雕刻的日轮上，宣告商队季节的开启。",
      es: "Los sacerdotes astrónomos de Iram alinearon esta puerta para que el primer amanecer del año iluminara su disco tallado y abriera la temporada de caravanas.",
    },
  },
  pillars: {
    symbol: "pillars",
    title: { ar: "بوابة الأعمدة", en: "Gate of the Pillars", fr: "La Porte des Piliers", zh: "石柱之门", es: "La Puerta de los Pilares" },
    body: {
      ar: "يمثّل كل عمود منحوت جيلاً من قوم عاد، وتقول الأسطورة إن العمود الألف لم يُرفع قط، فلم تكتمل المدينة أبداً.",
      en: "Each carved column stands for one generation of the people of 'Ad. Legend says the thousandth pillar was never raised, so the city was never finished.",
      fr: "Chaque colonne sculptée représente une génération du peuple de 'Ad. La légende dit que le millième pilier ne fut jamais dressé, et la cité resta inachevée.",
      zh: "每根雕刻的立柱代表阿德人的一代。传说第一千根柱子从未竖起，因此这座城从未完工。",
      es: "Cada columna tallada representa una generación del pueblo de 'Ad. La leyenda dice que el pilar mil nunca se alzó, y la ciudad quedó inconclusa.",
    },
  },
  palm: {
    symbol: "palm",
    title: { ar: "بوابة النخلة", en: "The Palm Gate", fr: "La Porte du Palmier", zh: "棕榈之门", es: "La Puerta de la Palma" },
    body: {
      ar: "كانت النخلة علامة كل عين تروي إرم، ومن نحت نخلة على بوابة وُعد بالماء والظل في طريقه.",
      en: "Palms marked every spring that fed Iram. Travellers who carved a palm on a gate were promised water and shade on the road ahead.",
      fr: "Le palmier marquait chaque source qui nourrissait Iram. Qui gravait un palmier sur une porte se voyait promettre eau et ombre sur sa route.",
      zh: "棕榈标记着滋养伊拉姆的每一眼泉水。在门上刻下棕榈的旅人，被许诺前路有水与荫凉。",
      es: "La palma marcaba cada manantial que alimentaba Iram. Quien tallaba una palma en una puerta recibía la promesa de agua y sombra en su camino.",
    },
  },
  crescent: {
    symbol: "crescent",
    title: { ar: "بوابة الهلال", en: "The Crescent Gate", fr: "La Porte du Croissant", zh: "新月之门", es: "La Puerta de la Luna Creciente" },
    body: {
      ar: "كانت القوافل تعبر الربع الخالي ليلاً مهتدية بالهلال، وعلامته على البوابة تعني أن الطريق خلفها آمن بعد الغروب.",
      en: "Caravans crossed the Empty Quarter by night, steering by the crescent moon. Its sign on a gate meant the road beyond was safe after dark.",
      fr: "Les caravanes traversaient le Rub' al-Khali la nuit, guidées par le croissant de lune. Son signe sur une porte annonçait une route sûre après la tombée du jour.",
      zh: "商队夜间穿越鲁卜哈利沙漠，以新月为向导。门上的新月标记意味着门后的道路在夜间也安全。",
      es: "Las caravanas cruzaban el Rub' al-Khali de noche, guiadas por la luna creciente. Su signo en una puerta indicaba que el camino era seguro tras la puesta del sol.",
    },
  },
}

// ---------- geometry (2D world units, the same space as the city layout) ----------
export const PLATE_R = 30
export const PLATE_FORWARD = 150
export const PLATE_SIDE = 70
export const GATE_HALF = 70

const SEQ_WINDOW = 12 // seconds a solo player's first plate stays lit
const CHARGE_TIME = 0.8
const OPEN_TIME = 2.6
const FOCUS_RANGE = 360
const APPROACH_RANGE = 300
const GUIDE_SPEED = 150
const COMPANION_SPEED = 140
const ME = "me"

export interface Plate {
  x: number
  y: number
  symbol: PuzzleSymbol
  occupant: string | null
  active: boolean
  glow: number
  latchedAt: number
}

export type GateStatus = "sealed" | "charging" | "opening" | "open"

export interface Gate {
  id: string
  x: number
  y: number
  // unit vector from the gate towards the city centre (the side the plates are on)
  fx: number
  fy: number
  symbol: PuzzleSymbol
  plates: [Plate, Plate]
  status: GateStatus
  charge: number
  chargeTime: number
  open: number
}

export interface Occupant {
  id: string
  x: number
  y: number
  ref?: CompanionState
}

export interface PuzzleEvents {
  onPlate?: (gate: Gate, plateIndex: number) => void
  onSync?: (gate: Gate) => void
  onRumble?: (gate: Gate) => void
  onSolved?: (gate: Gate, card: LoreCard) => void
}

function shuffle<T>(arr: T[], rng: () => number): T[] {
  const a = arr.slice()
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

function makeGate(symbol: PuzzleSymbol, gx: number, gy: number, cx: number, cy: number): Gate {
  let fx = cx - gx
  let fy = cy - gy
  const m = Math.hypot(fx, fy) || 1
  fx /= m
  fy /= m
  const px = -fy
  const py = fx
  const mkPlate = (side: number): Plate => ({
    x: gx + fx * PLATE_FORWARD + px * PLATE_SIDE * side,
    y: gy + fy * PLATE_FORWARD + py * PLATE_SIDE * side,
    symbol,
    occupant: null,
    active: false,
    glow: 0,
    latchedAt: -Infinity,
  })
  return {
    id: `gate-${symbol}`,
    x: gx,
    y: gy,
    fx,
    fy,
    symbol,
    plates: [mkPlate(-1), mkPlate(1)],
    status: "sealed",
    charge: 0,
    chargeTime: 0,
    open: 0,
  }
}

function gateIsClear(g: Gate, layout: CityLayout): boolean {
  const px = -g.fy
  const py = g.fx
  const pts: [number, number][] = [
    [g.x, g.y],
    [g.x + px * 90, g.y + py * 90],
    [g.x - px * 90, g.y - py * 90],
    [g.x + g.fx * 80, g.y + g.fy * 80],
    [g.plates[0].x, g.plates[0].y],
    [g.plates[1].x, g.plates[1].y],
    [g.x + g.fx * PLATE_FORWARD, g.y + g.fy * PLATE_FORWARD],
    [g.x - g.fx * 70, g.y - g.fy * 70],
  ]
  const margin = 50
  for (const [x, y] of pts) {
    if (x < 130 || y < 130 || x > layout.size - 130 || y > layout.size - 130) return false
    for (const s of layout.structures) {
      if (s.kind === "plaza") continue
      if (x > s.x - margin && x < s.x + s.w + margin && y > s.y - margin && y < s.y + s.h + margin) return false
    }
  }
  return true
}

// One sealed gate per symbol, spread around the city and kept clear of the buildings.
export function generateGates(layout: CityLayout): Gate[] {
  const rng = mulberry32(layout.seed ^ 0x51ed270b)
  const cx = layout.size / 2
  const cy = layout.size / 2
  const order = shuffle(PUZZLE_SYMBOLS, rng)
  const baseA = rng() * Math.PI * 2
  return order.map((symbol, i) => {
    const ang0 = baseA + (i * Math.PI) / 2
    let fallback: Gate | null = null
    for (const jitter of [0, 0.12, -0.12, 0.26, -0.26, 0.4, -0.4]) {
      for (let r = 560; r <= 880; r += 40) {
        const a = ang0 + jitter
        const g = makeGate(symbol, cx + Math.cos(a) * r, cy + Math.sin(a) * r, cx, cy)
        fallback = fallback ?? g
        if (gateIsClear(g, layout)) return g
      }
    }
    return fallback as Gate
  })
}

export class PuzzleManager {
  readonly gates: Gate[]
  readonly solo: boolean
  events: PuzzleEvents
  guide = { x: 0, y: 0, visible: false, ready: false }
  focusGate: Gate | null = null

  private time = 0
  private drive = new Map<string, { x: number; y: number }>()

  constructor(layout: CityLayout, players: number, events: PuzzleEvents = {}) {
    this.gates = generateGates(layout)
    this.solo = players <= 1
    this.events = events
  }

  get solvedCount() {
    return this.gates.filter((g) => g.status === "open").length
  }

  isDriving(id: string) {
    return this.drive.has(id)
  }

  // Shake strength 0..1 for a listener standing at (x, y) while any gate is rumbling open.
  rumbleAt(x: number, y: number): number {
    let level = 0
    for (const g of this.gates) {
      if (g.status !== "opening") continue
      const d = Math.hypot(g.x - x, g.y - y)
      level = Math.max(level, Math.max(0, 1 - d / 650))
    }
    return level
  }

  // occupants[0] must be the local player (id "me"); the rest are other players.
  update(dt: number, occupants: Occupant[]) {
    if (occupants.length === 0) return
    this.time += dt
    const me = occupants[0]
    const guideOcc: Occupant | null = this.solo && this.guide.visible ? { id: "guide", x: this.guide.x, y: this.guide.y } : null
    const all = guideOcc ? [...occupants, guideOcc] : occupants

    for (const gate of this.gates) {
      if (gate.status === "open") {
        for (const p of gate.plates) p.glow += (0.45 - p.glow) * Math.min(1, dt * 4)
        continue
      }

      const used = new Set<string>()
      gate.plates.forEach((p, i) => {
        let best: Occupant | null = null
        let bd = PLATE_R
        for (const o of all) {
          if (used.has(o.id)) continue
          const d = Math.hypot(o.x - p.x, o.y - p.y)
          if (d < bd) {
            bd = d
            best = o
          }
        }
        if (best) used.add(best.id)
        p.occupant = best ? best.id : null
        if (best && best.id === ME) p.latchedAt = this.time
        const latched = this.solo && this.time - p.latchedAt < SEQ_WINDOW
        const was = p.active
        p.active = !!best || latched
        if (p.active && !was) this.events.onPlate?.(gate, i)
      })

      const synced = gate.plates[0].active && gate.plates[1].active

      if (gate.status === "sealed" || gate.status === "charging") {
        if (synced) {
          if (gate.status === "sealed") {
            gate.status = "charging"
            gate.chargeTime = 0
            this.events.onSync?.(gate)
          }
          gate.chargeTime += dt
          gate.charge = Math.min(1, gate.chargeTime / CHARGE_TIME)
          if (gate.chargeTime >= CHARGE_TIME) {
            gate.status = "opening"
            this.events.onRumble?.(gate)
          }
        } else {
          gate.status = "sealed"
          gate.chargeTime = 0
          gate.charge = Math.max(0, gate.charge - dt * 1.5)
        }
      }

      if (gate.status === "opening") {
        gate.charge = 1
        gate.open = Math.min(1, gate.open + dt / OPEN_TIME)
        if (gate.open >= 1) {
          gate.status = "open"
          this.events.onSolved?.(gate, LORE_CARDS[gate.symbol])
        }
      }

      const lit = synced || gate.status === "opening"
      for (const p of gate.plates) {
        const target = lit ? 1 : p.active ? 0.5 : 0
        p.glow += (target - p.glow) * Math.min(1, dt * 6)
      }
    }

    this.updateFocus(me)
    this.updateCompanions(occupants)
    this.updateGuide(dt, me)
  }

  private updateFocus(me: Occupant) {
    let best: Gate | null = null
    let bd = FOCUS_RANGE
    for (const g of this.gates) {
      if (g.status === "open") continue
      const d = Math.hypot(g.x - me.x, g.y - me.y)
      if (d < bd) {
        bd = d
        best = g
      }
    }
    this.focusGate = best
  }

  // With 2+ players the partner (a simulated companion) walks to the plate the player is not using.
  private updateCompanions(occupants: Occupant[]) {
    const next = new Map<string, { x: number; y: number }>()
    if (!this.solo) {
      const me = occupants[0]
      for (const g of this.gates) {
        if (g.status === "open" || g.status === "opening") continue
        if (Math.hypot(g.x - me.x, g.y - me.y) > APPROACH_RANGE) continue
        const [a, b] = g.plates
        const far = Math.hypot(me.x - a.x, me.y - a.y) > Math.hypot(me.x - b.x, me.y - b.y) ? a : b
        let pick: Occupant | null = null
        let pd = Infinity
        for (const o of occupants.slice(1)) {
          if (!o.ref) continue
          const d = Math.hypot(o.x - far.x, o.y - far.y)
          if (d < pd) {
            pd = d
            pick = o
          }
        }
        if (pick) next.set(pick.id, { x: far.x, y: far.y })
        break
      }
    }

    for (const o of occupants) {
      if (!o.ref) continue
      const target = next.get(o.id)
      if (target) {
        const dx = target.x - o.x
        const dy = target.y - o.y
        const d = Math.hypot(dx, dy)
        if (d > 10) {
          o.ref.vx = (dx / d) * COMPANION_SPEED
          o.ref.vy = (dy / d) * COMPANION_SPEED
        } else {
          o.ref.vx = 0
          o.ref.vy = 0
        }
      } else if (this.drive.has(o.id)) {
        o.ref.vx = 0
        o.ref.vy = 0
      }
    }
    this.drive = next
  }

  // Solo: a spirit guide follows the player and steps onto the second plate.
  private updateGuide(dt: number, me: Occupant) {
    const g = this.guide
    g.visible = this.solo && this.solvedCount < this.gates.length
    if (!g.visible) return
    if (!g.ready) {
      g.x = me.x - 70
      g.y = me.y + 40
      g.ready = true
    }
    let tx = me.x - 70
    let ty = me.y + 50
    let stopAt = 90
    const gate = this.focusGate
    if (gate && Math.hypot(gate.x - me.x, gate.y - me.y) < APPROACH_RANGE) {
      const [a, b] = gate.plates
      const far = Math.hypot(me.x - a.x, me.y - a.y) > Math.hypot(me.x - b.x, me.y - b.y) ? a : b
      tx = far.x
      ty = far.y
      stopAt = 4
    }
    const dx = tx - g.x
    const dy = ty - g.y
    const d = Math.hypot(dx, dy)
    if (d > stopAt) {
      const step = Math.min(d - stopAt, GUIDE_SPEED * dt)
      g.x += (dx / d) * step
      g.y += (dy / d) * step
    }
  }
}

// Draws one of the four carved symbols centred on (cx, cy) with radius r.
export function drawSymbol(g: CanvasRenderingContext2D, symbol: PuzzleSymbol, cx: number, cy: number, r: number, color: string) {
  g.save()
  g.strokeStyle = color
  g.fillStyle = color
  g.lineWidth = Math.max(1.5, r * 0.12)
  g.lineCap = "round"
  g.lineJoin = "round"
  g.translate(cx, cy)

  if (symbol === "sun") {
    g.beginPath()
    g.arc(0, 0, r * 0.36, 0, Math.PI * 2)
    g.stroke()
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2
      const r1 = r * (i % 2 === 0 ? 0.55 : 0.55)
      const r2 = r * (i % 2 === 0 ? 0.95 : 0.78)
      g.beginPath()
      g.moveTo(Math.cos(a) * r1, Math.sin(a) * r1)
      g.lineTo(Math.cos(a) * r2, Math.sin(a) * r2)
      g.stroke()
    }
  } else if (symbol === "pillars") {
    for (const x of [-0.5, 0, 0.5]) {
      g.beginPath()
      g.moveTo(x * r, -0.55 * r)
      g.lineTo(x * r, 0.62 * r)
      g.stroke()
    }
    g.beginPath()
    g.moveTo(-0.85 * r, -0.72 * r)
    g.lineTo(0.85 * r, -0.72 * r)
    g.moveTo(-0.85 * r, 0.78 * r)
    g.lineTo(0.85 * r, 0.78 * r)
    g.stroke()
  } else if (symbol === "palm") {
    g.beginPath()
    g.moveTo(0, 0.85 * r)
    g.quadraticCurveTo(0.12 * r, 0.3 * r, 0, -0.15 * r)
    g.stroke()
    const fronds: [number, number, number, number][] = [
      [-0.85, -0.05, -0.45, -0.7],
      [0.85, -0.05, 0.45, -0.7],
      [-0.7, 0.35, -0.55, -0.1],
      [0.7, 0.35, 0.55, -0.1],
      [0, -0.95, 0.0, -0.55],
    ]
    for (const [ex, ey, qx, qy] of fronds) {
      g.beginPath()
      g.moveTo(0, -0.15 * r)
      g.quadraticCurveTo(qx * r, qy * r, ex * r, ey * r)
      g.stroke()
    }
  } else {
    g.beginPath()
    g.arc(0, 0, r * 0.72, 0, Math.PI * 2)
    g.arc(r * 0.17, -r * 0.04, r * 0.54, 0, Math.PI * 2, true)
    g.fill("evenodd")
    g.beginPath()
    g.arc(r * 0.42, -r * 0.1, r * 0.07, 0, Math.PI * 2)
    g.fill()
  }
  g.restore()
}
