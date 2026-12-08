"use client";

import { useState, useEffect, useRef, useCallback, useMemo } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { Video } from "@/data/videos";

interface VideoArcCarouselProps {
  videos: Video[];
  onPlayVideo: (video: Video) => void;
}

type ViewportMode = "mobile" | "tablet" | "desktop";

interface CardMetrics {
  cardWidth: number;
  cardHeight: number;
  gap: number;
  maxRotation: number;
  maxDropY: number;
  maxDepthZ: number;
  minScale: number;
  speedPxPerSec: number;
}

function getMetrics(mode: ViewportMode): CardMetrics {
  if (mode === "mobile") {
    return {
      cardWidth: 168,
      cardHeight: 252,
      gap: 14,
      maxRotation: 20,
      maxDropY: 18,
      maxDepthZ: 65,
      minScale: 0.8,
      speedPxPerSec: 34,
    };
  }
  if (mode === "tablet") {
    return {
      cardWidth: 200,
      cardHeight: 300,
      gap: 18,
      maxRotation: 28,
      maxDropY: 22,
      maxDepthZ: 90,
      minScale: 0.82,
      speedPxPerSec: 42,
    };
  }
  return {
    cardWidth: 240,
    cardHeight: 360,
    gap: 22,
    maxRotation: 40,
    maxDropY: 28,
    maxDepthZ: 130,
    minScale: 0.78,
    speedPxPerSec: 48,
  };
}

function wrapOffset(value: number, totalWidth: number): number {
  if (totalWidth <= 0) return 0;
  return ((value % totalWidth) + totalWidth) % totalWidth;
}

/**
 * VideoArcCarousel Component
 *
 * 3D cylindrical arc carousel for portrait videos:
 * - Uses requestAnimationFrame (client-only) for smooth, continuous auto-scroll
 * - Smooth touch/pointer swipe with inertia & deceleration
 * - Seamless modular wrap so cards extend past both viewport edges
 * - Center card faces forward at scale 1; edge cards scale down & rotate inward
 * - Top/bottom edges form a smooth symmetric arc
 * - Pauses on hover/drag
 * - Respects prefers-reduced-motion (falls back to standard horizontal scroll)
 */
