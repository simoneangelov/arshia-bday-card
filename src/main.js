import { gsap } from 'gsap'
import confetti from 'canvas-confetti'
import { createMusic } from './music.js'

const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]
const R = gsap.utils.random

const COLORS = ['#ff2f9a', '#ff69b4', '#ffb6dd', '#ffffff', '#5ee6ff', '#ffe14d', '#b46bff']
const GIRLY = ['💖', '🎀', '💄', '💅', '👠', '💋', '🐬', '✨', '👛', '🪩', '💕', '🦋', '🌸', '💎', '🍓', '💗', '👑', '🪞']
const STICKERS = ['ICONIC', 'SLAY 💅', 'BIRTHDAY GIRL', 'girly pop 🎀', "it's giving ✨", 'main character', 'obsessed 💕', 'HOT PINK ONLY', 'ARSHIA SZN', 'serving 💄', 'dolphin era 🐬', 'BARBIE CORE']

// once the letter is up, nothing should move the screen
let calm = false

// ---------- music with beat pulses ----------
const music = createMusic({
  onBeat(beat) {
    const visible = $$('.beat').filter((el) => el.offsetParent && gsap.getProperty(el, 'autoAlpha') > 0.5)
    gsap.fromTo(visible, { scale: 1.1 }, { scale: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' })
    if (!calm) gsap.fromTo('#app', { scale: 1.012 }, { scale: 1, duration: 0.3, ease: 'power2.out' })
    if (chaosOn && beat % 4 === 0) kissOrSticker(beat)
    if (barrageOn && beat % 8 === 4) blast(2)
  },
})

// ---------- confetti ----------
const shoot = confetti.create($('#confetti-canvas'), { resize: true, useWorker: true })
const txtShape = (t) => (confetti.shapeFromText ? confetti.shapeFromText({ text: t, scalar: 2.2 }) : null)
const emojiShapes = ['💖', '🎀', '💄', '💋', '🐬', '💅', '✨'].map(txtShape).filter(Boolean)

function burst(y = 0.6, extra = {}) {
  shoot({ particleCount: 150, spread: 110, startVelocity: 50, origin: { x: 0.5, y }, colors: COLORS, ...extra })
}
function sideCannons() {
  shoot({ particleCount: 90, angle: 60, spread: 65, startVelocity: 65, origin: { x: 0, y: 0.9 }, colors: COLORS })
  shoot({ particleCount: 90, angle: 120, spread: 65, startVelocity: 65, origin: { x: 1, y: 0.9 }, colors: COLORS })
}
function emojiBurst(y = 0.5, count = 30) {
  if (!emojiShapes.length) return burst(y)
  shoot({ shapes: emojiShapes, scalar: 2.2, particleCount: count, spread: 160, startVelocity: 38, gravity: 0.7, ticks: 240, origin: { x: 0.5, y }, flat: true })
}
function fireworks(duration = 2600) {
  const end = Date.now() + duration
  ;(function frame() {
    shoot({
      particleCount: 55, startVelocity: 34, spread: 360, ticks: 70, gravity: 0.9, colors: COLORS, scalar: 1.1,
      origin: { x: R(0.1, 0.9), y: R(0.1, 0.45) },
    })
    if (Math.random() < 0.5) emojiBurst(R(0.2, 0.5), 8)
    if (Date.now() < end) setTimeout(frame, 220)
  })()
}
let drizzleTimer = null
function drizzle(on) {
  clearInterval(drizzleTimer)
  if (!on) return
  drizzleTimer = setInterval(() => {
    shoot({ particleCount: 4, angle: 270, spread: 50, startVelocity: 4, gravity: 0.5, ticks: 400, colors: COLORS, origin: { x: Math.random(), y: -0.05 } })
  }, 100)
}


// ---------- obnoxious random confetti barrage ----------
let barrageTimer = null
let barrageOn = false
let barrageGap = [350, 1100]
const BLASTS = [
  // left / right side cannons at random heights
  () => shoot({ particleCount: 90, angle: R(30, 75), spread: 70, startVelocity: R(55, 80), origin: { x: -0.05, y: R(0.2, 1) }, colors: COLORS, scalar: R(1, 1.6) }),
  () => shoot({ particleCount: 90, angle: R(105, 150), spread: 70, startVelocity: R(55, 80), origin: { x: 1.05, y: R(0.2, 1) }, colors: COLORS, scalar: R(1, 1.6) }),
  // from the bottom, straight up
  () => shoot({ particleCount: 120, angle: 90, spread: 80, startVelocity: R(60, 85), origin: { x: R(0.1, 0.9), y: 1.1 }, colors: COLORS, scalar: 1.3 }),
  // dumped from the top
  () => shoot({ particleCount: 140, angle: 270, spread: 140, startVelocity: R(20, 40), gravity: 1.2, origin: { x: R(0.1, 0.9), y: -0.1 }, colors: COLORS, scalar: 1.4 }),
  // corners
  () => shoot({ particleCount: 80, angle: 315, spread: 60, startVelocity: 70, origin: { x: -0.05, y: -0.05 }, colors: COLORS, scalar: 1.5 }),
  () => shoot({ particleCount: 80, angle: 225, spread: 60, startVelocity: 70, origin: { x: 1.05, y: -0.05 }, colors: COLORS, scalar: 1.5 }),
  // IN YOUR FACE: huge flat pieces exploding from a random spot
  () => shoot({ particleCount: 70, spread: 360, startVelocity: R(40, 65), scalar: R(2.4, 3.4), ticks: 120, flat: true, origin: { x: R(0.2, 0.8), y: R(0.25, 0.7) }, colors: COLORS }),
  // emoji grenade
  () => emojiBurst(R(0.2, 0.8), 26),
]
function blast(n = 1) {
  for (let i = 0; i < n; i++) BLASTS[(Math.random() * BLASTS.length) | 0]()
}
function megaBlast() {
  // everything everywhere all at once
  BLASTS.forEach((b, i) => setTimeout(b, i * 60))
  flash('#ffffff', 0.6)
  shake(14)
}
function startBarrage() {
  barrageOn = true
  barrageGap = [350, 1100]
  clearTimeout(barrageTimer)
  ;(function next() {
    if (!barrageOn) return
    const roll = Math.random()
    if (roll < 0.08) megaBlast()
    else blast(roll < 0.4 ? 2 : 1)
    barrageTimer = setTimeout(next, R(barrageGap[0], barrageGap[1]))
  })()
}
function stopBarrage() {
  barrageOn = false
  clearTimeout(barrageTimer)
}

// ---------- screen fx ----------
function flash(color = '#ffffff', strength = 0.85) {
  gsap.fromTo('#flash', { opacity: strength, backgroundColor: color }, { opacity: 0, duration: 0.45, ease: 'power2.out' })
}
function shake(power = 12) {
  if (calm) return
  gsap.fromTo('#app', { x: 0, y: 0 }, {
    keyframes: [
      { x: -power, y: power / 2, rotation: -1 },
      { x: power, y: -power / 2, rotation: 1 },
      { x: -power / 2, y: power / 3, rotation: -0.5 },
      { x: power / 3, y: 0, rotation: 0.3 },
      { x: 0, y: 0, rotation: 0 },
    ],
    duration: 0.4,
  })
}
function strobe(times = 6) {
  const cols = ['#ff2f9a', '#5ee6ff', '#ffe14d', '#ffffff', '#b46bff']
  for (let i = 0; i < times; i++) gsap.delayedCall(i * 0.09, () => flash(cols[i % cols.length], 0.55))
}

// ---------- chaos layer (emoji rain, kisses, stickers) ----------
const chaos = $('#chaos')
let chaosOn = false
let chaosTimer = null
let chaosRate = 1

function spawnBit() {
  const W = chaos.clientWidth
  const H = chaos.clientHeight
  const el = document.createElement('span')
  el.className = 'chaos-bit'
  el.textContent = GIRLY[(Math.random() * GIRLY.length) | 0]
  el.style.fontSize = `${R(22, 44)}px`
  chaos.appendChild(el)
  const mode = Math.random()
  let tw
  if (mode < 0.55) {
    // fall from top
    tw = gsap.fromTo(el, { x: R(0, W - 30), y: -60, rotation: R(-90, 90) }, { y: H + 60, x: '+=' + R(-80, 80), rotation: R(-360, 360), duration: R(2.2, 4), ease: 'none' })
  } else if (mode < 0.8) {
    // shoot up from the bottom
    tw = gsap.fromTo(el, { x: R(0, W - 30), y: H + 40, scale: 0.6 }, { y: R(-60, H * 0.4), x: '+=' + R(-120, 120), scale: 1.3, rotation: R(-200, 200), duration: R(1.2, 2), ease: 'power2.out' })
    gsap.to(el, { autoAlpha: 0, duration: 0.4, delay: 1.4 })
  } else {
    // pop in place
    tw = gsap.fromTo(el, { x: R(10, W - 50), y: R(40, H - 80), scale: 0, rotation: R(-40, 40) }, { scale: R(1.2, 1.8), duration: 0.35, ease: 'back.out(3)', yoyo: true, repeat: 1, repeatDelay: 0.5 })
  }
  tw.eventCallback('onComplete', () => el.remove())
}

function kissOrSticker(beat) {
  const W = chaos.clientWidth
  const H = chaos.clientHeight
  const el = document.createElement('span')
  if ((beat / 4) % 2 === 0) {
    el.className = 'chaos-bit'
    el.textContent = '💋'
    el.style.fontSize = '64px'
  } else {
    el.className = 'sticker ' + ['', 'alt', 'gold'][(Math.random() * 3) | 0]
    el.textContent = STICKERS[(Math.random() * STICKERS.length) | 0]
  }
  chaos.appendChild(el)
  const x = R(0, Math.max(10, W - 180))
  const y = Math.random() < 0.5 ? R(30, H * 0.22) : R(H * 0.75, H - 60)
  gsap
    .timeline({ onComplete: () => el.remove() })
    .fromTo(el, { x, y, scale: 3, rotation: R(-25, 25), autoAlpha: 0 }, { scale: 1, autoAlpha: 1, duration: 0.25, ease: 'power3.in' })
    .to(el, { autoAlpha: 0, scale: 0.6, duration: 0.3 }, '+=1.1')
}

function startChaos(rate = 1) {
  chaosOn = true
  chaosRate = rate
  clearInterval(chaosTimer)
  chaosTimer = setInterval(() => {
    const n = Math.floor(chaosRate) + (Math.random() < chaosRate % 1 ? 1 : 0)
    for (let i = 0; i < n; i++) spawnBit()
  }, 170)
}
function setChaos(rate) {
  chaosRate = rate
}
function stopChaos() {
  chaosOn = false
  clearInterval(chaosTimer)
}

// ---------- background floaties ----------
function startFloaties() {
  const box = $('#bg-floaties')
  const glyphs = ['💗', '🎀', '✨', '🐬', '💄', '💕']
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('span')
    el.className = 'floaty'
    el.textContent = glyphs[i % glyphs.length]
    el.style.left = `${Math.random() * 95}%`
    box.appendChild(el)
    gsap.to(el, { y: -(window.innerHeight + 80), x: 'random(-40, 40)', rotation: 'random(-60, 60)', duration: 'random(7, 12)', delay: i * 0.6, repeat: -1, ease: 'none' })
  }
}

// ---------- dolphins ----------
function leap(el, { fromX, toX, baseY, peak, duration, at, tl }) {
  const dir = toX > fromX ? -1 : 1 // emoji dolphin faces left; flip when going right
  tl.set(el, { x: fromX, y: baseY, scaleX: dir, autoAlpha: 1, rotation: dir * -35 }, at)
  tl.to(el, { x: toX, duration, ease: 'none' }, at)
  tl.to(el, { y: baseY - peak, duration: duration / 2, ease: 'power2.out' }, at)
  tl.to(el, { y: baseY, duration: duration / 2, ease: 'power2.in' }, at + duration / 2)
  tl.to(el, { rotation: dir * 35, duration, ease: 'none' }, at)
  tl.set(el, { autoAlpha: 0 }, at + duration)
}
function makeDolphins(container, n) {
  return Array.from({ length: n }, () => {
    const d = document.createElement('div')
    d.className = 'dolphin'
    d.textContent = '🐬'
    container.appendChild(d)
    gsap.set(d, { autoAlpha: 0 })
    return d
  })
}

// ---------- build dynamic bits ----------
function splitLetters(el, text) {
  el.innerHTML = ''
  ;[...text].forEach((ch, i) => {
    const s = document.createElement('span')
    s.textContent = ch
    s.style.color = ['#ff2f9a', '#ffe14d', '#5ee6ff', '#b46bff', '#ff69b4'][i % 5]
    el.appendChild(s)
  })
  return [...el.children]
}
const happy = splitLetters($('#letters-happy'), 'HAPPY')
const bday = splitLetters($('#letters-bday'), 'BIRTHDAY')

const balloons = ['#ff2f9a', '#ffffff', '#5ee6ff', '#ff69b4', '#ffe14d', '#b46bff', '#ff2f9a', '#ffb6dd', '#5ee6ff', '#ffffff'].map((c, i) => {
  const b = document.createElement('div')
  b.className = 'balloon'
  b.style.background = c
  b.style.left = `${2 + ((i * 11) % 88)}%`
  b.style.transform = `scale(${R(0.75, 1.2)})`
  $('#balloons').appendChild(b)
  return b
})
const letterDolphins = makeDolphins($('#s-letters'), 3)
const seaDolphins = makeDolphins($('#dolphins'), 46)
seaDolphins.forEach((d) => (d.style.fontSize = `${R(30, 90)}px`))
const dolphinShape = txtShape('🐬')

const sparkles = Array.from({ length: 12 }, (_, i) => {
  const s = document.createElement('span')
  s.className = 'sparkle'
  s.textContent = ['✨', '💖', '🎀'][i % 3]
  s.style.left = i % 2 === 0 ? `${R(2, 12)}%` : `${R(84, 94)}%`
  s.style.top = `${R(10, 85)}%`
  $('#sparkles').appendChild(s)
  return s
})

const orbit = $('#orbit')
const orbitIcons = ['💄', '💅', '🪮', '💇‍♀️', '👠', '💋', '🪞', '👛'].map((t, i, arr) => {
  const s = document.createElement('span')
  s.textContent = t
  orbit.appendChild(s)
  return s
})

// ---------- the show ----------
const scenes = $$('.scene')
gsap.set(scenes, { autoAlpha: 0 })
gsap.set('#cover', { autoAlpha: 1 })
gsap.set('.env-letter', { autoAlpha: 0 })
const show = (tl, sel, at) => tl.set(sel, { autoAlpha: 1 }, at)
const hide = (tl, sel, at, dur = 0.3) => tl.to(sel, { autoAlpha: 0, duration: dur }, at)

function buildTimeline() {
  const vh = window.innerHeight
  const vw = Math.min(window.innerWidth, 520)
  const tl = gsap.timeline({ paused: true })

  // --- cover: open envelope ---
  tl.fromTo('.cover-title, .cover-sub, #start-btn', { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: 20, duration: 0.3 }, 0)
  tl.to('.env-seal', { scale: 0, rotation: 180, duration: 0.25, ease: 'back.in' }, 0)
  tl.to('.env-flap', { rotateX: 180, duration: 0.5, ease: 'power2.inOut' }, 0.2)
  tl.set('.env-letter', { autoAlpha: 1 }, 0.2)
  tl.set('.env-flap', { zIndex: -1 }, 0.45)
  tl.to('.env-letter', { y: -70, duration: 0.5, ease: 'back.out(2)' }, 0.6)
  tl.call(() => { burst(0.45); flash('#ff2f9a', 0.5); startChaos(1); startBarrage() }, null, 0.8)
  tl.to('#envelope', { scale: 3, rotation: 20, autoAlpha: 0, duration: 0.6, ease: 'power2.in' }, 1.3)
  hide(tl, '#cover', 1.9, 0.1)

  // --- intro ---
  tl.addLabel('intro', 2.0)
  show(tl, '#s-intro', 'intro')
  tl.fromTo('#psst', { autoAlpha: 0, y: 30, rotation: -8 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.4, ease: 'back.out(3)' }, 'intro')
  tl.to('#psst', { autoAlpha: 0, scale: 0.3, duration: 0.25 }, 'intro+=1.1')
  tl.fromTo('#name', { autoAlpha: 0, scale: 4, rotation: -15 }, { autoAlpha: 1, scale: 1, rotation: -6, duration: 0.35, ease: 'power4.in' }, 'intro+=1.4')
  tl.call(() => { megaBlast(); emojiBurst(0.42, 40) }, null, 'intro+=1.75')
  tl.to('#name', { rotation: 6, duration: 0.12, yoyo: true, repeat: 7, ease: 'sine.inOut' }, 'intro+=1.9')
  tl.to('#name', { autoAlpha: 0, scale: 0, rotation: 360, duration: 0.4, ease: 'back.in(2)' }, 'intro+=3.2')
  tl.fromTo('#its-your', { autoAlpha: 0, y: -40 }, { autoAlpha: 1, y: 0, duration: 0.35, ease: 'back.out(3)' }, 'intro+=3.6')
  tl.fromTo('#bday-word', { autoAlpha: 0, scale: 0, rotation: 20 }, { autoAlpha: 1, scale: 1, rotation: -3, duration: 0.5, ease: 'back.out(3)' }, 'intro+=3.9')
  tl.call(() => { sideCannons(); strobe(6); shake(10) }, null, 'intro+=4')
  tl.to('#bday-word', { rotation: 5, yoyo: true, repeat: 7, duration: 0.1, ease: 'sine.inOut' }, 'intro+=4.5')
  hide(tl, '#s-intro', 'intro+=5.6')

  // --- HAPPY BIRTHDAY + balloons + dolphins ---
  tl.addLabel('letters', 'intro+=5.9')
  show(tl, '#s-letters', 'letters')
  tl.call(() => setChaos(2), null, 'letters')
  tl.fromTo(happy, { y: -vh, rotation: () => R(-90, 90) }, { y: 0, rotation: 0, duration: 0.7, ease: 'bounce.out', stagger: 0.07 }, 'letters')
  tl.fromTo(bday, { y: vh, rotation: () => R(-90, 90) }, { y: 0, rotation: 0, duration: 0.7, ease: 'back.out(2)', stagger: 0.05 }, 'letters+=0.3')
  tl.fromTo(balloons, { y: 0, x: 0 }, { y: -(vh + 360), x: () => R(-60, 60), duration: () => R(3.5, 5.5), ease: 'sine.in', stagger: 0.18 }, 'letters+=0.4')
  tl.call(() => { burst(0.5, { particleCount: 200, spread: 140 }); shake(8) }, null, 'letters+=1.2')
  leap(letterDolphins[0], { fromX: -80, toX: vw + 20, baseY: vh * 0.85, peak: vh * 0.45, duration: 1.6, at: tl.labels.letters + 1.4, tl })
  leap(letterDolphins[1], { fromX: vw + 20, toX: -80, baseY: vh * 0.9, peak: vh * 0.6, duration: 1.8, at: tl.labels.letters + 2.4, tl })
  leap(letterDolphins[2], { fromX: -80, toX: vw + 20, baseY: vh * 0.8, peak: vh * 0.35, duration: 1.4, at: tl.labels.letters + 3.4, tl })
  tl.to([...happy, ...bday], { y: -18, rotation: () => R(-15, 15), duration: 0.2, yoyo: true, repeat: 9, ease: 'sine.inOut', stagger: { each: 0.04 } }, 'letters+=1.6')
  tl.to([...happy, ...bday], { x: () => R(-vw, vw), y: () => R(-vh, vh), rotation: () => R(-360, 360), scale: 2, autoAlpha: 0, duration: 0.6, ease: 'power3.in', stagger: 0.02 }, 'letters+=5')
  tl.call(() => flash('#ffe14d', 0.6), null, 'letters+=5.5')
  hide(tl, '#s-letters', 'letters+=5.6', 0.1)

  // --- doll boxes ---
  tl.addLabel('photos', 'letters+=5.7')
  show(tl, '#s-photos', 'photos')
  tl.set('.dollbox', { autoAlpha: 0 }, 'photos')
  tl.call(() => setChaos(1), null, 'photos')
  tl.fromTo(sparkles, { scale: 0 }, { scale: 1.3, rotation: 180, duration: 0.4, yoyo: true, repeat: 23, repeatDelay: 0.05, stagger: { each: 0.08, from: 'random' }, ease: 'sine.inOut' }, 'photos')

  tl.fromTo('#p1', { autoAlpha: 1, y: -vh, rotation: -30 }, { y: 0, rotation: -4, duration: 0.7, ease: 'back.out(1.6)' }, 'photos')
  tl.call(() => { shake(10); emojiBurst(0.3, 24) }, null, 'photos+=0.6')
  tl.to('#p1', { rotation: 3, duration: 0.25, yoyo: true, repeat: 5, ease: 'sine.inOut' }, 'photos+=1.2')
  tl.to('#p1', { x: -vw * 1.4, rotation: -60, duration: 0.4, ease: 'power3.in' }, 'photos+=3.3')

  tl.fromTo('#p2', { autoAlpha: 1, x: vw * 1.4, rotation: 50 }, { x: 0, rotation: 4, duration: 0.6, ease: 'back.out(1.8)' }, 'photos+=3.5')
  tl.call(() => { flash('#5ee6ff', 0.5); burst(0.3, { particleCount: 120 }) }, null, 'photos+=4')
  tl.to('#p2', { scale: 1.05, duration: 0.2, yoyo: true, repeat: 5 }, 'photos+=4.6')
  tl.to('#p2', { y: vh, rotation: 30, duration: 0.4, ease: 'power3.in' }, 'photos+=6.8')

  tl.fromTo('#p3', { autoAlpha: 1, scale: 0, rotation: -720 }, { scale: 1, rotation: -2, duration: 0.9, ease: 'back.out(1.4)' }, 'photos+=7')
  tl.call(() => { sideCannons(); strobe(4); shake(12) }, null, 'photos+=7.8')
  tl.to('#p3', { rotation: 4, duration: 0.15, yoyo: true, repeat: 7 }, 'photos+=8.4')
  tl.to('#p3', { scale: 0, rotation: 300, duration: 0.45, ease: 'back.in(2)' }, 'photos+=10.4')
  hide(tl, '#s-photos', 'photos+=10.9', 0.1)

  // --- glam check ---
  tl.addLabel('glam', 'photos+=11')
  show(tl, '#s-glam', 'glam')
  tl.fromTo('.glam-title', { autoAlpha: 0, scale: 3 }, { autoAlpha: 1, scale: 1, duration: 0.35, ease: 'power3.in' }, 'glam')
  tl.call(() => { flash(); shake(8) }, null, 'glam+=0.35')
  tl.fromTo('.checklist li', { autoAlpha: 0, x: (i) => (i % 2 ? vw : -vw), rotation: (i) => (i % 2 ? 15 : -15) }, { autoAlpha: 1, x: 0, rotation: 0, duration: 0.4, stagger: 0.45, ease: 'back.out(2)' }, 'glam+=0.5')
  tl.fromTo('.checklist .tick', { scale: 0 }, { scale: 1, duration: 0.3, stagger: 0.45, ease: 'back.out(4)' }, 'glam+=0.8')
  tl.call(() => { emojiBurst(0.6, 40); strobe(5) }, null, 'glam+=2.8')
  tl.fromTo(orbitIcons, { autoAlpha: 0, x: 0, y: 0 }, {
    autoAlpha: 1,
    x: (i) => Math.cos((i / orbitIcons.length) * Math.PI * 2) * vw * 0.42,
    y: (i) => Math.sin((i / orbitIcons.length) * Math.PI * 2) * vh * 0.36,
    duration: 0.6, stagger: 0.06, ease: 'back.out(2)',
  }, 'glam+=0.4')
  tl.to('#orbit', { rotation: 200, duration: 4.4, ease: 'none' }, 'glam+=0.4')
  tl.to(orbitIcons, { rotation: -200, duration: 4.4, ease: 'none' }, 'glam+=0.4')
  tl.to('#s-glam .checklist, .glam-title', { scale: 0, rotation: 30, autoAlpha: 0, duration: 0.35, ease: 'back.in(2)' }, 'glam+=4.6')
  hide(tl, '#s-glam', 'glam+=4.9', 0.1)

  // --- dolphins ---
  tl.addLabel('sea', 'glam+=5')
  show(tl, '#s-dolphins', 'sea')
  // quiet moment so she can read the text before the dolphin flood
  tl.call(() => { stopChaos(); stopBarrage() }, null, 'sea')
  tl.addLabel('seaGo', 'sea+=2.8')
  tl.call(() => { startChaos(2); startBarrage() }, null, 'seaGo')
  tl.fromTo('.sea', { y: vh * 0.4 }, { y: 0, duration: 0.6, ease: 'power2.out' }, 'sea')
  tl.fromTo('#dolphin-text', { autoAlpha: 0, scale: 0, rotation: -20 }, { autoAlpha: 1, scale: 1, rotation: -4, duration: 0.6, ease: 'back.out(2.5)' }, 'sea+=0.3')
  tl.to('#dolphin-text', { y: -8, duration: 0.5, yoyo: true, repeat: 3, ease: 'sine.inOut' }, 'sea+=0.9')
  seaDolphins.forEach((d, i) => {
    const right = Math.random() < 0.5
    leap(d, {
      fromX: right ? -100 : vw + 20,
      toX: right ? vw + 20 : -100,
      baseY: vh * R(0.7, 0.98),
      peak: vh * R(0.2, 0.7),
      duration: R(1, 1.8),
      at: tl.labels.seaGo + i * 0.085,
      tl,
    })
  })
  // dolphin confetti: from the sea, both sides, and the sky
  const dolphinBlast = (o) => dolphinShape && shoot({ shapes: [dolphinShape], scalar: R(2.5, 4), flat: true, ticks: 220, gravity: 0.8, particleCount: 30, ...o })
  tl.call(() => dolphinBlast({ angle: 90, spread: 100, startVelocity: 70, origin: { x: 0.5, y: 1.05 } }), null, 'seaGo+=0.4')
  tl.call(() => { dolphinBlast({ angle: 50, spread: 60, startVelocity: 70, origin: { x: -0.05, y: 0.8 } }); dolphinBlast({ angle: 130, spread: 60, startVelocity: 70, origin: { x: 1.05, y: 0.8 } }) }, null, 'seaGo+=1.7')
  tl.call(() => dolphinBlast({ angle: 270, spread: 160, startVelocity: 25, particleCount: 50, origin: { x: 0.5, y: -0.1 } }), null, 'seaGo+=2.8')
  tl.call(() => { emojiBurst(0.75, 30); flash('#5ee6ff', 0.5) }, null, 'seaGo+=1.3')
  tl.call(() => sideCannons(), null, 'seaGo+=2.8')
  hide(tl, '#s-dolphins', 'seaGo+=4.4')

  // --- cake ---
  tl.addLabel('cake', 'seaGo+=4.7')
  show(tl, '#s-cake', 'cake')
  tl.call(() => setChaos(0), null, 'cake')
  tl.fromTo('#cake', { y: vh }, { y: 0, duration: 0.8, ease: 'back.out(1.3)' }, 'cake')
  tl.fromTo('#wish-text', { autoAlpha: 0, scale: 0.5 }, { autoAlpha: 1, scale: 1, duration: 0.5, ease: 'back.out(2)' }, 'cake+=0.6')
  tl.fromTo('#blow-hint', { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.3, ease: 'back.out(3)' }, 'cake+=2')
  tl.to('#blow-hint', { scale: 1.25, yoyo: true, repeat: 5, duration: 0.12 }, 'cake+=2.3')
  tl.to('.flame', { scaleY: 0, scaleX: 0.3, autoAlpha: 0, duration: 0.25, stagger: 0.12, ease: 'power2.in' }, 'cake+=3')
  tl.call(() => { fireworks(2800); megaBlast(); strobe(8); shake(18); setChaos(3) }, null, 'cake+=3.4')
  tl.to('#wish-text, #blow-hint', { autoAlpha: 0, duration: 0.2 }, 'cake+=3.4')
  tl.to('#cake', { y: -30, scale: 1.1, yoyo: true, repeat: 3, duration: 0.15 }, 'cake+=3.4')
  hide(tl, '#s-cake', 'cake+=5.2')

  // --- finale ---
  tl.addLabel('final', 'cake+=5.5')
  show(tl, '#s-final', 'final')
  tl.call(() => setChaos(1), null, 'final')
  tl.fromTo('.mini', { autoAlpha: 0, y: 80, rotation: 0, x: 0 }, { autoAlpha: 1, y: 0, duration: 0.5, stagger: 0.1, ease: 'back.out(2)' }, 'final')
  tl.to('.m1', { x: -78, rotation: -12, duration: 0.5, ease: 'back.out(2)' }, 'final+=0.5')
  tl.to('.m3', { x: 78, rotation: 12, duration: 0.5, ease: 'back.out(2)' }, 'final+=0.5')
  tl.fromTo('.m2', { zIndex: 2 }, { y: -10, duration: 0.5 }, 'final+=0.5')
  tl.fromTo('.final-title span', { autoAlpha: 0, y: 40, scale: 0.4 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.7, stagger: 0.22, ease: 'elastic.out(1, 0.5)' }, 'final+=0.8')
  tl.call(() => { megaBlast(); burst(0.4, { particleCount: 250, spread: 170 }); emojiBurst(0.4, 40); drizzle(true) }, null, 'final+=1.3')
  // after the big title moment, the letter slides in (and the chaos calms down so it's readable)
  tl.to('#final-hero', { y: -vh * 0.6, scale: 0.6, autoAlpha: 0, duration: 0.6, ease: 'back.in(1.5)' }, 'final+=4.6')
  tl.call(() => { calm = true; gsap.killTweensOf('#app'); gsap.set('#app', { x: 0, y: 0, rotation: 0, scale: 1 }); stopChaos(); barrageGap = [2500, 5000] }, null, 'final+=4.6')
  // lift the letter above the confetti canvas so the confetti flies behind it
  tl.set('#s-final', { zIndex: 55 }, 'final+=4.6')
  tl.fromTo('#letter', { autoAlpha: 0, y: vh, rotation: 8 }, { autoAlpha: 1, y: 0, rotation: 0, duration: 0.8, ease: 'back.out(1.2)' }, 'final+=5')
  tl.fromTo('#signoff', { autoAlpha: 0, scale: 2, rotation: -15 }, { autoAlpha: 1, scale: 1, rotation: -4, duration: 0.5, ease: 'back.out(2)' }, 'final+=6')
  tl.fromTo('#replay-btn', { autoAlpha: 0 }, { autoAlpha: 1, duration: 0.4 }, 'final+=6.4')
  tl.call(() => emojiBurst(0.15, 20), null, 'final+=6')
  tl.call(() => { drizzle(false); music.stop(3); stopChaos(); stopBarrage() }, null, 'final+=40')

  return tl
}

let tl = null
const startBtn = $('#start-btn')
const muteBtn = $('#mute-btn')

function preload() {
  const imgs = ['/photos/sunshine.jpg', '/photos/city.jpg', '/photos/garba.jpg'].map(
    (src) => new Promise((res) => { const i = new Image(); i.onload = i.onerror = res; i.src = src })
  )
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve()
  return Promise.race([Promise.all([...imgs, fonts]), new Promise((res) => setTimeout(res, 6000))])
}

let wiggle = null
function idle() {
  startBtn.disabled = false
  startBtn.querySelector('.btn-label').textContent = 'open your card 💖'
  gsap.fromTo(startBtn, { scale: 0.8 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
  gsap.to(startBtn, { scale: 1.07, duration: 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 0.6 })
  wiggle = gsap.to('#envelope', { rotation: 4, duration: 0.3, yoyo: true, repeat: -1, ease: 'sine.inOut' })
}

preload().then(idle)
startFloaties()

startBtn.addEventListener('click', () => {
  if (startBtn.disabled) return
  startBtn.disabled = true
  gsap.killTweensOf(startBtn)
  if (wiggle) wiggle.kill()
  gsap.set('#envelope', { rotation: 0 })
  calm = false
  music.start()
  muteBtn.classList.remove('hidden')
  if (!tl) tl = buildTimeline()
  tl.play(0)
})

// "again again!!" goes all the way back to the sealed envelope
$('#replay-btn').addEventListener('click', () => {
  drizzle(false)
  stopChaos()
  stopBarrage()
  music.stop(0.3)
  shoot.reset()
  chaos.innerHTML = ''
  tl.pause(0)
  gsap.set('#app', { x: 0, y: 0, rotation: 0, scale: 1 })
  gsap.set('#flash', { opacity: 0 })
  muteBtn.classList.add('hidden')
  idle()
})

let muted = false
muteBtn.addEventListener('click', () => {
  muted = !muted
  muteBtn.textContent = muted ? '🔇' : '🔊'
  music.setMuted(muted)
})
document.addEventListener('visibilitychange', () => music.setMuted(document.hidden || muted))
