import { Check } from "lucide-react";

const CHECKS = [
  "Antimikroba spektrum luas dengan aktivitas terhadap mikroorganisme tertentu, termasuk bakteri dan beberapa jenis jamur.",
  "Mengandung surfaktan yang menghasilkan busa untuk membantu mengangkat kotoran dan mikroorganisme dari area luka, lalu dibilas.",
  "Membantu menjaga kebersihan luka untuk mendukung proses pemulihan.",
];

export default function Generation() {
  return (
    <section className="generation" id="mengenal-phmb">
      <div className="generation-bg">
        <img
          src="https://res.cloudinary.com/yy5fen2q/image/upload/v1796110494/Gemini_Generated_Image_pboa5opboa5opboa_jvyhvp.jpg"
          alt=""
          className="generation-bg-img"
          aria-hidden="true"
        />
        {/* TODO: ganti dengan background image Mengenal PHMB 21:9 yang sudah di-outpaint */}
      </div>
      <div className="container">
        <div className="generation-inner">
          <div className="generation-text" data-aos="fade-right">
            <div className="generation-card">
              <p className="section-tag">SOLUSI N3 BAC</p>
              <h2 className="section-title">
                Mengenal PHMB
              </h2>
              <p className="section-lead">
                N3 BAC berbasis PHMB (Polyhexamethylene Biguanide), antimikroba spektrum luas yang membantu membersihkan area luka dan menjaga kebersihannya selama proses pemulihan.
              </p>
              <ul className="check-list">
                {CHECKS.map((text) => (
                  <li key={text}>
                    <span className="check">
                      <Check />
                    </span>{text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}