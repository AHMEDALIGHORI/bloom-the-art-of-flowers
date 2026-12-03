'use client';

import SmoothScroll from '@/components/SmoothScroll';
import IntroPreloader from '@/components/IntroPreloader';
import Navbar from '@/components/Navbar';
import HeroFloralUniverses from '@/components/HeroFloralUniverses';
import ScrollBloomStory from '@/components/ScrollBloomStory';
import HorizontalCollection from '@/components/HorizontalCollection';
import BouquetBuilder from '@/components/BouquetBuilder';
import EditorialSections from '@/components/EditorialSections';
import AnimatedFooter from '@/components/AnimatedFooter';

export default function Home() {
  return (
    <main className="relative min-h-screen bg-[#15070D] text-[#FFF8F1] bloom-grain">
      <SmoothScroll />
      <IntroPreloader />
      <Navbar />
      <HeroFloralUniverses />
      <ScrollBloomStory />
      <HorizontalCollection />
      <BouquetBuilder />
      <EditorialSections />
      <AnimatedFooter />
    </main>
  );
}
