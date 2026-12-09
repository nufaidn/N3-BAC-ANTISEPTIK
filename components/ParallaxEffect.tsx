"use client";

import { useEffect } from "react";

/**
 * ParallaxEffect
 * Smooth rAF-throttled parallax for the hero background image.
 * - Respects prefers-reduced-motion
 * - Only updates while the hero is within the viewport
 * - Uses translate3d for GPU compositing
 */
export default function ParallaxEffect() {
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) return;

    const heroBg = document.querySelector<HTMLElement>(".hero-bg-img");
    if (!heroBg) return;

    let heroLimit = window.innerHeight * 1.2;
    let rafId: number | null = null;

    const updateParallax = () => {
      rafId = null;
      const scrolled = window.scrollY;
      if (scrolled <= heroLimit) {
        const speed = window.innerWidth < 768 ? 0.18 : 0.28;
        heroBg.style.transform = `translate3d(0, ${(scrolled * speed).toFixed(1)}px, 0)`;
      }
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateParallax);
      }
    };

    const onResize = () => {
      heroLimit = window.innerHeight * 1.2;
      onScroll();
    };

    updateParallax();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return null;
}
