"use client";

import { useEffect } from "react";

export default function SmoothScroll() {
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let rafCb: ((time: number) => void) | null = null;
    let lenisInstance: { raf: (t: number) => void; destroy: () => void } | null = null;
    let gsapRef: { ticker: { add: (fn: (t: number) => void) => void; remove: (fn: (t: number) => void) => void; lagSmoothing: (n: number) => void } } | null = null;
    let cancelled = false;

    Promise.all([import("lenis"), import("gsap"), import("gsap/ScrollTrigger")])
      .then(([lenisMod, gsapMod, stMod]) => {
        if (cancelled) return;
        const Lenis = lenisMod.default;
        const gsap = gsapMod.default;
        const ScrollTrigger = stMod.ScrollTrigger;
        gsap.registerPlugin(ScrollTrigger);

        const lenis = new Lenis({
          duration: 1.05,
          smoothWheel: true,
          anchors: { offset: -84 },
        });
        lenisInstance = lenis;
        gsapRef = gsap;

        lenis.on("scroll", ScrollTrigger.update);
        rafCb = (time: number) => lenis.raf(time * 1000);
        gsap.ticker.add(rafCb);
        gsap.ticker.lagSmoothing(0);
      })
      .catch(() => {
        // Fallback to native smooth scroll
      });

    return () => {
      cancelled = true;
      if (gsapRef && rafCb) gsapRef.ticker.remove(rafCb);
      if (lenisInstance) lenisInstance.destroy();
    };
  }, []);

  return null;
}
