/**
 * story.ts
 * ------------------------------------------------------------------
 * Single source of truth for the cinematic scroll narrative.
 * Every camera move, canister transform, lid transform and line of
 * copy is described here as keyframes along a 0–100 timeline that
 * maps 1:1 to scroll progress through the experience wrapper.
 *
 * Nothing in here touches React or Three.js directly — it's just
 * data, so the animation logic (hooks/useScrollAnimation.ts) and the
 * render layer (components/Canvas, components/UI) both read from the
 * same choreography without duplicating numbers.
 * ------------------------------------------------------------------
 */

export const TOTAL_PROGRESS = 100;

/** How many viewport heights the scroll experience spans. */
export const SCROLL_LENGTH_VH = 650;

/* ------------------------------------------------------------------ */
/* Model alignment                                                    */
/* ------------------------------------------------------------------ */
// The lid.glb re-export now carries its own correctly-fitted world
// transform: its frame skirt bottom sits ~1.1cm below the canister's
// rim (0.09) and its glass insert top lands ~0.101 — a proper snug
// cap fit. No manual re-anchoring offset is needed anymore.
export const LID_REST_Y = 0;
export const LID_OPEN_LIFT = 0.115;
export const LID_OPEN_ROT_Y = Math.PI * 0.22; // ~40deg
export const LID_FLOAT_TILT_X = 0.09;
export const LID_FLOAT_TILT_Z = -0.06;

/* ------------------------------------------------------------------ */
/* Camera choreography                                                */
/* ------------------------------------------------------------------ */
export interface CameraKeyframe {
  t: number;
  position: [number, number, number];
  lookAt: [number, number, number];
  fov: number;
  ease: string;
}

export const CAMERA_KEYFRAMES: CameraKeyframe[] = [
  { t: 0, position: [0, 0.02, 0.46], lookAt: [0, 0.02, 0], fov: 32, ease: "none" },
  { t: 14, position: [0.16, 0.04, 0.42], lookAt: [0, 0.03, 0], fov: 32, ease: "power1.inOut" },
  { t: 28, position: [0.32, 0.09, 0.24], lookAt: [0, 0.035, 0], fov: 29, ease: "power2.inOut" },
  { t: 42, position: [0.24, 0.2, 0.16], lookAt: [0, 0.09, 0], fov: 27, ease: "power2.inOut" },
  { t: 56, position: [-0.04, 0.31, 0.19], lookAt: [0, 0.13, 0], fov: 29, ease: "power2.inOut" },
  { t: 70, position: [-0.29, 0.16, 0.23], lookAt: [0, 0.06, 0], fov: 30, ease: "power2.inOut" },
  { t: 84, position: [-0.13, 0.05, 0.4], lookAt: [0, 0.02, 0], fov: 33, ease: "power2.inOut" },
  { t: 100, position: [0, 0.035, 0.52], lookAt: [0, 0.02, 0], fov: 34, ease: "power1.inOut" },
];

/* ------------------------------------------------------------------ */
/* Canister body choreography                                         */
/* ------------------------------------------------------------------ */
export interface CanisterKeyframe {
  t: number;
  rotation: [number, number, number];
  position: [number, number, number];
  ease: string;
}

export const CANISTER_KEYFRAMES: CanisterKeyframe[] = [
  { t: 0, rotation: [0, 0, 0], position: [0, 0, 0], ease: "none" },
  { t: 20, rotation: [0.015, 0.55, 0.02], position: [0.004, 0, 0], ease: "power1.inOut" },
  { t: 40, rotation: [0.03, 1.15, -0.03], position: [0.008, 0.004, 0], ease: "power1.inOut" },
  { t: 60, rotation: [0.01, 1.95, 0.035], position: [0, 0.006, 0], ease: "power1.inOut" },
  { t: 80, rotation: [-0.015, 2.65, -0.02], position: [-0.006, 0.002, 0], ease: "power1.inOut" },
  { t: 100, rotation: [0, 3.35, 0], position: [0, 0, 0], ease: "power1.inOut" },
];

/* ------------------------------------------------------------------ */
/* Lid choreography (rest -> lift -> float -> close)                  */
/* ------------------------------------------------------------------ */
export interface LidKeyframe {
  t: number;
  lift: number; // 0 = resting closed, 1 = fully open/floating
  rotY: number;
  tilt: number; // 0..1 multiplier for float tilt
  ease: string;
}

export const LID_KEYFRAMES: LidKeyframe[] = [
  { t: 0, lift: 0, rotY: 0, tilt: 0, ease: "none" },
  { t: 38, lift: 0, rotY: 0, tilt: 0, ease: "power1.in" },

  { t: 50, lift: 0.75, rotY: 0.65, tilt: 0.6, ease: "power2.out" },
  { t: 58, lift: 1, rotY: 1, tilt: 1, ease: "sine.inOut" },
  { t: 68, lift: 1, rotY: 1, tilt: 0.7, ease: "sine.inOut" },

  // Close a little earlier
  { t: 74, lift: 0.45, rotY: 0.45, tilt: 0.2, ease: "power3.inOut" },
  { t: 80, lift: 0.08, rotY: 0.08, tilt: 0.02, ease: "power4.out" },
  { t: 84, lift: 0, rotY: 0, tilt: 0, ease: "power4.out" },

  // Stay perfectly closed
  { t: 100, lift: 0, rotY: 0, tilt: 0, ease: "none" },
];

/* ------------------------------------------------------------------ */
/* Copy beats                                                          */
/* ------------------------------------------------------------------ */
export interface TextBeat {
  id: string;
  kicker?: string;
  lines: string[];
  sub?: string;
  align: "center" | "left" | "right";
  start: number;
  peak: number;
  end: number;
  cta?: { label: string; href: string };
}

export const TEXT_BEATS: TextBeat[] = [
  {
    id: "hero",
    kicker: "ASMAR",
    lines: ["COFFEE.", "REFINED."],
    align: "center",
    start: 0,
    peak: 6,
    end: 15,
  },
  {
    id: "notice",
    kicker: "EVERY MORNING",
    lines: ["BEGINS", "WITH INTENTION."],
    align: "left",
    start: 17,
    peak: 24,
    end: 33,
  },
  {
    id: "materials",
    kicker: "CRAFTED FROM",
    lines: ["CERAMIC.", "GLASS.", "WOOD."],
    align: "right",
    start: 35,
    peak: 44,
    end: 51,
  },
  {
    id: "purpose",
    lines: ["DESIGNED", "TO BE KEPT."],
    align: "center",
    start: 53,
    peak: 60,
    end: 68,
  },
  {
    id: "ritual",
    kicker: "ASMAR",
    lines: ["THE RITUAL", "BEGINS HERE."],
    align: "left",
    start: 71,
    peak: 78,
    end: 85,
  },
  {
    id: "final",
    kicker: "ASMAR",
    lines: ["CRAFTED", "FOR RITUAL."],
    sub: "A modern coffee canister inspired by timeless craftsmanship.",
    align: "center",
    start: 88,
    peak: 96,
    end: 100,
    cta: { label: "EXPLORE", href: "#" },
  },
];