"use client";

import { Check } from "lucide-react";
import Image from "next/image";
import Reveal from "./Reveal";

const CHECKS = [
  "Antimikroba spektrum luas dengan aktivitas terhadap mikroorganisme tertentu, termasuk bakteri dan beberapa jenis jamur.",
  "Mengandung surfaktan yang menghasilkan busa untuk membantu mengangkat kotoran dan mikroorganisme dari area luka, lalu dibilas.",
  "Membantu menjaga kebersihan luka untuk mendukung proses pemulihan.",
];

export default function MengenalPHMB() {
  return (
    <section className="phmb-intro" id="mengenal-phmb">
      <div className="phmb-intro-bg">
        <Image
          src="https://res.cloudinary.com/yy5fen2q/image/upload/v1796438325/Semprotan_Antiseptik_N3_Bac_di_Spa_Bersih_ntkjum.png"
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
          <Reveal as="div" className="phmb-intro-card">
            <p className="phmb-intro-badge">SOLUSI N3 BAC</p>
            <h2 className="phmb-intro-title">Mengenal PHMB</h2>
            <p className="phmb-intro-lead">
              N3 BAC berbasis PHMB (Polyhexamethylene Biguanide), antimikroba spektrum luas yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.
            </p>
            <ul className="phmb-intro-checks">
              {CHECKS.map((text, i) => (
                <Reveal as="li" key={text} delay={i * 80}>
                  <span className="phmb-intro-check">
                    <Check />
                  </span>
                  {text}
                </Reveal>
              ))}
            </ul>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
