/**
 * The entire 3D scene is driven off these plain, mutable objects.
 * GSAP tweens their numeric fields directly (no React state, no
 * re-renders); Three.js components read them every frame inside
 * useFrame(). This is the standard performant bridge between GSAP
 * ScrollTrigger and react-three-fiber.
 */
export interface CameraState {
  x: number;
  y: number;
  z: number;
  lookX: number;
  lookY: number;
  lookZ: number;
  fov: number;
}

export interface CanisterState {
  rotX: number;
  rotY: number;
  rotZ: number;
  posX: number;
  posY: number;
  posZ: number;
}

export interface LidState {
  lift: number;
  rotY: number;
  tilt: number;
}

export interface SceneState {
  camera: CameraState;
  canister: CanisterState;
  lid: LidState;
  /** 0..1 smoothed overall scroll progress, handy for ambient effects */
  progress: number;
}

export function createInitialSceneState(): SceneState {
  return {
    camera: { x: 0, y: 0.02, z: 0.46, lookX: 0, lookY: 0.02, lookZ: 0, fov: 32 },
    canister: { rotX: 0, rotY: 0, rotZ: 0, posX: 0, posY: 0, posZ: 0 },
    lid: { lift: 0, rotY: 0, tilt: 0 },
    progress: 0,
  };
}
