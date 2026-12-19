"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  BookOpen,
  Check,
  ChevronDown,
  Clock,
  Droplets,
  Pill,
  ShieldCheck,
  Skull,
  Sparkles,
  Target,
  Maximize2,
} from "lucide-react";
import { BOOK_TABS } from "@/data/educationBook";

const PHMB_CHECKS = [
  "Antimikroba spektrum luas dengan aktivitas terhadap mikroorganisme tertentu, termasuk bakteri dan beberapa jenis jamur.",
  "Mengandung surfaktan yang menghasilkan busa untuk membantu mengangkat kotoran dan mikroorganisme dari area luka, lalu dibilas.",
  "Membantu menjaga kebersihan luka untuk mendukung proses pemulihan.",
];

const WHY_PHMB_CARDS = [
  {
    id: "A",
    title: "Antimikroba Spektrum Luas",
    desc: "PHMB memiliki aktivitas terhadap berbagai mikroorganisme tertentu, termasuk bakteri dan beberapa jenis jamur.",
    icon: Target,
  },
  {
    id: "B",
    title: "Lembut pada Jaringan",
    desc: "Dirancang untuk membersihkan luka tanpa mengganggu jaringan kulit secara berlebihan.",
    icon: Sparkles,
  },
  {
    id: "C",
    title: "Menjaga Kebersihan Luka",
    desc: "Membantu menjaga kebersihan luka untuk mendukung proses pemulihan.",
    icon: ShieldCheck,
  },
  {
    id: "D",
    title: "Surfaktan dan Busa Pengangkat Kotoran",
    desc: "Menghasilkan busa yang membantu mengangkat kotoran dan mikroorganisme dari area luka, kemudian dibilas.",
    icon: Droplets,
  },
];

const CHALLENGES = [
  {
    icon: Skull,
    title: "Risiko Infeksi Luka Kronis Tinggi",
    desc: "Luka yang tidak membaik dalam waktu lama lebih mudah terinfeksi karena terbuka dan terpapar mikroorganisme secara terus-menerus.",
  },
  {
    icon: AlertTriangle,
    title: "Beberapa Antiseptik Dapat Menimbulkan Ketidaknyamanan",
    desc: "Beberapa antiseptik dapat menimbulkan ketidaknyamanan pada jaringan sehat dan memerlukan penggunaan yang hati-hati.",
  },
  {
    icon: Clock,
    title: "Proses Pemulihan Luka Memerlukan Waktu",
    desc: "Faktor seperti sirkulasi darah, kondisi luka, atau penyakit penyerta (misalnya diabetes) bisa mempengaruhi proses pemulihan luka.",
  },
  {
    icon: Pill,
    title: "Pemilihan Produk Perawatan Luka",
    desc: "Memilih produk perawatan luka yang sesuai dengan kebutuhan dan kondisi luka penting untuk mendukung proses pemulihan yang optimal.",
  },
];

