# prmpt

A full-screen, scroll-driven fashion/archive landing page.

- Hero: cursor-scrubbed video "3D rotation" effect (two pre-rendered camera
  angles, blended by pointer position), custom cursor, entrance animations.
- Scroll: a black gallery panel slides up over a scattered, scroll-scaling
  image grid, ending in a white outro with a CTA.

## Stack

React 19 + TypeScript + Vite + Tailwind CSS v4 + GSAP + Motion.

## Develop

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
npm run preview
```

## Notes on the hero video scrub

The two hero clips are decoded once into an image sequence up front
(`src/lib/videoFrames.ts`) rather than scrubbed live via `video.currentTime`.
These source clips carry effectively one keyframe at the start, so live
seeking gets slower the further into the clip you go — pre-decoding removes
that entirely and makes pointer-driven scrubbing frame-accurate and
latency-free.
