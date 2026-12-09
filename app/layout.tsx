import type { Metadata } from "next";
import { Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "N3 BAC - Antiseptik Pembersih Luka PHMB | Membantu membersihkan luka dan mendukung pemulihan",
  description:
    "N3 BAC adalah antiseptik pembersih luka dengan kandungan PHMB yang membantu membersihkan area luka, mengurangi mikroorganisme, dan menjaga kebersihan luka untuk mendukung proses pemulihan.",
  icons: { icon: "/img/logo.png" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="id" data-scroll-behavior="smooth" className={plusJakarta.variable}>
      <body>
        {children}
        <noscript>
          <style>{`
            [data-reveal] {
              opacity: 1 !important;
              transform: none !important;
            }
            .hero-bg-img {
              opacity: 1 !important;
            }
            .video-education-carousel-wrapper,
            .arc-card-slot {
              opacity: 1 !important;
              visibility: visible !important;
            }
            .arc-carousel-track {
              display: flex;
              gap: 20px;
              overflow-x: auto;
              padding: 0 24px;
            }
            .arc-card-slot {
              position: relative !important;
              top: auto !important;
              left: auto !important;
              margin-top: 0 !important;
              flex-shrink: 0;
            }
          `}</style>
        </noscript>
      </body>
    </html>
  );
}