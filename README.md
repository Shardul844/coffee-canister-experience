# The Canister — Cinematic Scroll Experience

A single continuous scroll-driven 3D story built around `canister.glb` and
`lid.glb`, using Next.js App Router, React Three Fiber, Three.js, GSAP +
ScrollTrigger, TypeScript and Tailwind.

## Getting started

```bash
npm install
npm run dev
```

Open http://localhost:3000. The whole experience lives on one route (`/`).

Production build:

```bash
npm run build
npm run start
```

## How it's built

There is **one master GSAP timeline**, scrubbed by a single `ScrollTrigger`
bound to a tall spacer element (`SCROLL_LENGTH_VH` in `lib/story.ts`, default
650vh). Nothing auto-plays — every camera move, model transform and line of
copy is a function of scroll position.

```
app/
  layout.tsx            Root layout, fonts, metadata
  page.tsx               Composes the experience (kept thin on purpose)
  globals.css
components/
  Canvas/
    Scene.tsx             <Canvas> wrapper: renderer, DPR, shadows
    Experience.tsx         Camera rig + lighting + models, reads scene state every frame
  Models/
    Canister.tsx           Loads canister.glb, applies material tweaks
    Lid.tsx                 Loads lid.glb (Glass_Insert + Lid_Frame)
  UI/
    StoryCopy.tsx           All cinematic typography beats
    Loader.tsx              Splash screen while assets stream in
    ProgressRail.tsx        Minimal side scroll-progress indicator
    ScrollHint.tsx           "Scroll" affordance, fades on first movement
hooks/
  useScrollAnimation.ts    Builds the master timeline from lib/story.ts
lib/
  story.ts                  All keyframes + copy — the single source of truth
  types.ts                   Mutable scene-state shape (no React state used for motion)
  gsap.ts                    GSAP + ScrollTrigger registration
public/models/
  canister.glb, lid.glb     Optimized assets (see below)
```

### Why refs instead of React state

GSAP tweens plain mutable objects (`SceneState` in `lib/types.ts`) directly —
never `useState`. The 3D layer reads that object every frame inside
`useFrame`, and the DOM copy layer is tweened directly via refs. This keeps
scroll response perfectly smooth: no re-renders are triggered by scrolling.

### Smoothness stack

Three layers work together for the premium, weighted feel:

1. **Lenis** (`hooks/useSmoothScroll.ts`) replaces native "jump to it"
   wheel/touch scrolling with inertial smoothing, driven off `gsap.ticker`
   so it never falls out of sync with ScrollTrigger.
2. **ScrollTrigger `scrub: 0.65`** adds a light catch-up lag on top of that,
   deliberately light since Lenis already does most of the smoothing work.
3. **Critically-damped interpolation** (`components/Canvas/Experience.tsx`)
   sits between the scroll-driven target values and the actual Three.js
   objects — `THREE.MathUtils.damp` trails the camera, canister and lid
   toward their targets every frame instead of snapping to them, the same
   technique used for camera rigs in film/game engines. Tune `DAMP_CAMERA` /
   `DAMP_BODY` / `DAMP_LID` at the top of that file: lower = more trailing
   silkiness, higher = snappier catch-up.

### Editing the story

Everything — camera path, canister rotation/translation, lid lift/rotate/
float/close timing, and every line of copy — lives in `lib/story.ts` as
keyframes on a shared 0–100 scale (0 = top of page, 100 = end of scroll).
Add, remove, or re-time a beat there and both the 3D rig and the typography
layer pick it up automatically.

### Tuning the camera by hand

Append `?debug=1` to the URL to swap the scripted camera for free-look
`OrbitControls`. Every change logs the current `position` and `fov` to the
console — copy those values straight into `CAMERA_KEYFRAMES`.

## About the models

The source files you supplied were re-exported through `@gltf-transform/cli`
for the web:

- `canister.glb`: 49.2 MB → **1.65 MB** (Draco geometry compression, WebP
  textures, deduplicated coffee-bean decal instances). Node names
  (`Canister_Body`, `Curve`) are preserved.
- `lid.glb`: 90.7 KB → **6 KB**. `Glass_Insert` and `Lid_Frame` node names are
  preserved; both are mounted together as one rigid group since they move as
  a unit in this narrative.

Because the source `lid.glb` was authored with its own world-space origin
(it sits ~13.5 cm above the canister's origin), `LID_REST_Y` in
`lib/story.ts` re-anchors it onto the canister rim. If you re-export new
versions of either GLB from your 3D tool, re-check this offset — open the
page with `?debug=1`, look at the closed lid, and adjust `LID_REST_Y` until
it sits flush again.

`useGLTF` relies on Draco decoding; `@react-three/drei` points at Google's
public decoder CDN by default, so no extra setup is required, but it does
mean the first load needs network access to `www.gstatic.com`. If you need a
fully offline build, copy the decoder files into `public/draco/` and pass
`useGLTF(path, '/draco/')`.

## Customization notes

- **Palette / type**: `tailwind.config.ts` (`canvas`, `ink`, `bark`, `bronze`,
  `mist`) and the `--font-display` / `--font-sans` variables in
  `app/globals.css`. Those currently use premium system-font stacks so the
  project builds and runs with zero external requests; swap in
  `next/font/google` (e.g. Fraunces + Inter) in `app/layout.tsx` if you want
  custom faces — this sandbox couldn't reach Google Fonts to verify that
  path, so it's left as system fonts by default.
- **Scroll length**: `SCROLL_LENGTH_VH` in `lib/story.ts`. Longer = slower,
  more deliberate pacing.
- **Lighting**: three-point setup in `Experience.tsx` (`directionalLight` ×3
  + low-intensity `Environment` for reflections) — no HDRI-heavy look by
  design.

## Performance

- DPR capped at `[1, 2]`.
- Draco + WebP compressed assets (see above).
- All motion is imperative (refs/`useFrame`), so scrolling never triggers a
  React re-render.
- `ContactShadows` instead of full shadow-casting ground geometry.
