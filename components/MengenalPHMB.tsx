"use client";

import { useEffect, useRef, useState } from "react";
import { Check } from "lucide-react";
import Image from "next/image";

const CHECKS = [
  "Antimikroba spektrum luas dengan aktivitas terhadap mikroorganisme tertentu, termasuk bakteri dan beberapa jenis jamur.",
  "Mengandung surfaktan yang menghasilkan busa untuk membantu mengangkat kotoran dan mikroorganisme dari area luka, lalu dibilas.",
  "Membantu menjaga kebersihan luka untuk mendukung proses pemulihan.",
];

export default function MengenalPHMB() {
  const cardRef = useRef<HTMLDivElement>(null);
  const [hasAnimated, setHasAnimated] = useState(false);

  useEffect(() => {
    const card = cardRef.current;
    if (!card || hasAnimated) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting && !hasAnimated) {
            card.classList.add("animate-in");
            setHasAnimated(true);
          }
        });
      },
      { threshold: 0.2 }
    );

    observer.observe(card);
    return () => observer.disconnect();
  }, [hasAnimated]);

  return (
    <section className="phmb-intro" id="mengenal-phmb">
      <div className="phmb-intro-bg">
        <Image
          src="https://res.cloudinary.com/yy5fen2q/image/upload/v1796110494/Gemini_Generated_Image_pboa5opboa5opboa_jvyhvp.jpg"
          alt=""
          fill
          className="phmb-intro-bg-img"
          style={{ objectFit: "cover", objectPosition: "center right" }}
          priority={false}
          loading="lazy"
          aria-hidden="true"
        />
        <div className="phmb-intro-overlay" aria-hidden="true" />
      </div>
      <div className="container">
        <div className="phmb-intro-inner">
          <div className="phmb-intro-card" ref={cardRef}>
            <p className="phmb-intro-badge animate-reveal">SOLUSI N3 BAC</p>
            <h2 className="phmb-intro-title animate-reveal">Mengenal PHMB</h2>
            <p className="phmb-intro-lead animate-reveal">
              N3 BAC berbasis PHMB (Polyhexamethylene Biguanide), antimikroba spektrum luas yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.
            </p>
            <ul className="phmb-intro-checks animate-reveal">
              {CHECKS.map((text, i) => (
                <li key={text} style={{ animationDelay: `${i * 100}ms` }}>
                  <span className="phmb-intro-check">
                    <Check />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
