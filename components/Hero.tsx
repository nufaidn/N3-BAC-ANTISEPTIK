export default function Hero() {
  return (
    <section className="hero" id="home">
      <div className="hero-bg">
        <img
          src="https://res.cloudinary.com/yy5fen2q/image/upload/v1796111115/Gemini_Generated_Image_6xc4ys6xc4ys6xc4_xwpb0m.jpg"
          alt=""
          className="hero-bg-img"
          aria-hidden="true"
        />
      </div>
      <div className="hero-inner">
        <div className="hero-text" data-aos="fade-right">
          <p className="hero-eyebrow">Solusi Modern</p>
          <h1 className="hero-title">
            <span className="title-line">Membantu Membersihkan <span className="title-accent">Luka</span></span>
          </h1>
          <div className="hero-brand">
            <span className="brand-name">
              N3 BAC
              <span className="brand-sub">Antiseptik</span>
            </span>
          </div>
          <p className="hero-lead">
            N3 BAC adalah antiseptik pembersih luka dengan kandungan <strong>PHMB (Polyhexamethylene Biguanide)</strong> yang membantu membersihkan area luka, mengurangi mikroorganisme, dan menjaga kebersihan luka untuk mendukung proses pemulihan.
          </p>
          <div className="hero-actions">
            <a href="#kontak" className="btn-primary">
              Dapatkan Sekarang
            </a>
            <a href="#keunggulan" className="btn-ghost">
              Pelajari Lebih →
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}