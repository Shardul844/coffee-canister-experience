"use client";

import { useProgress } from "@react-three/drei";

interface LoaderProps {
  visible: boolean;
}

export default function Loader({ visible }: LoaderProps) {
  const { progress } = useProgress();

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-center bg-canvas transition-opacity duration-700 ease-cinematic ${
        visible ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <span
        className="mb-6 font-sans text-[11px] uppercase text-bark"
        style={{ letterSpacing: "0.5em" }}
      >
        Artisan Coffee Canister
      </span>
      <div className="h-px w-40 overflow-hidden bg-mist">
        <div
          className="h-full bg-bronze transition-[width] duration-300 ease-out"
          style={{ width: `${Math.min(progress, 100)}%` }}
        />
      </div>
    </div>
  );
}
