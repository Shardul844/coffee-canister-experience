"use client";

import { Canvas } from "@react-three/fiber";
import { Suspense } from "react";
import Experience from "@/components/Canvas/Experience";
import type { SceneState } from "@/lib/types";

interface SceneProps {
  state: React.MutableRefObject<SceneState>;
  onCreated?: () => void;
}

export default function Scene({ state, onCreated }: SceneProps) {
  return (
    <Canvas
      className="!fixed inset-0 h-screen w-screen"
      shadows
      dpr={[1, 2]}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      onCreated={() => onCreated?.()}
    >
      <Suspense fallback={null}>
        <Experience state={state} />
      </Suspense>
    </Canvas>
  );
}
