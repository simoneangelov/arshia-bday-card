# 🎂 Arshia's birthday card

A mobile-first digital birthday card. Tap **open your card** and a ~45 second animated sequence plays with music, confetti, balloons, photos and a cake.

- **GSAP** drives the whole sequence as one timeline (`src/main.js`)
- **canvas-confetti** for confetti, heart bursts and fireworks
- Music is a music-box "Happy Birthday" synthesized with the Web Audio API (`src/music.js`), no audio files

To change the captions, message or sign-off, edit `index.html`. Photos live in `public/photos/`.

```bash
npm install
npm run dev     # local preview
npm run build   # outputs dist/ (Vercel auto-detects Vite)
```
