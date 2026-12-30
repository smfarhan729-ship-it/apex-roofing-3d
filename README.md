# APEX ROOFING — 6-Act Cinematic 3D Experience

A persistent, scroll-driven full-screen WebGL cinema experience built with **Vite**, **React**, **Tailwind CSS v4**, **Three.js** (`@react-three/fiber`, `@react-three/drei`, `@react-three/postprocessing`), **Custom GLSL Shaders**, **GSAP ScrollTrigger**, **Lenis**, and a zero-asset **Web Audio API** procedural sound engine.

## Architecture

- **Single Persistent `<Canvas>`** (`position: fixed; inset: 0; z-index: 0`) with `Bloom`, `Vignette`, and `Noise` postprocessing.
- **Continuous 6-Act Catmull-Rom Camera Rail** driven by `Lenis` + `GSAP ScrollTrigger` (`scrub: 1.2`) over a `650vh` `touch-action: pan-y` scroll rail.
- **Procedural 3D & Shaders Only** — zero external 3D models, HDRIs, or audio files.

## The 6 Acts

1. **Act 01 — The Descent (`0–16%`)**: Storm cloud atmospheric entry with amber lightning flashes and kinetic split typography (`BEYOND SHELTER / APEX ENGINEERING`).
2. **Act 02 — Laser X-Ray Explosion (`16–34%`)**: 180° orbit with custom GLSL amber laser-scan plane exploding the monolith into 5 suspended engineering layers.
3. **Act 03 — Liquid Material Forge (`34–52%`)**: Custom GLSL radial ripple wave shader morphing between **Obsidian Slate**, **Molten Copper**, **Brushed Titanium**, and **Solar Glass**.
4. **Act 04 — 3D Storm Arena (`52–70%`)**: Instanced rain streaks, glowing aerodynamic wind ribbons, bouncing Class-4 hailstones, and reflected solar IR rays with toggleable modes.
5. **Act 05 — Zero-G Architectural Orbit (`70–88%`)**: 4 miniature procedural 3D roof sculptures orbiting on a helical spiral; clicking zooms in and opens the glassmorphic case-study HUD drawer.
6. **Act 06 — Reassembly & Horizon Finale (`88–100%`)**: Magnetic reassembly under golden-hour rim lighting paired with a floating magnetic-lock consultation dock.

## Procedural Web Audio SFX (`useSoundEngine`)

Synthesized purely via the native `AudioContext` (unlocked cleanly via **`ENTER EXPERIENCE`** and controlled by the top-right **`SFX: ON / OFF`** toggle):
- Scroll velocity filtered air whoosh
- Act 2 laser scan low-frequency hum
- Act 3 metallic/slate click & harmonic chime per material
- Act 4 storm arena wind/rain ambience (active only inside Act 4)
- Act 6 magnetic reassembly & form-lock thuds

## Local Development

```bash
npm install
npm run dev
npm run build
```

## License

MIT © APEX Roofing Engineering
