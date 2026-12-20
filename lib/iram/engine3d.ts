import * as THREE from "three"
import type { CityLayout, Structure, Tier } from "./data"
import { mulberry32 } from "./data"
import type { CameraMode, CompanionState, EngineHooks } from "./engine"
import { windAt, type IramAudio } from "./audio"
import { drawSymbol, type Gate, type Occupant, type PuzzleManager, type PuzzleSymbol } from "./puzzle"

// 1 world unit from the 2D layout = 0.1 metres in the 3D scene
const S = 0.1
const EYE_HEIGHT = 1.7
const WALK_SPEED = 80 // world units / second
const PLAYER_RADIUS = 0.6
const INTERACT_RANGE = 90 // world units
const TIER_HUE: Record<Tier, number> = { basic: 145, intermediate: 235, advanced: 320 }
const FOG_COLOR = 0x3a2c4a
const MAX_TORCHES = 8
const LIGHT_POOL = 3
const TORCH_IGNITE = 13
const TORCH_EXTINGUISH = 19
const FIRE_RANGE = 24
const EMBERS = 14
const EMBER_LIFE = 1.8
const SAND_COUNT = 800
const SAND_R = 32
const MAX_SHAFTS = 7
const SHAFT_MOTES = 36
const SHAFT_H = 18

interface Circle {
  x: number
  z: number
  r: number
}
interface Rect {
  minX: number
  maxX: number
  minZ: number
  maxZ: number
}

interface BeaconView {
  group: THREE.Group
  core: THREE.Mesh
  halo: THREE.Mesh
  beam: THREE.Mesh
  glow: THREE.Sprite
  ring: THREE.Mesh
  color: THREE.Color
  found: boolean
}

interface AvatarView {
  group: THREE.Group
  orb: THREE.Mesh
  body: THREE.Group
}

interface TorchView {
  pos: THREE.Vector3
  flame: THREE.Sprite
  core: THREE.Sprite
  coalMat: THREE.MeshBasicMaterial
  embers: THREE.Points
  emberPos: Float32Array
  emberCol: Float32Array
  emberVel: Float32Array
  emberAge: Float32Array
  lit: number
  target: number
  phase: number
}

interface ShaftView {
  root: THREE.Group
  beamMat: THREE.MeshBasicMaterial
  moteMat: THREE.PointsMaterial
  motes: THREE.Points
  motePos: Float32Array
  moteT: Float32Array
  moteA: Float32Array
  moteR: Float32Array
  moteS: Float32Array
  x: number
  z: number
  phase: number
}

/* ---------- procedural textures ---------- */
function canvasTexture(width: number, height: number, draw: (g: CanvasRenderingContext2D, w: number, h: number) => void, repeat = true) {
  const c = document.createElement("canvas")
  c.width = width
  c.height = height
  const g = c.getContext("2d")
  if (!g) throw new Error("no 2d context")
  draw(g, width, height)
  const tex = new THREE.CanvasTexture(c)
  tex.colorSpace = THREE.SRGBColorSpace
  if (repeat) tex.wrapS = tex.wrapT = THREE.RepeatWrapping
  tex.anisotropy = 4
  return tex
}

function makeSandstoneTexture() {
  return canvasTexture(256, 256, (g, n) => {
    const rnd = mulberry32(7)
    const base = g.createLinearGradient(0, 0, 0, n)
    base.addColorStop(0, "#dcbc7e")
    base.addColorStop(1, "#c29d5f")
    g.fillStyle = base
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 46; i++) {
      g.fillStyle = `rgba(${rnd() < 0.5 ? "90,60,25" : "255,235,190"},${0.04 + rnd() * 0.08})`
      g.fillRect(0, rnd() * n, n, 1 + rnd() * 5)
    }
    for (let x = 0; x < n; x += 32) {
      g.fillStyle = "rgba(70,45,18,0.28)"
      g.fillRect(x, 0, 3, n)
      g.fillStyle = "rgba(255,236,190,0.22)"
      g.fillRect(x + 3, 0, 2, n)
    }
    const y0 = 88
    const y1 = 168
    g.fillStyle = "rgba(70,45,18,0.22)"
    g.fillRect(0, y0, n, y1 - y0)
    g.strokeStyle = "rgba(60,38,14,0.75)"
    g.lineWidth = 3
    g.beginPath()
    for (let x = 0; x <= n; x += 16) g.lineTo(x, x % 32 === 0 ? y0 + 14 : y1 - 14)
    g.stroke()
    for (let x = 16; x < n; x += 32) {
      g.beginPath()
      g.moveTo(x, 118)
      g.lineTo(x + 8, 128)
      g.lineTo(x, 138)
      g.lineTo(x - 8, 128)
      g.closePath()
      g.stroke()
    }
    g.strokeStyle = "rgba(255,236,190,0.5)"
    g.lineWidth = 2
    g.beginPath()
    g.moveTo(0, y0)
    g.lineTo(n, y0)
    g.moveTo(0, y1)
    g.lineTo(n, y1)
    g.stroke()
    for (let i = 0; i < 2200; i++) {
      g.fillStyle = `rgba(${rnd() < 0.5 ? "60,40,15" : "255,240,200"},${rnd() * 0.18})`
      g.fillRect(rnd() * n, rnd() * n, 1 + rnd() * 2, 1 + rnd() * 2)
    }
  })
}

function makeSandTexture() {
  return canvasTexture(256, 256, (g, n) => {
    const rnd = mulberry32(21)
    g.fillStyle = "#a88a5c"
    g.fillRect(0, 0, n, n)
    for (let i = 0; i < 3500; i++) {
      g.fillStyle = `rgba(${rnd() < 0.5 ? "70,50,25" : "240,215,160"},${rnd() * 0.16})`
      g.fillRect(rnd() * n, rnd() * n, 1 + rnd() * 2, 1 + rnd() * 2)
    }
    g.strokeStyle = "rgba(60,40,18,0.12)"
    g.lineWidth = 2
    for (let i = 0; i < 14; i++) {
      const y = rnd() * n
      g.beginPath()
      g.moveTo(0, y)
      g.bezierCurveTo(n * 0.3, y - 8, n * 0.6, y + 8, n, y)
      g.stroke()
    }
  })
}

function makePlazaTexture() {
  return canvasTexture(
    512,
    512,
    (g, n) => {
      const rnd = mulberry32(99)
      g.fillStyle = "#b99a62"
      g.fillRect(0, 0, n, n)
      g.strokeStyle = "rgba(60,40,15,0.45)"
      g.lineWidth = 2
      for (let i = 0; i <= n; i += 32) {
        g.beginPath()
        g.moveTo(i, 0)
        g.lineTo(i, n)
        g.moveTo(0, i)
        g.lineTo(n, i)
        g.stroke()
      }
      for (let i = 0; i < 3000; i++) {
        g.fillStyle = `rgba(60,40,15,${rnd() * 0.12})`
        g.fillRect(rnd() * n, rnd() * n, 2, 2)
      }
      g.strokeStyle = "#e8c66a"
      g.lineWidth = 6
      for (const r of [60, 120, 190]) {
        g.beginPath()
        g.arc(n / 2, n / 2, r, 0, Math.PI * 2)
        g.stroke()
      }
      g.lineWidth = 4
      g.beginPath()
      for (let i = 0; i < 16; i++) {
        const a = (i / 16) * Math.PI * 2
        const r = i % 2 === 0 ? 190 : 100
        g.lineTo(n / 2 + Math.cos(a) * r, n / 2 + Math.sin(a) * r)
      }
      g.closePath()
      g.stroke()
    },
    false,
  )
}

function makeSkyTexture() {
  return canvasTexture(
    4,
    256,
    (g, _w, h) => {
      const grd = g.createLinearGradient(0, 0, 0, h)
      grd.addColorStop(0, "#0b0a22")
      grd.addColorStop(0.42, "#201b42")
      grd.addColorStop(0.5, "#4a3556")
      grd.addColorStop(1, "#3a2c4a")
      g.fillStyle = grd
      g.fillRect(0, 0, 4, h)
    },
    false,
  )
}

function makeGlowTexture() {
  return canvasTexture(
    128,
    128,
    (g, n) => {
      const grd = g.createRadialGradient(n / 2, n / 2, 2, n / 2, n / 2, n / 2)
      grd.addColorStop(0, "rgba(255,255,255,1)")
      grd.addColorStop(0.35, "rgba(255,255,255,0.35)")
      grd.addColorStop(1, "rgba(255,255,255,0)")
      g.fillStyle = grd
      g.fillRect(0, 0, n, n)
    },
    false,
  )
}

function makeBeamTexture() {
  return canvasTexture(
    4,
    128,
    (g, _w, h) => {
      const grd = g.createLinearGradient(0, 0, 0, h)
      grd.addColorStop(0, "#000")
      grd.addColorStop(1, "#fff")
      g.fillStyle = grd
      g.fillRect(0, 0, 4, h)
    },
    false,
  )
}

function makeWindowTexture() {
  return canvasTexture(
    256,
    128,
    (g, w, h) => {
      for (let i = 0; i < 3; i++) {
        const cx = (w / 3) * (i + 0.5)
        const ww = 40
        g.beginPath()
        g.moveTo(cx - ww / 2, h - 10)
        g.lineTo(cx - ww / 2, 50)
        g.quadraticCurveTo(cx, 6, cx + ww / 2, 50)
        g.lineTo(cx + ww / 2, h - 10)
        g.closePath()
        const grd = g.createLinearGradient(0, 10, 0, h)
        grd.addColorStop(0, "rgba(255,214,120,0.95)")
        grd.addColorStop(1, "rgba(255,150,60,0.75)")
        g.fillStyle = grd
        g.fill()
        g.strokeStyle = "rgba(40,25,10,0.9)"
        g.lineWidth = 3
        g.stroke()
        g.beginPath()
        g.moveTo(cx, 28)
        g.lineTo(cx, h - 10)
        g.stroke()
      }
    },
    false,
  )
}

