// An upbeat bubblegum-pop track, synthesized live with the Web Audio API
// (no audio files). 128 BPM four-on-the-floor: kick, claps, hats, bouncy bass,
// chord stabs, an original sparkly hook, then a pop version of
// "Happy Birthday" (public domain melody).

const FREQ = {}
const NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
for (let o = 1; o <= 7; o++) NAMES.forEach((n, i) => (FREQ[n + o] = 440 * Math.pow(2, (o * 12 + i - 57) / 12)))

const CHORDS = {
  C: ['C4', 'E4', 'G4'],
  G: ['B3', 'D4', 'G4'],
  Am: ['C4', 'E4', 'A4'],
  F: ['C4', 'F4', 'A4'],
}
const ROOT = { C: 'C2', G: 'G1', Am: 'A1', F: 'F1' }

// original hook: 8 eighth-notes per bar
const HOOK = [
  ['E5', null, 'G5', 'E5', null, 'C5', 'D5', 'E5'],
  ['D5', null, 'G5', 'D5', null, 'B4', 'C5', 'D5'],
  ['C5', null, 'E5', 'A5', null, 'G5', 'E5', 'C5'],
  ['A5', null, 'G5', 'F5', 'E5', null, 'C5', 'D5'],
]
// Happy Birthday in eighths: [note, length]
const HB = [
  ['G4', 1], ['G4', 1], ['A4', 2], ['G4', 2], ['C5', 2], ['B4', 4], [null, 4],
  ['G4', 1], ['G4', 1], ['A4', 2], ['G4', 2], ['D5', 2], ['C5', 4], [null, 4],
  ['G4', 1], ['G4', 1], ['G5', 2], ['E5', 2], ['C5', 2], ['B4', 2], ['A4', 4], [null, 2],
  ['F5', 1], ['F5', 1], ['E5', 2], ['C5', 2], ['D5', 2], ['C5', 6], [null, 2],
]
const HB_STEPS = (() => {
  const steps = new Array(64).fill(null)
  let i = 0
  for (const [n, len] of HB) {
    if (n) steps[i] = [n, len]
    i += len
  }
  return steps
})()

