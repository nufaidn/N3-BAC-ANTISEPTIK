"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { X } from "lucide-react";
import { VIDEOS, Video } from "@/data/videos";
import VideoArcCarousel from "@/components/VideoArcCarousel";

/**
 * VideoEducation Component
 *
 * Displays the Edukasi section ("Seru-seruan Bareng N3 BAC") with a 3D arc
 * video carousel and an accessible portrait modal video player.
 */
export default function VideoEducation() {
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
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

  if (VIDEOS.length === 0) return null;

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: VIDEOS[0]?.title,
    description: VIDEOS[0]?.description,
    thumbnailUrl: VIDEOS[0]?.thumbnail,
    uploadDate: "2024-01-01T00:00:00Z",
    duration: VIDEOS[0]?.duration,
    ...(VIDEOS[0]?.provider === "youtube" && VIDEOS[0]?.videoId
      ? { embedUrl: `https://www.youtube-nocookie.com/embed/${VIDEOS[0].videoId}` }
      : VIDEOS[0]?.src
        ? { contentUrl: VIDEOS[0].src }
        : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        suppressHydrationWarning
      />

      <section className="video-education" id="edukasi">
        <div className="video-education-header-wrapper">
          <div className="video-education-header">
            <h2 className="video-education-title">
              Seru-seruan Bareng N3 BAC
            </h2>
            <p className="video-education-lead">
              Konten seru, BTS, dan momen lucu yang bikin hari kamu lebih cerah.
            </p>
          </div>
        </div>

        <VideoArcCarousel videos={VIDEOS} onPlayVideo={openModal} />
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
        }}
        onClick={(e) => e.stopPropagation()}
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
