"use client";

import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence, useScroll, useMotionValueEvent } from "framer-motion";
import BookPageContent from "@/components/ebook/BookPageContent";
import CaraPakaiPageContent from "@/components/ebook/CaraPakaiPageContent";
import { usePagination } from "@/components/ebook/usePagination";
import { EDUCATION_CHAPTERS, PRODUCT_IMAGES } from "@/data/educationBook";
import styles from "./EbookEducationDesktop.module.css";

export default function EbookEducationDesktop() {
  const sectionRef = useRef<HTMLElement>(null);
  const [isBookOpened, setIsBookOpened] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  const [currentSpreadIndex, setCurrentSpreadIndex] = useState(0);

  // Flatten all chapters into single array for pagination
  const allPages = EDUCATION_CHAPTERS.flatMap((ch) => ch.pages);
  const spreads = usePagination(allPages);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    setPrefersReducedMotion(mediaQuery.matches);
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener("change", handler);
    return () => mediaQuery.removeEventListener("change", handler);
  }, []);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    if (!isBookOpened || spreads.length === 0) return;

    // Skip scroll-driven animation if prefers-reduced-motion is enabled
    if (prefersReducedMotion) return;

    const nextIndex = Math.min(
      spreads.length - 1,
      Math.max(0, Math.floor(latest * spreads.length))
    );
    if (nextIndex !== currentSpreadIndex) {
      setCurrentSpreadIndex(nextIndex);
    }
  });

  const handleOpenBook = () => {
    if (isBookOpened) return;
    setIsBookOpened(true);
    setCurrentSpreadIndex(0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!isBookOpened && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      handleOpenBook();
    }
  };

  const currentSpread = spreads[currentSpreadIndex];
  const currentPage = allPages[currentSpreadIndex];
  const openDuration = prefersReducedMotion ? 0 : 1.1;

  return (
    <section
      ref={sectionRef}
      className={`${styles.section} ${isBookOpened ? styles.sectionOpened : ""}`}
      style={
        isBookOpened
          ? { height: `${Math.max(2, spreads.length) * 85}vh` }
          : undefined
      }
      id="edukasi"
      aria-label="Edukasi Tentang PHMB"
    >
      <div className={styles.stickyViewport}>
        <div className={styles.container}>
          {/* KOLOM KIRI: Teks (otomatis hide saat buku dibuka) */}
          <motion.div
            className={styles.leftColumn}
            aria-hidden={isBookOpened}
            initial={{ opacity: 1, x: 0 }}
            animate={
              isBookOpened
                ? {
                    opacity: 0,
                    x: -60,
                    pointerEvents: "none",
                    transition: { duration: prefersReducedMotion ? 0 : 0.45, ease: [0.65, 0, 0.35, 1] },
                  }
                : { opacity: 1, x: 0, pointerEvents: "auto" }
            }
          >
            <h1 className={styles.title}>Edukasi Tentang PHMB</h1>
            <p className={styles.description}>
              Panduan ringkas mengenal PHMB, keunggulannya, dan tantangan dalam perawatan luka.
            </p>
            <p className={styles.label}>N3 BAC · PHMB 0,1%</p>
            <p className={styles.hintText}>Klik Buku</p>
          </motion.div>

          {/* KOLOM KANAN: Buku 3D */}
          <div className={styles.rightColumn}>
            {/* Book container 3D */}
            <motion.div
              className={`${styles.bookWrapper} ${isBookOpened ? styles.bookWrapperOpened : ""}`}
              data-testid="book-cover"
              initial={{ x: 0, scale: 1 }}
              animate={
                isBookOpened
                  ? {
                      x: "-25%",
                      scale: 1,
                      transition: {
                        duration: openDuration,
                        ease: [0.65, 0, 0.35, 1],
                      },
                    }
                  : { x: 0, scale: 1 }
              }
            >
              {/* 3D Book */}
              <div className={styles.bookScene}>
                {/* Cover flap */}
                <motion.div
                  className={`${styles.cover} ${isBookOpened ? styles.coverOpened : ""}`}
                  role={!isBookOpened ? "button" : undefined}
                  tabIndex={!isBookOpened ? 0 : undefined}
                  aria-label={!isBookOpened ? "Klik untuk membuka buku edukasi" : undefined}
                  onClick={!isBookOpened ? handleOpenBook : undefined}
                  onKeyDown={!isBookOpened ? handleKeyDown : undefined}
                  initial={{ rotateY: 0 }}
                  animate={{
                    rotateY: isBookOpened ? -180 : 0,
                    transition: {
                      duration: openDuration,
                      ease: [0.65, 0, 0.35, 1],
                    },
                  }}
                >
                  <div className={styles.coverFront}>
                    <div className={styles.coverContent}>
                      <div className={styles.badge}>E-BOOK EDUKASI</div>
                      <div className={styles.coverTitleWrapper}>
                        <div className={styles.coverTitle}>Edukasi Tentang PHMB</div>
                        <div className={styles.coverSubtitle}>Panduan Lengkap Perawatan Luka</div>
                      </div>
                      <div className={styles.coverBrand}>N3 BAC · PHMB 0,1%</div>
                    </div>
                    {!isBookOpened && (
                      <div className={styles.coverHint}>
                        <svg className={styles.hintIcon} viewBox="0 0 24 24" fill="none" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 10h4.764a2 2 0 010 4H2m15-4v6m0 0v4m0-10V4m0 16h2.232a2 2 0 001.791-2.964l-.412-1.179a1 1 0 00-.925-.636h-.762a1 1 0 00-.707.293l-9.172 9.172a1 1 0 00-.293.707v.763a1 1 0 00.636.925l1.179.412A2 2 0 0115 20.232V16" />
                        </svg>
                        <span>Klik buku untuk membuka</span>
                      </div>
                    )}
                  </div>

                  <div className={styles.coverBack} data-testid="page-left">
                    {isBookOpened && currentSpread ? (
                      <AnimatePresence mode="wait">
                        <motion.div
                          key={`left-${currentSpreadIndex}`}
                          className={styles.pageMotionInner}
                          initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: prefersReducedMotion ? 1 : 0 }}
                          transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
                        >
                          {currentSpread.chapterTitle === "Cara Pakai" ? (
                            <CaraPakaiPageContent
                              pageNumber={currentSpread.pageNum * 2 - 1}
                              spreadNum={currentSpread.pageNum}
                              side="left"
                              footerLabel="Cara Pakai"
                            />
                          ) : (
                            <BookPageContent
                              blocks={[...currentSpread.leftBlocks, ...currentSpread.rightBlocks]}
                              fullBlocks={currentPage?.blocks}
                              tag={currentPage?.tag ?? currentSpread.pageTag}
                              title={currentPage?.title ?? currentSpread.chapterTitle}
                              lead={currentPage?.lead ?? ""}
                              pageNumber={currentSpread.pageNum * 2 - 1}
                              spreadNum={currentSpread.pageNum}
                              side="left"
                              footerLabel={currentSpread.chapterTitle}
                            />
                          )}
                        </motion.div>
                      </AnimatePresence>
                    ) : (
                      <div className={styles.placeholder}>Halaman Kiri</div>
                    )}
                  </div>
                </motion.div>

                {/* Halaman kanan (di belakang cover) */}
                {isBookOpened && currentSpread && (
                  <div className={styles.pageRight} data-testid="page-right">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={`right-${currentSpreadIndex}`}
                        className={styles.pageMotionInner}
                        initial={{ opacity: prefersReducedMotion ? 1 : 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: prefersReducedMotion ? 1 : 0 }}
                        transition={{ duration: prefersReducedMotion ? 0 : 0.25 }}
                      >
                        {currentSpread.chapterTitle === "Cara Pakai" ? (
                          <CaraPakaiPageContent
                            pageNumber={currentSpread.pageNum * 2}
                            spreadNum={currentSpread.pageNum}
                            side="right"
                            footerLabel="Cara Pakai"
                          />
                        ) : (
                          <BookPageContent
                            blocks={[]}
                            pageNumber={currentSpread.pageNum * 2}
                            showProductImage={currentSpread.chapterTitle === "Mengapa PHMB" || currentSpread.chapterTitle === "Mengenal PHMB" || currentSpread.chapterTitle === "Tantangan dalam Perawatan Luka"}
                            productVideoSrc={
                              currentSpread.chapterTitle === "Mengapa PHMB"
                                ? "https://res.cloudinary.com/yy5fen2q/video/upload/v1797385742/Spray_bottle_releasing_vb4bvp.mp4"
                                : currentSpread.chapterTitle === "Mengenal PHMB"
                                ? "https://res.cloudinary.com/yy5fen2q/video/upload/v1797299752/MengenalPHMBmp4_lamkb8.mp4"
                                : currentSpread.chapterTitle === "Tantangan dalam Perawatan Luka"
                                ? "https://res.cloudinary.com/yy5fen2q/video/upload/v1797386536/Antiseptic_spray_bottle_qbnwcn.mp4"
                                : undefined
                            }
                            spreadNum={currentSpread.pageNum}
                            side="right"
                            footerLabel={currentSpread.chapterTitle}
                          />
                        )}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
