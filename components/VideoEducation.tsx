"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Play, X } from "lucide-react";
import Reveal from "./Reveal";
import { VIDEOS, Video } from "@/data/videos";

export default function VideoEducation() {
  if (VIDEOS.length === 0) return null;

  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);

  const openModal = (video: Video) => {
    lastFocusedElementRef.current = document.activeElement as HTMLElement;
    setActiveVideo(video);
    setIsModalOpen(true);
    document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setActiveVideo(null);
    document.body.style.overflow = "";
    lastFocusedElementRef.current?.focus();
  };

  // Focus trap for modal
  useEffect(() => {
    if (!isModalOpen || !modalRef.current) return;

    const modal = modalRef.current;
    const focusableElements = modal.querySelectorAll(
      'button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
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

    modal.addEventListener("keydown", handleKeyDown);
    closeButtonRef.current?.focus();

    return () => {
      modal.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen]);

  // Generate JSON-LD structured data
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "VideoObject",
    name: VIDEOS[0].title,
    description: VIDEOS[0].description,
    thumbnailUrl: VIDEOS[0].thumbnail,
    uploadDate: "2024-01-01T00:00:00Z",
    duration: VIDEOS[0].duration,
    ...(VIDEOS[0].provider === "youtube"
      ? { embedUrl: `https://www.youtube-nocookie.com/embed/${VIDEOS[0].videoId}` }
      : { contentUrl: VIDEOS[0].src }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} suppressHydrationWarning />
      <section className="video-education" id="edukasi">
        <div className="container">
          <Reveal as="div" className="video-education-header">
            <h2 className="video-education-title">Seru-seruan Bareng N3 BAC</h2>
            <p className="video-education-lead">
              Konten seru, BTS, dan momen lucu yang bikin hari kamu lebih cerah.
            </p>
          </Reveal>

          {/* Masonry Grid Layout */}
          <div className="fun-content-grid">
            {VIDEOS.map((video, index) => (
              <Reveal key={video.id} delay={index * 100}>
                <FunCard video={video} onPlay={() => openModal(video)} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Video Modal */}
      {isModalOpen && activeVideo && (
        <div className="video-modal-overlay" onClick={closeModal}>
          <div className="video-modal-content" onClick={(e) => e.stopPropagation()} ref={modalRef} role="dialog" aria-modal="true" aria-labelledby="modal-title">
            <button
              className="video-modal-close"
              onClick={closeModal}
              ref={closeButtonRef}
              aria-label="Tutup video"
            >
              <X size={24} />
            </button>
            <h3 id="modal-title" className="sr-only">{activeVideo.title}</h3>
            <div className="video-modal-player">
              {activeVideo.provider === "youtube" && activeVideo.videoId && (
                <iframe
                  src={`https://www.youtube-nocookie.com/embed/${activeVideo.videoId}?rel=0&modestbranding=1&autoplay=1`}
                  title={activeVideo.title}
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                  className="video-iframe"
                />
              )}
              {activeVideo.provider === "file" && activeVideo.src && (
                <video controls autoPlay className="video-player">
                  <source src={activeVideo.src} type="video/mp4" />
                </video>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

interface FunCardProps {
  video: Video;
  onPlay: () => void;
}

function FunCard({ video, onPlay }: FunCardProps) {
  const sizeClass = video.cardSize || "small";

  return (
    <button
      className={`fun-card fun-card--${sizeClass}`}
      onClick={onPlay}
      aria-label={`Putar video: ${video.title}`}
    >
      <div className="fun-card-thumbnail">
        <Image
          src={video.thumbnail}
          alt={video.title}
          fill
          className="fun-card-img"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          loading="lazy"
        />
        <div className="fun-card-play-overlay">
          <div className="fun-card-play-button">
            <Play size={24} fill="#FFFFFF" color="#FFFFFF" />
          </div>
        </div>
        <span className="fun-card-duration">{video.duration}</span>
        <span className="fun-card-category">{video.category}</span>
      </div>
      <div className="fun-card-content">
        <h3 className="fun-card-title">{video.title}</h3>
        <p className="fun-card-description">{video.description}</p>
      </div>
    </button>
  );
}
