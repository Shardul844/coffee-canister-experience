"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import { gsap, ScrollTrigger } from "@/lib/gsap";

/**
 * Replaces native "jump to it" wheel/touch scrolling with Lenis's
 * inertial smoothing. This is what makes the whole experience feel
 * like it has weight — every downstream GSAP ScrollTrigger tween
 * (camera, canister, lid, copy) inherits the same buttery input.
 *
 * Driven off gsap.ticker (rather than its own requestAnimationFrame
 * loop) so Lenis and every ScrollTrigger-scrubbed tween update on the
 * exact same frame — no beat-frequency jitter between two rAF loops.
 */
export function useSmoothScroll() {
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.1,
      easing: (t: number) => 1 - Math.pow(1 - t, 3), // cubic ease-out
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.15,
    });

    lenis.on("scroll", ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
    };
  }, []);
}
