# APEX ROOFING — Architectural Roofing Engineering

An Awwwards-level animated 3D luxury architectural roofing web experience built with **Vite**, **React**, **Tailwind CSS v4**, **Three.js** (`@react-three/fiber`, `@react-three/drei`), **GSAP ScrollTrigger**, and **Lenis**.

All 3D roof structures, interlocking slate courses, standing-seam titanium-zinc panels, curved terracotta barrel tiles, trusses, and PBR maps (albedo, bump, roughness) are generated **100% procedurally in Three.js** with zero external 3D model URLs or CDN HDRIs.

## Interactive Features

1. **Hero Section (`THE APEX OF ROOFING ENGINEERING`)**
   - Full-viewport floating 5-layer architectural roof assembly with studio rim lighting and pointer/gyro parallax.
   - Staggered kinetic `Syne` headline reveal.
   - **Explode Layers** toggle cleanly separating outer shell, counter-battens, vapor-open membrane, PIR thermal core, and structural glulam truss deck with amber datum guides.
2. **The Craftsmanship**
   - Desktop pinned GSAP `ScrollTrigger` showcase for four signature roofing systems (`Architectural Slate`, `Standing-Seam Titanium Zinc`, `Solar-Integrated Glass Tile`, `Impact-Rated Composite Shingle`).
   - **Zero-G Disassemble** toggle detaching material cards into a spring-physics floating field reacting to cursor/touch repulsion.
3. **Interactive 3D Roof Visualizer**
   - Real-time WebGL gable pavilion configurator with damped `OrbitControls` (and explicit touch-safe scroll lock toggle on mobile).
   - Material swapper (`Slate`, `Standing-Seam`, `Terracotta`, `Obsidian`) with staggered weighted drop-in transitions.
   - Live roof pitch angle slider (`15°–55°`), three lighting presets (`Golden Hour`, `Overcast Storm`, `Night Architectural`), and animated engineering telemetry.
4. **Extreme Weather Lab**
   - Cutaway roof cross-section chamber with 4 real-time particle stress simulations: **Category-5 Wind Tunnel**, **Monsoon Deluge**, **Class-4 Hail Impact**, and **Thermal Solar Deflection** — automatically scaled for mobile framerates.
5. **Global Commissions & Testimonials**
   - Editorial bento/masonry gallery of 6 architectural case studies with 3D perspective tilt cards, specular hover glare, and an expandable case-study modal.
6. **Magnetic-Grid Consultation Form & Footer**
   - Floating consultation inputs that lock magnetically into a crisp architectural grid on focus, with inline validation and dossier confirmation state.

## Running Locally

```bash
npm install
npm run dev
```

Build for production:

```bash
npm run build
npm run preview
```

## License

MIT © APEX Roofing Engineering
