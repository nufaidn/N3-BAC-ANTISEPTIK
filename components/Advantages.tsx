import { Activity, Droplets, ShieldCheck, Sparkles, Target, Zap } from "lucide-react";

const CARDS = [
  {
    icon: Zap,
    title: "Antibakteri",
    desc: "Membantu mengurangi bakteri pada area luka.",
  },
  {
    icon: Activity,
    title: "Mendukung Regenerasi Kulit",
    desc: "Membantu menjaga kondisi area luka untuk mendukung pembentukan sel kulit baru.",
  },
  {
    icon: ShieldCheck,
    title: "Mendukung Pemulihan Luka",
    desc: "Membantu menjaga kebersihan luka selama proses pemulihan.",
  },
  {
    icon: Sparkles,
    title: "Lembut pada Jaringan",
    desc: "Dirancang untuk membersihkan luka tanpa mengganggu jaringan kulit secara berlebihan.",
  },
  {
    icon: Target,
    title: "Antimikroba Spektrum Luas",
    desc: "PHMB memiliki aktivitas terhadap berbagai mikroorganisme tertentu, termasuk bakteri dan beberapa jenis jamur.",
  },
  {
    icon: Droplets,
    title: "Mengangkat Kotoran",
    desc: "Mengandung surfaktan yang menghasilkan busa untuk membantu mengangkat kotoran dan mikroorganisme dari area luka, kemudian dibilas.",
  },
];

const SPECS = [
  {
    number: "0,1%",
    icon: null,
    title: "Kandungan PHMB",
    desc: "// TODO: verifikasi dengan label",
  },
  {
    icon: null,
    title: "Varian",
    desc: "60 ml, 100 ml, 300 ml",
  },
  {
    icon: null,
    title: "Produsen",
    desc: "PT Entri Jaya Makmur",
  },
];

export default function Advantages() {
  return (
    <section className="advantages" id="keunggulan">
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          <p className="section-tag">Keunggulan Produk</p>
          <h2 className="section-title">N3 BAC — Keunggulan</h2>
          <p className="section-sub">
            Dirancang untuk membantu membersihkan luka dan mendukung proses pemulihan.
          </p>
        </div>
        <div className="advantages-grid">
          {CARDS.map((card, i) => (
            <div
              className="spec-card"
              key={card.title}
              data-aos="fade-up"
              data-delay={String(i * 100)}
            >
              <span className="spec-icon">
                <card.icon />
              </span>
              <h3>{card.title}</h3>
              <p>{card.desc}</p>
            </div>
          ))}
        </div>
        <div className="spec-cards" data-aos="fade-up" style={{ marginTop: 48 }}>
          {SPECS.map((spec, i) => (
            <div
              className={spec.number != null ? "spec-card spec-card--highlight" : "spec-card"}
              key={spec.title}
              data-aos="fade-up"
              data-delay={String((i + 6) * 100)}
            >
              {spec.number != null && (
                <span className="spec-number">{spec.number}</span>
              )}
              <h3>{spec.title}</h3>
              <p>{spec.desc}</p>
            </div>
          ))}
        </div>
        <p style={{ fontSize: 12, color: "var(--muted)", marginTop: 24, textAlign: "center" }}>
          * Shelf life: 2 tahun {/* TODO: verifikasi */}
        </p>
      </div>
    </section>
  );
}