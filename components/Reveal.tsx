"use client";

import { useEffect, useRef, ReactNode, CSSProperties } from "react";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  y?: number;
  as?: "div" | "section" | "article" | "h2" | "h3" | "p" | "span" | "li";
  className?: string;
  threshold?: number;
  rootMargin?: string;
}

export default function Reveal({
  children,
  delay = 0,
  y = 14,
  as: Tag = "div",
  className = "",
  threshold = 0.15,
  rootMargin = "0px 0px -8% 0px",
}: RevealProps) {
  const ref = useRef<HTMLElement>(null);
  const hasRevealed = useRef(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;

    // Check for prefers-reduced-motion
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (prefersReducedMotion) {
      element.style.opacity = "1";
      element.style.transform = "none";
      return;
    }

    // Check for mobile to use smaller y value
    const isMobile = window.innerWidth < 768;
    const translateY = isMobile ? Math.min(10, y) : y;

    // Set transition only (opacity/transform already set via CSS data-reveal)
    element.style.transition = `opacity 450ms cubic-bezier(0.22, 1, 0.36, 1), transform 450ms cubic-bezier(0.22, 1, 0.36, 1)`;
    // Update transform value to match current viewport
    element.style.transform = `translateY(${translateY}px)`;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasRevealed.current) {
            hasRevealed.current = true;

            setTimeout(() => {
              element.style.opacity = "1";
              element.style.transform = "translateY(0)";
              element.style.willChange = "opacity, transform";

              // Remove will-change after animation
              setTimeout(() => {
                element.style.willChange = "auto";
              }, 460);
            }, delay);

            observer.unobserve(element);
          }
        });
      },
      { threshold, rootMargin }
    );

    observer.observe(element);

    return () => {
      observer.disconnect();
    };
  }, [delay, y, threshold, rootMargin]);

  const revealStyle: CSSProperties = {
    opacity: 0,
    transform: `translateY(${y}px)`,
    willChange: 'transform',
  };

  if (Tag === "div") {
    return <div ref={ref as any} className={className} data-reveal style={revealStyle} suppressHydrationWarning>{children}</div>;
  }
  if (Tag === "section") {
    return <section ref={ref as any} className={className} data-reveal style={revealStyle} suppressHydrationWarning>{children}</section>;
  }
  if (Tag === "article") {
    return <article ref={ref as any} className={className} data-reveal style={revealStyle} suppressHydrationWarning>{children}</article>;
  }
  if (Tag === "h2") {
    return <h2 ref={ref as any} className={className} data-reveal style={revealStyle} suppressHydrationWarning>{children}</h2>;
  }
  if (Tag === "h3") {
    return <h3 ref={ref as any} className={className} data-reveal style={revealStyle} suppressHydrationWarning>{children}</h3>;
  }
  if (Tag === "p") {
    return <p ref={ref as any} className={className} data-reveal style={revealStyle} suppressHydrationWarning>{children}</p>;
  }
  if (Tag === "span") {
    return <span ref={ref as any} className={className} data-reveal style={revealStyle} suppressHydrationWarning>{children}</span>;
  }
  if (Tag === "li") {
    return <li ref={ref as any} className={className} data-reveal style={revealStyle} suppressHydrationWarning>{children}</li>;
  }
  return <div ref={ref as any} className={className} data-reveal style={revealStyle} suppressHydrationWarning>{children}</div>;
}
