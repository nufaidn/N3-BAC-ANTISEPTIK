"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Star } from "lucide-react";
import Reveal from "./Reveal";

const TESTIMONIALS = [
  {
    quote:
      'Luka pasca operasi caesar saya terasa nyaman saat perawatannya pakai N3 BAC ini.',
    name: "Siti Rahmawati",
    role: "Ibu Rumah Tangga, Bandung",
    avatar: "S",
    gradient: "linear-gradient(135deg,#0563C1,#00B4D8)",
  },
  {
    quote:
      'Pasien diabetes saya lukanya sulit membaik sebelumnya. Semenjak perawatan lukanya pakai antiseptik ini, progresnya terlihat baik.',
    name: "Budi Santoso",
    role: "Perawat Luka Homecare, Jakarta",
    avatar: "B",
    gradient: "linear-gradient(135deg,#034A94,#0563C1)",
  },
  {
    quote:
      'Keponakan saya kemarin jatuh dari sepeda lumayan parah. Semprot pakai ini malah anteng nggak nangis sama sekali. P3K wajib ada di rumah pokoknya!',
    name: "Agung Pratama",
    role: "Karyawan Swasta, Surabaya",
    avatar: "A",
    gradient: "linear-gradient(135deg,#F05A28,#FF7A45)",
  },
  {
    quote:
      'Suami saya punya luka dekubitus karena bed rest lama. N3 BAC ini membantu menjaga kebersihan luka. Dokternya pun merekomendasikan!',
    name: "Dewi Kusumawati",
    role: "Ibu Rumah Tangga, Yogyakarta",
    avatar: "D",
    gradient: "linear-gradient(135deg,#00B4D8,#48CAE4)",
  },
  {
    quote:
      'Sebagai tenaga medis, saya sangat terkesan dengan N3 BAC. Formula PHMB-nya nyaman digunakan untuk perawatan luka.',
    name: "dr. Rizal Fauzi",
    role: "Dokter Umum, Semarang",
    avatar: "R",
    gradient: "linear-gradient(135deg,#0563C1,#034A94)",
  },
  {
    quote:
      'Saya punya riwayat kulit sensitif, pakai antiseptik biasa langsung terasa tidak nyaman. Pakai N3 BAC ini beda banget, adem. Akhirnya nemu yang pas!',
    name: "Nurul Hidayah",
    role: "Mahasiswi, Malang",
    avatar: "N",
    gradient: "linear-gradient(135deg,#FF7A45,#F05A28)",
  },
  {
    quote:
      'Usaha konveksi saya sering ada kejadian luka kecil-kecil akibat mesin jahit. Sekarang selalu sedia N3 BAC di kotak P3K. Luka terasa bersih dan nyaman saat dirawat.',
    name: "Hendra Wijaya",
    role: "Pengusaha Konveksi, Bandung",
    avatar: "H",
    gradient: "linear-gradient(135deg,#034A94,#00B4D8)",
  },
];

function wrapNegativeOffset(value: number, span: number): number {
  if (span <= 0) return 0;
  let wrapped = value % span;
  if (wrapped > 0) wrapped -= span;
  if (wrapped <= -span) wrapped += span;
  return wrapped;
}

const AUTO_SCROLL_PX_PER_SEC = 48;

