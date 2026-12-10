"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

// Desktop: 3D book version (lazy load)
const EbookDesktop = dynamic(() => import("./EbookEducationDesktop"), {
  ssr: false,
});

// Mobile/Tablet: Old carousel version
const EbookMobile = dynamic(() => import("./EbookEducationMobile"), {
  ssr: false,
});

export default function EbookEducation() {
  const [isDesktop, setIsDesktop] = useState<boolean | null>(null);

  useEffect(() => {
    // Check initial viewport
    const isLargeScreen = window.innerWidth >= 1024;
    setIsDesktop(isLargeScreen);

    // Listen for resize
    const handleResize = () => {
      setIsDesktop(window.innerWidth >= 1024);
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Render empty section with same height as desktop to avoid layout shift
  // Desktop: 100vh - 72px navbar, Mobile: auto (will be overridden by EbookMobile)
  if (isDesktop === null) {
    return (
      <section
        id="edukasi"
        style={{
          minHeight: "calc(100vh - 72px)",
          scrollMarginTop: 72,
        }}
        aria-label="Edukasi Tentang PHMB"
      />
    );
  }

  return isDesktop ? <EbookDesktop /> : <EbookMobile />;
}
