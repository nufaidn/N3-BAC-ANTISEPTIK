"use client";

import { useEffect } from "react";

export default function ParallaxEffect() {
  useEffect(() => {
    const handleScroll = () => {
      const scrolled = window.scrollY;
      const heroBg = document.querySelector(".hero-bg-img") as HTMLElement;
      if (heroBg) {
        heroBg.style.transform = `translateY(${scrolled * 0.3}px)`;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return null;
}
