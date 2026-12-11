import { gsap } from 'gsap'
import confetti from 'canvas-confetti'
import { createMusic } from './music.js'

const $ = (s) => document.querySelector(s)
const $$ = (s) => [...document.querySelectorAll(s)]

const COLORS = ['#ff7eb6', '#ff9a76', '#ffd166', '#7bd389', '#6ec6ff', '#b28dff']
const music = createMusic()

// ---------- confetti ----------
const shoot = confetti.create($('#confetti-canvas'), { resize: true, useWorker: true })
const heart = confetti.shapeFromText ? confetti.shapeFromText({ text: '💖', scalar: 2 }) : null
const star = confetti.shapeFromText ? confetti.shapeFromText({ text: '⭐', scalar: 2 }) : null

function burst(y = 0.6, extra = {}) {
  shoot({ particleCount: 120, spread: 90, startVelocity: 45, origin: { x: 0.5, y }, colors: COLORS, ...extra })
}
function sideCannons() {
  shoot({ particleCount: 70, angle: 60, spread: 60, startVelocity: 60, origin: { x: 0, y: 0.85 }, colors: COLORS })
  shoot({ particleCount: 70, angle: 120, spread: 60, startVelocity: 60, origin: { x: 1, y: 0.85 }, colors: COLORS })
}
function hearts(y = 0.5) {
  if (!heart) return burst(y)
  shoot({ shapes: [heart], scalar: 2, particleCount: 26, spread: 120, startVelocity: 30, gravity: 0.6, ticks: 220, origin: { x: 0.5, y } })
}
function fireworks(duration = 2200) {
  const end = Date.now() + duration
  ;(function frame() {
    shoot({
      particleCount: 45,
      startVelocity: 32,
      spread: 360,
      ticks: 70,
      gravity: 0.9,
      colors: COLORS,
      shapes: star ? ['circle', star] : ['circle'],
      scalar: 1.1,
      origin: { x: 0.15 + Math.random() * 0.7, y: 0.15 + Math.random() * 0.35 },
    })
    if (Date.now() < end) setTimeout(frame, 280)
  })()
}
let drizzleTimer = null
function drizzle(on) {
  clearInterval(drizzleTimer)
  if (!on) return
  drizzleTimer = setInterval(() => {
    shoot({ particleCount: 3, angle: 270, spread: 50, startVelocity: 4, gravity: 0.5, ticks: 400, colors: COLORS, origin: { x: Math.random(), y: -0.05 } })
  }, 120)
}

// ---------- background floaties ----------
function startFloaties() {
  const box = $('#bg-floaties')
  const glyphs = ['💗', '✨', '🎈', '⭐', '💕', '🌸']
  for (let i = 0; i < 14; i++) {
    const el = document.createElement('span')
    el.className = 'floaty'
    el.textContent = glyphs[i % glyphs.length]
    el.style.left = `${Math.random() * 95}%`
    box.appendChild(el)
    gsap.to(el, {
      y: -(window.innerHeight + 80),
      x: `random(-40, 40)`,
      rotation: 'random(-40, 40)',
      duration: 'random(9, 16)',
      delay: i * 0.9,
      repeat: -1,
      ease: 'none',
    })
  }
}

// ---------- build dynamic bits ----------
function splitLetters(el, text) {
  el.innerHTML = ''
  ;[...text].forEach((ch, i) => {
    const s = document.createElement('span')
    s.textContent = ch
    s.style.color = COLORS[i % COLORS.length]
    el.appendChild(s)
  })
  return [...el.children]
}
const happy = splitLetters($('#letters-happy'), 'HAPPY')
const bday = splitLetters($('#letters-bday'), 'BIRTHDAY')

const balloonBox = $('#balloons')
const balloonColors = ['#ff7eb6', '#ffd166', '#6ec6ff', '#b28dff', '#7bd389', '#ff9a76', '#ff7eb6', '#6ec6ff', '#ffd166']
const balloons = balloonColors.map((c, i) => {
  const b = document.createElement('div')
  b.className = 'balloon'
  b.style.background = c
  b.style.left = `${4 + ((i * 11) % 84)}%`
  b.style.transform = `scale(${0.75 + Math.random() * 0.45})`
  b.innerHTML = '<div class="knot"></div>'
  balloonBox.appendChild(b)
  return b
})

