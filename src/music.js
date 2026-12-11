// A tiny music-box rendition of "Happy Birthday" (public domain melody),
// synthesized live with the Web Audio API so there are no audio files to load.

const N = {
  C4: 261.63, D4: 293.66, E4: 329.63, F4: 349.23, G4: 392.0, A4: 440.0, B4: 493.88,
  C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99,
  C3: 130.81, F3: 174.61, G3: 196.0, E3: 164.81,
}

// [melody note, beats, bass note or null]
const SONG = [
  ['G4', 0.75, null], ['G4', 0.25, null], ['A4', 1, 'C3'], ['G4', 1, null], ['C5', 1, null], ['B4', 2, 'G3'],
  ['G4', 0.75, null], ['G4', 0.25, null], ['A4', 1, 'G3'], ['G4', 1, null], ['D5', 1, null], ['C5', 2, 'C3'],
  ['G4', 0.75, null], ['G4', 0.25, null], ['G5', 1, 'C3'], ['E5', 1, null], ['C5', 1, null], ['B4', 1, 'F3'], ['A4', 2, null],
  ['F5', 0.75, null], ['F5', 0.25, null], ['E5', 1, 'C3'], ['C5', 1, null], ['D5', 1, 'G3'], ['C5', 3, 'C3'],
]

export function createMusic() {
  const Ctx = window.AudioContext || window.webkitAudioContext
  if (!Ctx) return { start() {}, stop() {}, setMuted() {} }

  let ctx = null
  let master = null
  let timer = null
  let nextTime = 0
  let idx = 0
  let loop = 0
  let muted = false
  const beat = 0.43

  function setup() {
    ctx = new Ctx()
    master = ctx.createGain()
    master.gain.value = 0.0001
    // soft "room" echo
    const delay = ctx.createDelay()
    delay.delayTime.value = 0.28
    const fb = ctx.createGain()
    fb.gain.value = 0.25
    const wet = ctx.createGain()
    wet.gain.value = 0.3
    master.connect(ctx.destination)
    master.connect(delay)
    delay.connect(fb)
    fb.connect(delay)
    delay.connect(wet)
    wet.connect(ctx.destination)
  }

  function bell(freq, time, dur, vol) {
    const partials = [
      [1, 1],
      [2, 0.35],
      [3.01, 0.12],
    ]
    for (const [mult, amp] of partials) {
      const o = ctx.createOscillator()
      const g = ctx.createGain()
      o.type = mult === 1 ? 'triangle' : 'sine'
      o.frequency.value = freq * mult
      g.gain.setValueAtTime(0.0001, time)
      g.gain.exponentialRampToValueAtTime(vol * amp, time + 0.012)
      g.gain.exponentialRampToValueAtTime(0.0001, time + Math.max(0.5, dur * 1.6) / mult)
      o.connect(g)
      g.connect(master)
      o.start(time)
      o.stop(time + 2)
    }
  }

  function schedule() {
    while (nextTime < ctx.currentTime + 0.3) {
      const [note, beats, bass] = SONG[idx]
      const dur = beats * beat
      bell(N[note], nextTime, dur, 0.22)
      // from the second time through, add a little bass + sparkle octave
      if (bass && loop > 0) bell(N[bass], nextTime, dur * 2, 0.16)
      if (loop > 1 && beats >= 1) bell(N[note] * 2, nextTime + 0.02, dur, 0.04)
      nextTime += dur
      idx++
      if (idx >= SONG.length) {
        idx = 0
        loop++
        nextTime += beat // breath between loops
      }
    }
  }

  return {
    start() {
      if (!ctx) setup()
      ctx.resume()
      if (timer) clearInterval(timer)
      idx = 0
      loop = 0
      nextTime = ctx.currentTime + 0.15
      master.gain.cancelScheduledValues(ctx.currentTime)
      master.gain.setValueAtTime(0.0001, ctx.currentTime)
      master.gain.exponentialRampToValueAtTime(muted ? 0.0001 : 0.9, ctx.currentTime + 0.3)
      schedule()
      timer = setInterval(schedule, 100)
    },
    stop(fade = 2.5) {
      if (!ctx) return
      const t = ctx.currentTime
      master.gain.cancelScheduledValues(t)
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t)
      master.gain.exponentialRampToValueAtTime(0.0001, t + fade)
      setTimeout(() => {
        clearInterval(timer)
        timer = null
      }, fade * 1000)
    },
    setMuted(m) {
      muted = m
      if (!ctx) return
      const t = ctx.currentTime
      master.gain.cancelScheduledValues(t)
      master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), t)
      master.gain.exponentialRampToValueAtTime(m || !timer ? 0.0001 : 0.9, t + 0.2)
    },
  }
}