// sections of 8 bars
const SECTIONS = [
  { chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F'], lead: 'hook' },
  { chords: ['C', 'G', 'Am', 'F', 'C', 'G', 'Am', 'F'], lead: 'hook2' },
  { chords: ['C', 'G', 'G', 'C', 'C', 'F', 'F', 'C'], lead: 'hb' },
]

export function createMusic({ onBeat } = {}) {
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return { start() {}, stop() {}, setMuted() {} }

  const BPM = 128
  const EIGHTH = 60 / BPM / 2

  let ctx, master, comp, noise, timer
  let nextTime = 0
  let step = 0 // eighth-note counter
  let muted = false
  let playing = false
  const beatTimeouts = []

  function setup() {
    ctx = new Ctx()
    comp = ctx.createDynamicsCompressor()
    comp.threshold.value = -14
    comp.ratio.value = 4
    master = ctx.createGain()
    master.gain.value = 0.0001
    master.connect(comp)
    comp.connect(ctx.destination)

    noise = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate)
    const d = noise.getChannelData(0)
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
  }

  function env(g, t, peak, attack, decay) {
    g.gain.setValueAtTime(0.0001, t)
    g.gain.exponentialRampToValueAtTime(peak, t + attack)
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay)
  }

  function kick(t) {
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.setValueAtTime(160, t)
    o.frequency.exponentialRampToValueAtTime(42, t + 0.12)
    env(g, t, 0.9, 0.003, 0.28)
    o.connect(g).connect(master)
    o.start(t)
    o.stop(t + 0.35)
  }

  function noiseHit(t, { type, freq, q = 1, peak, decay }) {
    const s = ctx.createBufferSource()
    s.buffer = noise
    const f = ctx.createBiquadFilter()
    f.type = type
    f.frequency.value = freq
    f.Q.value = q
    const g = ctx.createGain()
    env(g, t, peak, 0.002, decay)
    s.connect(f).connect(g).connect(master)
    s.start(t)
    s.stop(t + decay + 0.05)
  }

  function clap(t) {
    for (let i = 0; i < 3; i++) noiseHit(t + i * 0.012, { type: 'bandpass', freq: 1400, q: 0.8, peak: 0.35, decay: 0.12 })
  }

  function synth(freq, t, dur, { type = 'sawtooth', peak = 0.1, cutoff = 2400, detune = 0, attack = 0.005 } = {}) {
    const f = ctx.createBiquadFilter()
    f.type = 'lowpass'
    f.frequency.setValueAtTime(cutoff, t)
    f.frequency.exponentialRampToValueAtTime(Math.max(200, cutoff / 4), t + dur)
    const g = ctx.createGain()
    env(g, t, peak, attack, dur)
    f.connect(g).connect(master)
    const oscs = detune ? [-detune, detune] : [0]
    for (const dt of oscs) {
      const o = ctx.createOscillator()
      o.type = type
      o.frequency.value = freq
      o.detune.value = dt
      o.connect(f)
      o.start(t)
      o.stop(t + attack + dur + 0.05)
    }
  }

  function bell(freq, t, dur, peak) {
    synth(freq, t, dur, { type: 'triangle', peak, cutoff: 8000 })
    synth(freq * 2, t, dur * 0.6, { type: 'sine', peak: peak * 0.4, cutoff: 9000 })
  }

  function scheduleStep(t) {
    const bar = Math.floor(step / 8)
    const e = step % 8
    const section = SECTIONS[Math.floor(bar / 8) % SECTIONS.length]
    const barInSection = bar % 8
    const chord = section.chords[barInSection]

    // drums
    if (e % 2 === 0) kick(t)
    if (e === 2 || e === 6) clap(t)
    if (e % 2 === 1) noiseHit(t, { type: 'highpass', freq: 8000, peak: 0.12, decay: e === 7 ? 0.14 : 0.04 })
    else noiseHit(t, { type: 'highpass', freq: 9000, peak: 0.05, decay: 0.03 })

    // bouncy octave bass on every eighth
    const root = FREQ[ROOT[chord]]
    synth(e % 2 ? root * 2 : root, t, EIGHTH * 0.9, { type: 'sawtooth', peak: 0.13, cutoff: 900 })

    // chord stabs on the off-beats
    if (e % 2 === 1) for (const n of CHORDS[chord]) synth(FREQ[n], t, EIGHTH * 0.8, { type: 'square', peak: 0.03, cutoff: 3000, detune: 8 })

    // lead
    if (section.lead === 'hb') {
      const s = HB_STEPS[barInSection * 8 + e]
      if (s) {
        const [n, len] = s
        synth(FREQ[n], t, len * EIGHTH, { type: 'square', peak: 0.07, cutoff: 4200, detune: 6 })
        bell(FREQ[n] * 2, t, len * EIGHTH, 0.06)
      }
    } else {
      const n = HOOK[barInSection % 4][e]
      if (n) {
        bell(FREQ[n], t, EIGHTH * 1.6, 0.11)
        if (section.lead === 'hook2') synth(FREQ[n] / 2, t, EIGHTH * 1.2, { type: 'square', peak: 0.04, cutoff: 3000, detune: 10 })
      }
    }

    // riser sweep into each new section
    if (barInSection === 7 && e === 0) {
      const s = ctx.createBufferSource()
      s.buffer = noise
      const f = ctx.createBiquadFilter()
      f.type = 'bandpass'
      f.frequency.setValueAtTime(400, t)
      f.frequency.exponentialRampToValueAtTime(9000, t + EIGHTH * 8)
      const g = ctx.createGain()
      g.gain.setValueAtTime(0.0001, t)
      g.gain.exponentialRampToValueAtTime(0.18, t + EIGHTH * 8)
      g.gain.exponentialRampToValueAtTime(0.0001, t + EIGHTH * 8 + 0.05)
      s.connect(f).connect(g).connect(master)
      s.start(t)
      s.stop(t + EIGHTH * 8 + 0.1)
    }

    if (onBeat && e % 2 === 0) {
      const delay = Math.max(0, (t - ctx.currentTime) * 1000)
      const beat = step / 2
      beatTimeouts.push(setTimeout(() => playing && onBeat(beat), delay))
      if (beatTimeouts.length > 32) beatTimeouts.shift()
    }
  }

  function schedule() {
    while (nextTime < ctx.currentTime + 0.25) {
      scheduleStep(nextTime)
      nextTime += EIGHTH
      step++
    }
  }

  function setGain(v, ramp) {
    const t = ctx.currentTime
    master.gain.cancelScheduledValues(t)
    master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t)
    master.gain.exponentialRampToValueAtTime(Math.max(v, 0.0001), t + ramp)
  }

  return {
    start() {
      if (!ctx) setup()
      ctx.resume()
      clearInterval(timer)
      step = 0
      playing = true
      nextTime = ctx.currentTime + 0.1
      setGain(muted ? 0 : 0.8, 0.1)
      schedule()
      timer = setInterval(schedule, 50)
    },
    stop(fade = 2.5) {
      if (!ctx) return
      playing = false
      setGain(0, fade)
      setTimeout(() => {
        if (!playing) clearInterval(timer)
      }, fade * 1000)
    },
    setMuted(m) {
      muted = m
      if (ctx) setGain(m || !playing ? 0 : 0.8, 0.15)
    },
  }
}
