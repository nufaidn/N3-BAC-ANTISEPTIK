import { Droplets, HeartPulse, ShieldCheck, Sparkles } from "lucide-react";

const CARDS = [
  {
    icon: ShieldCheck,
    title: "Antimikroba Spektrum Luas",
    desc: "Membantu mengurangi bakteri dan beberapa jenis jamur pada area luka.",
  },
  {
    icon: Droplets,
    title: "Mengangkat Kotoran",
    desc: "Surfaktan menghasilkan busa yang membantu mengangkat kotoran dari area luka.",
  },
  {
    icon: Sparkles,
    title: "Lembut pada Jaringan",
    desc: "Membersihkan luka tanpa mengganggu jaringan kulit secara berlebihan.",
  },
  {
    icon: HeartPulse,
    title: "Mendukung Pemulihan",
    desc: "Menjaga kebersihan luka dan kondisi area luka selama proses penyembuhan.",
  },
];

const SPECS = [
  {
    label: "Kandungan PHMB",
    value: "0,1%",
  },
  {
    label: "Varian",
    value: "100 ml",
  },
  {
    label: "Produsen",
    value: "PT Entri Jaya Makmur",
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

        <div className="advantages-cards-grid" data-aos="fade-up">
          {CARDS.map((card, i) => (
            <div
              className="advantage-card"
              key={card.title}
              data-aos="fade-up"
              data-aos-delay={String(i * 100)}
            >
              <span className="advantage-icon">
                <card.icon />
              </span>
              <h3 className="advantage-title">{card.title}</h3>
              <p className="advantage-desc">{card.desc}</p>
            </div>
          ))}
        </div>

        <div className="advantages-spec-strip" data-aos="fade-up" data-aos-delay="400">
          {SPECS.map((spec, i) => (
            <div className="spec-item" key={spec.label}>
              <span className="spec-label">{spec.label}</span>
              <span className={`spec-value ${spec.label === "Kandungan PHMB" ? "spec-value--highlight" : ""}`}>
                {spec.value}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}