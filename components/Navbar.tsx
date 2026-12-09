"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronRight, X, MessageCircle } from "lucide-react";

const NAV_LINKS = [
  { href: "#edukasi", label: "Edukasi" },
  { href: "#jenis-luka", label: "Indikasi" },
  { href: "#video", label: "Video" },
  { href: "#testimoni", label: "Testimoni" },
];

const WHATSAPP_MESSAGE = encodeURIComponent(
  "Halo, saya ingin memesan N3 BAC Antiseptik Pembersih Luka."
);
const WHATSAPP_URL = `https://wa.me/6282324764733?text=${WHATSAPP_MESSAGE}`;

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [active, setActive] = useState("");
  const [scrolled, setScrolled] = useState(false);
  const [indicator, setIndicator] = useState<{ x: number; width: number; visible: boolean }>({
    x: 0,
    width: 0,
    visible: false,
  });
  const navRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const hamburgerRef = useRef<HTMLButtonElement>(null);
  const firstLinkRef = useRef<HTMLAnchorElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);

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
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const updateIndicator = () => {
      const nav = navRef.current;
      if (!nav || !active) {
        setIndicator((prev) => (prev.visible ? { ...prev, visible: false } : prev));
        return;
      }
      const activeLink = nav.querySelector<HTMLAnchorElement>(`a[href="${active}"]`);
      if (!activeLink) return;
      setIndicator({
        x: activeLink.offsetLeft,
        width: activeLink.offsetWidth,
        visible: true,
      });
    };

    updateIndicator();
    window.addEventListener("resize", updateIndicator, { passive: true });
    return () => window.removeEventListener("resize", updateIndicator);
  }, [active]);

  // Focus trap
  useEffect(() => {
    if (!open || closing) return;

    const panel = panelRef.current;
    const hamburger = hamburgerRef.current;
    if (!panel || !hamburger) return;

    const focusableElements = panel.querySelectorAll(
      'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
    const firstElement = focusableElements[0] as HTMLElement;
    const lastElement = focusableElements[focusableElements.length - 1] as HTMLElement;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Tab") {
        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement.focus();
          }
        }
      }
      if (e.key === "Escape") {
        close();
      }
    };

    panel.addEventListener("keydown", handleKeyDown);
    firstElement?.focus();

    return () => {
      panel.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, closing]);

  const close = () => {
    setClosing(true);
    setTimeout(() => {
      setOpen(false);
      setClosing(false);
      hamburgerRef.current?.focus();
    }, 150);
  };

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    const targetId = href.slice(1);
    const targetElement = document.getElementById(targetId);
    if (targetElement) {
      const navbarHeight = 72;
      const targetPosition = targetElement.getBoundingClientRect().top + window.pageYOffset - navbarHeight;
      window.scrollTo({
        top: targetPosition,
        behavior: "smooth",
      });
      close();
    }
  };

  return (
    <>
      <header className={`navbar ${scrolled ? "scrolled" : ""}`} id="navbar">
        <div className="navbar-inner">
          <a href="#home" className="logo">
            <img src="/img/logo.png" alt="N3 ENTRI" className="logo-img" />
          </a>
          <nav className="nav-links" id="navLinks" ref={navRef}>
            {NAV_LINKS.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className={active === link.href ? "active" : undefined}
              >
                {link.label}
              </a>
            ))}
            <span
              className="nav-active-indicator"
              aria-hidden="true"
              style={{
                width: `${indicator.width}px`,
                transform: `translate3d(${indicator.x}px, 0, 0)`,
                opacity: indicator.visible ? 1 : 0,
              }}
            />
          </nav>
          <div className="navbar-actions">
            <a href="#kontak" className="nav-cta">
              Pesan Sekarang
            </a>
            <button
              className="hamburger"
              id="hamburger"
              ref={hamburgerRef}
              aria-label="Buka menu"
              aria-expanded={open}
              aria-controls="mobilePanel"
              onClick={() => setOpen(true)}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Panel */}
      <div
        className={`mobile-panel ${open ? "open" : ""} ${closing ? "closing" : ""}`}
        id="mobilePanel"
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Menu navigasi"
      >
        {/* Panel Header */}
        <div className="mobile-panel-header">
          <a href="#home" className="logo" onClick={close}>
            <img src="/img/logo.png" alt="N3 ENTRI" className="logo-img" />
          </a>
          <button
            className="mobile-panel-close"
            ref={closeBtnRef}
            aria-label="Tutup menu"
            onClick={close}
          >
            <X size={24} />
          </button>
        </div>

        {/* Link List */}
        <div className="mobile-panel-content">
          {NAV_LINKS.map((link, index) => (
            <a
              key={link.href}
              href={link.href}
              ref={index === 0 ? firstLinkRef : undefined}
              className={`mobile-panel-link ${
                active === link.href ? "active" : ""
              }`}
              aria-current={active === link.href ? "true" : undefined}
              onClick={(e) => handleLinkClick(e, link.href)}
              style={{
                animationDelay: `${index * 40}ms`,
              }}
            >
              <span>{link.label}</span>
              <ChevronRight size={18} />
            </a>
          ))}
        </div>

        {/* CTA Section */}
        <div className="mobile-panel-footer">
          <a
            href={WHATSAPP_URL}
            className="mobile-panel-cta"
            target="_blank"
            rel="noopener"
            onClick={close}
          >
            <MessageCircle size={20} />
            <span>Pesan via WhatsApp</span>
          </a>
          <p className="mobile-panel-info">PHMB 0,1% · Netto 100 ml</p>
        </div>

        {/* Decorative Circles */}
        <div className="mobile-panel-decoration" aria-hidden="true">
          <div className="deco-circle deco-circle-1" />
          <div className="deco-circle deco-circle-2" />
          <div className="deco-circle deco-circle-3" />
        </div>
      </div>

      {/* Backdrop */}
      <div
        className={open ? "nav-backdrop open" : "nav-backdrop"}
        id="navBackdrop"
        aria-hidden="true"
        onClick={close}
      />
    </>
  );
}