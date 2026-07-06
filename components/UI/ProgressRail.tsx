"use client";

import { useEffect, useRef } from "react";
import type { SceneState } from "@/lib/types";

interface ProgressRailProps {
  state: React.MutableRefObject<SceneState>;
}

export default function ProgressRail({ state }: ProgressRailProps) {
  const dotRef = useRef<HTMLDivElement>(null);
  const smoothed = useRef(0);

  useEffect(() => {
    let raf: number;
    const loop = () => {
      smoothed.current += (state.current.progress - smoothed.current) * 0.09;
      if (dotRef.current) {
        dotRef.current.style.transform = `translate(-50%, ${smoothed.current * 100}%)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  return (
    <div className="fixed right-7 top-1/2 z-30 hidden h-36 w-px -translate-y-1/2 bg-ink/10 md:block">
      <div
        ref={dotRef}
        className="absolute left-1/2 top-0 h-[7px] w-[7px] -translate-x-1/2 rounded-full bg-bronze"
      />
    </div>
  );
}