function makeFlameTexture() {
  return canvasTexture(
    64,
    128,
    (g, w, h) => {
      const grd = g.createRadialGradient(w / 2, h * 0.68, 2, w / 2, h * 0.68, h * 0.5)
      grd.addColorStop(0, "rgba(255,255,255,1)")
      grd.addColorStop(0.4, "rgba(255,255,255,0.55)")
      grd.addColorStop(1, "rgba(255,255,255,0)")
      g.fillStyle = grd
      g.beginPath()
      g.moveTo(w / 2, 2)
      g.bezierCurveTo(w * 0.95, h * 0.45, w * 0.98, h * 0.85, w / 2, h - 4)
      g.bezierCurveTo(w * 0.02, h * 0.85, w * 0.05, h * 0.45, w / 2, 2)
      g.closePath()
      g.fill()
    },
    false,
  )
}

function makeShaftTexture() {
  return canvasTexture(
    4,
    128,
    (g, _w, h) => {
      const grd = g.createLinearGradient(0, 0, 0, h)
      grd.addColorStop(0, "rgba(255,255,255,0)")
      grd.addColorStop(0.18, "rgba(255,255,255,0.85)")
      grd.addColorStop(1, "rgba(255,255,255,0.3)")
      g.fillStyle = grd
      g.fillRect(0, 0, 4, h)
    },
    false,
  )
}

function makeLabelSprite(text: string, hue: number) {
  const tex = canvasTexture(
    256,
    64,
    (g, w, h) => {
      g.fillStyle = "rgba(20,15,30,0.72)"
      g.beginPath()
      g.roundRect(4, 8, w - 8, h - 16, 20)
      g.fill()
      g.strokeStyle = `hsl(${hue} 70% 70%)`
      g.lineWidth = 2
      g.stroke()
      g.fillStyle = "#f6ecd2"
      g.font = "600 28px sans-serif"
      g.textAlign = "center"
      g.textBaseline = "middle"
      g.fillText(text, w / 2, h / 2 + 1)
    },
    false,
  )
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false }))
  sprite.scale.set(2.6, 0.65, 1)
  return sprite
}

/* ---------- co-op gate puzzle visuals ---------- */
interface PlateView {
  mesh: THREE.Mesh
  mat: THREE.MeshStandardMaterial
  halo: THREE.Sprite
}

interface GateView {
  gate: Gate
  slab: THREE.Mesh
  sigilMat: THREE.MeshBasicMaterial
  plates: PlateView[]
  beams: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial }[]
  reveal: THREE.Sprite
  slabCircles: Circle[]
  cleared: boolean
}

function speckle(g: CanvasRenderingContext2D, w: number, h: number, count: number, alpha: number) {
  for (let i = 0; i < count; i++) {
    g.fillStyle = `rgba(${Math.random() < 0.5 ? "20,12,6" : "230,200,140"},${Math.random() * alpha})`
    g.fillRect(Math.random() * w, Math.random() * h, 1 + Math.random() * 2, 1 + Math.random() * 2)
  }
}

function makeSymbolTile(symbol: PuzzleSymbol) {
  return canvasTexture(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = "#4d3d2b"
      g.fillRect(0, 0, w, h)
      speckle(g, w, h, 900, 0.35)
      g.strokeStyle = "#2c2116"
      g.lineWidth = 10
      g.strokeRect(5, 5, w - 10, h - 10)
      g.strokeStyle = "#9a7a3c"
      g.lineWidth = 3
      g.strokeRect(20, 20, w - 40, h - 40)
      drawSymbol(g, symbol, w / 2, h / 2, w * 0.3, "#a58441")
    },
    false,
  )
}

function makeSymbolGlow(symbol: PuzzleSymbol) {
  return canvasTexture(
    256,
    256,
    (g, w, h) => {
      g.fillStyle = "#000"
      g.fillRect(0, 0, w, h)
      g.strokeStyle = "#ffcf66"
      g.lineWidth = 6
      g.strokeRect(20, 20, w - 40, h - 40)
      drawSymbol(g, symbol, w / 2, h / 2, w * 0.3, "#ffe39a")
    },
    false,
  )
}

function makeSlabTexture(symbol: PuzzleSymbol) {
  return canvasTexture(
    256,
    384,
    (g, w, h) => {
      g.fillStyle = "#5a4833"
      g.fillRect(0, 0, w, h)
      speckle(g, w, h, 2200, 0.3)
      g.strokeStyle = "rgba(20,12,6,0.55)"
      g.lineWidth = 3
      for (let y = 64; y < h; y += 64) {
        g.beginPath()
        g.moveTo(0, y)
        g.lineTo(w, y)
        g.stroke()
      }
      g.strokeStyle = "#8a6a34"
      g.lineWidth = 8
      g.strokeRect(14, 14, w - 28, h - 28)
      drawSymbol(g, symbol, w / 2, h * 0.42, w * 0.34, "#2b2015")
    },
    false,
  )
}

function makeSigilTexture(symbol: PuzzleSymbol) {
  return canvasTexture(
    256,
    256,
    (g, w, h) => {
      g.clearRect(0, 0, w, h)
      g.shadowColor = "#ffd36a"
      g.shadowBlur = 22
      drawSymbol(g, symbol, w / 2, h / 2, w * 0.34, "#ffe39a")
      drawSymbol(g, symbol, w / 2, h / 2, w * 0.34, "#fff3c8")
    },
    false,
  )
}

/* ---------- engine ---------- */
export class Iram3D {
  private canvas: HTMLCanvasElement
  private layout: CityLayout
  private hooks: EngineHooks
  private companions: CompanionState[]

  private renderer: THREE.WebGLRenderer
  private scene = new THREE.Scene()
  private camera = new THREE.PerspectiveCamera(70, 1, 0.1, 175)
  private stereo = new THREE.StereoCamera()
  private skyGroup = new THREE.Group()
  private dust!: THREE.Points
  private lantern = new THREE.PointLight(0xffc77a, 24, 24, 2)
  private ripple!: THREE.Mesh
  private beacons: BeaconView[] = []
  private avatars: AvatarView[] = []
  private circles: Circle[] = []
  private rects: Rect[] = []

  private audio: IramAudio | null = null
  private puzzle: PuzzleManager | null = null
  private gateViews: GateView[] = []
  private guideView: THREE.Group | null = null
  private torches: TorchView[] = []
  private lightPool: THREE.PointLight[] = []
  private shafts: ShaftView[] = []
  private plazaRects: Rect[] = []
  private sand!: THREE.Points
  private sandPos!: Float32Array
  private sandSeed!: Float32Array
  private roomCount = 0
  private stepIndex = 0
  private flameTex?: THREE.Texture
  private glowTex?: THREE.Texture
  private tmpC = new THREE.Color()
  private bronze = new THREE.MeshStandardMaterial({
    color: 0x9b6b2f,
    metalness: 0.85,
    roughness: 0.38,
    emissive: 0x2a1606,
    side: THREE.DoubleSide,
  })

  private W = 1
  private H = 1
  private raf = 0
  private running = false
  private lastTs = 0
  private lastHud = 0
  private elapsed = 0
  private proxIndex = -1
  private pointFlash = 0
  private bobPhase = 0

  mode: CameraMode = "walk"
  px: number
  py: number
  private yaw = 0
  private pitch = 0
  private moveX = 0
  private moveY = 0
  private keys = new Set<string>()
  private autoWalk = false
  private heading = 0

  private gyro: { a: number; b: number; g: number } | null = null
  private gyroActive = false
  private gyroYawOffset = 0
  private gyroHandler: ((e: DeviceOrientationEvent) => void) | null = null

