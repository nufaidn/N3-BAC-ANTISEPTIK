"use client";

import { useRef, useState } from "react";

const WHATSAPP_MESSAGE = encodeURIComponent(
  "Halo, saya ingin memesan N3 BAC Antiseptik Pembersih Luka. Bisa dibantu terkait keterangan harga dan ketersediaan stok nya?"
);
const WHATSAPP_URL = `https://wa.me/6282324764733?text=${WHATSAPP_MESSAGE}`;

export default function Hero() {
  const btnRef = useRef<HTMLAnchorElement>(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (!btnRef.current) return;
    const rect = btnRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    setPosition({ x, y });
  };

  const handleMouseLeave = () => {
    setPosition({ x: 0, y: 0 });
  };

  return (
    <section className="hero" id="home">
      <div className="hero-bg">
        <img
          src="https://res.cloudinary.com/yy5fen2q/image/upload/v1796111115/Gemini_Generated_Image_6xc4ys6xc4ys6xc4_xwpb0m.jpg"
          alt=""
          className="hero-bg-img"
          aria-hidden="true"
          data-aos="fade-in"
          data-aos-duration="1200"
        />
        <div className="hero-overlay" aria-hidden="true" />
      </div>
      <div className="hero-inner">
        <div className="hero-text">
          <div className="mobile-only hero-badge-pill" data-aos="fade-down" data-aos-delay="100">
            <span className="badge-dot"></span>
            N3 BAC · ANTISEPTIK PEMBERSIH LUKA
          </div>
          <p className="hero-eyebrow desktop-only" data-aos="fade-down" data-aos-delay="100">N3 BAC · ANTISEPTIK PEMBERSIH LUKA</p>
          <h1 className="hero-title" data-aos="fade-up" data-aos-delay="200" data-aos-duration="1000">
            <span className="mobile-only">Membantu<br />Membersihkan <span className="title-accent">Luka</span></span>
            <span className="desktop-only">Membantu Membersihkan <span className="title-accent">Luka</span></span>
          </h1>
          <p className="hero-lead" data-aos="fade-up" data-aos-delay="300">
            Antiseptik berbasis PHMB yang membantu mengurangi bakteri dan mendukung proses pemulihan.
          </p>
          <div className="hero-actions" data-aos="fade-up" data-aos-delay="400">
            <a
              ref={btnRef}
              href={WHATSAPP_URL}
              className="btn-hero btn-hero-primary animate-pulse-glow"
              target="_blank"
              rel="noopener"
              onMouseMove={handleMouseMove}
              onMouseLeave={handleMouseLeave}
              style={{
                transform: `translate(${position.x * 0.3}px, ${position.y * 0.3}px)`,
              }}
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" style={{ marginRight: 8 }}>
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
              </svg>
              Pesan via WhatsApp
            </a>
            <a href="#mengenal-phmb" className="btn-hero btn-hero-secondary">
              Pelajari Lebih Lanjut
            </a>
          </div>
          <div className="mobile-only hero-facts" data-aos="fade-up" data-aos-delay="500">
            <div className="fact-item">
              <div className="fact-value">0,1%</div>
              <div className="fact-label">Kandungan PHMB</div>
            </div>
            <div className="fact-item">
              <div className="fact-value">100 ml</div>
              <div className="fact-label">Netto</div>
            </div>
            <div className="fact-item">
              <div className="fact-value">Spray</div>
              <div className="fact-label">Praktis dipakai</div>
            </div>
          </div>
          <p className="hero-info desktop-only" data-aos="fade-up" data-aos-delay="500">
            PHMB 0,1% · Netto 100 ml
          </p>
        </div>
      </div>
    </section>
  );
}