"use client";

import { useEffect, useRef } from "react";

/**
 * ScrollProgress
 * GPU-composited top scroll indicator using transform: scaleX(...)
 * and requestAnimationFrame to avoid layout thrashing and React re-renders.
 */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bar = barRef.current;
    if (!bar) return;

    let maxScroll = Math.max(
      1,
      document.documentElement.scrollHeight - window.innerHeight
    );
    let rafId: number | null = null;

    const updateProgress = () => {
      rafId = null;
      const ratio = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    const onScroll = () => {
      if (rafId === null) {
        rafId = window.requestAnimationFrame(updateProgress);
      }
    };

    const onResize = () => {
      maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      onScroll();
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined") {
      resizeObserver = new ResizeObserver(onResize);
      resizeObserver.observe(document.documentElement);
    }

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
      resizeObserver?.disconnect();
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
      }
    };
  }, []);

  return (
    <div
      ref={barRef}
      aria-hidden="true"
      style={{
        position: "fixed",
        top: 0,
        left: 0,
        width: "100%",
        height: "3px",
        background: "linear-gradient(90deg, #0A5CC4, #00B4D8)",
        transformOrigin: "0 50%",
        transform: "scaleX(0)",
        willChange: "transform",
        pointerEvents: "none",
        zIndex: 9999,
      }}
    />
  );
}
