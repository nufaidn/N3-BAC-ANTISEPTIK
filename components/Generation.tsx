import { Droplets, ShieldCheck, Sparkles, Target } from "lucide-react";

const CARDS = [
  {
    id: "A",
    title: "Antimikroba Spektrum Luas",
    desc: "PHMB memiliki aktivitas terhadap berbagai mikroorganisme tertentu, termasuk bakteri dan beberapa jenis jamur.",
    icon: Target,
    variant: "primary",
  },
  {
    id: "B",
    title: "Lembut pada Jaringan",
    desc: "Dirancang untuk membersihkan luka tanpa mengganggu jaringan kulit secara berlebihan.",
    icon: Sparkles,
    variant: "secondary",
  },
  {
    id: "C",
    title: "Menjaga Kebersihan Luka",
    desc: "Membantu menjaga kebersihan luka untuk mendukung proses pemulihan.",
    icon: ShieldCheck,
    variant: "secondary",
  },
  {
    id: "D",
    title: "Surfaktan dan Busa Pengangkat Kotoran",
    desc: "Menghasilkan busa yang membantu mengangkat kotoran dan mikroorganisme dari area luka, kemudian dibilas.",
    icon: Droplets,
    variant: "wide",
  },
];

export default function Generation() {
  return (
    <section className="phmb-section" id="mengapa-phmb">
      <div className="container">
        <div className="phmb-header" data-aos="fade-up">
          <p className="phmb-badge">KEUNGGULAN</p>
          <h2 className="phmb-title">Mengapa PHMB?</h2>
          <p className="phmb-subtitle">
            PHMB (Polyhexamethylene Biguanide) adalah antimikroba spektrum luas yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.
          </p>
        </div>

        <div className="phmb-grid">
          {CARDS.map((card) => (
            <div
              key={card.id}
              className={`phmb-card phmb-card--${card.variant}`}
              data-aos="fade-up"
              data-aos-delay={card.id === "A" ? "0" : card.id === "B" ? "150" : card.id === "C" ? "300" : "450"}
              data-aos-duration="900"
            >
              {card.variant === "primary" && (
                <>
                  <svg
                    className="phmb-decoration animate-rotate"
                    aria-hidden="true"
                    viewBox="0 0 360 360"
                    fill="none"
                  >
                    <circle cx="180" cy="180" r="170" stroke="white" strokeWidth="2" opacity="0.18" />
                    <circle cx="180" cy="180" r="125" stroke="white" strokeWidth="2" opacity="0.26" />
                    <circle cx="180" cy="180" r="80" stroke="white" strokeWidth="2" opacity="0.36" />
                    <circle cx="180" cy="180" r="36" fill="white" opacity="0.22" />
                  </svg>
                  <span className="phmb-icon phmb-icon--primary animate-float">
                    <card.icon />
                  </span>
                </>
              )}

              {card.variant === "secondary" && (
                <span className="phmb-icon phmb-icon--secondary">
                  <card.icon />
                </span>
              )}

              {card.variant === "wide" && (
                <>
                  <span className="phmb-icon phmb-icon--wide">
                    <card.icon />
                  </span>
                  <svg
                    className="phmb-bubbles"
                    aria-hidden="true"
                    viewBox="0 0 200 140"
                    fill="none"
                  >
                    <circle cx="150" cy="90" r="46" fill="#E6F3FC" stroke="#9FD0F0" strokeWidth="1" />
                    <circle cx="96" cy="108" r="28" fill="#D3E8F6" stroke="#9FD0F0" strokeWidth="1" />
                    <circle cx="170" cy="30" r="20" fill="#D3E8F6" />
                    <circle cx="60" cy="60" r="14" fill="#E6F3FC" />
                    <circle cx="118" cy="36" r="10" fill="#E6F3FC" />
                  </svg>
                </>
              )}

              <div className="phmb-content">
                <h3 className="phmb-card-title">{card.title}</h3>
                <p className="phmb-card-desc">{card.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}