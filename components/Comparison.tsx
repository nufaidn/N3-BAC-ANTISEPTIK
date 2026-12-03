import { Activity, Droplets, ShieldCheck, Sparkles, Target } from "lucide-react";

const CARDS = [
  {
    icon: Target,
    title: "Antimikroba Spektrum Luas",
    desc: "PHMB memiliki aktivitas terhadap berbagai mikroorganisme tertentu, termasuk bakteri dan beberapa jenis jamur.",
  },
  {
    icon: Sparkles,
    title: "Lembut pada Jaringan",
    desc: "Dirancang untuk membersihkan luka tanpa mengganggu jaringan kulit secara berlebihan.",
  },
  {
    icon: Droplets,
    title: "Surfaktan dan Busa Pengangkat Kotoran",
    desc: "Mengandung surfaktan yang menghasilkan busa untuk membantu mengangkat kotoran dan mikroorganisme dari area luka, kemudian dibilas.",
  },
  {
    icon: ShieldCheck,
    title: "Mendukung Kebersihan Luka Selama Pemulihan",
    desc: "Membantu menjaga kebersihan luka untuk mendukung proses pemulihan.",
  },
];

export default function Comparison() {
  return (
    <section className="comparison" id="perbandingan">
      <div className="container">
        <div className="section-header" data-aos="fade-up">
          <p className="section-tag">Perbandingan</p>
          <h2 className="section-title">
            Keunggulan PHMB
          </h2>
          <p className="section-sub">
            PHMB adalah antimikroba yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.
          </p>
        </div>
        <div className="spec-cards" data-aos="fade-up" style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
          gap: 32,
          width: "100%",
        }}>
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
      </div>
    </section>
  );
}