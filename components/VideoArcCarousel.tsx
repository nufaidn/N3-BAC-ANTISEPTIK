"use client";

import { useState, useEffect, useRef, useCallback, useMemo, useLayoutEffect } from "react";
import Image from "next/image";
import { Play } from "lucide-react";
import { Video } from "@/data/videos";

interface VideoArcCarouselProps {
  videos: Video[];
  onPlayVideo: (video: Video) => void;
  onActiveIndexChange?: (index: number) => void;
  onReady?: (isReady: boolean) => void;
  activeIndexRequest?: { index: number; seq: number } | null;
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
 * - Pauses requestAnimationFrame automatically when off-screen (IntersectionObserver)
 * - Caches container width to avoid per-frame layout thrashing
 * - Smooth touch/pointer swipe with inertia & vertical-scroll friendly axis lock
 * - Seamless modular wrap so cards extend past both viewport edges
 * - Center card faces forward at scale 1; edge cards scale down & rotate inward
 * - Respects prefers-reduced-motion (falls back to standard horizontal scroll)
 */
export default function VideoArcCarousel({
  videos,
  onPlayVideo,
  onActiveIndexChange,
  onReady,
  activeIndexRequest,
}: VideoArcCarouselProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const containerWidthRef = useRef<number>(0);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);
  const prevZIndexRef = useRef<number[]>([]);

  // Animation & smooth swipe state
  const offsetRef = useRef<number>(0);
  const targetOffsetRef = useRef<number | null>(null);
  const velocityRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  // Pointer drag tracking
  const isDraggingRef = useRef<boolean>(false);
  const didSwipeRef = useRef<boolean>(false);
  const activePointerIdRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number>(0);
  const dragStartYRef = useRef<number>(0);
  const dragLastXRef = useRef<number>(0);
  const dragLastTimeRef = useRef<number>(0);

  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [viewportMode, setViewportMode] = useState<ViewportMode>("desktop");
  const [centerIndex, setCenterIndex] = useState<number>(0);
  const [mounted, setMounted] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const prevCenterIndexRef = useRef<number>(0);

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

