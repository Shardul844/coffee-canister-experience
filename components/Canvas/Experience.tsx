"use client";

import { useEffect, useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import { PerspectiveCamera, ContactShadows, Environment, OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import Canister from "@/components/Models/Canister";
import Lid from "@/components/Models/Lid";
import { LID_FLOAT_TILT_X, LID_FLOAT_TILT_Z, LID_OPEN_LIFT, LID_REST_Y } from "@/lib/story";
import type { SceneState } from "@/lib/types";
import { createInitialSceneState } from "@/lib/types";
import {
  EffectComposer,
  Bloom,
  Vignette,
} from "@react-three/postprocessing";
import DustParticles from "@/components/Particles/DustParticles";

interface ExperienceProps {
  state: React.MutableRefObject<SceneState>;
}

// Damping rates (higher = snappier catch-up, lower = more trailing
// silkiness). Tuned so motion reads as fluid, not laggy.
const DAMP_CAMERA = 5.2;
const DAMP_BODY = 6.2;
const DAMP_LID = 5.8;

export default function Experience({ state }: ExperienceProps) {
  const cameraRef = useRef<THREE.PerspectiveCamera>(null);
  const canisterRef = useRef<THREE.Group>(null);
  const lidRef = useRef<THREE.Group>(null);
  const lookTarget = useRef(new THREE.Vector3());
  const keyLightRef = useRef<THREE.DirectionalLight>(null);
  const [debug, setDebug] = useState(false);

  // The scroll-scrubbed target values (state.current) are perfectly
  // in sync with scroll position but can still feel mechanical on
  // fast flicks/trackpad jitter. `smoothed` trails those targets with
  // exponential (framerate-independent) damping for a genuinely fluid,
  // premium motion feel -- the same technique used for high-end
  // camera rigs in film/game engines.
  const smoothed = useRef<SceneState>(createInitialSceneState());

  useEffect(() => {
    if (typeof window === "undefined") return;
    setDebug(new URLSearchParams(window.location.search).get("debug") === "1");
  }, []);

  useFrame((three, rawDelta) => {
    const s = state.current;
    const sm = smoothed.current;
    const dt = Math.min(rawDelta, 0.1); // guard against tab-switch spikes
    const damp = THREE.MathUtils.damp;

    // --- smooth camera targets ------------------------------------
    sm.camera.x = damp(sm.camera.x, s.camera.x, DAMP_CAMERA, dt);
    sm.camera.y = damp(sm.camera.y, s.camera.y, DAMP_CAMERA, dt);
    sm.camera.z = damp(sm.camera.z, s.camera.z, DAMP_CAMERA, dt);
    sm.camera.lookX = damp(sm.camera.lookX, s.camera.lookX, DAMP_CAMERA, dt);
    sm.camera.lookY = damp(sm.camera.lookY, s.camera.lookY, DAMP_CAMERA, dt);
    sm.camera.lookZ = damp(sm.camera.lookZ, s.camera.lookZ, DAMP_CAMERA, dt);
    sm.camera.fov = damp(sm.camera.fov, s.camera.fov, DAMP_CAMERA, dt);

    // --- smooth canister body --------------------------------------
    sm.canister.rotX = damp(sm.canister.rotX, s.canister.rotX, DAMP_BODY, dt);
    sm.canister.rotY = damp(sm.canister.rotY, s.canister.rotY, DAMP_BODY, dt);
    sm.canister.rotZ = damp(sm.canister.rotZ, s.canister.rotZ, DAMP_BODY, dt);
    sm.canister.posX = damp(sm.canister.posX, s.canister.posX, DAMP_BODY, dt);
    sm.canister.posY = damp(sm.canister.posY, s.canister.posY, DAMP_BODY, dt);
    sm.canister.posZ = damp(sm.canister.posZ, s.canister.posZ, DAMP_BODY, dt);

    // --- smooth lid ---------------------------------------------
    sm.lid.lift = damp(sm.lid.lift, s.lid.lift, DAMP_LID, dt);
    sm.lid.rotY = damp(sm.lid.rotY, s.lid.rotY, DAMP_LID, dt);
    sm.lid.tilt = damp(sm.lid.tilt, s.lid.tilt, DAMP_LID, dt);

    // --- camera -------------------------------------------------
    const cam = cameraRef.current;
    if (cam && !debug) {
      cam.position.set(sm.camera.x, sm.camera.y, sm.camera.z);
      lookTarget.current.set(sm.camera.lookX, sm.camera.lookY, sm.camera.lookZ);
      cam.lookAt(lookTarget.current);
      if (Math.abs(cam.fov - sm.camera.fov) > 0.001) {
        cam.fov = sm.camera.fov;
        cam.updateProjectionMatrix();
      }
    }

    // --- canister body -------------------------------------------
    const body = canisterRef.current;
    if (body) {
      body.rotation.set(sm.canister.rotX, sm.canister.rotY, sm.canister.rotZ);
      body.position.set(sm.canister.posX, sm.canister.posY, sm.canister.posZ);
    }

    // --- lid: lift / rotate / gentle float / close ----------------
    const lid = lidRef.current;
    if (lid) {
      const t = three.clock.elapsedTime;
      const openness = sm.lid.lift; // 0..1
      const idleFloat = Math.sin(t * 0.9) * 0.006 * openness;
      const idleDrift = Math.cos(t * 0.6) * 0.004 * openness;

      lid.position.y = LID_REST_Y + openness * LID_OPEN_LIFT + idleFloat;
      lid.rotation.y = sm.lid.rotY;
      lid.rotation.x = LID_FLOAT_TILT_X * sm.lid.tilt + idleDrift;
      lid.rotation.z = LID_FLOAT_TILT_Z * sm.lid.tilt;
    }

    // subtle key-light drift keeps the studio setup feeling alive
    if (keyLightRef.current) {
      keyLightRef.current.position.x = 0.6 + Math.sin(three.clock.elapsedTime * 0.05) * 0.05;
    }
  });

  return (
    <>
      <PerspectiveCamera ref={cameraRef} makeDefault fov={32} near={0.01} far={10} position={[0, 0.02, 0.46]} />
      {debug && (
        <OrbitControls
          onChange={(e) => {
            const cam = e?.target?.object as THREE.PerspectiveCamera | undefined;
            if (cam) {
              // eslint-disable-next-line no-console
              console.log(
                `position: [${cam.position.x.toFixed(3)}, ${cam.position.y.toFixed(3)}, ${cam.position.z.toFixed(
                  3
                )}], fov: ${"fov" in cam ? cam.fov : "n/a"}`
              );
            }
          }}
        />
      )}

      {/* Premium warm studio lighting */}

{/* Background */}
<color attach="background" args={["#ECE6DB"]} />

{/* Ambient */}
<ambientLight
  intensity={0.12}
  color="#D8C8B5"
/>

{/* Main Key Light */}
<directionalLight
  ref={keyLightRef}
  position={[1.2, 1.6, 1.1]}
  intensity={2.8}
  color="#FFF2DF"
  castShadow
  shadow-mapSize-width={1024}
  shadow-mapSize-height={1024}
  shadow-camera-near={0.1}
  shadow-camera-far={3}
  shadow-camera-left={-0.5}
  shadow-camera-right={0.5}
  shadow-camera-top={0.5}
  shadow-camera-bottom={-0.5}
  shadow-bias={-0.0002}
/>

{/* Warm Fill */}
<directionalLight
  position={[-1.4, 0.9, 0.7]}
  intensity={0.75}
  color="#F5E3C8"
/>

{/* Cool Rim */}
<directionalLight
  position={[-0.8, 0.4, -1]}
  intensity={0.35}
  color="#E8EEF5"
/>

{/* Front kicker */}
<pointLight
  position={[0, 0.25, 0.65]}
  intensity={0.35}
  color="#FFFFFF"
/>

<Environment
  preset="apartment"
  resolution={256}
  blur={0.5}
/>

<ContactShadows
  position={[0, -0.091, 0]}
  opacity={0.8}
  scale={0.85}
  blur={2}
  far={0.25}
  resolution={512}
  color="#3D2A1D"
/>

<Environment
  preset="apartment"
  resolution={512}
  blur={0.8}
/>

<DustParticles />

<group ref={canisterRef}>
  <Canister />
</group>

<group ref={lidRef} position={[0, LID_REST_Y, 0]}>
  <Lid />
</group>

<ContactShadows
  position={[0, -0.091, 0]}
  opacity={0.55}
  scale={0.75}
  blur={2.8}
  far={0.22}
  resolution={1024}
  color="#4B3422"
/>


    </>
  );
}