export default function Testimonials() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const offsetRef = useRef<number>(0);
  const velocityRef = useRef<number>(0);
  const spanWidthRef = useRef<number>(0);
  const rafRef = useRef<number | null>(null);
  const lastTimeRef = useRef<number | null>(null);

  const isDraggingRef = useRef<boolean>(false);
  const activePointerIdRef = useRef<number | null>(null);
  const dragStartXRef = useRef<number>(0);
  const dragStartYRef = useRef<number>(0);
  const dragLastXRef = useRef<number>(0);
  const dragLastTimeRef = useRef<number>(0);

  const [activeDot, setActiveDot] = useState(0);
  const [isMobile, setIsMobile] = useState(false);
  const [isHovering, setIsHovering] = useState(false);
  const [isVisible, setIsVisible] = useState(true);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  const measureSpan = useCallback(() => {
    const track = trackRef.current;
    if (!track) return 0;
    const firstCard = track.children[0] as HTMLElement | undefined;
    const cloneFirstCard = track.children[TESTIMONIALS.length] as HTMLElement | undefined;
    if (firstCard && cloneFirstCard && cloneFirstCard.offsetLeft > firstCard.offsetLeft) {
      spanWidthRef.current = cloneFirstCard.offsetLeft - firstCard.offsetLeft;
    } else {
      spanWidthRef.current = track.scrollWidth / 2;
    }
    return spanWidthRef.current;
  }, []);

  useEffect(() => {
    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(motionQuery.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    motionQuery.addEventListener("change", onMotionChange);

    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
      measureSpan();
    };
    checkMobile();
    window.addEventListener("resize", checkMobile, { passive: true });
    return () => {
      motionQuery.removeEventListener("change", onMotionChange);
      window.removeEventListener("resize", checkMobile);
    };
  }, [measureSpan]);

  useEffect(() => {
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]) setIsVisible(entries[0].isIntersecting);
      },
      { rootMargin: "120px 0px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    if (isMobile || prefersReducedMotion) {
      track.style.transform = "";
      lastTimeRef.current = null;
      return;
    }

    const span = measureSpan();
    if (span > 0 && offsetRef.current === 0) {
      offsetRef.current = -span * 0.5;
    }

    const tick = (timestamp: number) => {
      if (lastTimeRef.current === null) {
        lastTimeRef.current = timestamp;
      }
      const dt = Math.min(0.05, (timestamp - lastTimeRef.current) / 1000);
      lastTimeRef.current = timestamp;

      const currentSpan = spanWidthRef.current || measureSpan();
      if (currentSpan > 0) {
        if (!isDraggingRef.current) {
          if (Math.abs(velocityRef.current) > 4) {
            offsetRef.current = wrapNegativeOffset(
              offsetRef.current + velocityRef.current * dt,
              currentSpan
            );
            velocityRef.current *= Math.exp(-5.5 * dt);
          } else {
            velocityRef.current = 0;
            if (!isHovering) {
              offsetRef.current = wrapNegativeOffset(
                offsetRef.current + AUTO_SCROLL_PX_PER_SEC * dt,
                currentSpan
              );
            }
          }
        }
        track.style.transform = `translate3d(${offsetRef.current.toFixed(1)}px, 0, 0)`;
      }

      if (isVisible) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    if (isVisible) {
      rafRef.current = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      lastTimeRef.current = null;
    };
  }, [isMobile, isVisible, isHovering, prefersReducedMotion, measureSpan]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (isMobile || prefersReducedMotion || e.button !== 0) return;
    activePointerIdRef.current = e.pointerId;
    isDraggingRef.current = false;
    dragStartXRef.current = e.clientX;
    dragStartYRef.current = e.clientY;
    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = performance.now();
    velocityRef.current = 0;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (
      isMobile ||
      prefersReducedMotion ||
      activePointerIdRef.current !== e.pointerId
    ) {
      return;
    }

    const now = performance.now();
    const dxFromStart = Math.abs(e.clientX - dragStartXRef.current);
    const dyFromStart = Math.abs(e.clientY - dragStartYRef.current);

    if (!isDraggingRef.current) {
      if (dyFromStart > 8 && dyFromStart > dxFromStart) {
        activePointerIdRef.current = null;
        return;
      }
      if (dxFromStart <= 6) return;
      isDraggingRef.current = true;
      wrapperRef.current?.classList.add("testi-carousel-wrapper--dragging");
      e.currentTarget.setPointerCapture?.(e.pointerId);
      dragLastXRef.current = e.clientX;
      dragLastTimeRef.current = now;
      return;
    }

    const dx = e.clientX - dragLastXRef.current;
    const dt = Math.max(0.008, (now - dragLastTimeRef.current) / 1000);
    const currentSpan = spanWidthRef.current || measureSpan();

    if (currentSpan > 0) {
      offsetRef.current = wrapNegativeOffset(offsetRef.current + dx, currentSpan);
    }

    const instantVelocity = Math.max(-1800, Math.min(1800, dx / dt));
    velocityRef.current = velocityRef.current * 0.35 + instantVelocity * 0.65;

    dragLastXRef.current = e.clientX;
    dragLastTimeRef.current = now;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerIdRef.current !== e.pointerId) return;
    const wasDragging = isDraggingRef.current;
    isDraggingRef.current = false;
    activePointerIdRef.current = null;
    if (wasDragging) {
      wrapperRef.current?.classList.remove("testi-carousel-wrapper--dragging");
      if (e.currentTarget.hasPointerCapture?.(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
    }
  };

  // Use scroll event for mobile to detect active card
  useEffect(() => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const handleScrollEvent = () => {
      const card = wrapper.querySelector(".testi-card") as HTMLElement;
      const cardWidth = card?.getBoundingClientRect().width || 280;
      const gap = 16;
      const scrollPos = wrapper.scrollLeft;
      const activeIndex = Math.round(scrollPos / (cardWidth + gap));
      setActiveDot(Math.min(Math.max(activeIndex, 0), TESTIMONIALS.length - 1));
    };

    wrapper.addEventListener("scroll", handleScrollEvent, { passive: true });
    return () => {
      wrapper.removeEventListener("scroll", handleScrollEvent);
    };
  }, []);

  const scrollToDot = (index: number) => {
    const wrapper = wrapperRef.current;
    if (!wrapper) return;

    const card = wrapper.querySelector(".testi-card") as HTMLElement;
    const cardWidth = card?.getBoundingClientRect().width || 280;
    const gap = 16;
    wrapper.scrollTo({
      left: index * (cardWidth + gap),
      behavior: "smooth",
    });
  };

  return (
    <section className="testimonials" id="testimoni" ref={sectionRef}>
      <Reveal as="div" className="testi-section-header">
        <p className="section-tag">Testimoni</p>
        <h2 className="section-title">Apa Kata Konsumen Kami?</h2>
        <p className="section-sub">
          Kisah nyata dari keluarga, tenaga medis, dan homecare tentang
          pengalaman mereka menggunakan N3 BAC.
        </p>
      </Reveal>
      <div
        className="testi-carousel-wrapper"
        id="testiCarouselWrapper"
        ref={wrapperRef}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={endDrag}
        onPointerCancel={endDrag}
      >
        <div
          className="testi-track"
          id="testiTrack"
          ref={trackRef}
        >
          {TESTIMONIALS.map((t, i) => (
            isMobile ? (
              <Reveal
                as="article"
                className="testi-card"
                delay={i * 80}
                key={t.name}
              >
                <div className="testi-stars">
                  <Star />
                  <Star />
                  <Star />
                  <Star />
                  <Star />
                </div>
                <p className="testi-quote">{t.quote}</p>
                <div className="testi-author">
                  <div
                    className="testi-avatar"
                    style={{ background: t.gradient }}
                  >
                    {t.avatar}
                  </div>
                  <div>
                    <h4>{t.name}</h4>
                    <span>{t.role}</span>
                  </div>
                </div>
              </Reveal>
            ) : (
              <article
                className="testi-card"
                key={t.name}
              >
                <div className="testi-stars">
                  <Star />
                  <Star />
                  <Star />
                  <Star />
                  <Star />
                </div>
                <p className="testi-quote">{t.quote}</p>
                <div className="testi-author">
                  <div
                    className="testi-avatar"
                    style={{ background: t.gradient }}
                  >
                    {t.avatar}
                  </div>
                  <div>
                    <h4>{t.name}</h4>
                    <span>{t.role}</span>
                  </div>
                </div>
              </article>
            )
          ))}
          {TESTIMONIALS.map((t) => (
            <article
              className="testi-card testi-card--clone"
              aria-hidden="true"
              key={`${t.name}-clone`}
            >
              <div className="testi-stars">
                <Star />
                <Star />
                <Star />
                <Star />
                <Star />
              </div>
              <p className="testi-quote">{t.quote}</p>
              <div className="testi-author">
                <div
                  className="testi-avatar"
                  style={{ background: t.gradient }}
                >
                  {t.avatar}
                </div>
                <div>
                  <h4>{t.name}</h4>
                  <span>{t.role}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
      <div className="testi-dots">
        {TESTIMONIALS.map((_, i) => (
          <button
            key={i}
            className={`testi-dot ${activeDot === i ? "active" : ""}`}
            onClick={() => scrollToDot(i)}
            aria-label={`Testimoni ${i + 1}`}
          />
        ))}
      </div>
    </section>
  );
}