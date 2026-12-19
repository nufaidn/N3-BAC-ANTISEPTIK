"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { X } from "lucide-react";
import { Caveat } from "next/font/google";
import { VIDEOS, Video } from "@/data/videos";
import VideoArcCarousel from "@/components/VideoArcCarousel";
import Reveal from "@/components/Reveal";

const caveat = Caveat({ subsets: ["latin"], weight: "700" });

interface VideosResponse {
  videos: Video[];
}

/**
 * VideoEducation Component
 *
 * Displays the Edukasi section ("Seru-seruan Bareng N3 BAC") with a 3D arc
 * video carousel and an accessible portrait modal video player.
 */
export default function VideoEducation() {
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0);
  const [navRequest, setNavRequest] = useState<{ index: number; seq: number } | null>(null);
  const [carouselReady, setCarouselReady] = useState(false);
  const [fetchedVideos, setFetchedVideos] = useState<Video[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);

  const openModal = useCallback((video: Video) => {
    lastFocusedElementRef.current = document.activeElement as HTMLElement;
    setActiveVideo(video);
    setIsModalOpen(true);
    document.body.style.overflow = "hidden";
  }, []);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
    setActiveVideo(null);
    document.body.style.overflow = "";
    lastFocusedElementRef.current?.focus();
  }, []);

  useEffect(() => {
    if (carouselReady) return;
    const timer = window.setTimeout(() => {
      setCarouselReady(true);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [carouselReady]);

  // Fetch videos from Cloudinary API
  useEffect(() => {
    const fetchVideos = async () => {
      try {
        const response = await fetch('/api/videos');
        const data: VideosResponse = await response.json();
        if (data.videos && data.videos.length > 0) {
          // Merge: Cloudinary videos (newest first) + static videos
          setFetchedVideos([...data.videos, ...VIDEOS]);
        } else {
          // Fallback to static videos if no uploaded videos
          setFetchedVideos(VIDEOS);
        }
      } catch (error) {
        console.error('Failed to fetch videos:', error);
        // Fallback to static videos on error
        setFetchedVideos(VIDEOS);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVideos();
  }, []);

  useEffect(() => {
    if (!isModalOpen || !modalRef.current) return;

    const modal = modalRef.current;
    const focusableElements = modal.querySelectorAll(
      'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement | undefined;
    const lastElement = focusableElements[focusableElements.length - 1] as
      | HTMLElement
      | undefined;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab" && firstElement && lastElement) {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
      if (e.key === "Escape") {
        closeModal();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen, closeModal]);

  if (isLoading) return null;
  
  const displayVideos = fetchedVideos.length > 0 ? fetchedVideos : VIDEOS;
  
  if (displayVideos.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: displayVideos[0]?.title,
    description: displayVideos[0]?.description,
    thumbnailUrl: displayVideos[0]?.thumbnail,
    uploadDate: "2024-01-01T00:00:00Z",
    duration: displayVideos[0]?.duration,
    ...(displayVideos[0]?.provider === "youtube" && displayVideos[0]?.videoId
      ? { embedUrl: `https://www.youtube-nocookie.com/embed/${displayVideos[0].videoId}` }
      : displayVideos[0]?.src
        ? { contentUrl: displayVideos[0].src }
        : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        suppressHydrationWarning
      />

      <section className="video-education" id="video">
        <div className="video-education-wrapper">
          {/* Decorative background elements */}
          <div className="video-education-bg-blobs">
            <div className="video-education-blob video-education-blob-1" />
            <div className="video-education-blob video-education-blob-2" />
            <div className="video-education-blob video-education-blob-3" />
          </div>

          {/* Header with badge and title */}
          <Reveal as="div" className="video-education-header">
            {/* Badge pill */}
            <div className="video-education-badge">
              <span className="video-education-badge-icon">🎬</span>
              <span className="video-education-badge-text">Edukasi & Behind the Scenes</span>
            </div>

            {/* Title with colored accent */}
            <h2 className="video-education-title">
              Seru-seruan Bareng{" "}
              <span className="video-education-title-accent">N3 BAC</span>
            </h2>

            {/* Decorative handwritten annotation */}
            <div className="video-education-annotation">
              <svg
                width="120"
                height="80"
                viewBox="0 0 120 80"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="video-education-annotation-svg"
                aria-hidden="true"
              >
                {/* Curved arrow */}
                <path
                  d="M 100 20 Q 80 10 60 15 Q 40 20 30 40"
                  stroke="var(--cyan)"
                  strokeWidth="2.5"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {/* Arrow head */}
                <path
                  d="M 30 40 L 25 32 L 28 42 Z"
                  fill="var(--cyan)"
                />
                {/* Handwritten text: "Tonton yuk!" */}
                <text
                  x="45"
                  y="62"
                  fontSize="16"
                  fontFamily={caveat.style.fontFamily}
                  fill="var(--cyan)"
                  textAnchor="middle"
                  opacity="0.9"
                >
                  Tonton yuk!
                </text>
              </svg>
            </div>

            <p className="video-education-lead">
              Konten seru, BTS, dan momen lucu yang bikin hari kamu lebih cerah.
            </p>
          </Reveal>
        </div>

        <div className={`video-education-carousel-wrapper ${carouselReady ? "video-education-carousel-wrapper--ready" : ""}`}>
          <VideoArcCarousel 
            videos={displayVideos} 
            onPlayVideo={openModal}
            onActiveIndexChange={setCurrentVideoIndex}
            onReady={setCarouselReady}
            activeIndexRequest={navRequest}
          />
        </div>

        {/* Pagination dots */}
        <div className="video-education-pagination">
          {displayVideos.map((_, index) => (
            <button
              key={`dot-${index}`}
              className={`video-education-dot ${
                index === currentVideoIndex ? "video-education-dot--active" : ""
              }`}
              onClick={() => {
                setCurrentVideoIndex(index);
                setNavRequest((prev) => ({ index, seq: (prev?.seq ?? 0) + 1 }));
              }}
              aria-label={`Video ${index + 1}`}
              aria-current={index === currentVideoIndex ? "true" : "false"}
              type="button"
            />
          ))}
        </div>

        {/* TikTok link button */}
        <div className="video-education-tiktok-link">
          <a
            href="https://www.tiktok.com/@n3.bac.official?is_from_webapp=1&sender_device=pc"
            target="_blank"
            rel="noopener noreferrer"
            className="video-education-tiktok-button"
          >
            Lihat video lainnya
          </a>
        </div>
      </section>

      {isModalOpen && activeVideo && (
        <VideoModal
          video={activeVideo}
          onClose={closeModal}
          modalRef={modalRef}
          closeButtonRef={closeButtonRef}
        />
      )}
    </>
  );
}

interface VideoModalProps {
  video: Video;
  onClose: () => void;
  modalRef: React.RefObject<HTMLDivElement | null>;
  closeButtonRef: React.RefObject<HTMLButtonElement | null>;
}

/**
 * VideoModal Component
 * Portrait video player in modal with keyboard navigation
 */
function VideoModal({
  video,
  onClose,
  modalRef,
  closeButtonRef,
}: VideoModalProps) {
  const dragStartYRef = useRef<number | null>(null);
  const [dragY, setDragY] = useState(0);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest("button")) return;
    dragStartYRef.current = e.clientY;
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (dragStartYRef.current === null) return;
    const dy = e.clientY - dragStartYRef.current;
    if (dy > 0) setDragY(dy);
  };

  const handlePointerEnd = () => {
    if (dragStartYRef.current === null) return;
    dragStartYRef.current = null;
    if (dragY > 90) {
      setDragY(0);
      onClose();
    } else {
      setDragY(0);
    }
  };

  return (
    <div
      className="video-modal-overlay"
      onClick={onClose}
      role="presentation"
    >
      <div
        className="video-modal-content"
        style={{
          maxHeight: "calc(100vh - 48px)",
          width: "min(480px, calc((100vh - 48px) * 9 / 16))",
          transform: dragY > 0 ? `translateY(${dragY}px)` : undefined,
          transition: dragY > 0 ? "none" : "transform 200ms cubic-bezier(0.22, 1, 0.36, 1)",
        }}
        onClick={(e) => e.stopPropagation()}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerEnd}
        onPointerCancel={handlePointerEnd}
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="video-modal-title"
      >
        <button
          onClick={onClose}
          ref={closeButtonRef}
          className="video-modal-close"
          aria-label="Tutup video"
          type="button"
        >
          <X size={20} color="#12263F" />
        </button>

        <h3 id="video-modal-title" className="sr-only">
          {video.title}
        </h3>

        <div className="video-modal-player">
          {video.provider === "youtube" && video.videoId && (
            <iframe
              src={`https://www.youtube-nocookie.com/embed/${video.videoId}?rel=0&modestbranding=1&autoplay=1`}
              title={video.title}
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
              className="video-iframe"
            />
          )}
          {video.provider === "file" && video.src && (
            <video controls autoPlay className="video-player">
              <source src={video.src} type="video/mp4" />
              Your browser does not support the video tag.
            </video>
          )}
        </div>
      </div>
    </div>
  );
}