  private tmpQ = new THREE.Quaternion()
  private tmpQ2 = new THREE.Quaternion()
  private tmpE = new THREE.Euler()
  private tmpV = new THREE.Vector3()
  private readonly q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5))
  private readonly zee = new THREE.Vector3(0, 0, 1)
  private readonly up = new THREE.Vector3(0, 1, 0)

  constructor(canvas: HTMLCanvasElement, layout: CityLayout, companions: CompanionState[], hooks: EngineHooks) {
    this.canvas = canvas
    this.layout = layout
    this.hooks = hooks
    this.companions = companions
    this.px = layout.size / 2
    this.py = layout.size / 2 + 120

    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" })
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.15
    this.renderer.setClearColor(FOG_COLOR)

    this.camera.rotation.order = "YXZ"
    this.stereo.aspect = 0.5
    this.scene.fog = new THREE.Fog(FOG_COLOR, 20, 140)
    this.scene.add(this.camera)
    this.camera.add(this.lantern)
    this.lantern.position.set(0, 0.2, 0)

    this.buildSky()
    this.buildLights()
    this.buildGround()
    this.buildCity()
    this.buildBeacons()
    this.buildAvatars()
    this.buildExtras()
    this.buildAtmosphere()
    this.syncCamera()
  }

  /* ---------- lifecycle ---------- */
  resize() {
    const rect = this.canvas.getBoundingClientRect()
    this.W = Math.max(1, rect.width || window.innerWidth)
    this.H = Math.max(1, rect.height || window.innerHeight)
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, this.mode === "vr" ? 1.5 : 2))
    this.renderer.setSize(this.W, this.H, false)
    this.camera.aspect = this.W / this.H
    this.camera.updateProjectionMatrix()
  }

  start() {
    if (this.running) return
    this.running = true
    this.lastTs = performance.now()
    window.addEventListener("keydown", this.onKeyDown)
    window.addEventListener("keyup", this.onKeyUp)
    this.raf = requestAnimationFrame(this.loop)
  }

  stop() {
    this.running = false
    cancelAnimationFrame(this.raf)
    window.removeEventListener("keydown", this.onKeyDown)
    window.removeEventListener("keyup", this.onKeyUp)
    this.keys.clear()
    this.audio?.setFire(0, 0)
  }

  dispose() {
    this.stop()
    this.disableGyro()
    this.scene.traverse((obj) => {
      const mesh = obj as THREE.Mesh
      if (mesh.geometry) mesh.geometry.dispose()
      const mat = mesh.material as THREE.Material | THREE.Material[] | undefined
      const mats = Array.isArray(mat) ? mat : mat ? [mat] : []
      for (const m of mats) {
        const mm = m as THREE.Material & { map?: THREE.Texture | null }
        mm.map?.dispose()
        m.dispose()
      }
    })
    this.renderer.dispose()
    this.renderer.forceContextLoss()
  }

  /* ---------- input ---------- */
  setMove(x: number, y: number) {
    const m = Math.hypot(x, y)
    if (m > 1) {
      x /= m
      y /= m
    }
    this.moveX = x
    this.moveY = y
  }

  setAutoWalk(on: boolean) {
    this.autoWalk = on
  }

  look(dxRad: number, dyRad: number) {
    if (this.usingGyro()) {
      this.gyroYawOffset -= dxRad
      return
    }
    this.yaw -= dxRad
    this.pitch = Math.max(-1.2, Math.min(1.2, this.pitch - dyRad))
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

  setAudio(audio: IramAudio | null) {
    this.audio = audio
  }

  getElapsed() {
    return this.elapsed
  }

  setElapsed(v: number) {
    this.elapsed = v
  }

  setMode(mode: CameraMode) {
    const wasGyro = this.usingGyro()
    this.mode = mode
    this.camera.fov = mode === "vr" ? 80 : mode === "gyro" ? 75 : 70
    this.camera.updateProjectionMatrix()
    if (this.usingGyro() && !wasGyro) this.calibrateGyro()
    if (!this.usingGyro() && wasGyro) {
      this.yaw = this.heading
      this.pitch = 0
    }
    this.resize()
  }

  /* ---------- gyroscope ---------- */
  enableGyro(): Promise<boolean> {
    if (this.gyroActive) return Promise.resolve(true)
    return new Promise((resolve) => {
      let settled = false
      const handler = (e: DeviceOrientationEvent) => {
        if (e.alpha == null || e.beta == null || e.gamma == null) return
        this.gyro = { a: e.alpha, b: e.beta, g: e.gamma }
        if (!this.gyroActive) {
          this.gyroActive = true
          if (!settled) {
            settled = true
            resolve(true)
          }
        }
      }
      this.gyroHandler = handler
      window.addEventListener("deviceorientation", handler)
      setTimeout(() => {
        if (settled) return
        settled = true
        this.disableGyro()
        resolve(false)
      }, 1500)
    })
  }

  private disableGyro() {
    if (this.gyroHandler) window.removeEventListener("deviceorientation", this.gyroHandler)
    this.gyroHandler = null
    this.gyroActive = false
    this.gyro = null
  }

  private usingGyro() {
    return (this.mode === "gyro" || this.mode === "vr") && this.gyroActive && this.gyro !== null
  }

  private deviceQuaternion(out: THREE.Quaternion) {
    const g = this.gyro
    if (!g) return out.identity()
    const rad = Math.PI / 180
    const screenAngle =
      (typeof screen !== "undefined" && screen.orientation ? screen.orientation.angle : 0) * rad
    this.tmpE.set(g.b * rad, g.a * rad, -g.g * rad, "YXZ")
    out.setFromEuler(this.tmpE)
    out.multiply(this.q1)
    out.multiply(this.tmpQ2.setFromAxisAngle(this.zee, -screenAngle))
    return out
  }

  private headingOf(q: THREE.Quaternion) {
    this.tmpV.set(0, 0, -1).applyQuaternion(q)
    if (Math.hypot(this.tmpV.x, this.tmpV.z) < 0.05) return this.heading
    return Math.atan2(-this.tmpV.x, -this.tmpV.z)
  }

  private calibrateGyro() {
    this.deviceQuaternion(this.tmpQ)
    this.gyroYawOffset = this.heading - this.headingOf(this.tmpQ)
  }

  /* ---------- keyboard (desktop) ---------- */
  private onKeyDown = (e: KeyboardEvent) => {
    const tag = (e.target as HTMLElement | null)?.tagName
    if (tag === "INPUT" || tag === "TEXTAREA") return
    this.keys.add(e.key.toLowerCase())
  }
  private onKeyUp = (e: KeyboardEvent) => {
    this.keys.delete(e.key.toLowerCase())
  }

  /* ---------- scene construction ---------- */
  private buildSky() {
    const dome = new THREE.Mesh(
      new THREE.SphereGeometry(165, 24, 16),
      new THREE.MeshBasicMaterial({ map: makeSkyTexture(), side: THREE.BackSide, fog: false, depthWrite: false }),
    )
    dome.renderOrder = -10
    this.skyGroup.add(dome)

    const rnd = mulberry32(this.layout.seed ^ 0x9e3779b9)
    const pts: number[] = []
    for (let i = 0; i < 520; i++) {
      const a = rnd() * Math.PI * 2
      const el = Math.asin(0.05 + rnd() * 0.95)
      pts.push(Math.cos(a) * Math.cos(el) * 158, Math.sin(el) * 158, Math.sin(a) * Math.cos(el) * 158)
    }
    const starGeo = new THREE.BufferGeometry()
    starGeo.setAttribute("position", new THREE.Float32BufferAttribute(pts, 3))
    const stars = new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({
        color: 0xf4e9c8,
        size: 2,
        sizeAttenuation: false,
        fog: false,
        transparent: true,
        opacity: 0.9,
        depthWrite: false,
      }),
    )
    stars.renderOrder = -9
    this.skyGroup.add(stars)

    const moonDir = new THREE.Vector3(-0.5, 0.5, -0.7).normalize().multiplyScalar(145)
    const moon = new THREE.Mesh(
      new THREE.SphereGeometry(7, 24, 16),
      new THREE.MeshBasicMaterial({ color: 0xf2ead0, fog: false }),
    )
    moon.position.copy(moonDir)
    this.skyGroup.add(moon)
    const halo = new THREE.Sprite(
      new THREE.SpriteMaterial({
        map: makeGlowTexture(),
        color: 0xe8e0c0,
        blending: THREE.AdditiveBlending,
        transparent: true,
        opacity: 0.55,
        depthWrite: false,
        fog: false,
      }),
    )
    halo.scale.set(60, 60, 1)
    halo.position.copy(moonDir)
    this.skyGroup.add(halo)
    this.scene.add(this.skyGroup)
  }

  private buildLights() {
    this.scene.add(new THREE.HemisphereLight(0x9a98d4, 0x6a5238, 1.15))
    const moonLight = new THREE.DirectionalLight(0xc8d0ff, 1.5)
    moonLight.position.set(-50, 80, -70)
    this.scene.add(moonLight)
    const warm = new THREE.DirectionalLight(0xffb468, 0.55)
    warm.position.set(60, 30, 80)
    this.scene.add(warm)
  }

  private buildGround() {
    const tex = makeSandTexture()
    tex.repeat.set(120, 120)
    const mid = (this.layout.size * S) / 2
    const ground = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 600),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 1, metalness: 0 }),
    )
    ground.rotation.x = -Math.PI / 2
    ground.position.set(mid, 0, mid)
    this.scene.add(ground)

    const rnd = mulberry32(this.layout.seed ^ 0xd00d)
    const duneGeo = new THREE.SphereGeometry(1, 18, 10)
    const duneMat = new THREE.MeshStandardMaterial({ color: 0x9c7f55, roughness: 1 })
    for (let i = 0; i < 30; i++) {
      const a = (i / 30) * Math.PI * 2 + rnd() * 0.2
      const r = mid + 28 + rnd() * 90
      const dune = new THREE.Mesh(duneGeo, duneMat)
      const ry = 4 + rnd() * 9
      dune.scale.set(22 + rnd() * 26, ry, 20 + rnd() * 24)
      dune.position.set(mid + Math.cos(a) * r, -ry * 0.35, mid + Math.sin(a) * r)
      dune.rotation.y = rnd() * Math.PI
      this.scene.add(dune)
    }
  }

  private stoneCache = new Map<string, THREE.MeshStandardMaterial>()
  private pillarTex?: THREE.Texture
  private wallTex?: THREE.Texture
  private gold = new THREE.MeshStandardMaterial({
    color: 0xd9b25a,
    metalness: 0.75,
    roughness: 0.35,
    emissive: 0x4a3208,
  })
  private darkDoor = new THREE.MeshBasicMaterial({ color: 0x120d18 })

  private stone(kind: "pillar" | "wall", hue: number) {
    const bucket = Math.round((hue - 36) / 8)
    const key = `${kind}-${bucket}`
    let mat = this.stoneCache.get(key)
    if (!mat) {
      if (!this.pillarTex) {
        const base = makeSandstoneTexture()
        this.pillarTex = base
        base.repeat.set(3, 3)
        this.wallTex = base.clone()
        this.wallTex.repeat.set(3, 1.5)
        this.wallTex.needsUpdate = true
      }
      mat = new THREE.MeshStandardMaterial({
        map: kind === "pillar" ? this.pillarTex : this.wallTex,
        color: new THREE.Color().setHSL(hue / 360, 0.38, 0.82),
        roughness: 0.92,
        metalness: 0,
      })
      this.stoneCache.set(key, mat)
    }
    return mat
  }

  private buildCity() {
    const rnd = mulberry32(this.layout.seed ^ 0x51ed270b)
    const markerPts = this.layout.markers.map((m) => ({ x: m.x * S, z: m.y * S }))
    const addRect = (r: Rect) => {
      const holdsMarker = markerPts.some((p) => p.x > r.minX - 1 && p.x < r.maxX + 1 && p.z > r.minZ - 1 && p.z < r.maxZ + 1)
      if (!holdsMarker) this.rects.push(r)
    }
    const windowMat = new THREE.MeshBasicMaterial({
      map: makeWindowTexture(),
      transparent: true,
      depthWrite: false,
    })
    const plazaTex = makePlazaTexture()

    for (const s of this.layout.structures) {
      const cx = (s.x + s.w / 2) * S
      const cz = (s.y + s.h / 2) * S
      const W = s.w * S
      const D = s.h * S
      switch (s.kind) {
        case "plaza":
          this.buildPlaza(cx, cz, W, D, plazaTex)
          break
        case "pillar":
          this.buildPillar(s, cx, cz, W, rnd)
          break
        case "palace":
          this.buildPalace(s, cx, cz, W, D, rnd, windowMat, addRect)
          break
        case "room":
          this.buildRoom(s, cx, cz, W, D, rnd, addRect)
          break
        case "arch":
          this.buildArch(s, cx, cz, W, D, addRect)
          break
      }
    }
    this.buildRuins(rnd)
  }

  private buildPlaza(cx: number, cz: number, W: number, D: number, tex: THREE.Texture) {
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(W, 0.3, D),
      new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85 }),
    )
    slab.position.set(cx, 0.15, cz)
    this.scene.add(slab)

    const obelisk = new THREE.Group()
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.2, 13, 4, 1), this.stone("pillar", 44))
    shaft.rotation.y = Math.PI / 4
    shaft.position.y = 6.8
    const cap = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.6, 4), this.gold)
    cap.rotation.y = Math.PI / 4
    cap.position.y = 14.3
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.6, 3.2), this.stone("wall", 44))
    plinth.position.y = 0.6
    obelisk.add(shaft, cap, plinth)
    obelisk.position.set(cx, 0, cz)
    this.scene.add(obelisk)
    this.circles.push({ x: cx, z: cz, r: 1.8 })
    this.plazaRects.push({ minX: cx - W / 2, maxX: cx + W / 2, minZ: cz - D / 2, maxZ: cz + D / 2 })

    const off = Math.min(W, D) * 0.18
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      const px = cx + sx * off
      const pz = cz + sz * off
      const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.6, 2.8, 0.6), this.stone("wall", 44))
      pylon.position.set(px, 1.7, pz)
      this.scene.add(pylon)
      this.circles.push({ x: px, z: pz, r: 0.5 })
      const facing = sz < 0 ? 0 : Math.PI
      this.addTorch(px, 2.2, pz + Math.cos(facing) * 0.3, facing)
    }
  }

  private buildPillar(s: Structure, cx: number, cz: number, W: number, rnd: () => number) {
    const ruined = rnd() < 0.3
    const H = (ruined ? 8 : 15) * (0.85 + rnd() * 0.3)
    const r = W * 0.2
    const stone = this.stone("pillar", s.hue)
    const g = new THREE.Group()

    const plinthA = new THREE.Mesh(new THREE.BoxGeometry(W * 0.9, 0.5, W * 0.9), this.stone("wall", s.hue))
    plinthA.position.y = 0.25
    const plinthB = new THREE.Mesh(new THREE.BoxGeometry(W * 0.7, 0.4, W * 0.7), this.stone("wall", s.hue))
    plinthB.position.y = 0.7
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.85, r, H, 20, 1), stone)
    shaft.position.y = 0.9 + H / 2
    g.add(plinthA, plinthB, shaft)

    const ringGeo = new THREE.TorusGeometry(r * 0.98, 0.13, 8, 22)
    const lowRing = new THREE.Mesh(ringGeo, this.gold)
    lowRing.rotation.x = Math.PI / 2
    lowRing.position.y = 0.9 + H * 0.12
    g.add(lowRing)

    if (!ruined) {
      const topRing = new THREE.Mesh(ringGeo, this.gold)
      topRing.rotation.x = Math.PI / 2
      topRing.position.y = 0.9 + H - 0.4
      const capital = new THREE.Mesh(new THREE.CylinderGeometry(r * 1.8, r * 0.95, 1.3, 20), stone)
      capital.position.y = 0.9 + H + 0.45
      const abacus = new THREE.Mesh(new THREE.BoxGeometry(r * 3.8, 0.45, r * 3.8), this.stone("wall", s.hue))
      abacus.position.y = 0.9 + H + 1.3
      g.add(topRing, capital, abacus)
    } else {
      const shard = new THREE.Mesh(new THREE.BoxGeometry(r * 1.3, 1.2, r * 1.1), this.stone("wall", s.hue))
      shard.position.set(r * 2.2, 0.6, r * 1.2)
      shard.rotation.set(0.2, rnd() * 3, 0.3)
      g.add(shard)
    }
    g.position.set(cx, 0, cz)
    this.scene.add(g)
    this.circles.push({ x: cx, z: cz, r: r + 0.5 })
  }

  private buildPalace(
    s: Structure,
    cx: number,
    cz: number,
    W: number,
    D: number,
    rnd: () => number,
    windowMat: THREE.Material,
    addRect: (r: Rect) => void,
  ) {
    const t1 = 5 + rnd() * 2
    const t2 = 3.5
    const wall = this.stone("wall", s.hue)
    const g = new THREE.Group()

    const tier1 = new THREE.Mesh(new THREE.BoxGeometry(W, t1, D), wall)
    tier1.position.y = t1 / 2
    const trim = new THREE.Mesh(new THREE.BoxGeometry(W * 1.03, 0.3, D * 1.03), this.gold)
    trim.position.y = t1 + 0.1
    const tier2 = new THREE.Mesh(new THREE.BoxGeometry(W * 0.62, t2, D * 0.62), wall)
    tier2.position.y = t1 + t2 / 2
    const domeR = Math.min(W, D) * 0.2
    const dome = new THREE.Mesh(new THREE.SphereGeometry(domeR, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2), this.gold)
    dome.position.y = t1 + t2
    g.add(tier1, trim, tier2, dome)

    const towerGeo = new THREE.CylinderGeometry(1.1, 1.3, t1 + 3, 12)
    const capGeo = new THREE.ConeGeometry(1.5, 2.2, 12)
    for (const [sx, sz] of [
      [-1, -1],
      [1, -1],
      [-1, 1],
      [1, 1],
    ]) {
      const tower = new THREE.Mesh(towerGeo, wall)
      tower.position.set((sx * W) / 2, (t1 + 3) / 2, (sz * D) / 2)
      const cap = new THREE.Mesh(capGeo, this.gold)
      cap.position.set((sx * W) / 2, t1 + 3 + 1.1, (sz * D) / 2)
      g.add(tower, cap)
    }

    const door = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 3.4), this.darkDoor)
    door.position.set(0, 1.7, D / 2 + 0.03)
    g.add(door)
    this.addTorch(cx - 2.6, 2.3, cz + D / 2 + 0.03, 0)
    this.addTorch(cx + 2.6, 2.3, cz + D / 2 + 0.03, 0)
    for (const side of [1, -1]) {
      const win = new THREE.Mesh(new THREE.PlaneGeometry(W * 0.7, t1 * 0.5), windowMat)
      win.position.set(0, t1 * 0.62, (side * D) / 2 + side * 0.03)
      if (side < 0) win.rotation.y = Math.PI
      g.add(win)
    }
    g.position.set(cx, 0, cz)
    this.scene.add(g)
    addRect({ minX: cx - W / 2 - 0.3, maxX: cx + W / 2 + 0.3, minZ: cz - D / 2 - 0.3, maxZ: cz + D / 2 + 0.3 })
  }

  private buildRoom(
    s: Structure,
    cx: number,
    cz: number,
    W: number,
    D: number,
    rnd: () => number,
    addRect: (r: Rect) => void,
  ) {
    const wall = this.stone("wall", s.hue)
    const T = 0.8
    const floor = new THREE.Mesh(new THREE.BoxGeometry(W, 0.2, D), this.stone("wall", s.hue))
    floor.position.set(cx, 0.1, cz)
    this.scene.add(floor)

    const defs = [
      { w: W, d: T, x: 0, z: -D / 2 + T / 2 },
      { w: W, d: T, x: 0, z: D / 2 - T / 2 },
      { w: T, d: D - 2 * T, x: -W / 2 + T / 2, z: 0 },
      { w: T, d: D - 2 * T, x: W / 2 - T / 2, z: 0 },
    ]
    const keep = defs.filter(() => rnd() > 0.25)
    while (keep.length < 2) keep.push(defs[keep.length])
    this.roomCount += 1
    if (this.roomCount % 3 === 0 && keep.includes(defs[0])) this.addTorch(cx, 1.6, cz - D / 2 + T + 0.03, 0)
    for (const d of keep) {
      const h = 2.2 + rnd() * 2.6
      const m = new THREE.Mesh(new THREE.BoxGeometry(d.w, h, d.d), wall)
      m.position.set(cx + d.x, h / 2, cz + d.z)
      this.scene.add(m)
      addRect({ minX: cx + d.x - d.w / 2 - 0.2, maxX: cx + d.x + d.w / 2 + 0.2, minZ: cz + d.z - d.d / 2 - 0.2, maxZ: cz + d.z + d.d / 2 + 0.2 })
    }
  }

  private buildArch(s: Structure, cx: number, cz: number, W: number, D: number, addRect: (r: Rect) => void) {
    const wall = this.stone("wall", s.hue)
    const legW = 1.6
    const legH = 3.5
    const radius = W / 2 - legW / 2
    const g = new THREE.Group()
    for (const side of [-1, 1]) {
      const leg = new THREE.Mesh(new THREE.BoxGeometry(legW, legH, legW), wall)
      leg.position.set(side * radius, legH / 2, 0)
      g.add(leg)
      addRect({
        minX: cx + side * radius - legW / 2 - 0.2,
        maxX: cx + side * radius + legW / 2 + 0.2,
        minZ: cz - legW / 2 - 0.2,
        maxZ: cz + legW / 2 + 0.2,
      })
    }
    const arc = new THREE.Mesh(new THREE.TorusGeometry(radius, legW / 2, 10, 28, Math.PI), wall)
    arc.position.y = legH
    const key = new THREE.Mesh(new THREE.BoxGeometry(1.2, 1.2, legW * 1.05), this.gold)
    key.position.y = legH + radius
    g.add(arc, key)
    g.position.set(cx, 0, cz)
    g.rotation.y = D > W ? Math.PI / 2 : 0
    this.scene.add(g)
  }

  private buildRuins(rnd: () => number) {
    const mid = (this.layout.size * S) / 2
    const stone = this.stone("pillar", 42)
    const wall = this.stone("wall", 42)
    const drumGeo = new THREE.CylinderGeometry(0.8, 0.9, 5, 14)
    const stubGeo = new THREE.CylinderGeometry(0.75, 0.9, 1, 14)
    const slabGeo = new THREE.BoxGeometry(3.2, 1.6, 0.8)
    const spot = () => {
      for (let i = 0; i < 12; i++) {
        const a = rnd() * Math.PI * 2
        const r = 26 + rnd() * (mid + 30)
        const x = mid + Math.cos(a) * r
        const z = mid + Math.sin(a) * r
        if (!this.circles.some((c) => Math.hypot(c.x - x, c.z - z) < 4)) return { x, z }
      }
      return { x: mid, z: mid + 40 }
    }
    for (let i = 0; i < 12; i++) {
      const p = spot()
      const drum = new THREE.Mesh(drumGeo, stone)
      drum.rotation.z = Math.PI / 2
      drum.rotation.y = rnd() * Math.PI
      drum.position.set(p.x, 0.65, p.z)
      this.scene.add(drum)
    }
    for (let i = 0; i < 12; i++) {
      const p = spot()
      const h = 1.2 + rnd() * 3.2
      const stub = new THREE.Mesh(stubGeo, stone)
      stub.scale.y = h
      stub.position.set(p.x, h / 2, p.z)
      this.scene.add(stub)
      this.circles.push({ x: p.x, z: p.z, r: 1.4 })
    }
    for (let i = 0; i < 10; i++) {
      const p = spot()
      const slab = new THREE.Mesh(slabGeo, wall)
      slab.position.set(p.x, 0.7, p.z)
      slab.rotation.set((rnd() - 0.5) * 0.25, rnd() * Math.PI, (rnd() - 0.5) * 0.25)
      this.scene.add(slab)
    }
    const rubbleCount = 90
    const rubble = new THREE.InstancedMesh(new THREE.DodecahedronGeometry(0.6, 0), wall, rubbleCount)
    const m4 = new THREE.Matrix4()
    const q = new THREE.Quaternion()
    const e = new THREE.Euler()
    for (let i = 0; i < rubbleCount; i++) {
      const p = spot()
      const sc = 0.4 + rnd() * 1.1
      e.set(rnd() * 3, rnd() * 3, rnd() * 3)
      q.setFromEuler(e)
      m4.compose(new THREE.Vector3(p.x, sc * 0.3, p.z), q, new THREE.Vector3(sc, sc * 0.7, sc))
      rubble.setMatrixAt(i, m4)
    }
    this.scene.add(rubble)
  }

  private buildBeacons() {
    const glowTex = makeGlowTexture()
    const beamTex = makeBeamTexture()
    const beamGeo = new THREE.CylinderGeometry(0.35, 0.9, 38, 18, 1, true)
    const coreGeo = new THREE.OctahedronGeometry(0.55)
    const haloGeo = new THREE.OctahedronGeometry(0.9)
    const ringGeo = new THREE.RingGeometry(1.2, 1.7, 40)
    const pedGeo = new THREE.CylinderGeometry(0.9, 1.1, 0.5, 8)
    const pedMat = this.stone("wall", 44)

    this.layout.markers.forEach((m) => {
      const color = new THREE.Color().setHSL(TIER_HUE[m.tier] / 360, 0.85, 0.62)
      const group = new THREE.Group()
      group.position.set(m.x * S, 0, m.y * S)

      const ped = new THREE.Mesh(pedGeo, pedMat)
      ped.position.y = 0.25
      const ring = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      )
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.06
      const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color, fog: false }))
      core.position.y = 2.6
      const halo = new THREE.Mesh(
        haloGeo,
        new THREE.MeshBasicMaterial({ color, wireframe: true, transparent: true, opacity: 0.6, blending: THREE.AdditiveBlending, depthWrite: false }),
      )
      halo.position.y = 2.6
      const beam = new THREE.Mesh(
        beamGeo,
        new THREE.MeshBasicMaterial({
          map: beamTex,
          color,
          transparent: true,
          opacity: 0.55,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
          fog: false,
        }),
      )
      beam.position.y = 19
      const glow = new THREE.Sprite(
        new THREE.SpriteMaterial({ map: glowTex, color, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0.9, fog: false }),
      )
      glow.position.y = 2.6
      glow.scale.set(6, 6, 1)
      group.add(ped, ring, core, halo, beam, glow)
      this.scene.add(group)
      this.beacons.push({ group, core, halo, beam, glow, ring, color, found: false })
    })
  }

  private buildAvatars() {
    const robeGeo = new THREE.ConeGeometry(0.55, 1.3, 14)
    const bodyGeo = new THREE.CapsuleGeometry(0.3, 0.7, 4, 10)
    const headGeo = new THREE.SphereGeometry(0.25, 14, 12)
    const turbanGeo = new THREE.SphereGeometry(0.29, 14, 10)
    const ringGeo = new THREE.RingGeometry(0.7, 0.9, 32)
    const orbGeo = new THREE.SphereGeometry(0.16, 12, 10)
    const skin = new THREE.MeshStandardMaterial({ color: 0xe6c49b, roughness: 0.8 })

    for (const c of this.companions) {
      const col = new THREE.Color().setHSL(c.hue / 360, 0.6, 0.55)
      const dark = new THREE.Color().setHSL(c.hue / 360, 0.5, 0.35)
      const group = new THREE.Group()
      const body = new THREE.Group()
      const robe = new THREE.Mesh(robeGeo, new THREE.MeshStandardMaterial({ color: dark, roughness: 0.8 }))
      robe.position.y = 0.65
      const torso = new THREE.Mesh(bodyGeo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.7, emissive: col, emissiveIntensity: 0.12 }))
      torso.position.y = 1.15
      const head = new THREE.Mesh(headGeo, skin)
      head.position.y = 1.78
      const turban = new THREE.Mesh(turbanGeo, new THREE.MeshStandardMaterial({ color: col, roughness: 0.8 }))
      turban.position.y = 1.92
      turban.scale.y = 0.65
      body.add(robe, torso, head, turban)
      const ring = new THREE.Mesh(
        ringGeo,
        new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.7, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }),
      )
      ring.rotation.x = -Math.PI / 2
      ring.position.y = 0.05
      const orb = new THREE.Mesh(orbGeo, new THREE.MeshBasicMaterial({ color: 0xffd36a }))
      orb.position.set(0.55, 1.9, 0.3)
      orb.visible = false
      const label = makeLabelSprite(c.name, c.hue)
      label.position.y = 2.7
      group.add(body, ring, orb, label)
      this.scene.add(group)
      this.avatars.push({ group, orb, body })
    }
  }

  private buildExtras() {
    const count = 180
    const arr = new Float32Array(count * 3)
    const rnd = mulberry32(this.layout.seed ^ 0xabc)
    for (let i = 0; i < count; i++) {
      arr[i * 3] = (rnd() - 0.5) * 40
      arr[i * 3 + 1] = rnd() * 12
      arr[i * 3 + 2] = (rnd() - 0.5) * 40
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute("position", new THREE.BufferAttribute(arr, 3))
    this.dust = new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: 0xf4d58a, size: 0.1, transparent: true, opacity: 0.5, depthWrite: false, blending: THREE.AdditiveBlending }),
    )
    this.dust.frustumCulled = false
    this.scene.add(this.dust)

    this.ripple = new THREE.Mesh(
      new THREE.RingGeometry(0.9, 1, 48),
      new THREE.MeshBasicMaterial({ color: 0xffd36a, transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false }),
    )
    this.ripple.rotation.x = -Math.PI / 2
    this.ripple.position.y = 0.1
    this.ripple.visible = false
    this.scene.add(this.ripple)
  }

  /* ---------- atmosphere: torches, sand, light shafts ---------- */
  private getGlowTex() {
    if (!this.glowTex) this.glowTex = makeGlowTexture()
    return this.glowTex
  }

  // A bronze bracket on a wall. The plate sits at (x, y, z); the cup points along +z rotated by rotY.
  private addTorch(x: number, y: number, z: number, rotY: number) {
    if (this.torches.length >= MAX_TORCHES) return
    if (!this.flameTex) this.flameTex = makeFlameTexture()
    const glow = this.getGlowTex()

    const g = new THREE.Group()
    const plate = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.55, 0.06), this.bronze)
    plate.position.z = 0.03
    const arm = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.42, 8), this.bronze)
    arm.rotation.x = Math.PI / 2
    arm.position.set(0, -0.08, 0.24)
    const cup = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.07, 0.26, 12, 1, true), this.bronze)
    cup.position.set(0, 0.1, 0.44)
    const coalMat = new THREE.MeshBasicMaterial({ color: 0x2a1608 })
    const coal = new THREE.Mesh(new THREE.CircleGeometry(0.13, 12), coalMat)
    coal.rotation.x = -Math.PI / 2
    coal.position.set(0, 0.2, 0.44)
    g.add(plate, arm, cup, coal)
    g.position.set(x, y, z)
    g.rotation.y = rotY
    this.scene.add(g)

    const pos = new THREE.Vector3(x + Math.sin(rotY) * 0.44, y + 0.22, z + Math.cos(rotY) * 0.44)
    const flame = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.flameTex, color: 0xff7a22, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }),
    )
    flame.center.set(0.5, 0.1)
    flame.position.copy(pos)
    flame.visible = false
    const core = new THREE.Sprite(
      new THREE.SpriteMaterial({ map: this.flameTex, color: 0xffe3a0, blending: THREE.AdditiveBlending, transparent: true, depthWrite: false, opacity: 0 }),
    )
    core.center.set(0.5, 0.1)
    core.position.copy(pos)
    core.visible = false
    this.scene.add(flame, core)

    const emberPos = new Float32Array(EMBERS * 3)
    const emberCol = new Float32Array(EMBERS * 3)
    const emberVel = new Float32Array(EMBERS * 3)
    const emberAge = new Float32Array(EMBERS)
    for (let i = 0; i < EMBERS; i++) {
      emberPos[i * 3] = pos.x
      emberPos[i * 3 + 1] = pos.y
      emberPos[i * 3 + 2] = pos.z
      emberAge[i] = Math.random() * EMBER_LIFE
    }
    const geo = new THREE.BufferGeometry()
    geo.setAttribute("position", new THREE.BufferAttribute(emberPos, 3))
    geo.setAttribute("color", new THREE.BufferAttribute(emberCol, 3))
    const embers = new THREE.Points(
      geo,
      new THREE.PointsMaterial({
        map: glow,
        size: 0.09,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    embers.frustumCulled = false
    embers.visible = false
    this.scene.add(embers)

    this.torches.push({ pos, flame, core, coalMat, embers, emberPos, emberCol, emberVel, emberAge, lit: 0, target: 0, phase: Math.random() * 6.28 })
  }

  private buildAtmosphere() {
    for (let i = 0; i < LIGHT_POOL; i++) {
      const light = new THREE.PointLight(0xff8a3c, 0, 16, 2)
      this.scene.add(light)
      this.lightPool.push(light)
    }

    // drifting golden sand, kept in world space and wrapped around the player
    const rnd = mulberry32(this.layout.seed ^ 0x5a4d)
    const cx = (this.layout.size * S) / 2
    const cz = cx + 12
    this.sandPos = new Float32Array(SAND_COUNT * 3)
    this.sandSeed = new Float32Array(SAND_COUNT)
    for (let i = 0; i < SAND_COUNT; i++) {
      this.sandPos[i * 3] = cx + (rnd() * 2 - 1) * SAND_R
      this.sandPos[i * 3 + 1] = 0.15 + rnd() * 6.5
      this.sandPos[i * 3 + 2] = cz + (rnd() * 2 - 1) * SAND_R
      this.sandSeed[i] = rnd()
    }
    const sandGeo = new THREE.BufferGeometry()
    sandGeo.setAttribute("position", new THREE.BufferAttribute(this.sandPos, 3))
    this.sand = new THREE.Points(
      sandGeo,
      new THREE.PointsMaterial({
        map: this.getGlowTex(),
        color: 0xe6bd6e,
        size: 0.13,
        transparent: true,
        opacity: 0.4,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    this.sand.frustumCulled = false
    this.scene.add(this.sand)

    // warm light shafts with dust motes drifting inside
    const spots: { x: number; z: number }[] = []
    const plaza = this.layout.structures.find((s) => s.kind === "plaza")
    if (plaza) spots.push({ x: (plaza.x + plaza.w / 2) * S, z: (plaza.y + plaza.h / 2) * S })
    const others = this.layout.structures.filter((s) => s.kind !== "plaza")
    const stride = Math.max(1, Math.floor(others.length / (MAX_SHAFTS - 1)))
    for (let i = 0; i < others.length && spots.length < MAX_SHAFTS; i += stride) {
      const s = others[i]
      spots.push({ x: (s.x + s.w / 2) * S, z: (s.y + s.h / 2) * S })
    }

    const shaftTex = makeShaftTexture()
    const beamGeo = new THREE.CylinderGeometry(0.25, 1.7, SHAFT_H, 20, 1, true)
    for (const spot of spots) {
      const x = spot.x + (rnd() - 0.5) * 4
      const z = spot.z + (rnd() - 0.5) * 4
      const pivot = new THREE.Group()
      pivot.rotation.order = "YXZ"
      pivot.rotation.set(0.28 + rnd() * 0.15, rnd() * Math.PI * 2, 0)
      pivot.position.set(x, 0, z)
      const root = new THREE.Group()
      root.position.y = SHAFT_H / 2
      pivot.add(root)

      const beamMat = new THREE.MeshBasicMaterial({
        map: shaftTex,
        color: 0xffd79a,
        transparent: true,
        opacity: 0.1,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      })
      root.add(new THREE.Mesh(beamGeo, beamMat))

      const motePos = new Float32Array(SHAFT_MOTES * 3)
      const moteT = new Float32Array(SHAFT_MOTES)
      const moteA = new Float32Array(SHAFT_MOTES)
      const moteR = new Float32Array(SHAFT_MOTES)
      const moteS = new Float32Array(SHAFT_MOTES)
      for (let j = 0; j < SHAFT_MOTES; j++) {
        moteT[j] = rnd()
        moteA[j] = rnd() * Math.PI * 2
        moteR[j] = rnd()
        moteS[j] = (rnd() < 0.5 ? -1 : 1) * (0.4 + rnd() * 0.8)
      }
      const moteGeo = new THREE.BufferGeometry()
      moteGeo.setAttribute("position", new THREE.BufferAttribute(motePos, 3))
      const moteMat = new THREE.PointsMaterial({
        map: this.getGlowTex(),
        color: 0xffe2a8,
        size: 0.11,
        transparent: true,
        opacity: 0.7,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      })
      const motes = new THREE.Points(moteGeo, moteMat)
      motes.frustumCulled = false
      root.add(motes)
      this.scene.add(pivot)
      this.shafts.push({ root, beamMat, moteMat, motes, motePos, moteT, moteA, moteR, moteS, x, z, phase: rnd() * 6.28 })
    }
  }

  private onStone(x: number, z: number) {
    return this.plazaRects.some((r) => x >= r.minX && x <= r.maxX && z >= r.minZ && z <= r.maxZ)
  }

  private updateTorches(dt: number, now: number, x: number, z: number, rx: number, rz: number) {
    const t = now / 1000
    const wind = windAt(t)
    let fireLevel = 0
    let firePan = 0
    const lit: { tv: TorchView; d: number; f: number }[] = []

    for (const tv of this.torches) {
      const dx = tv.pos.x - x
      const dz = tv.pos.z - z
      const d = Math.hypot(dx, dz)
      const side = Math.max(-1, Math.min(1, (dx * rx + dz * rz) / Math.max(d, 0.5)))

      if (tv.target === 0 && d < TORCH_IGNITE) {
        tv.target = 1
        this.audio?.ignite(side)
      } else if (tv.target === 1 && d > TORCH_EXTINGUISH) {
        tv.target = 0
      }
      tv.lit += (tv.target - tv.lit) * Math.min(1, dt * (tv.target ? 2.2 : 0.9))

      if (tv.lit < 0.004) {
        if (tv.flame.visible) {
          tv.flame.visible = false
          tv.core.visible = false
          tv.embers.visible = false
          tv.coalMat.color.setHex(0x2a1608)
        }
        continue
      }

      const L = tv.lit
      const f = 0.5 * Math.sin(t * 11 + tv.phase * 7) + 0.3 * Math.sin(t * 19 + tv.phase * 3) + 0.2 * Math.sin(t * 37 + tv.phase)
      tv.flame.visible = true
      tv.core.visible = true
      tv.flame.scale.set(0.46 * L * (1 + 0.06 * f), 0.95 * L * (1 + 0.14 * f + 0.1 * wind), 1)
      tv.core.scale.set(0.22 * L * (1 + 0.1 * f), 0.5 * L * (1 + 0.18 * f), 1)
      ;(tv.flame.material as THREE.SpriteMaterial).opacity = 0.9 * L
      ;(tv.core.material as THREE.SpriteMaterial).opacity = 0.95 * L
      this.tmpC.setHex(0xff6a1f)
      tv.coalMat.color.setHex(0x2a1608).lerp(this.tmpC, L * (0.7 + 0.3 * f))

      if (d < 45) {
        tv.embers.visible = true
        for (let i = 0; i < EMBERS; i++) {
          const i3 = i * 3
          let age = tv.emberAge[i] + dt
          if (age > EMBER_LIFE) {
            age = 0
            tv.emberPos[i3] = tv.pos.x + (Math.random() - 0.5) * 0.12
            tv.emberPos[i3 + 1] = tv.pos.y + 0.05
            tv.emberPos[i3 + 2] = tv.pos.z + (Math.random() - 0.5) * 0.12
            tv.emberVel[i3] = (Math.random() - 0.5) * 0.25
            tv.emberVel[i3 + 1] = 0.5 + Math.random() * 0.7
            tv.emberVel[i3 + 2] = (Math.random() - 0.5) * 0.25
          }
          tv.emberAge[i] = age
          tv.emberVel[i3] += (wind * 0.5 - tv.emberVel[i3] * 0.5) * dt
          tv.emberVel[i3 + 1] *= 1 - 0.35 * dt
          tv.emberPos[i3] += tv.emberVel[i3] * dt + Math.sin(t * 5 + i) * 0.08 * dt
          tv.emberPos[i3 + 1] += tv.emberVel[i3 + 1] * dt
          tv.emberPos[i3 + 2] += tv.emberVel[i3 + 2] * dt
          const k = 1 - age / EMBER_LIFE
          const fade = k * k * L
          tv.emberCol[i3] = fade
          tv.emberCol[i3 + 1] = 0.55 * fade
          tv.emberCol[i3 + 2] = 0.18 * fade
        }
        tv.embers.geometry.attributes.position.needsUpdate = true
        tv.embers.geometry.attributes.color.needsUpdate = true
      } else {
        tv.embers.visible = false
      }

      lit.push({ tv, d, f })
      const fireAmount = L * Math.pow(Math.max(0, 1 - d / FIRE_RANGE), 1.4)
      if (fireAmount > fireLevel) {
        fireLevel = fireAmount
        firePan = side
      }
    }

    // only the few nearest burning torches get a real light
    lit.sort((a, b) => a.d - b.d)
    this.lightPool.forEach((light, i) => {
      const e = lit[i]
      if (e) {
        light.position.set(e.tv.pos.x, e.tv.pos.y + 0.35, e.tv.pos.z)
        light.intensity = e.tv.lit * (22 + 9 * e.f)
      } else {
        light.intensity = 0
      }
    })
    this.audio?.setFire(fireLevel, firePan)
  }

  private updateAtmosphere(dt: number, t: number, x: number, z: number) {
    const wind = windAt(t)
    const wx = 0.8 + 3.4 * wind
    const wz = 0.3 + 1.1 * wind
    const pos = this.sandPos
    const seed = this.sandSeed
    for (let i = 0; i < SAND_COUNT; i++) {
      const i3 = i * 3
      const k = 1 + (1 - Math.min(1, pos[i3 + 1] / 7)) * 0.9
      let px = pos[i3] + (wx * k + Math.sin(t * 0.9 + seed[i] * 40) * 0.4) * dt
      let py = pos[i3 + 1] + (Math.sin(t * 1.4 + seed[i] * 60) * 0.18 - 0.03) * dt
      let pz = pos[i3 + 2] + (wz * k + Math.cos(t * 0.8 + seed[i] * 30) * 0.3) * dt
      if (px - x > SAND_R) px -= 2 * SAND_R
      else if (px - x < -SAND_R) px += 2 * SAND_R
      if (pz - z > SAND_R) pz -= 2 * SAND_R
      else if (pz - z < -SAND_R) pz += 2 * SAND_R
      if (py > 7) py = 0.15
      else if (py < 0.1) py = 6.8
      pos[i3] = px
      pos[i3 + 1] = py
      pos[i3 + 2] = pz
    }
    this.sand.geometry.attributes.position.needsUpdate = true
    const sandMat = this.sand.material as THREE.PointsMaterial
    sandMat.opacity = 0.28 + 0.3 * wind
    sandMat.size = 0.12 + 0.05 * wind

    for (const sv of this.shafts) {
      const near = 1 - Math.min(1, Math.hypot(sv.x - x, sv.z - z) / 55)
      sv.beamMat.opacity = (0.08 + 0.06 * near) * (0.85 + 0.15 * Math.sin(t * 0.6 + sv.phase))
      sv.moteMat.opacity = (0.5 + 0.35 * near) * (0.8 + 0.2 * Math.sin(t * 1.2 + sv.phase))
      if (near <= 0) continue
      for (let j = 0; j < SHAFT_MOTES; j++) {
        const j3 = j * 3
        let tt = sv.moteT[j] + dt * 0.02 * sv.moteS[j]
        if (tt > 1) tt -= 1
        else if (tt < 0) tt += 1
        sv.moteT[j] = tt
        sv.moteA[j] += dt * 0.12 * sv.moteS[j]
        const rad = (1.7 - 1.45 * tt) * Math.sqrt(sv.moteR[j]) * 0.92
        sv.motePos[j3] = Math.cos(sv.moteA[j]) * rad
        sv.motePos[j3 + 1] = (tt - 0.5) * SHAFT_H + Math.sin(t * 0.8 + j) * 0.15
        sv.motePos[j3 + 2] = Math.sin(sv.moteA[j]) * rad
      }
      sv.motes.geometry.attributes.position.needsUpdate = true
    }
  }

  /* ---------- frame loop ---------- */
  private loop = (ts: number) => {
    if (!this.running) return
    let dt = (ts - this.lastTs) / 1000
    this.lastTs = ts
    if (dt > 0.05) dt = 0.05
    this.elapsed += dt
    this.update(dt, ts)
    this.render()
    this.emitHud()
    this.raf = requestAnimationFrame(this.loop)
  }

  private emitHud(force = false) {
    const now = performance.now()
    if (!force && now - this.lastHud < 250) return
    this.lastHud = now
    const total = this.layout.markers.length
    const found = this.layout.markers.filter((m) => m.found).length
    this.hooks.onHud({ progress: total ? found / total : 0, foundCount: found, totalCount: total, seconds: Math.floor(this.elapsed) })
  }

  private syncCamera() {
    if (this.usingGyro()) {
      this.deviceQuaternion(this.tmpQ)
      this.tmpQ2.setFromAxisAngle(this.up, this.gyroYawOffset)
      this.camera.quaternion.copy(this.tmpQ2.multiply(this.tmpQ))
      this.heading = this.headingOf(this.camera.quaternion)
    } else {
      this.camera.rotation.set(this.pitch, this.yaw, 0, "YXZ")
      this.heading = this.yaw
    }
  }

  private update(dt: number, now: number) {
    this.syncCamera()
    const h = this.heading
    const fx = -Math.sin(h)
    const fz = -Math.cos(h)
    const rx = Math.cos(h)
    const rz = -Math.sin(h)

    let inX = this.moveX
    let inY = -this.moveY
    if (this.keys.has("w") || this.keys.has("arrowup")) inY += 1
    if (this.keys.has("s") || this.keys.has("arrowdown")) inY -= 1
    if (this.keys.has("d") || this.keys.has("arrowright")) inX += 1
    if (this.keys.has("a") || this.keys.has("arrowleft")) inX -= 1
    if (this.autoWalk) inY += 1
    inY = Math.max(-1, Math.min(1, inY))
    inX = Math.max(-1, Math.min(1, inX))

    let vx = fx * inY + rx * inX
    let vz = fz * inY + rz * inX
    const mag = Math.hypot(vx, vz)
    if (mag > 1) {
      vx /= mag
      vz /= mag
    }
    const moving = mag > 0.05
    const stepX = vx * WALK_SPEED * dt * S
    const stepZ = vz * WALK_SPEED * dt * S
    let x = this.px * S + stepX
    let z = this.py * S + stepZ
    ;[x, z] = this.collide(x, z)
    const lim = this.layout.size * S - 6
    x = Math.max(6, Math.min(lim, x))
    z = Math.max(6, Math.min(lim, z))
    this.px = x / S
    this.py = z / S

    if (moving) {
      this.bobPhase += dt * 9 * Math.min(1, mag)
      const stepIdx = Math.floor((this.bobPhase + Math.PI / 2) / Math.PI)
      if (stepIdx !== this.stepIndex) {
        this.stepIndex = stepIdx
        this.audio?.step(this.onStone(x, z), Math.min(1, mag))
      }
    }
    const bobAmp = this.mode === "vr" ? 0.02 : 0.055
    this.camera.position.set(x, EYE_HEIGHT + (moving ? Math.sin(this.bobPhase) * bobAmp : 0), z)
    const shake = this.puzzle?.rumbleAt(this.px, this.py) ?? 0
    if (shake > 0) {
      this.camera.position.x += (Math.random() - 0.5) * 0.16 * shake
      this.camera.position.y += (Math.random() - 0.5) * 0.12 * shake
    }
    this.skyGroup.position.copy(this.camera.position)
    this.dust.position.set(x, 0, z)
    this.dust.rotation.y += dt * 0.03

    this.puzzle?.update(dt, this.occupants())
    this.updateCompanions(dt, now)
    this.updatePuzzle(now)
    this.updateBeacons(now, dt)
    this.updateRipple(now, fx, fz)
    this.updateTorches(dt, now, x, z, rx, rz)
    this.updateAtmosphere(dt, now / 1000, x, z)
    this.updateProximity()
  }

  /* ---------- co-op gate puzzles ---------- */
  setPuzzle(p: PuzzleManager | null) {
    if (this.puzzle || !p) return
    this.puzzle = p
    this.buildPuzzle()
  }

  private occupants(): Occupant[] {
    const list: Occupant[] = [{ id: "me", x: this.px, y: this.py }]
    for (const c of this.companions) list.push({ id: c.id, x: c.x, y: c.y, ref: c })
    return list
  }

  private buildPuzzle() {
    const puzzle = this.puzzle
    if (!puzzle) return
    const glowTex = makeGlowTexture()
    const stone = new THREE.MeshStandardMaterial({ color: 0x8a6d46, roughness: 0.9, metalness: 0.05 })
    const trim = new THREE.MeshStandardMaterial({ color: 0x9b7a3e, roughness: 0.6, metalness: 0.4, emissive: 0x1e1408 })

    const mkGlow = (scale: number) => {
      const mat = new THREE.SpriteMaterial({
        map: glowTex,
        color: 0xffd36a,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const s = new THREE.Sprite(mat)
      s.scale.setScalar(scale)
      s.visible = false
      return s
    }

    for (const gate of puzzle.gates) {
      const angle = Math.atan2(gate.fx, gate.fy)
      const group = new THREE.Group()
      group.position.set(gate.x * S, 0, gate.y * S)
      group.rotation.y = angle

      const box = (w: number, h: number, d: number, x: number, y: number, z: number, mat: THREE.Material) => {
        const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat)
        m.position.set(x, y, z)
        group.add(m)
        return m
      }
      for (const side of [-1, 1]) {
        box(2.6, 18, 3, side * 7.7, 9, 0, stone)
        box(3.6, 1.1, 3.8, side * 7.7, 18.5, 0, trim)
        box(3.6, 1, 3.8, side * 7.7, 0.5, 0, trim)
      }
      box(19.6, 2.2, 3.2, 0, 19.3, 0, stone)
      box(20.6, 0.7, 3.8, 0, 20.7, 0, trim)

      const slab = new THREE.Mesh(
        new THREE.BoxGeometry(12.6, 18, 1.6),
        new THREE.MeshStandardMaterial({ map: makeSlabTexture(gate.symbol), roughness: 0.95, metalness: 0.02 }),
      )
      slab.position.set(0, 9, 0)
      group.add(slab)

      const sigilMat = new THREE.MeshBasicMaterial({
        map: makeSigilTexture(gate.symbol),
        transparent: true,
        opacity: 0.15,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const sigil = new THREE.Mesh(new THREE.PlaneGeometry(9, 9), sigilMat)
      sigil.position.set(0, 1.2, 0.85)
      slab.add(sigil)

      const reveal = mkGlow(4)
      reveal.position.set(0, 9, -2.5)
      group.add(reveal)

      this.scene.add(group)
      group.updateMatrixWorld(true)

      const toWorld = (lx: number, ly: number, lz: number) => group.localToWorld(new THREE.Vector3(lx, ly, lz))
      for (const side of [-1, 1]) {
        const w = toWorld(side * 7.7, 0, 0)
        this.circles.push({ x: w.x, z: w.z, r: 1.7 })
      }
      const slabCircles: Circle[] = []
      for (let lx = -5.5; lx <= 5.6; lx += 2.2) {
        const w = toWorld(lx, 0, 0)
        const c: Circle = { x: w.x, z: w.z, r: 1.3 }
        slabCircles.push(c)
        this.circles.push(c)
      }

      const plates: PlateView[] = []
      const beams: GateView["beams"] = []
      const target = toWorld(0, 9, 1.4)
      const sideMat = new THREE.MeshStandardMaterial({ color: 0x5a4833, roughness: 0.95 })
      for (const pl of gate.plates) {
        const mat = new THREE.MeshStandardMaterial({
          map: makeSymbolTile(pl.symbol),
          emissiveMap: makeSymbolGlow(pl.symbol),
          emissive: 0xffffff,
          emissiveIntensity: 0,
          roughness: 0.9,
        })
        const mesh = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.24, 4.4), [sideMat, sideMat, mat, sideMat, sideMat, sideMat])
        mesh.position.set(pl.x * S, 0.12, pl.y * S)
        mesh.rotation.y = angle
        this.scene.add(mesh)
        const halo = mkGlow(9)
        halo.position.set(pl.x * S, 0.7, pl.y * S)
        this.scene.add(halo)
        plates.push({ mesh, mat, halo })

        const bm = new THREE.MeshBasicMaterial({
          color: 0xffd36a,
          transparent: true,
          opacity: 0,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        })
        const geo = new THREE.BoxGeometry(0.24, 0.24, 1)
        geo.translate(0, 0, 0.5)
        const beam = new THREE.Mesh(geo, bm)
        const start = new THREE.Vector3(pl.x * S, 0.8, pl.y * S)
        beam.position.copy(start)
        beam.lookAt(target)
        beam.scale.z = start.distanceTo(target)
        beam.visible = false
        this.scene.add(beam)
        beams.push({ mesh: beam, mat: bm })
      }

      this.gateViews.push({ gate, slab, sigilMat, plates, beams, reveal, slabCircles, cleared: false })
    }

    const guide = new THREE.Group()
    const gm = new THREE.MeshBasicMaterial({
      color: 0xf2c862,
      transparent: true,
      opacity: 0.55,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    })
    const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.34, 0.95, 4, 10), gm)
    body.position.y = 0.95
    const head = new THREE.Mesh(new THREE.SphereGeometry(0.3, 14, 10), gm)
    head.position.y = 1.9
    guide.add(body, head)
    const aura = mkGlow(3.4)
    aura.position.y = 1.2
    aura.material.opacity = 0.6
    aura.visible = true
    guide.add(aura)
    guide.visible = false
    this.scene.add(guide)
    this.guideView = guide
  }

  private updatePuzzle(now: number) {
    const puzzle = this.puzzle
    if (!puzzle) return
    for (const v of this.gateViews) {
      const g = v.gate
      v.plates.forEach((pv, i) => {
        const pl = g.plates[i]
        pv.mat.emissiveIntensity = pl.glow * 1.6 * (0.88 + 0.12 * Math.sin(now / 110 + i))
        const haloMat = pv.halo.material as THREE.SpriteMaterial
        haloMat.opacity = pl.glow * 0.75
        pv.halo.visible = pl.glow > 0.03
        pv.mesh.position.y = pl.active && g.status !== "open" ? 0.05 : 0.12
      })

      const open = g.open
      const ease = open * open * (3 - 2 * open)
      v.slab.position.y = 9 - 18.4 * ease
      v.slab.position.x = g.status === "opening" ? (Math.random() - 0.5) * 0.14 : 0
      v.sigilMat.opacity = (0.15 + g.charge * 0.85 * (0.85 + 0.15 * Math.sin(now / 90))) * (1 - ease)

      const beamOn = g.charge > 0.02 && g.status !== "open"
      for (const b of v.beams) {
        b.mesh.visible = beamOn
        if (beamOn) b.mat.opacity = g.charge * (0.55 + 0.35 * Math.sin(now / 70))
      }

      const rv = v.reveal.material as THREE.SpriteMaterial
      v.reveal.visible = open > 0.02
      rv.opacity = open * 0.85
      v.reveal.scale.setScalar(5 + open * 14)

      if (!v.cleared && open > 0.55) {
        v.cleared = true
        this.circles = this.circles.filter((c) => !v.slabCircles.includes(c))
      }
    }

    if (this.guideView) {
      const gd = puzzle.guide
      this.guideView.visible = gd.visible
      if (gd.visible) {
        this.guideView.position.set(gd.x * S, Math.sin(now / 500) * 0.12, gd.y * S)
        this.guideView.rotation.y = Math.atan2(this.px - gd.x, this.py - gd.y)
      }
    }
  }

  private collide(x: number, z: number): [number, number] {
    for (const c of this.circles) {
      const dx = x - c.x
      const dz = z - c.z
      const min = c.r + PLAYER_RADIUS
      const d = Math.hypot(dx, dz)
      if (d < min && d > 1e-4) {
        x = c.x + (dx / d) * min
        z = c.z + (dz / d) * min
      }
    }
    for (const r of this.rects) {
      const nx = Math.max(r.minX, Math.min(x, r.maxX))
      const nz = Math.max(r.minZ, Math.min(z, r.maxZ))
      const dx = x - nx
      const dz = z - nz
      const d = Math.hypot(dx, dz)
      if (d < PLAYER_RADIUS && d > 1e-6) {
        x = nx + (dx / d) * PLAYER_RADIUS
        z = nz + (dz / d) * PLAYER_RADIUS
      } else if (d <= 1e-6) {
        const left = x - r.minX
        const right = r.maxX - x
        const top = z - r.minZ
        const bottom = r.maxZ - z
        const m = Math.min(left, right, top, bottom)
        if (m === left) x = r.minX - PLAYER_RADIUS
        else if (m === right) x = r.maxX + PLAYER_RADIUS
        else if (m === top) z = r.minZ - PLAYER_RADIUS
        else z = r.maxZ + PLAYER_RADIUS
      }
    }
    return [x, z]
  }

  private updateCompanions(dt: number, now: number) {
    const pad = 60
    this.companions.forEach((c, i) => {
      if (!this.puzzle?.isDriving(c.id) && Math.random() < 0.012) {
        const a = Math.random() * Math.PI * 2
        c.vx = Math.cos(a) * 70
        c.vy = Math.sin(a) * 70
      }
      c.x = Math.max(pad, Math.min(this.layout.size - pad, c.x + c.vx * dt))
      c.y = Math.max(pad, Math.min(this.layout.size - pad, c.y + c.vy * dt))
      const av = this.avatars[i]
      if (!av) return
      const speed = Math.hypot(c.vx, c.vy)
      av.group.position.set(c.x * S, 0, c.y * S)
      if (speed > 1) av.group.rotation.y = Math.atan2(c.vx, c.vy)
      av.body.position.y = speed > 1 ? Math.abs(Math.sin(now / 160 + i)) * 0.06 : 0
      av.orb.visible = c.pointing > performance.now()
    })
  }

  private updateBeacons(now: number, dt: number) {
    this.layout.markers.forEach((m, i) => {
      const b = this.beacons[i]
      if (!b) return
      if (m.found !== b.found) {
        b.found = m.found
        b.beam.visible = !m.found
        b.halo.visible = !m.found
        b.glow.scale.setScalar(m.found ? 2.4 : 6)
        ;(b.glow.material as THREE.SpriteMaterial).opacity = m.found ? 0.5 : 0.9
        ;(b.core.material as THREE.MeshBasicMaterial).color.set(m.found ? 0xb89a5a : b.color)
        b.core.scale.setScalar(m.found ? 0.6 : 1)
      }
      if (m.found) {
        b.core.position.y = 1.8
        b.glow.position.y = 1.8
        return
      }
      const pulse = 0.5 + 0.5 * Math.sin(now / 400 + i)
      b.core.rotation.y += dt * 1.6
      b.halo.rotation.y -= dt * 0.9
      b.halo.rotation.x += dt * 0.5
      const y = 2.6 + Math.sin(now / 700 + i) * 0.25
      b.core.position.y = y
      b.halo.position.y = y
      b.glow.position.y = y
      b.glow.scale.setScalar(5.5 + pulse * 1.5)
      ;(b.beam.material as THREE.MeshBasicMaterial).opacity = 0.4 + pulse * 0.25
      b.ring.scale.setScalar(1 + pulse * 0.25)
    })
  }

  private updateRipple(now: number, fx: number, fz: number) {
    if (this.pointFlash > now) {
      const t = 1 - (this.pointFlash - now) / 900
      this.ripple.visible = true
      this.ripple.position.x = this.camera.position.x + fx * 4
      this.ripple.position.z = this.camera.position.z + fz * 4
      this.ripple.scale.setScalar(1 + t * 9)
      ;(this.ripple.material as THREE.MeshBasicMaterial).opacity = 0.9 * (1 - t)
    } else if (this.ripple.visible) {
      this.ripple.visible = false
    }
  }

  private updateProximity() {
    let best = -1
    let bestD = INTERACT_RANGE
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

  private render() {
    const r = this.renderer
    if (this.mode === "vr") {
      this.camera.updateMatrixWorld()
      this.stereo.update(this.camera)
      const halfW = this.W / 2
      r.setScissorTest(true)
      r.setViewport(0, 0, halfW, this.H)
      r.setScissor(0, 0, halfW, this.H)
      r.render(this.scene, this.stereo.cameraL)
      r.setViewport(halfW, 0, halfW, this.H)
      r.setScissor(halfW, 0, halfW, this.H)
      r.render(this.scene, this.stereo.cameraR)
      r.setScissorTest(false)
    } else {
      r.setViewport(0, 0, this.W, this.H)
      r.render(this.scene, this.camera)
    }
  }

  /* ---------- minimap ---------- */
  getMinimap() {
    return {
      size: this.layout.size,
      player: { x: this.px, y: this.py },
      heading: Math.atan2(-Math.cos(this.heading), -Math.sin(this.heading)),
      companions: this.companions.map((c) => ({ x: c.x, y: c.y, hue: c.hue })),
      markers: this.layout.markers.map((m) => ({ x: m.x, y: m.y, found: m.found, tier: m.tier })),
      gates: (this.puzzle?.gates ?? []).map((g) => ({ x: g.x, y: g.y, open: g.status === "open" })),
    }
  }
}