  // Client mount + media queries + cached container width
  useEffect(() => {
    setMounted(true);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) =>
      setPrefersReducedMotion(e.matches);
    motionQuery.addEventListener("change", onMotionChange);

    const updateViewportAndWidth = () => {
      const w = window.innerWidth;
      if (w < 640) setViewportMode("mobile");
      else if (w < 1024) setViewportMode("tablet");
      else setViewportMode("desktop");

      if (containerRef.current) {
        containerWidthRef.current = containerRef.current.clientWidth;
      }
    };

    updateViewportAndWidth();
    window.addEventListener("resize", updateViewportAndWidth, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== "undefined" && containerRef.current) {
      resizeObserver = new ResizeObserver((entries) => {
        for (const entry of entries) {
          containerWidthRef.current = entry.contentRect.width;
        }
      });
      resizeObserver.observe(containerRef.current);
    }

    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("resize", updateViewportAndWidth);
      resizeObserver?.disconnect();
    };
  }, []);

  // Pause rAF loop when carousel is scrolled off-screen to keep page scrolling smooth on mobile
  useEffect(() => {
    const el = rootRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisible(entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px" }
    );

    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Reset offset to 0 on viewport mode change so card 0 starts centered
  useEffect(() => {
    if (!mounted) return;
    offsetRef.current = 0;
    velocityRef.current = 0;
  }, [mounted, viewportMode]);

  // Define applyArcTransforms before useLayoutEffect
  const applyArcTransforms = useCallback(() => {
    const containerWidth =
      containerWidthRef.current || containerRef.current?.clientWidth || 0;
    if (containerWidth === 0 || totalWidth === 0) return;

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
        if (prevZIndexRef.current[i] !== 1) {
          el.style.zIndex = "1";
          prevZIndexRef.current[i] = 1;
        }
        continue;
      }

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

      el.style.transform = `translate3d(${cardLeftX.toFixed(1)}px, ${translateY.toFixed(1)}px, ${translateZ.toFixed(1)}px) rotateY(${rotateY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      el.style.opacity = opacity.toFixed(2);
      if (prevZIndexRef.current[i] !== zIndex) {
        el.style.zIndex = String(zIndex);
        prevZIndexRef.current[i] = zIndex;
      }
    }

    setCenterIndex((prev) => {
      if (prev !== closestIdx) {
        return closestIdx;
      }
      return prev;
    });
  }, [baseVideos.length, cardSpacing, metrics, totalWidth, prefersReducedMotion]);

  // Initialize transforms immediately on mount BEFORE paint (useLayoutEffect runs before browser paints)
  useLayoutEffect(() => {
    if (containerRef.current) {
      containerWidthRef.current = containerRef.current.clientWidth;
    }
    applyArcTransforms();
    setIsReady(true);
    onReady?.(true);
  }, [applyArcTransforms, onReady]);

  // Notify parent when centerIndex changes (after render completes)
  useEffect(() => {
    if (centerIndex !== prevCenterIndexRef.current && onActiveIndexChange) {
      prevCenterIndexRef.current = centerIndex;
      const actualVideoIndex = centerIndex % videos.length;
      onActiveIndexChange(actualVideoIndex);
    }
  }, [centerIndex, videos.length, onActiveIndexChange]);

  const scrollToCardIndex = useCallback(
    (rawTargetIdx: number) => {
      if (totalWidth <= 0 || baseVideos.length === 0) return;
      if (prefersReducedMotion) {
        const el = cardRefs.current[rawTargetIdx];
        el?.scrollIntoView({ behavior: "auto", inline: "center", block: "nearest" });
        return;
      }
      const targetPos = wrapOffset(rawTargetIdx * cardSpacing, totalWidth);
      const currentWrapped = wrapOffset(offsetRef.current, totalWidth);
      let delta = targetPos - currentWrapped;
      if (delta > totalWidth / 2) delta -= totalWidth;
      if (delta < -totalWidth / 2) delta += totalWidth;
      velocityRef.current = 0;
      targetOffsetRef.current = offsetRef.current + delta;
    },
    [baseVideos.length, cardSpacing, prefersReducedMotion, totalWidth]
  );

  // Sync when parent clicks pagination dot
  useEffect(() => {
    if (!activeIndexRequest || videos.length === 0 || baseVideos.length === 0) return;
    const targetMod = ((activeIndexRequest.index % videos.length) + videos.length) % videos.length;
    let bestIdx = targetMod;
    let bestDist = Infinity;
    for (let i = 0; i < baseVideos.length; i++) {
      if (i % videos.length !== targetMod) continue;
      let d = wrapOffset(i * cardSpacing - offsetRef.current, totalWidth);
      if (d >= totalWidth / 2) d -= totalWidth;
      if (Math.abs(d) < bestDist) {
        bestDist = Math.abs(d);
        bestIdx = i;
      }
    }
    scrollToCardIndex(bestIdx);
  }, [activeIndexRequest, videos.length, baseVideos.length, cardSpacing, totalWidth, scrollToCardIndex]);

  // RequestAnimationFrame loop: runs only while visible in viewport
  useEffect(() => {
    if (!mounted) return;

    if (prefersReducedMotion) {
      applyArcTransforms();
      return;
    }

    if (!isVisible) {
      lastTimeRef.current = null;
      return;
    }

    const tick = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }
      const dt = Math.min(0.05, (timestamp - lastTimeRef.current) / 1000);
      lastTimeRef.current = timestamp;

      if (!isDraggingRef.current && totalWidth > 0) {
        if (targetOffsetRef.current !== null) {
          const diff = targetOffsetRef.current - offsetRef.current;
          if (Math.abs(diff) < 0.8) {
            offsetRef.current = wrapOffset(targetOffsetRef.current, totalWidth);
            targetOffsetRef.current = null;
          } else {
            offsetRef.current += diff * Math.min(1, dt * 10);
          }
        } else if (Math.abs(velocityRef.current) > 4) {
          offsetRef.current = wrapOffset(
            offsetRef.current + velocityRef.current * dt,
            totalWidth
          );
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
    isVisible,
    isHovering,
    prefersReducedMotion,
    metrics.speedPxPerSec,
    totalWidth,
    applyArcTransforms,
  ]);

  // Pointer drag / touch swipe handlers with 6px deadzone + vertical-scroll axis lock
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (prefersReducedMotion || e.button !== 0) return;
    activePointerIdRef.current = e.pointerId;
    isDraggingRef.current = false;
    didSwipeRef.current = false;

    dragStartXRef.current = e.clientX;
    dragStartYRef.current = e.clientY;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = performance.now();
    velocityRef.current = 0;
    targetOffsetRef.current = null;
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
    const dyFromStart = Math.abs(e.clientY - dragStartYRef.current);

    if (!isDraggingRef.current) {
      // If user is scrolling vertically, release pointer tracking immediately
      if (dyFromStart > 8 && dyFromStart > dxFromStart) {
        activePointerIdRef.current = null;
        return;
      }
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
      ref={rootRef}
      className={`arc-carousel-root${isReady ? " arc-carousel--ready" : ""}`}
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
    </div>
  );
}
