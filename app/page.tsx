"use client";

import { useCallback, useRef, useState } from "react";
import { useProgress } from "@react-three/drei";
import Scene from "@/components/Canvas/Scene";
import StoryCopy from "@/components/UI/StoryCopy";
import Loader from "@/components/UI/Loader";
import ProgressRail from "@/components/UI/ProgressRail";
import ScrollHint from "@/components/UI/ScrollHint";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useSmoothScroll } from "@/hooks/useSmoothScroll";
import { SCROLL_LENGTH_VH } from "@/lib/story";
import Image from "next/image";

export default function Home() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const textRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const { progress } = useProgress();
  const [canvasReady, setCanvasReady] = useState(false);

  const ready = progress >= 100 && canvasReady;
  useSmoothScroll();
  const state = useScrollAnimation({ wrapperRef, textRefs, ready });

  const registerRef = useCallback(
    (id: string) => (el: HTMLDivElement | null) => {
      textRefs.current[id] = el;
    },
    []
  );

  return (
    <>
      <Loader visible={!ready} />

      {/* Fixed 3D layer + typography sit on top of a tall scroll spacer */}
      <Scene state={state} onCreated={() => setCanvasReady(true)} />
      <StoryCopy registerRef={registerRef} />
      <ProgressRail state={state} />
      <ScrollHint state={state} />

      <header className="pointer-events-none fixed inset-x-0 top-7 z-30 flex items-center justify-between px-7">

  <span
    className="font-sans text-[11px] uppercase text-ink/70"
    style={{ letterSpacing: "0.3em" }}
  >
    CANISTER NO. 01
  </span>

  <img
  src="/logo/AsmarLogo.svg"
  alt="ASMAR"
  width={72}
  height={72}
  style={{
    objectFit: "contain",
    opacity: 0.92,
  }}
/>

</header>

      <div ref={wrapperRef} style={{ height: `${SCROLL_LENGTH_VH}vh` }} className="relative w-full" />
    </>
  );
}