export default function VideoArcCarousel({
  videos,
  onPlayVideo,
}: VideoArcCarouselProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Animation & smooth swipe state
  const offsetRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Pointer drag tracking
  const isDraggingRef = useRef<boolean>(false);
  const didSwipeRef = useRef<boolean>(false);
  const activePointerIdRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number>(0);
  const dragLastXRef = useRef<number>(0);
  const dragLastTimeRef = useRef<number>(0);

  const [isHovering, setIsHovering] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [viewportMode, setViewportMode] = useState<ViewportMode>("desktop");
  const [centerIndex, setCenterIndex] = useState<number>(0);
  const [mounted, setMounted] = useState(false);

  // TODO: Ganti duplikasi ini dengan minimal 7 video asli ketika konten video sudah tersedia
  const baseVideos = useMemo(() => {
    if (videos.length === 0) return [];
    const result: Video[] = [];
    while (result.length < 9) {
      result.push(...videos);
    }
    return result;
  }, [videos]);

  const metrics = useMemo(() => getMetrics(viewportMode), [viewportMode]);
  const cardSpacing = metrics.cardWidth + metrics.gap;
  const totalWidth = baseVideos.length * cardSpacing;

  // Client mount + media queries
  useEffect(() => {
    setMounted(true);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    motionQuery.addEventListener("change", onMotionChange);

    const updateViewport = () => {
      const w = window.innerWidth;
      if (w < 640) setViewportMode("mobile");
      else if (w < 1024) setViewportMode("tablet");
      else setViewportMode("desktop");
    };

    updateViewport();
    window.addEventListener("resize", updateViewport);

    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("resize", updateViewport);
    };
  }, []);

  // Reset offset to 0 on viewport mode change so card 0 starts centered
  useEffect(() => {
    if (!mounted) return;
    offsetRef.current = 0;
    velocityRef.current = 0;
  }, [mounted, viewportMode]);

  // Apply 3D arc transforms directly to card DOM nodes for 60fps performance
  const applyArcTransforms = useCallback(() => {
    const container = containerRef.current;
    if (!container || totalWidth === 0) return;

    const containerWidth = container.clientWidth;
    if (containerWidth === 0) return;

    const halfWidth = containerWidth / 2;
    const halfTotal = totalWidth / 2;
    const currentOffset = offsetRef.current;

    let closestIdx = 0;
    let closestDist = Infinity;

    for (let i = 0; i < baseVideos.length; i++) {
      const el = cardRefs.current[i];
      if (!el) continue;

      if (prefersReducedMotion) {
        el.style.transform = "none";
        el.style.opacity = "1";
        el.style.zIndex = "1";
        continue;
      }

      // Modular wrapped distance from viewport center in [-halfTotal, halfTotal)
      let distFromCenter = wrapOffset(i * cardSpacing - currentOffset, totalWidth);
      if (distFromCenter >= halfTotal) {
        distFromCenter -= totalWidth;
      }

      const absDist = Math.abs(distFromCenter);
      if (absDist < closestDist) {
        closestDist = absDist;
        closestIdx = i;
      }

      const norm = Math.max(-1.5, Math.min(1.5, distFromCenter / halfWidth));
      const absNorm = Math.abs(norm);

      const rotateY = -norm * metrics.maxRotation;
      const scale = Math.max(
        metrics.minScale,
        1 - absNorm * (1 - metrics.minScale)
      );
      const translateY =
        norm * norm * metrics.maxDropY - metrics.maxDropY * 0.25;
      const translateZ = -(absNorm * absNorm) * metrics.maxDepthZ;
      const opacity = Math.max(0.55, 1 - absNorm * 0.3);
      const zIndex = Math.round(100 - absNorm * 50);

      const cardLeftX = halfWidth + distFromCenter - metrics.cardWidth / 2;

      el.style.transform = `translate3d(${cardLeftX}px, ${translateY}px, ${translateZ}px) rotateY(${rotateY}deg) scale(${scale})`;
      el.style.opacity = String(opacity);
      el.style.zIndex = String(zIndex);
    }

    setCenterIndex((prev) => (prev !== closestIdx ? closestIdx : prev));
  }, [baseVideos.length, cardSpacing, metrics, totalWidth, prefersReducedMotion]);

  // RequestAnimationFrame loop: smooth auto-scroll + swipe inertia decay
  useEffect(() => {
    if (!mounted) return;

    if (prefersReducedMotion) {
      applyArcTransforms();
      return;
    }

    const tick = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }
      const dt = Math.min(0.05, (timestamp - lastTimeRef.current) / 1000);
      lastTimeRef.current = timestamp;

      if (!isDraggingRef.current && totalWidth > 0) {
        // Apply swipe inertia if user just flicked
        if (Math.abs(velocityRef.current) > 4) {
          offsetRef.current = wrapOffset(
            offsetRef.current + velocityRef.current * dt,
            totalWidth
          );
          // Exponential friction for natural, silky deceleration
          velocityRef.current *= Math.exp(-5.5 * dt);
        } else {
          velocityRef.current = 0;
          if (!isHovering) {
            offsetRef.current = wrapOffset(
              offsetRef.current + metrics.speedPxPerSec * dt,
              totalWidth
            );
          }
        }
      }

      applyArcTransforms();
      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      lastTimeRef.current = null;
    };
  }, [
    mounted,
    isHovering,
    prefersReducedMotion,
    metrics.speedPxPerSec,
    totalWidth,
    applyArcTransforms,
  ]);

  // Pointer drag / touch swipe handlers with 6px deadzone + velocity tracking
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.button !== 0) return;
    activePointerIdRef.current = e.pointerId;
    isDraggingRef.current = false;
    didSwipeRef.current = false;

    dragStartXRef.current = e.clientX;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = performance.now();
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      prefersReducedMotion ||
      activePointerIdRef.current !== e.pointerId ||
      totalWidth === 0
    ) {
      return;
    }

    const now = performance.now();
    const dxFromStart = Math.abs(e.clientX - dragStartXRef.current);

    if (!isDraggingRef.current) {
      if (dxFromStart <= 6) return;
      isDraggingRef.current = true;
      didSwipeRef.current = true;
      containerRef.current?.classList.add("arc-carousel-stage--dragging");
      dragLastXRef.current = e.clientX;
      dragLastTimeRef.current = now;
      return;
    }

    const dx = dragLastXRef.current - e.clientX;
    const dt = Math.max(0.008, (now - dragLastTimeRef.current) / 1000);

    offsetRef.current = wrapOffset(offsetRef.current + dx, totalWidth);

    // Smooth instantaneous velocity estimate (capped for comfortable glide)
    const instantVelocity = Math.max(-1800, Math.min(1800, dx / dt));
    velocityRef.current = velocityRef.current * 0.35 + instantVelocity * 0.65;

    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = now;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) {
      return;
    }
    const wasDragging = isDraggingRef.current;
    isDraggingRef.current = false;
    activePointerIdRef.current = null;
    if (wasDragging) {
      containerRef.current?.classList.remove("arc-carousel-stage--dragging");
      window.setTimeout(() => {
        didSwipeRef.current = false;
      }, 80);
    } else {
      didSwipeRef.current = false;
    }
  };

  const handleCardClick = (video: Video) => {
    if (didSwipeRef.current) return;
    onPlayVideo(video);
  };

  if (videos.length === 0) return null;

  return (
    <div
      className="arc-carousel-root"
      onMouseEnter={() => setIsHovering(true)}
      onMouseLeave={() => setIsHovering(false)}
    >
      <div
        ref={containerRef}
        className={
          prefersReducedMotion
            ? "arc-carousel-stage arc-carousel-stage--reduced"
            : "arc-carousel-stage"
        }
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
        role="region"
        aria-label="Galeri video edukasi N3 BAC"
      >
        <div
          className={
            prefersReducedMotion
              ? "arc-carousel-track arc-carousel-track--reduced"
              : "arc-carousel-track"
          }
        >
          {baseVideos.map((video, index) => {
            const isCenter = !prefersReducedMotion && index === centerIndex;
            return (
              <div
                key={`${video.id}-${index}`}
                ref={(el) => {
                  cardRefs.current[index] = el;
                }}
                className={
                  prefersReducedMotion
                    ? "arc-card-slot arc-card-slot--reduced"
                    : "arc-card-slot"
                }
                style={{
                  width: `${metrics.cardWidth}px`,
                  height: `${metrics.cardHeight}px`,
                }}
              >
                <button
                  type="button"
                  onClick={() => handleCardClick(video)}
                  className={`arc-card${isCenter ? " arc-card--center" : ""}`}
                  aria-label={`Putar video: ${video.title}`}
                >
                  <div className="arc-card-media">
                    <Image
                      src={video.thumbnail}
                      alt={video.title}
                      fill
                      draggable={false}
                      className="arc-card-img"
                      sizes="(max-width: 639px) 168px, (max-width: 1023px) 200px, 240px"
                      loading="lazy"
                    />
                    <div className="arc-card-vignette" aria-hidden="true" />
                    <div className="arc-card-play" aria-hidden="true">
                      <span className="arc-card-play-btn">
                        <Play size={20} fill="#FFFFFF" color="#FFFFFF" />
                      </span>
                    </div>
                  </div>

                  {/* Pill info: visible on center card or on hover */}
                  <div className="arc-card-pill">
                    <span className="arc-card-pill-badge">
                      {video.category}
                    </span>
                    <span className="arc-card-pill-title">{video.title}</span>
                    <span className="arc-card-pill-duration">
                      {video.duration}
                    </span>
                  </div>
                </button>
              </div>
            );
          })}
        </div>
      </div>

      <style jsx>{`
        .arc-carousel-root {
          position: relative;
          width: 100%;
          height: 480px;
          display: flex;
          align-items: center;
          overflow: hidden;
          user-select: none;
        }

        .arc-carousel-stage {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
          perspective: 1200px;
          perspective-origin: 50% 50%;
          touch-action: pan-y;
          cursor: grab;
        }

        .arc-carousel-stage--dragging {
          cursor: grabbing;
        }

        .arc-carousel-stage--reduced {
          overflow-x: auto;
          overflow-y: hidden;
          perspective: none;
          touch-action: auto;
          cursor: auto;
          scrollbar-width: none;
          -ms-overflow-style: none;
        }

        .arc-carousel-stage--reduced::-webkit-scrollbar {
          display: none;
        }

        .arc-carousel-track {
          position: relative;
          width: 100%;
          height: 100%;
          pointer-events: none;
        }

        .arc-carousel-track--reduced {
          display: flex;
          align-items: center;
          gap: 20px;
          padding: 0 24px;
          width: max-content;
          height: 100%;
          pointer-events: auto;
        }

        .arc-card-slot {
          position: absolute;
          top: 50%;
          left: 0;
          margin-top: -180px;
          pointer-events: auto;
          will-change: transform, opacity;
        }

        .arc-card-slot--reduced {
          position: relative;
          top: auto;
          left: auto;
          margin-top: 0;
          flex-shrink: 0;
        }

        .arc-card {
          position: relative;
          width: 100%;
          height: 100%;
          border-radius: 24px;
          overflow: hidden;
          border: none;
          padding: 0;
          background: #0f172a;
          cursor: inherit;
          display: block;
          box-shadow: 0 18px 40px -14px rgba(18, 38, 63, 0.28);
          transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1),
            box-shadow 280ms cubic-bezier(0.22, 1, 0.36, 1);
          will-change: transform;
        }

        .arc-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 24px 48px -12px rgba(5, 99, 193, 0.32);
        }

        .arc-card:focus-visible {
          outline: 2px solid #0563c1;
          outline-offset: 3px;
        }

        .arc-card-media {
          position: relative;
          width: 100%;
          height: 100%;
          overflow: hidden;
        }

        .arc-card :global(.arc-card-img) {
          object-fit: cover;
          transition: transform 450ms cubic-bezier(0.22, 1, 0.36, 1);
        }

        .arc-card:hover :global(.arc-card-img) {
          transform: scale(1.05);
        }

        .arc-card-vignette {
          position: absolute;
          inset: 0;
          background: linear-gradient(
            to top,
            rgba(10, 22, 40, 0.55) 0%,
            rgba(10, 22, 40, 0.08) 45%,
            transparent 100%
          );
          pointer-events: none;
        }

        .arc-card-play {
          position: absolute;
          inset: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          opacity: 0;
          transition: opacity 250ms ease;
          pointer-events: none;
        }

        .arc-card:hover .arc-card-play,
        .arc-card--center .arc-card-play {
          opacity: 1;
        }

        .arc-card-play-btn {
          width: 48px;
          height: 48px;
          border-radius: 50%;
          background: rgba(255, 255, 255, 0.22);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.38);
          display: flex;
          align-items: center;
          justify-content: center;
          box-shadow: 0 8px 24px rgba(0, 0, 0, 0.2);
          transition: transform 250ms ease;
        }

        .arc-card:hover .arc-card-play-btn {
          transform: scale(1.08);
        }

        .arc-card-pill {
          position: absolute;
          left: 12px;
          right: 12px;
          bottom: 12px;
          display: flex;
          align-items: center;
          gap: 6px;
          padding: 7px 10px;
          border-radius: 9999px;
          background: rgba(15, 23, 42, 0.72);
          backdrop-filter: blur(10px);
          border: 1px solid rgba(255, 255, 255, 0.16);
          color: #ffffff;
          opacity: 0;
          transform: translateY(6px);
          transition: opacity 240ms ease, transform 240ms ease;
          pointer-events: none;
        }

        .arc-card:hover .arc-card-pill,
        .arc-card--center .arc-card-pill {
          opacity: 1;
          transform: translateY(0);
        }

        .arc-card-pill-badge {
          flex-shrink: 0;
          font-size: 10px;
          font-weight: 700;
          padding: 2px 7px;
          border-radius: 9999px;
          background: #00b4d8;
          color: #ffffff;
          letter-spacing: 0.02em;
        }

        .arc-card-pill-title {
          flex: 1;
          min-width: 0;
          font-size: 11px;
          font-weight: 600;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
          text-align: left;
        }

        .arc-card-pill-duration {
          flex-shrink: 0;
          font-size: 10px;
          font-weight: 600;
          color: rgba(255, 255, 255, 0.85);
        }

        @media (max-width: 1023px) {
          .arc-carousel-root {
            height: 420px;
          }

          .arc-card-slot {
            margin-top: -150px;
          }
        }

        @media (max-width: 639px) {
          .arc-carousel-root {
            height: 360px;
          }

          .arc-card-slot {
            margin-top: -126px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .arc-card,
          .arc-card :global(.arc-card-img),
          .arc-card-play,
          .arc-card-play-btn,
          .arc-card-pill {
            transition: none;
          }

          .arc-card:hover {
            transform: none;
          }

          .arc-card:hover :global(.arc-card-img) {
            transform: none;
          }

          .arc-card-pill {
            opacity: 1;
            transform: none;
          }
        }
      `}</style>
    </div>
  );
}
