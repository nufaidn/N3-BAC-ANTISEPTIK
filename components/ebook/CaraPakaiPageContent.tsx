"use client";

import { useEffect, useState, useRef } from "react";
import { Droplets, Check, Maximize2 } from "lucide-react";
import styles from "./CaraPakaiPageContent.module.css";

interface Step {
  id: string;
  icon: typeof Droplets | typeof Check;
  title: string;
  desc: string;
}

const STEPS: Step[] = [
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

// TODO: Verify these texts with official usage instructions on product packaging
// TODO: The lead text "Ikuti tiga langkah sederhana berikut. [Sesuaikan dengan petunjuk penggunaan resmi pada kemasan]" 
//       has placeholder in brackets - remove bracketed text in production after verification

interface CaraPakaiPageContentProps {
  pageNumber?: number;
  spreadNum?: number;
  side?: "left" | "right";
  footerLabel?: string;
}

export default function CaraPakaiPageContent({
  pageNumber,
  spreadNum,
  side,
  footerLabel,
}: CaraPakaiPageContentProps) {
  const [activeStep, setActiveStep] = useState(0);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  const handleStepClick = (index: number) => {
    setActiveStep(index);
  };

  const handleKeyDown = (e: React.KeyboardEvent, index: number) => {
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

  // Left page: step cards
  if (side === "left") {
    return (
      <div className={styles.pageContainer}>
        {/* Header */}
        <div className={styles.header}>
          <span className={styles.tag}>HALAMAN 4 · CARA PAKAI</span>
          <h2 className={styles.title}>Cara Pakai N3 BAC</h2>
          <p className={styles.lead}>
            Ikuti tiga langkah sederhana berikut. Gunakan sesuai kebutuhan dan kondisi luka.
            {/* TODO: Verify these texts with official usage instructions on product packaging */}
          </p>
        </div>

        {/* Step Cards */}
        <div className={styles.stepCards} role="tablist" aria-label="Langkah penggunaan N3 BAC">
          {STEPS.map((step, index) => {
            const Icon = step.icon;
            const isActive = activeStep === index;
            return (
              <button
                key={step.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-controls={`step-video-${index}`}
                className={`${styles.stepCard} ${isActive ? styles.stepCardActive : ""}`}
                onClick={() => handleStepClick(index)}
                onKeyDown={(e) => handleKeyDown(e, index)}
              >
                <div className={styles.stepIcon}>
                  <Icon size={16} />
                </div>
                <div className={styles.stepContent}>
                  <h3 className={styles.stepTitle}>{step.title}</h3>
                  <p className={styles.stepDesc}>{step.desc}</p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer */}
        <div className={`${styles.pageFooter} ${styles.pageFooterLeft}`}>
          {pageNumber !== undefined && <span className={styles.pageNum}>{pageNumber}</span>}
          {footerLabel && <span className={styles.footerLabel}>{footerLabel}</span>}
        </div>
      </div>
    );
  }

  // Right page: video
  const currentStep = STEPS[activeStep];
  return (
    <div className={styles.pageContainer}>
      {/* Video Area */}
      <div className={styles.videoArea}>
        <div className={styles.videoWrapper}>
          <video
            ref={videoRef}
            src="https://res.cloudinary.com/dtsrtikhr/video/upload/v1797476727/Applying_medical_spray_to_arm_efdfaebe_prlixv.mp4"
            autoPlay
            muted
            loop
            playsInline
            className={styles.stepVideo}
            id={`step-video-${activeStep}`}
          />
          <button
            className={styles.fullscreenButton}
            onClick={toggleFullscreen}
            aria-label="Fullscreen video"
          >
            <Maximize2 size={16} />
          </button>
        </div>
      </div>

      {/* Footer */}
      <div className={`${styles.pageFooter} ${styles.pageFooterRight}`}>
        {footerLabel && <span className={styles.footerLabel}>{footerLabel}</span>}
        {pageNumber !== undefined && <span className={styles.pageNum}>{pageNumber}</span>}
      </div>
    </div>
  );
}
