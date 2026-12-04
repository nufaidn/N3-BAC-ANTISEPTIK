import { AlertTriangle, Clock, Pill, Skull } from "lucide-react";
import Reveal from "./Reveal";

const CHALLENGES = [
  {
    icon: Skull,
    title: "Risiko Infeksi Luka Kronis Tinggi",
    desc: "Luka yang tidak membaik dalam waktu lama lebih mudah terinfeksi karena terbuka dan terpapar mikroorganisme secara terus-menerus.",
  },
  {
    icon: AlertTriangle,
    title: "Beberapa Antiseptik Dapat Menimbulkan Ketidaknyamanan",
    desc: "Beberapa antiseptik dapat menimbulkan ketidaknyamanan pada jaringan sehat dan memerlukan penggunaan yang hati-hati.",
  },
  {
    icon: Clock,
    title: "Proses Pemulihan Luka Memerlukan Waktu",
    desc: "Faktor seperti sirkulasi darah, kondisi luka, atau penyakit penyerta (misalnya diabetes) bisa mempengaruhi proses pemulihan luka.",
  },
  {
    icon: Pill,
    title: "Pemilihan Produk Perawatan Luka",
    desc: "Memilih produk perawatan luka yang sesuai dengan kebutuhan dan kondisi luka penting untuk mendukung proses pemulihan yang optimal.",
  },
];

export default function Challenges() {
  return (
    <section className="challenges" id="tantangan">
      <div className="container">
        <Reveal as="div" className="section-header">
          <p className="section-tag">Masalah Umum</p>
          <h2 className="section-title">
            Tantangan Dalam<br />Perawatan Luka
          </h2>
          <p className="section-sub">
            Perawatan luka yang tepat penting untuk menjaga kebersihan dan mendukung proses pemulihan — berikut hal yang perlu diperhatikan.
          </p>
        </Reveal>
        <div className="challenges-grid">
          {CHALLENGES.map((item, i) => (
            <Reveal as="article" key={item.title} className="challenge-card" delay={i * 80}>
              <div className="challenge-icon">
                <item.icon />
              </div>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}