const sparkleBox = $('#sparkles')
const sparkles = Array.from({ length: 10 }, (_, i) => {
  const s = document.createElement('span')
  s.className = 'sparkle'
  s.textContent = i % 3 === 0 ? '💖' : '✨'
  const side = i % 2 === 0
  s.style.left = side ? `${4 + Math.random() * 12}%` : `${82 + Math.random() * 12}%`
  s.style.top = `${12 + Math.random() * 72}%`
  sparkleBox.appendChild(s)
  return s
})

// ---------- the show ----------
const scenes = $$('.scene')
scenes.forEach((s) => s.classList.remove('hidden'))
gsap.set(scenes, { autoAlpha: 0 })
gsap.set('#cover', { autoAlpha: 1 })

function show(tl, sel, at) {
  tl.set(sel, { autoAlpha: 1 }, at)
}
function hide(tl, sel, at, dur = 0.4) {
  tl.to(sel, { autoAlpha: 0, duration: dur }, at)
}

function buildTimeline() {
  const vh = window.innerHeight
  const tl = gsap.timeline({ paused: true })

  // --- 0: open envelope ---
  tl.to('.cover-title, .cover-sub, #start-btn', { autoAlpha: 0, y: 20, duration: 0.3 }, 0)
  tl.to('.env-seal', { scale: 0, duration: 0.25, ease: 'back.in' }, 0)
  tl.to('.env-flap', { rotateX: 180, duration: 0.6, ease: 'power2.inOut' }, 0.2)
  tl.set('.env-flap', { zIndex: -1 }, 0.5)
  tl.to('.env-letter', { y: -70, duration: 0.6, ease: 'back.out(2)' }, 0.7)
  tl.call(() => burst(0.45), null, 0.9)
  tl.to('#envelope', { scale: 2.6, autoAlpha: 0, duration: 0.7, ease: 'power2.in' }, 1.4)
  hide(tl, '#cover', 2.0, 0.1)

  // --- 2: psst... Arshia ... it's your birthday!! ---
  tl.addLabel('intro', 2.1)
  show(tl, '#s-intro', 'intro')
  tl.fromTo('#psst', { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.6 }, 'intro')
  tl.to('#psst', { autoAlpha: 0, y: -30, duration: 0.4 }, 'intro+=1.5')
  tl.fromTo('#name', { autoAlpha: 0, scale: 0.2, rotation: -10 }, { autoAlpha: 1, scale: 1, rotation: 0, duration: 1.1, ease: 'elastic.out(1, 0.45)' }, 'intro+=2')
  tl.call(() => hearts(0.45), null, 'intro+=2.2')
  tl.to('#name', { autoAlpha: 0, scale: 1.6, duration: 0.4, ease: 'power2.in' }, 'intro+=3.8')
  tl.fromTo('#its-your', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 'intro+=4.2')
  tl.fromTo('#bday-word', { autoAlpha: 0, scale: 0 }, { autoAlpha: 1, scale: 1, duration: 0.9, ease: 'back.out(2.5)' }, 'intro+=4.6')
  tl.call(() => sideCannons(), null, 'intro+=4.7')
  tl.to('#bday-word', { rotation: 4, yoyo: true, repeat: 3, duration: 0.18, ease: 'sine.inOut' }, 'intro+=5.6')
  hide(tl, '#s-intro', 'intro+=6.5')

  // --- 9: HAPPY BIRTHDAY + balloons ---
  tl.addLabel('letters', 'intro+=6.9')
  show(tl, '#s-letters', 'letters')
  tl.fromTo(happy, { y: -vh, rotation: () => gsap.utils.random(-50, 50) }, { y: 0, rotation: 0, duration: 0.9, ease: 'bounce.out', stagger: 0.09 }, 'letters')
  tl.fromTo(bday, { y: -vh, rotation: () => gsap.utils.random(-50, 50) }, { y: 0, rotation: 0, duration: 0.9, ease: 'bounce.out', stagger: 0.07 }, 'letters+=0.5')
  tl.fromTo(
    balloons,
    { y: 0, x: 0 },
    { y: -(vh + 360), x: () => gsap.utils.random(-50, 50), duration: () => gsap.utils.random(5, 7), ease: 'sine.in', stagger: 0.25 },
    'letters+=0.8'
  )
  tl.call(() => burst(0.5, { particleCount: 160, spread: 120 }), null, 'letters+=1.6')
  tl.to([...happy, ...bday], { y: -14, duration: 0.3, yoyo: true, repeat: 5, ease: 'sine.inOut', stagger: { each: 0.05 } }, 'letters+=2.4')
  tl.to([...happy, ...bday], { y: vh, rotation: () => gsap.utils.random(-90, 90), duration: 0.7, ease: 'power2.in', stagger: 0.03 }, 'letters+=5.6')
  hide(tl, '#s-letters', 'letters+=6.6', 0.1)

  // --- 16: photos ---
  tl.addLabel('photos', 'letters+=6.7')
  show(tl, '#s-photos', 'photos')
  tl.set('.polaroid', { autoAlpha: 0 }, 'photos')
  tl.fromTo(sparkles, { scale: 0, rotation: 0 }, { scale: 1.2, rotation: 180, duration: 0.6, yoyo: true, repeat: 15, repeatDelay: 0.2, stagger: { each: 0.15, from: 'random' }, ease: 'sine.inOut' }, 'photos')

  // photo 1: drops from the top
  tl.fromTo('#p1', { autoAlpha: 1, y: -vh, rotation: -25 }, { y: 0, rotation: -4, duration: 1.1, ease: 'back.out(1.3)' }, 'photos')
  tl.call(() => hearts(0.3), null, 'photos+=0.9')
  tl.to('#p1', { x: '-130vw', rotation: -40, duration: 0.6, ease: 'power2.in' }, 'photos+=4')

  // photo 2: slides from the right
  tl.fromTo('#p2', { autoAlpha: 1, x: '130vw', rotation: 30 }, { x: 0, rotation: 3, duration: 1, ease: 'back.out(1.4)' }, 'photos+=4.3')
  tl.call(() => burst(0.35, { particleCount: 80 }), null, 'photos+=5')
  tl.to('#p2', { x: '130vw', rotation: 40, duration: 0.6, ease: 'power2.in' }, 'photos+=8.2')

  // photo 3: spins in
  tl.fromTo('#p3', { autoAlpha: 1, scale: 0, rotation: -540 }, { scale: 1, rotation: -2, duration: 1.3, ease: 'back.out(1.2)' }, 'photos+=8.5')
  tl.call(() => sideCannons(), null, 'photos+=9.4')
  tl.to('#p3', { scale: 0, rotation: 200, autoAlpha: 0, duration: 0.6, ease: 'back.in(1.5)' }, 'photos+=12.4')
  hide(tl, '#s-photos', 'photos+=13', 0.1)

  // --- 29: cake ---
  tl.addLabel('cake', 'photos+=13.1')
  show(tl, '#s-cake', 'cake')
  tl.fromTo('#cake', { y: vh }, { y: 0, duration: 1.1, ease: 'back.out(1.1)' }, 'cake')
  tl.fromTo('#wish-text', { autoAlpha: 0, scale: 0.6 }, { autoAlpha: 1, scale: 1, duration: 0.7, ease: 'back.out(2)' }, 'cake+=0.9')
  tl.fromTo('#blow-hint', { autoAlpha: 0, y: 10 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 'cake+=2.8')
  tl.to('#blow-hint', { scale: 1.1, yoyo: true, repeat: 3, duration: 0.25 }, 'cake+=3.3')
  tl.to('.flame', { scaleY: 0, scaleX: 0.3, autoAlpha: 0, duration: 0.35, stagger: 0.18, ease: 'power2.in' }, 'cake+=4.3')
  tl.call(() => {
    fireworks(2600)
    sideCannons()
  }, null, 'cake+=4.9')
  tl.to('#wish-text, #blow-hint', { autoAlpha: 0, duration: 0.3 }, 'cake+=4.9')
  tl.to('#cake', { y: -20, scale: 1.05, yoyo: true, repeat: 1, duration: 0.3 }, 'cake+=4.9')
  hide(tl, '#s-cake', 'cake+=7', 0.4)

  // --- 36.5: finale ---
  tl.addLabel('final', 'cake+=7.4')
  show(tl, '#s-final', 'final')
  tl.fromTo('.mini', { autoAlpha: 0, y: 60, rotation: 0, x: 0 }, { autoAlpha: 1, y: 0, duration: 0.6, stagger: 0.12, ease: 'back.out(1.6)' }, 'final')
  tl.to('.m1', { x: -78, rotation: -12, duration: 0.6, ease: 'back.out(2)' }, 'final+=0.6')
  tl.to('.m3', { x: 78, rotation: 12, duration: 0.6, ease: 'back.out(2)' }, 'final+=0.6')
  tl.fromTo('.m2', { zIndex: 2 }, { y: -10, duration: 0.6 }, 'final+=0.6')
  tl.fromTo('.final-title span', { autoAlpha: 0, y: 40, scale: 0.5 }, { autoAlpha: 1, y: 0, scale: 1, duration: 0.8, stagger: 0.25, ease: 'elastic.out(1, 0.5)' }, 'final+=0.9')
  tl.call(() => {
    burst(0.4, { particleCount: 200, spread: 160 })
    drizzle(true)
  }, null, 'final+=1.2')
  tl.fromTo('#note', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 'final+=2.4')
  tl.fromTo('#signoff', { autoAlpha: 0, scale: 0.7, rotation: -6 }, { autoAlpha: 1, scale: 1, rotation: -3, duration: 0.8, ease: 'back.out(2)' }, 'final+=3.8')
  tl.call(() => hearts(0.7), null, 'final+=4')
  tl.fromTo('#replay-btn', { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: 0.5 }, 'final+=5.5')
  tl.to('.final-title span', { y: -8, duration: 0.5, yoyo: true, repeat: 3, stagger: 0.15, ease: 'sine.inOut' }, 'final+=5')
  tl.call(() => {
    drizzle(false)
    music.stop(3)
  }, null, 'final+=12')

  return tl
}

let tl = null

// ---------- start button / preload ----------
const startBtn = $('#start-btn')
const muteBtn = $('#mute-btn')

function preload() {
  const imgs = ['/photos/sunshine.jpg', '/photos/city.jpg', '/photos/garba.jpg'].map(
    (src) =>
      new Promise((res) => {
        const i = new Image()
        i.onload = i.onerror = res
        i.src = src
      })
  )
  const fonts = document.fonts ? document.fonts.ready : Promise.resolve()
  const timeout = new Promise((res) => setTimeout(res, 6000))
  return Promise.race([Promise.all([...imgs, fonts]), timeout])
}

preload().then(() => {
  startBtn.disabled = false
  startBtn.querySelector('.btn-label').textContent = 'open your card 💌'
  gsap.fromTo(startBtn, { scale: 0.8 }, { scale: 1, duration: 0.6, ease: 'elastic.out(1, 0.4)' })
  gsap.to(startBtn, { scale: 1.06, duration: 0.8, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 0.6 })
})

// envelope idle wiggle
const wiggle = gsap.to('#envelope', { rotation: 3, duration: 0.5, yoyo: true, repeat: -1, ease: 'sine.inOut' })
startFloaties()

startBtn.addEventListener('click', () => {
  if (startBtn.disabled) return
  startBtn.disabled = true
  gsap.killTweensOf(startBtn)
  wiggle.kill()
  gsap.set('#envelope', { rotation: 0 })
  music.start()
  muteBtn.classList.remove('hidden')
  tl = buildTimeline()
  tl.play(0)
})

$('#replay-btn').addEventListener('click', () => {
  drizzle(false)
  music.start()
  tl.play('intro')
})

let muted = false
muteBtn.addEventListener('click', () => {
  muted = !muted
  muteBtn.textContent = muted ? '🔇' : '🔊'
  music.setMuted(muted)
})

// pause music when the tab is hidden
document.addEventListener('visibilitychange', () => {
  if (document.hidden) music.setMuted(true)
  else music.setMuted(muted)
})
