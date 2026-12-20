// Procedural spatial audio for the lost city of Iram. Every sound is synthesised
// with the Web Audio API (filtered noise, short envelopes, a generated stone-hall
// impulse response), so there are no audio assets to download.

type AudioCtor = typeof AudioContext

// Shared gust model: the visuals (sand drift) and the audio (howling wind) both
// sample this same function so the two stay in sync without any messaging.
export function windAt(t: number) {
  const v = 0.45 + 0.3 * Math.sin(t * 0.31) + 0.18 * Math.sin(t * 0.83 + 1.3) + 0.1 * Math.sin(t * 1.9)
  return Math.max(0, Math.min(1, v))
}

interface Pan {
  node: AudioNode
  set: (v: number) => void
}

export class IramAudio {
  private ctx: AudioContext | null = null
  private master!: GainNode
  private convolver!: ConvolverNode
  private echoIn!: GainNode
  private white!: AudioBuffer
  private windLow!: BiquadFilterNode
  private windLowGain!: GainNode
  private windHigh!: BiquadFilterNode
  private windHighGain!: GainNode
  private fireHiss!: GainNode
  private fireRumble!: GainNode
  private firePan!: Pan
  private timer = 0
  private fireLevel = 0
  private firePanValue = 0
  private stepSide = 1
  private lastStep = 0
  private _muted = false
  private disposed = false

  get started() {
    return this.ctx !== null
  }

  get running() {
    return this.ctx?.state === "running"
  }

  get muted() {
    return this._muted
  }

