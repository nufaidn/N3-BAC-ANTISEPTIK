"use client";

import { useEffect, useState } from "react";

const NAV_LINKS = [
  { href: "#keunggulan", label: "Keunggulan" },
  { href: "#mengapa-phmb", label: "Mengapa PHMB" },
  { href: "#jenis-luka", label: "Indikasi" },
  { href: "#testimoni", label: "Testimoni" },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const sections = NAV_LINKS.map((l) => document.getElementById(l.href.slice(1)))
      .filter((el): el is HTMLElement => el != null);
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(`#${entry.target.id}`);
          }
        });
      },
      { rootMargin: "-40% 0px -55% 0px", threshold: 0 }
    );
    sections.forEach((s) => observer.observe(s));
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const close = () => setOpen(false);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") close();
  };

  return (
    <>
      <header className={`navbar ${scrolled ? "scrolled" : ""}`} id="navbar">
        <div className="navbar-inner">
          <a href="#home" className="logo">
            <img src="/img/logo.png" alt="N3 ENTRI" className="logo-img" />
          </a>
          <nav className={open ? "nav-links open" : "nav-links"} id="navLinks">
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={active === link.href ? "active" : undefined}
                onClick={close}
              >
                {link.label}
              </a>
            ))}
          </nav>
          <div className="navbar-actions">
            <a href="#kontak" className="nav-cta" onClick={close}>
              Pesan Sekarang
            </a>
            <button
              className={open ? "hamburger open" : "hamburger"}
              id="hamburger"
              aria-label={open ? "Tutup menu" : "Buka menu"}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
      <div
        className={open ? "nav-backdrop open" : "nav-backdrop"}
        id="navBackdrop"
        aria-hidden="true"
        onClick={close}
      />
    </>
  );
}