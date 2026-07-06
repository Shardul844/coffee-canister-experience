"use client";

import { forwardRef, useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

const MODEL_PATH = "/models/canister.glb";

/**
 * Dumb render component: loads the canister geometry and exposes a
 * single group ref. All motion is applied imperatively from
 * <CameraRig>/<Experience> via useFrame — this component owns no
 * animation logic itself.
 */
const Canister = forwardRef<THREE.Group, JSX.IntrinsicElements["group"]>((props, ref) => {
  const { scene, materials } = useGLTF(MODEL_PATH);

  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    // Give the ceramic body a touch more physical realism without
    // needing an HDRI-heavy environment.
    const ceramic = materials["Ceramic_Body"] as THREE.MeshStandardMaterial | undefined;
    if (ceramic) {
      ceramic.roughness = 0.42;
      ceramic.metalness = 0.02;
      ceramic.envMapIntensity = 0.6;
    }
  }, [scene, materials]);

  return (
    <group ref={ref} {...props} dispose={null}>
      <primitive object={scene} />
    </group>
  );
});

Canister.displayName = "Canister";

export default Canister;

useGLTF.preload(MODEL_PATH);