  // Must be called from inside a user gesture the first time.
  unlock() {
    if (this.disposed || typeof window === "undefined") return
    if (!this.ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioCtor }).webkitAudioContext
      if (!Ctor) return
      try {
        this.ctx = new Ctor()
      } catch {
        return
      }
      this.build()
      document.addEventListener("visibilitychange", this.onVisibility)
    }
    if (this.ctx.state !== "running") void this.ctx.resume().catch(() => {})
  }

  setMuted(muted: boolean) {
    this._muted = muted
    if (!this.ctx) return
    this.master.gain.setTargetAtTime(muted ? 0 : 0.85, this.ctx.currentTime, 0.08)
  }

  setFire(level: number, pan: number) {
    this.fireLevel = Math.max(0, Math.min(1, level))
    this.firePanValue = Math.max(-1, Math.min(1, pan))
  }

  // One footstep. Stone floors ring out in the hall; sand is soft and dry.
  step(stone: boolean, speed: number) {
    const ctx = this.ctx
    if (!ctx || ctx.state !== "running" || this._muted) return
    const t = ctx.currentTime
    if (t - this.lastStep < 0.16) return
    this.lastStep = t
    this.stepSide *= -1
    const vel = 0.6 + 0.4 * Math.max(0, Math.min(1, speed))

    const out = ctx.createGain()
    const pan = this.panNode(this.stepSide * 0.18)
    out.connect(pan)
    pan.connect(this.master)
    const sendReverb = ctx.createGain()
    sendReverb.gain.value = stone ? 0.9 : 0.35
    out.connect(sendReverb)
    sendReverb.connect(this.convolver)
    const sendEcho = ctx.createGain()
    sendEcho.gain.value = stone ? 0.5 : 0.12
    out.connect(sendEcho)
    sendEcho.connect(this.echoIn)

    const decay = stone ? 0.14 : 0.1
    const src = ctx.createBufferSource()
    src.buffer = this.white
    const lp = ctx.createBiquadFilter()
    lp.type = "lowpass"
    lp.frequency.value = stone ? 1100 : 480
    const env = ctx.createGain()
    const peak = (stone ? 0.26 : 0.14) * vel
    env.gain.setValueAtTime(0.0001, t)
    env.gain.linearRampToValueAtTime(peak, t + 0.004)
    env.gain.exponentialRampToValueAtTime(0.0001, t + decay)
    src.connect(lp)
    lp.connect(env)
    env.connect(out)
    src.start(t, Math.random() * 1.5, decay + 0.05)

    const osc = ctx.createOscillator()
    osc.type = "sine"
    osc.frequency.setValueAtTime(stone ? 120 : 90, t)
    osc.frequency.exponentialRampToValueAtTime(48, t + 0.1)
    const oscEnv = ctx.createGain()
    oscEnv.gain.setValueAtTime(0.0001, t)
    oscEnv.gain.linearRampToValueAtTime((stone ? 0.2 : 0.12) * vel, t + 0.005)
    oscEnv.gain.exponentialRampToValueAtTime(0.0001, t + 0.12)
    osc.connect(oscEnv)
    oscEnv.connect(out)
    osc.start(t)
    osc.stop(t + 0.15)
  }

  // A carved plate sinking slightly under a foot.
  plate() {
    const ctx = this.ctx
    if (!ctx || ctx.state !== "running" || this._muted) return
    const t = ctx.currentTime
    const out = ctx.createGain()
    out.connect(this.master)
    const send = ctx.createGain()
    send.gain.value = 0.7
    out.connect(send)
    send.connect(this.convolver)
    const osc = ctx.createOscillator()
    osc.type = "triangle"
    osc.frequency.setValueAtTime(220, t)
    osc.frequency.exponentialRampToValueAtTime(110, t + 0.3)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.linearRampToValueAtTime(0.22, t + 0.01)
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.4)
    osc.connect(env)
    env.connect(out)
    osc.start(t)
    osc.stop(t + 0.45)
  }

  // Bright bell arpeggio when both plates light together.
  chime() {
    const ctx = this.ctx
    if (!ctx || ctx.state !== "running" || this._muted) return
    const t = ctx.currentTime
    const out = ctx.createGain()
    out.connect(this.master)
    const send = ctx.createGain()
    send.gain.value = 0.8
    out.connect(send)
    send.connect(this.convolver)
    ;[523.25, 659.25, 783.99, 1046.5].forEach((f, i) => {
      const s = t + i * 0.11
      const osc = ctx.createOscillator()
      osc.type = "sine"
      osc.frequency.value = f
      const env = ctx.createGain()
      env.gain.setValueAtTime(0.0001, s)
      env.gain.linearRampToValueAtTime(0.16, s + 0.01)
      env.gain.exponentialRampToValueAtTime(0.0001, s + 1.5)
      osc.connect(env)
      env.connect(out)
      osc.start(s)
      osc.stop(s + 1.6)
    })
  }

  // Deep stone rumble while a gate grinds open.
  rumble(seconds = 2.6) {
    const ctx = this.ctx
    if (!ctx || ctx.state !== "running" || this._muted) return
    const t = ctx.currentTime
    const out = ctx.createGain()
    out.connect(this.master)
    const send = ctx.createGain()
    send.gain.value = 0.6
    out.connect(send)
    send.connect(this.convolver)

    const src = ctx.createBufferSource()
    src.buffer = this.white
    src.loop = true
    const lp = ctx.createBiquadFilter()
    lp.type = "lowpass"
    lp.frequency.setValueAtTime(140, t)
    lp.frequency.linearRampToValueAtTime(70, t + seconds)
    const nEnv = ctx.createGain()
    nEnv.gain.setValueAtTime(0.0001, t)
    nEnv.gain.linearRampToValueAtTime(0.7, t + 0.35)
    nEnv.gain.setValueAtTime(0.7, t + seconds * 0.7)
    nEnv.gain.exponentialRampToValueAtTime(0.0001, t + seconds + 0.5)
    src.connect(lp)
    lp.connect(nEnv)
    nEnv.connect(out)
    src.start(t)
    src.stop(t + seconds + 0.6)

    const osc = ctx.createOscillator()
    osc.type = "sine"
    osc.frequency.setValueAtTime(46, t)
    osc.frequency.linearRampToValueAtTime(30, t + seconds)
    const oEnv = ctx.createGain()
    oEnv.gain.setValueAtTime(0.0001, t)
    oEnv.gain.linearRampToValueAtTime(0.5, t + 0.4)
    oEnv.gain.exponentialRampToValueAtTime(0.0001, t + seconds + 0.5)
    osc.connect(oEnv)
    oEnv.connect(out)
    osc.start(t)
    osc.stop(t + seconds + 0.6)
  }

  // A soft whoosh when a torch catches.
  ignite(pan: number) {
    const ctx = this.ctx
    if (!ctx || ctx.state !== "running" || this._muted) return
    const t = ctx.currentTime
    const src = ctx.createBufferSource()
    src.buffer = this.white
    const bp = ctx.createBiquadFilter()
    bp.type = "bandpass"
    bp.Q.value = 0.9
    bp.frequency.setValueAtTime(380, t)
    bp.frequency.exponentialRampToValueAtTime(2400, t + 0.45)
    const env = ctx.createGain()
    env.gain.setValueAtTime(0.0001, t)
    env.gain.linearRampToValueAtTime(0.22, t + 0.12)
    env.gain.exponentialRampToValueAtTime(0.0001, t + 0.6)
    const panner = this.panNode(Math.max(-1, Math.min(1, pan)))
    src.connect(bp)
    bp.connect(env)
    env.connect(panner)
    panner.connect(this.master)
    const send = ctx.createGain()
    send.gain.value = 0.4
    env.connect(send)
    send.connect(this.convolver)
    src.start(t, Math.random() * 1.5, 0.7)
  }

  dispose() {
    this.disposed = true
    window.clearInterval(this.timer)
    document.removeEventListener("visibilitychange", this.onVisibility)
    const ctx = this.ctx
    this.ctx = null
    if (ctx) void ctx.close().catch(() => {})
  }

  /* ---------- internals ---------- */
  private onVisibility = () => {
    const ctx = this.ctx
    if (!ctx) return
    if (document.hidden) void ctx.suspend().catch(() => {})
    else void ctx.resume().catch(() => {})
  }

  private panNode(value: number): AudioNode {
    const ctx = this.ctx as AudioContext
    if (typeof ctx.createStereoPanner === "function") {
      const p = ctx.createStereoPanner()
      p.pan.value = value
      return p
    }
    return ctx.createGain()
  }

  private makePan(): Pan {
    const ctx = this.ctx as AudioContext
    if (typeof ctx.createStereoPanner === "function") {
      const p = ctx.createStereoPanner()
      return { node: p, set: (v) => p.pan.setTargetAtTime(v, ctx.currentTime, 0.1) }
    }
    return { node: ctx.createGain(), set: () => {} }
  }

  private noise(seconds: number, brown: boolean) {
    const ctx = this.ctx as AudioContext
    const len = Math.floor(ctx.sampleRate * seconds)
    const buf = ctx.createBuffer(1, len, ctx.sampleRate)
    const d = buf.getChannelData(0)
    let last = 0
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1
      if (brown) {
        last = (last + 0.02 * w) / 1.02
        d[i] = last * 3.5
      } else {
        d[i] = w
      }
    }
    return buf
  }

  private loop(buf: AudioBuffer) {
    const ctx = this.ctx as AudioContext
    const src = ctx.createBufferSource()
    src.buffer = buf
    src.loop = true
    src.start()
    return src
  }

  private build() {
    const ctx = this.ctx as AudioContext
    this.master = ctx.createGain()
    this.master.gain.value = this._muted ? 0 : 0.85
    this.master.connect(ctx.destination)

    this.white = this.noise(2, false)
    const brown = this.noise(4, true)

    // Stone hall reverb: a decaying noise impulse response.
    const irLen = Math.floor(ctx.sampleRate * 2.6)
    const ir = ctx.createBuffer(2, irLen, ctx.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = ir.getChannelData(ch)
      for (let i = 0; i < irLen; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / irLen, 2.6)
    }
    this.convolver = ctx.createConvolver()
    this.convolver.buffer = ir
    const reverbOut = ctx.createGain()
    reverbOut.gain.value = 0.8
    this.convolver.connect(reverbOut)
    reverbOut.connect(this.master)

    // Slap-back echo between the pillars.
    this.echoIn = ctx.createGain()
    const delay = ctx.createDelay(1)
    delay.delayTime.value = 0.27
    const echoTone = ctx.createBiquadFilter()
    echoTone.type = "lowpass"
    echoTone.frequency.value = 1400
    const feedback = ctx.createGain()
    feedback.gain.value = 0.34
    const echoOut = ctx.createGain()
    echoOut.gain.value = 0.55
    this.echoIn.connect(delay)
    delay.connect(echoTone)
    echoTone.connect(feedback)
    feedback.connect(delay)
    echoTone.connect(echoOut)
    echoOut.connect(this.master)
    echoOut.connect(this.convolver)

    // Desert wind: a low rolling body plus a thin whistle.
    this.windLow = ctx.createBiquadFilter()
    this.windLow.type = "bandpass"
    this.windLow.frequency.value = 320
    this.windLow.Q.value = 0.7
    this.windLowGain = ctx.createGain()
    this.windLowGain.gain.value = 0
    this.loop(brown).connect(this.windLow)
    this.windLow.connect(this.windLowGain)
    this.windLowGain.connect(this.master)
    this.windLowGain.connect(this.convolver)

    this.windHigh = ctx.createBiquadFilter()
    this.windHigh.type = "bandpass"
    this.windHigh.frequency.value = 900
    this.windHigh.Q.value = 7
    this.windHighGain = ctx.createGain()
    this.windHighGain.gain.value = 0
    this.loop(this.white).connect(this.windHigh)
    this.windHigh.connect(this.windHighGain)
    this.windHighGain.connect(this.master)

    // Torch fire: constant hiss and low rumble; the crackles are scheduled in tick().
    this.firePan = this.makePan()
    this.firePan.node.connect(this.master)
    this.firePan.node.connect(this.convolver)
    const hissFilter = ctx.createBiquadFilter()
    hissFilter.type = "bandpass"
    hissFilter.frequency.value = 3200
    hissFilter.Q.value = 0.6
    this.fireHiss = ctx.createGain()
    this.fireHiss.gain.value = 0
    this.loop(this.white).connect(hissFilter)
    hissFilter.connect(this.fireHiss)
    this.fireHiss.connect(this.firePan.node)

    const rumbleFilter = ctx.createBiquadFilter()
    rumbleFilter.type = "lowpass"
    rumbleFilter.frequency.value = 230
    this.fireRumble = ctx.createGain()
    this.fireRumble.gain.value = 0
    this.loop(brown).connect(rumbleFilter)
    rumbleFilter.connect(this.fireRumble)
    this.fireRumble.connect(this.firePan.node)

    this.timer = window.setInterval(this.tick, 60)
  }

  private tick = () => {
    const ctx = this.ctx
    if (!ctx || ctx.state !== "running") return
    const t = ctx.currentTime
    const wind = windAt(performance.now() / 1000)
    this.windLowGain.gain.setTargetAtTime(0.04 + 0.17 * wind, t, 0.25)
    this.windLow.frequency.setTargetAtTime(260 + 520 * wind, t, 0.3)
    this.windHighGain.gain.setTargetAtTime(0.004 + 0.03 * wind * wind, t, 0.3)
    this.windHigh.frequency.setTargetAtTime(800 + 500 * wind, t, 0.3)

    const lvl = this.fireLevel
    this.fireHiss.gain.setTargetAtTime(0.05 * lvl, t, 0.2)
    this.fireRumble.gain.setTargetAtTime(0.09 * lvl, t, 0.2)
    this.firePan.set(this.firePanValue)
    if (lvl > 0.02 && Math.random() < lvl * 14 * 0.06) this.crackle(t, lvl)
  }

  private crackle(t: number, level: number) {
    const ctx = this.ctx as AudioContext
    const dur = 0.015 + Math.random() * 0.04
    const src = ctx.createBufferSource()
    src.buffer = this.white
    const bp = ctx.createBiquadFilter()
    bp.type = "bandpass"
    bp.frequency.value = 1500 + Math.random() * 3500
    bp.Q.value = 1.5
    const env = ctx.createGain()
    env.gain.setValueAtTime((0.12 + Math.random() * 0.3) * level, t)
    env.gain.exponentialRampToValueAtTime(0.001, t + dur)
    src.connect(bp)
    bp.connect(env)
    env.connect(this.firePan.node)
    src.start(t, Math.random() * 1.5, dur + 0.01)
  }
}
