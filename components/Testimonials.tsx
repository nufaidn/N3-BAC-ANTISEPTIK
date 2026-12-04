"use client";

import { useEffect, useRef, useState } from "react";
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

export default function Testimonials() {
  const trackRef = useRef<HTMLDivElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [activeDot, setActiveDot] = useState(0);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 1024);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;

    const removeClones = () => {
      track.querySelectorAll('[aria-hidden="true"]').forEach((el) => el.remove());
    };

    const cloneCards = () => {
      removeClones();
      const originalCards = Array.from(track.children).filter(
        (el) => el.getAttribute("aria-hidden") !== "true"
      );
      originalCards.forEach((card) => {
        const cloned = card.cloneNode(true);
        if (cloned instanceof HTMLElement) {
          cloned.setAttribute("aria-hidden", "true");
        }
        track.appendChild(cloned);
      });
    };

    cloneCards();

    const pause = () => {
      track.style.animationPlayState = "paused";
    };
    const resume = () => {
      track.style.animationPlayState = "running";
    };

    const wrapper = document.getElementById("testiCarouselWrapper");
    if (wrapper) {
      wrapper.addEventListener("mouseenter", pause);
      wrapper.addEventListener("mouseleave", resume);
      wrapper.addEventListener("touchstart", pause, { passive: true });
      wrapper.addEventListener("touchend", resume, { passive: true });
      wrapper.addEventListener("touchcancel", resume, { passive: true });
    }

    return () => {
      removeClones();
      if (wrapper) {
        wrapper.removeEventListener("mouseenter", pause);
        wrapper.removeEventListener("mouseleave", resume);
        wrapper.removeEventListener("touchstart", pause);
        wrapper.removeEventListener("touchend", resume);
        wrapper.removeEventListener("touchcancel", resume);
      }
    };
  }, []);

  // Use scroll event for mobile to detect active card
  useEffect(() => {
    const wrapper = document.getElementById("testiCarouselWrapper");
    if (!wrapper) return;

    const handleScrollEvent = () => {
      const card = wrapper.querySelector('.testi-card') as HTMLElement;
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
    const wrapper = document.getElementById("testiCarouselWrapper");
    if (!wrapper) return;

    const card = wrapper.querySelector('.testi-card') as HTMLElement;
    const cardWidth = card?.getBoundingClientRect().width || 280;
    const gap = 16;
    wrapper.scrollTo({
      left: index * (cardWidth + gap),
      behavior: "smooth",
    });
  };

  return (
    <section className="testimonials" id="testimoni">
      <Reveal as="div" className="testi-section-header">
        <p className="section-tag">Testimoni</p>
        <h2 className="section-title">Apa Kata Konsumen Kami?</h2>
        <p className="section-sub">
          Kisah nyata dari keluarga, tenaga medis, dan homecare tentang
          pengalaman mereka menggunakan N3 BAC.
        </p>
      </Reveal>
      <div className="testi-carousel-wrapper" id="testiCarouselWrapper">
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