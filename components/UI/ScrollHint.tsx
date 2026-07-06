"use client";

import { useEffect, useRef } from "react";
import type { SceneState } from "@/lib/types";

interface ScrollHintProps {
  state: React.MutableRefObject<SceneState>;
}

export default function ScrollHint({ state }: ScrollHintProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let raf: number;
    const loop = () => {
      if (ref.current) {
        const p = state.current.progress;
        const opacity = Math.max(0, 1 - p * 22);
        ref.current.style.opacity = String(opacity);
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(raf);
  }, [state]);

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed bottom-8 left-1/2 z-30 flex -translate-x-1/2 flex-col items-center gap-3"
    >
      <span className="font-sans text-[10px] uppercase text-ink/50" style={{ letterSpacing: "0.4em" }}>
        Scroll
      </span>
      <div className="h-10 w-px bg-ink/25">
        <div className="h-3 w-px animate-[scrollhint_1.8s_ease-in-out_infinite] bg-bronze" />
      </div>
    </div>
  );
}
