"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import { Play, X } from "lucide-react";
import Reveal from "./Reveal";
import { VIDEOS, Video } from "@/data/videos";

export default function VideoEducation() {
  if (VIDEOS.length === 0) return null;

  const featuredVideo = VIDEOS.find((v) => v.featured) || VIDEOS[0];
  const otherVideos = VIDEOS.filter((v) => v.id !== featuredVideo.id);
  const categories = Array.from(new Set(VIDEOS.map((v) => v.category)));
  const showFilter = categories.length > 1;

  const [selectedCategory, setSelectedCategory] = useState("Semua");
  const [activeVideo, setActiveVideo] = useState<Video | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const modalRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const lastFocusedElementRef = useRef<HTMLElement | null>(null);

  const filteredVideos =
    selectedCategory === "Semua"
      ? otherVideos
      : otherVideos.filter((v) => v.category === selectedCategory);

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
    name: featuredVideo.title,
    description: featuredVideo.description,
    thumbnailUrl: featuredVideo.thumbnail,
    uploadDate: "2024-01-01T00:00:00Z", // Static date to avoid hydration mismatch
    duration: featuredVideo.duration,
    ...(featuredVideo.provider === "youtube"
      ? { embedUrl: `https://www.youtube-nocookie.com/embed/${featuredVideo.videoId}` }
      : { contentUrl: featuredVideo.src }),
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} suppressHydrationWarning />
      <section className="video-education" id="edukasi">
        <div className="container">
          <Reveal as="div" className="video-education-header">
            <span className="video-education-badge">EDUKASI</span>
            <h2 className="video-education-title">Pelajari Lebih Lanjut Tentang N3 BAC</h2>
            <p className="video-education-lead">
              Video singkat untuk membantu Anda memahami cara pakai dan manfaat produk.
            </p>
          </Reveal>

          {/* Featured Video */}
          <Reveal as="div" className="featured-video">
            <div className="featured-video-content">
              <VideoCard video={featuredVideo} isFeatured onPlay={() => openModal(featuredVideo)} />
            </div>
          </Reveal>

          {/* Category Filter */}
          {showFilter && (
            <Reveal as="div" className="video-filters">
              <button
                className={`filter-chip ${selectedCategory === "Semua" ? "active" : ""}`}
                onClick={() => setSelectedCategory("Semua")}
              >
                Semua
              </button>
              {categories.map((cat) => (
                <button
                  key={cat}
                  className={`filter-chip ${selectedCategory === cat ? "active" : ""}`}
                  onClick={() => setSelectedCategory(cat)}
                >
                  {cat}
                </button>
              ))}
            </Reveal>
          )}

          {/* Video Grid */}
          <div className="video-grid">
            {filteredVideos.map((video, index) => (
              <Reveal key={video.id} delay={index * 80}>
                <VideoCard
                  video={video}
                  onPlay={() => openModal(video)}
                />
              </Reveal>
            ))}
          </div>

          <p className="video-note">
            Video bersifat edukatif. Baca label dan ikuti petunjuk penggunaan pada kemasan.
          </p>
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

interface VideoCardProps {
  video: Video;
  isFeatured?: boolean;
  onPlay: () => void;
}

function VideoCard({ video, isFeatured, onPlay }: VideoCardProps) {
  const [isLoaded, setIsLoaded] = useState(false);

  return (
    <button
      className={`video-card ${isFeatured ? "featured" : ""}`}
      onClick={onPlay}
      aria-label={`Putar video: ${video.title}`}
    >
      <div className="video-thumbnail">
        <Image
          src={video.thumbnail}
          alt={video.title}
          fill
          className="video-thumbnail-img"
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          loading="lazy"
          onLoad={() => setIsLoaded(true)}
        />
        <div className="video-play-button">
          <Play size={24} fill="#0A5CC4" color="#0A5CC4" />
        </div>
        <span className="video-duration">{video.duration}</span>
      </div>
      <div className="video-info">
        <h3 className="video-title">{video.title}</h3>
        <p className="video-description">{video.description}</p>
      </div>
    </button>
  );
}