const CARA_PAKAI_STEPS = [
  {
    id: "step-1",
    icon: Droplets,
    title: "Bersihkan Area Luka",
    desc: "Bersihkan area sekitar luka dari kotoran sebelum perawatan. Pastikan tangan dan alat yang digunakan dalam kondisi bersih.",
  },
  {
    id: "step-2",
    icon: Droplets,
    title: "Semprotkan N3 BAC",
    desc: "Semprotkan secukupnya pada permukaan luka dari jarak yang sesuai. Biarkan bekerja untuk membantu membersihkan area luka.",
  },
  {
    id: "step-3",
    icon: Check,
    title: "Tutup Bila Perlu",
    desc: "Biarkan sejenak, lalu tutup dengan kasa steril sesuai kebutuhan. Ganti perban secara teratur untuk menjaga kebersihan.",
  },
  {
    id: "note-1",
    icon: Check,
    title: "Gunakan Secara Teratur",
    desc: "Gunakan N3 BAC secara teratur sesuai kebutuhan perawatan luka untuk mendukung proses pemulihan yang optimal.",
  },
];

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export default function EbookEducation() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const coverRef = useRef<HTMLDivElement | null>(null);
  const page1Ref = useRef<HTMLElement | null>(null);
  const page2Ref = useRef<HTMLElement | null>(null);
  const page3Ref = useRef<HTMLElement | null>(null);
  const targetProgressRef = useRef(0);
  const smoothProgressRef = useRef(0);
  const [activeStage, setActiveStage] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [activeStep, setActiveStep] = useState(0);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mq.matches);
    const onChange = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) return;

    let rafId: number | null = null;
    let lastTime: number | null = null;

    const readTargetProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const scrollable = el.offsetHeight - window.innerHeight;
      if (scrollable <= 0) {
        targetProgressRef.current = 0;
        return;
      }
      targetProgressRef.current = Math.max(0, Math.min(1, -rect.top / scrollable));
    };

    const tick = (timestamp: number) => {
      if (lastTime === null) lastTime = timestamp;
      const dt = Math.min(0.05, (timestamp - lastTime) / 1000);
      lastTime = timestamp;

      const target = targetProgressRef.current;
      const current = smoothProgressRef.current;
      const diff = target - current;

      const next =
        Math.abs(diff) < 0.0004
          ? target
          : current + diff * (1 - Math.exp(-10 * dt));
      smoothProgressRef.current = next;

      // Smoothly animate each paper sheet (Cover, Page 1, Page 2)
      const applySheetFlip = (el: HTMLElement | null, start: number, span: number) => {
        if (!el) return;
        const raw = Math.max(0, Math.min(1, (next - start) / span));
        const eased = easeInOutCubic(raw);
        const angle = -eased * 175;
        el.style.transform = `rotateY(${angle.toFixed(2)}deg)`;
        const opacity = eased > 0.78 ? Math.max(0, 1 - (eased - 0.78) / 0.22) : 1;
        el.style.opacity = opacity.toFixed(3);
        el.style.pointerEvents = eased > 0.5 ? "none" : "auto";
        // Dynamic paper shadow intensity peaks mid-turn
        const shadowAlpha = Math.sin(eased * Math.PI) * 0.22;
        el.style.setProperty("--sheet-shadow", shadowAlpha.toFixed(3));
      };

      applySheetFlip(coverRef.current, 0.04, 0.30);
      applySheetFlip(page1Ref.current, 0.34, 0.26);
      applySheetFlip(page2Ref.current, 0.60, 0.26);
      applySheetFlip(page3Ref.current, 0.86, 0.14);

      // Single source of truth: use next (smooth progress) for stage calculation
      // This ensures pill (aria-selected), aria-hidden, and visual transform/opacity are all synced
      const targetProgressValues = BOOK_TABS.map(t => t.targetProgress);
      const midpoints = [
        (targetProgressValues[0] + targetProgressValues[1]) / 2,  // 0.195
        (targetProgressValues[1] + targetProgressValues[2]) / 2,  // 0.47
        (targetProgressValues[2] + targetProgressValues[3]) / 2,  // 0.73
        (targetProgressValues[3] + targetProgressValues[4]) / 2,  // 0.93
      ];
      
      const stage = next < midpoints[0] ? 0 
                  : next < midpoints[1] ? 1 
                  : next < midpoints[2] ? 2 
                  : next < midpoints[3] ? 3 
                  : 4;
      setActiveStage(stage);

      if (Math.abs(target - next) >= 0.0004) {
        rafId = window.requestAnimationFrame(tick);
      } else {
        rafId = null;
        lastTime = null;
      }
    };

    const onScroll = () => {
      readTargetProgress();
      if (rafId === null) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    readTargetProgress();
    smoothProgressRef.current = targetProgressRef.current;
    rafId = window.requestAnimationFrame(tick);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });

    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [prefersReducedMotion]);

  const jumpToProgress = (target: number) => {
    const el = sectionRef.current;
    if (!el) return;
    const scrollable = el.offsetHeight - window.innerHeight;
    if (scrollable <= 0) return;
    const sectionTop = el.getBoundingClientRect().top + window.scrollY;
    window.scrollTo({
      top: sectionTop + scrollable * target,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  const handleStepClick = (index: number) => {
    setActiveStep(index);
  };

  const handleStepKeyDown = (e: React.KeyboardEvent, index: number) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleStepClick(index);
    }
  };

  const toggleFullscreen = () => {
    if (!videoRef.current) return;
    if (!document.fullscreenElement) {
      videoRef.current.requestFullscreen().catch((err: unknown) => {
        console.error('Fullscreen error:', err);
      });
    } else {
      document.exitFullscreen();
    }
  };

  return (
    <section
      className={`ebook-section${prefersReducedMotion ? " ebook-section--reduced" : ""}`}
      id="edukasi"
      ref={sectionRef}
      aria-label="Edukasi Tentang PHMB"
    >
      <div className="ebook-sticky">
        <div className="ebook-stage">
          {/* Book wrapper */}
          <div className="ebook-book">
            {/* Spine & page thickness */}
            <div className="ebook-spine" aria-hidden="true" />
            <div className="ebook-page-edges" aria-hidden="true" />

            {/* Front Cover (flips open on scroll) */}
            <div
              ref={coverRef}
              className={`ebook-cover${activeStage > 0 ? " ebook-cover--opened" : ""}`}
              aria-hidden={prefersReducedMotion ? false : activeStage !== 0}
              style={
                prefersReducedMotion
                  ? undefined
                  : {
                      pointerEvents: activeStage > 0 ? "none" : "auto",
                    }
              }
            >
              <div className="ebook-cover-badge">
                <BookOpen size={16} />
                <span>E-BOOK EDUKASI</span>
              </div>
              <h2 className="ebook-cover-title">Edukasi Tentang PHMB</h2>
              <p className="ebook-cover-sub">
                Panduan ringkas mengenal PHMB, keunggulannya, dan tantangan dalam perawatan luka.
              </p>
              <div className="ebook-cover-footer">
                <span className="ebook-cover-brand">N3 BAC · PHMB 0,1%</span>
                <span className="ebook-cover-hint">
                  <span>Scroll ke bawah untuk membuka</span>
                  <ChevronDown size={16} />
                </span>
              </div>
            </div>

            {/* Inner Pages (3D stacked paper sheets) */}
            <div className="ebook-pages">
              {/* Page 1: Mengenal PHMB */}
              <article
                ref={page1Ref}
                className="ebook-page ebook-page--sheet-1"
                aria-hidden={prefersReducedMotion ? false : activeStage !== 1}
              >
                <div className="ebook-page-header">
                  <span className="ebook-page-tag">HALAMAN 1 · SOLUSI N3 BAC</span>
                  <h2 className="ebook-page-title">Mengenal PHMB</h2>
                  <p className="ebook-page-lead">
                    N3 BAC berbasis PHMB (Polyhexamethylene Biguanide), antimikroba spektrum luas yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.
                  </p>
                </div>
                <ul className="ebook-checks">
                  {PHMB_CHECKS.map((text) => (
                    <li key={text}>
                      <span className="ebook-check-icon">
                        <Check size={16} />
                      </span>
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </article>

              {/* Page 2: Mengapa PHMB */}
              <article
                ref={page2Ref}
                className="ebook-page ebook-page--sheet-2"
                aria-hidden={prefersReducedMotion ? false : activeStage !== 2}
              >
                <div className="ebook-page-header">
                  <span className="ebook-page-tag">HALAMAN 2 · KEUNGGULAN</span>
                  <h2 className="ebook-page-title">Mengapa PHMB?</h2>
                  <p className="ebook-page-lead">
                    PHMB (Polyhexamethylene Biguanide) adalah antimikroba spektrum luas yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.
                  </p>
                </div>
                <div className="ebook-cards-grid">
                  {WHY_PHMB_CARDS.map((card) => (
                    <div key={card.id} className="ebook-mini-card">
                      <span className="ebook-mini-icon">
                        <card.icon size={18} />
                      </span>
                      <div>
                        <h3>{card.title}</h3>
                        <p>{card.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              {/* Page 3: Tantangan Dalam Perawatan Luka */}
              <article
                ref={page3Ref}
                className="ebook-page ebook-page--sheet-3"
                aria-hidden={prefersReducedMotion ? false : activeStage !== 3}
              >
                <div className="ebook-page-header">
                  <span className="ebook-page-tag">HALAMAN 3 · MASALAH UMUM</span>
                  <h2 className="ebook-page-title">Tantangan Dalam Perawatan Luka</h2>
                  <p className="ebook-page-lead">
                    Perawatan luka yang tepat penting untuk menjaga kebersihan dan mendukung proses pemulihan — berikut hal yang perlu diperhatikan.
                  </p>
                </div>
                <div className="ebook-cards-grid">
                  {CHALLENGES.map((item) => (
                    <div key={item.title} className="ebook-mini-card ebook-mini-card--warn">
                      <span className="ebook-mini-icon ebook-mini-icon--warn">
                        <item.icon size={18} />
                      </span>
                      <div>
                        <h3>{item.title}</h3>
                        <p>{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </article>

              {/* Page 4: Cara Pakai */}
              <article
                className="ebook-page ebook-page--sheet-4"
                aria-hidden={prefersReducedMotion ? false : activeStage !== 4}
              >
                <div className="ebook-page-header">
                  <span className="ebook-page-tag">HALAMAN 4 · CARA PAKAI</span>
                  <h2 className="ebook-page-title">Cara Pakai N3 BAC</h2>
                  <p className="ebook-page-lead">
                    Ikuti tiga langkah sederhana berikut.
                    {/* TODO: Remove this comment after verifying with official instructions: [Sesuaikan dengan petunjuk penggunaan resmi pada kemasan] */}
                  </p>
                </div>
                <div className="ebook-cards-grid" role="tablist" aria-label="Langkah penggunaan N3 BAC">
                  {CARA_PAKAI_STEPS.map((step, index) => {
                    const Icon = step.icon;
                    const isActive = activeStep === index;
                    return (
                      <button
                        key={step.id}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-controls={`step-video-${index}`}
                        className={`ebook-mini-card ebook-mini-card--step${isActive ? " ebook-mini-card--active" : ""}`}
                        onClick={() => handleStepClick(index)}
                        onKeyDown={(e) => handleStepKeyDown(e, index)}
                      >
                        <span className={`ebook-mini-icon${isActive ? " ebook-mini-icon--active" : ""}`}>
                          <Icon size={18} />
                        </span>
                        <div>
                          <h3>{step.title}</h3>
                          <p>{step.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {/* Video Area */}
                <div className="ebook-video-area">
                  <div className="ebook-video-wrapper">
                    <video
                      ref={videoRef}
                      src="https://res.cloudinary.com/dtsrtikhr/video/upload/v1797476727/Applying_medical_spray_to_arm_efdfaebe_prlixv.mp4"
                      autoPlay
                      muted
                      loop
                      playsInline
                      className="ebook-step-video"
                      id={`step-video-${activeStep}`}
                    />
                    <button
                      className="ebook-fullscreen-button"
                      onClick={toggleFullscreen}
                      aria-label="Fullscreen video"
                    >
                      <Maximize2 size={16} />
                    </button>
                  </div>
                </div>
              </article>
            </div>
          </div>

          {/* Page Navigation Tabs */}
          {!prefersReducedMotion && (
            <div className="ebook-tabs" role="tablist" aria-label="Halaman E-Book Edukasi">
              {BOOK_TABS.map((tab, idx) => (
                <button
                  key={tab.label}
                  type="button"
                  role="tab"
                  aria-selected={activeStage === idx}
                  className={`ebook-tab${activeStage === idx ? " ebook-tab--active" : ""}`}
                  onClick={() => jumpToProgress(tab.targetProgress)}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
