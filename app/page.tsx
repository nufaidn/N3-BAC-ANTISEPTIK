import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import EbookEducation from "@/components/EbookEducation";
import WoundTypes from "@/components/WoundTypes";
import VideoEducation from "@/components/VideoEducation";
import Testimonials from "@/components/Testimonials";
import FAQ from "@/components/FAQ";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import SiteEffects from "@/components/SiteEffects";
import ScrollToTop from "@/components/ScrollToTop";
import ParallaxEffect from "@/components/ParallaxEffect";
import ScrollProgress from "@/components/ScrollProgress";
import HiddenVideoUpload from "@/components/HiddenVideoUpload";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <ParallaxEffect />
      <main>
        <Hero />
        <EbookEducation />
        <WoundTypes />
        <VideoEducation />
        <Testimonials />
        <FAQ />
        <Contact />
      </main>
      <Footer />
      <ScrollToTop />
      <SiteEffects />
      <HiddenVideoUpload />
    </>
  );
}