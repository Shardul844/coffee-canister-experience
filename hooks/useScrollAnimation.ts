"use client";

import { useEffect, useRef } from "react";
import { gsap, ScrollTrigger } from "@/lib/gsap";
import {
  CAMERA_KEYFRAMES,
  CANISTER_KEYFRAMES,
  LID_KEYFRAMES,
  LID_OPEN_ROT_Y,
  TEXT_BEATS,
  TOTAL_PROGRESS,
} from "@/lib/story";
import { createInitialSceneState, SceneState } from "@/lib/types";

interface UseScrollAnimationArgs {
  wrapperRef: React.RefObject<HTMLDivElement>;
  textRefs: React.RefObject<Record<string, HTMLDivElement | null>>;
  ready: boolean;
}

/**
 * Builds ONE master GSAP timeline, scrubbed by a single ScrollTrigger
 * bound to `wrapperRef`. Camera / canister / lid values are written
 * onto a plain mutable object (no React state); the 3D layer consumes
 * that object every frame via useFrame. Copy blocks are tweened
 * directly since their DOM nodes are stable refs.
 */
export function useScrollAnimation({ wrapperRef, textRefs, ready }: UseScrollAnimationArgs) {
  const state = useRef<SceneState>(createInitialSceneState());

  useEffect(() => {
    if (!wrapperRef.current) return;

    const ctx = gsap.context(() => {
      const tl = gsap.timeline({
        defaults: { ease: "power1.inOut" },
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 0.65,
        },
      });

      const s = state.current;

      /* ---------------- camera ---------------- */
      for (let i = 0; i < CAMERA_KEYFRAMES.length - 1; i++) {
        const a = CAMERA_KEYFRAMES[i];
        const b = CAMERA_KEYFRAMES[i + 1];
        const duration = b.t - a.t;
        tl.to(
          s.camera,
          {
            x: b.position[0],
            y: b.position[1],
            z: b.position[2],
            lookX: b.lookAt[0],
            lookY: b.lookAt[1],
            lookZ: b.lookAt[2],
            fov: b.fov,
            duration,
            ease: b.ease,
          },
          a.t
        );
      }

      /* ---------------- canister body ---------------- */
      for (let i = 0; i < CANISTER_KEYFRAMES.length - 1; i++) {
        const a = CANISTER_KEYFRAMES[i];
        const b = CANISTER_KEYFRAMES[i + 1];
        const duration = b.t - a.t;
        tl.to(
          s.canister,
          {
            rotX: b.rotation[0],
            rotY: b.rotation[1],
            rotZ: b.rotation[2],
            posX: b.position[0],
            posY: b.position[1],
            posZ: b.position[2],
            duration,
            ease: b.ease,
          },
          a.t
        );
      }

      /* ---------------- lid ---------------- */
      for (let i = 0; i < LID_KEYFRAMES.length - 1; i++) {
        const a = LID_KEYFRAMES[i];
        const b = LID_KEYFRAMES[i + 1];
        const duration = b.t - a.t;
        tl.to(
          s.lid,
          {
            lift: b.lift,
            rotY: b.rotY * LID_OPEN_ROT_Y,
            tilt: b.tilt,
            duration,
            ease: b.ease,
          },
          a.t
        );
      }

      /* ---------------- overall progress (ambient use) ---------------- */
      tl.to(s, { progress: 1, duration: TOTAL_PROGRESS, ease: "none" }, 0);

      /* ---------------- copy beats ---------------- */
      TEXT_BEATS.forEach((beat) => {
        const el = textRefs.current?.[beat.id];
        if (!el) return;
        const q = gsap.utils.selector(el);
        const lines = q("[data-line]");
        const kicker = q("[data-kicker]");
        const sub = q("[data-sub]");
        const cta = q("[data-cta]");

        gsap.set(el, { autoAlpha: 0 });
        gsap.set(lines, { yPercent: 115, rotate: 0.001 });
        gsap.set(kicker, { autoAlpha: 0, letterSpacing: "0.6em" });
        gsap.set(sub, { autoAlpha: 0, y: 14 });
        gsap.set(cta, { autoAlpha: 0, y: 10 });

        const inStart = beat.start;
        const inEnd = beat.peak;
        const outStart = beat.peak;
        const outEnd = beat.end;

        // Reveal
        tl.to(el, { autoAlpha: 1, duration: 0.001 }, inStart);
        tl.to(
          kicker,
          { autoAlpha: 1, letterSpacing: "0.35em", duration: (inEnd - inStart) * 0.6, ease: "power2.out" },
          inStart
        );
        tl.to(
          lines,
          {
            yPercent: 0,
            duration: inEnd - inStart,
            ease: "power3.out",
            stagger: 0.35,
          },
          inStart
        );
        tl.to(
          sub,
          { autoAlpha: 1, y: 0, duration: (inEnd - inStart) * 0.7, ease: "power2.out" },
          inStart + (inEnd - inStart) * 0.3
        );
        tl.to(
          cta,
          { autoAlpha: 1, y: 0, duration: (inEnd - inStart) * 0.7, ease: "power2.out" },
          inStart + (inEnd - inStart) * 0.4
        );

        // Hold is implicit (no tween between inEnd and outStart when equal)

        // Dismiss — only fade out if this isn't the terminal beat
        if (outEnd < TOTAL_PROGRESS) {
          tl.to(
            lines,
            {
              yPercent: -60,
              duration: outEnd - outStart,
              ease: "power2.in",
              stagger: 0.08,
            },
            outStart
          );
          tl.to(
            el,
            { autoAlpha: 0, duration: outEnd - outStart },
            outStart
          );
        }
      });
    }, wrapperRef);

    return () => ctx.revert();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (ready) {
      // Assets/fonts settled after mount — recalc trigger bounds.
      const id = requestAnimationFrame(() => ScrollTrigger.refresh());
      return () => cancelAnimationFrame(id);
    }
  }, [ready]);

  return state;
}
