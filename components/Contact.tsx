"use client";

import { useState } from "react";
import { X } from "lucide-react";
import Reveal from "./Reveal";

const WHATSAPP_MESSAGE = encodeURIComponent(
  "Halo, saya ingin memesan N3 BAC Antiseptik Pembersih Luka."
);
const WHATSAPP_URL = `https://wa.me/6282324764733?text=${WHATSAPP_MESSAGE}`;
const SHOPEE_URL =
  "https://shopee.co.id/Pembersih-Luka-Antiseptik-N3-BAC-ENTRI-i.25320656.51059982902";
const TOKOPEDIA_URL = "https://vt.tokopedia.com/t/ZS96tu4dADshb-PYTwJ/";

const MARKETPLACES = [
  {
    href: SHOPEE_URL,
    label: "Belanja di Shopee",
    icon: (
      <img src="https://cdn.simpleicons.org/shopee/white" alt="Shopee" width="18" height="18" />
    ),
  },
  {
    href: TOKOPEDIA_URL,
    label: "Belanja di Tokopedia",
    icon: <img src="/img/logo-tokopedia.png" alt="Tokopedia" className="mkt-img-tokopedia" />,
  },
  {
    href: TOKOPEDIA_URL,
    label: "Belanja di TikTok Shop",
    icon: <img src="https://cdn.simpleicons.org/tiktok/white" alt="TikTok" width="18" height="18" />,
  },
];

const PRODUCT_IMAGE = "https://res.cloudinary.com/yy5fen2q/image/upload/v1796176605/Gemini_Generated_Image_740oad740oad740o_n1af2q.jpg";

export default function Contact() {
  const [isModalOpen, setIsModalOpen] = useState(false);

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
    <section className="contact" id="kontak">
      <div className="container">
        <Reveal as="div" className="contact-inner">
          <div className="contact-info">
            <p className="section-tag light">Order Sekarang</p>
            <h2>
              Siap Memesan<br />N3 BAC?
            </h2>
            <p className="contact-lead">
              Pesan N3 BAC untuk membantu membersihkan luka. Konsultasikan kebutuhan Anda dengan tim kami.
            </p>
            <div className="cta-buttons">
              <a
                href={WHATSAPP_URL}
                className="btn-primary btn-large"
                target="_blank"
                rel="noopener"
              >
                <img
                  src="https://cdn.simpleicons.org/whatsapp/white"
                  alt="WA"
                  height="20"
                  style={{ verticalAlign: "middle", marginRight: 8 }}
                />
                Pesan via WhatsApp
              </a>
              <div className="marketplace-row">
                <span>Atau belanja di</span>
                <div className="marketplace-links">
                  {MARKETPLACES.map((m) => (
                    <a
                      href={m.href}
                      className="marketplace-link"
                      target="_blank"
                      rel="noopener"
                      aria-label={m.label}
                      key={m.label}
                    >
                      <span className="mkt-icon">{m.icon}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>
          <div className="contact-cta">
            <button
              onClick={openModal}
              className="contact-product-btn"
              aria-label="Perbesar gambar produk"
            >
              <img src={PRODUCT_IMAGE} alt="N3 BAC 100ml" className="contact-product" />
            </button>
            <p className="contact-note">Varian 100 ml</p>
          </div>
        </Reveal>
      </div>

      {isModalOpen && (
        <div className="image-modal-overlay" onClick={closeModal}>
          <div className="image-modal-content" onClick={(e) => e.stopPropagation()}>
            <button
              className="image-modal-close"
              onClick={closeModal}
              aria-label="Tutup"
            >
              <X />
            </button>
            <img
              src={PRODUCT_IMAGE}
              alt="N3 BAC 100ml"
              className="image-modal-img"
            />
          </div>
        </div>
      )}
    </section>
  );
}