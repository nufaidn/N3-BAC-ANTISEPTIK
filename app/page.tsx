import Navbar from "@/components/Navbar";
import Hero from "@/components/Hero";
import Challenges from "@/components/Challenges";
import MengenalPHMB from "@/components/MengenalPHMB";
import Generation from "@/components/Generation";
import WoundTypes from "@/components/WoundTypes";
import VideoEducation from "@/components/VideoEducation";
import Testimonials from "@/components/Testimonials";
import Contact from "@/components/Contact";
import Footer from "@/components/Footer";
import SiteEffects from "@/components/SiteEffects";
import ScrollToTop from "@/components/ScrollToTop";
import ParallaxEffect from "@/components/ParallaxEffect";
import ScrollProgress from "@/components/ScrollProgress";

export default function Home() {
  return (
    <>
      <ScrollProgress />
      <Navbar />
      <ParallaxEffect />
      <main>
        <Hero />
        <Challenges />
        <MengenalPHMB />
        <Generation />
        <WoundTypes />
        <VideoEducation />
        <Testimonials />
        <Contact />
      </main>
      <Footer />
      <ScrollToTop />
      <SiteEffects />
    </>
  );
}