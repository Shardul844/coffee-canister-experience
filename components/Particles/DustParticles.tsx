"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

export default function DustParticles() {
  const points = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const pos = new Float32Array(500 * 3);

    for (let i = 0; i < 500; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 2.2;
      pos[i * 3 + 1] = Math.random() * 1.5 - 0.3;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 2.2;
    }

    return pos;
  }, []);

  useFrame((_, delta) => {
    if (!points.current) return;

    points.current.rotation.y += delta * 0.01;
    points.current.position.y += Math.sin(performance.now() * 0.00005) * 0.00003;
  });

  return (
    <points ref={points} frustumCulled={false}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>

      <pointsMaterial
        size={0.008}
        transparent
        opacity={0.18}
        color="#fff6de"
        depthWrite={false}
      />
    </points>
  );
}