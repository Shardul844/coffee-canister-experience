"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/dist/ScrollTrigger";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger);
  // Cinematic default: no elastic bounce, everything scrubs 1:1 with intent.
  gsap.defaults({ ease: "power2.inOut" });
}

export { gsap, ScrollTrigger };
