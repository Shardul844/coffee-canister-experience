"use client";

import { forwardRef, useEffect } from "react";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";

const MODEL_PATH = "/models/lid.glb";

/**
 * The lid ships as two named parts — Glass_Insert and Lid_Frame — but
 * for this narrative they move together as one rigid body, so we just
 * mount the whole scene under a single animatable group.
 */
const Lid = forwardRef<THREE.Group, JSX.IntrinsicElements["group"]>((props, ref) => {
  const { scene, materials } = useGLTF(MODEL_PATH);

  useEffect(() => {
    scene.traverse((child) => {
      if ((child as THREE.Mesh).isMesh) {
        const mesh = child as THREE.Mesh;
        mesh.castShadow = true;
        mesh.receiveShadow = true;
      }
    });

    const glass = materials["Glass"] as THREE.MeshPhysicalMaterial | undefined;
    if (glass) {
      glass.roughness = 0.05;
      glass.transmission = glass.transmission ?? 1;
      glass.thickness = 0.02;
      glass.envMapIntensity = 0.8;
    }

    const frame = materials["Walnut_Frame.001"] as THREE.MeshStandardMaterial | undefined;
    if (frame) {
      frame.roughness = 0.55;
      frame.metalness = 0.0;
      frame.envMapIntensity = 0.5;
    }
  }, [scene, materials]);

  return (
    <group ref={ref} {...props} dispose={null}>
      <primitive object={scene} />
    </group>
  );
});

Lid.displayName = "Lid";

export default Lid;

useGLTF.preload(MODEL_PATH);
