'use client';

import AnimatedBackground from '@/components/AnimatedBackground';
import Navbar from '@/components/sections/Navbar';
import Hero from '@/components/sections/Hero';
import AboutUs from '@/components/sections/AboutUs';
import Domains from '@/components/sections/Domains';
import WhyJoin from '@/components/sections/WhyJoin';
import JoinNetwork from '@/components/sections/JoinNetwork';
import SubmitProject from '@/components/sections/SubmitProject';
import VisionMission from '@/components/sections/VisionMission';
import FutureExpansion from '@/components/sections/FutureExpansion';
import Contact from '@/components/sections/Contact';
import Footer from '@/components/sections/Footer';
import FloatingWhatsApp from '@/components/FloatingWhatsApp';

export default function HomePage() {
  return (
    <>
      <AnimatedBackground />
      <Navbar />
      <main className="relative z-10">
        <Hero />
        <AboutUs />
        <Domains />
        <WhyJoin />
        <JoinNetwork />
        <SubmitProject />
        <VisionMission />
        <FutureExpansion />
        <Contact />
      </main>
      <Footer />
      <FloatingWhatsApp />
    </>
  );
}
