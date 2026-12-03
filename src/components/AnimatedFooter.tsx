'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FLORAL_UNIVERSES } from '@/data/bloomData';

gsap.registerPlugin(ScrollTrigger);

export default function AnimatedFooter() {
  const footerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const stems = footerRef.current?.querySelectorAll('.footer-grow-flower');
      if (stems && stems.length > 0) {
        gsap.fromTo(
          stems,
          { yPercent: 60, opacity: 0, rotation: (i) => (i % 2 === 0 ? -12 : 12) },
          {
            yPercent: 0,
            opacity: 0.92,
            rotation: (i) => (i - 2.5) * 6,
            duration: 1.1,
            stagger: 0.08,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: footerRef.current,
              start: 'top 80%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    }, footerRef);

    return () => ctx.revert();
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <footer
      ref={footerRef}
      className="relative pt-24 pb-12 px-6 sm:px-12 bg-[#0F0509] text-[#FFF8F1] overflow-hidden border-t border-white/10"
    >
      {/* Decorative Silk Ribbon */}
      <svg
        className="absolute inset-x-0 top-0 w-full h-64 pointer-events-none opacity-35"
        viewBox="0 0 1440 260"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          d="M-40 160 C 320 40, 680 240, 1080 110 C 1260 50, 1380 130, 1480 90"
          fill="none"
          stroke="#C5A46D"
          strokeWidth="1.6"
        />
      </svg>

      <div className="relative z-20 max-w-7xl mx-auto">
        {/* Top Row: Tagline + Decorative Navigation */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-8 pb-16 border-b border-white/10">
          <div>
            <p className="text-[11px] uppercase tracking-[0.38em] text-[#C5A46D] mb-2">
              BLOOM — The Art of Flowers
            </p>
            <p className="font-editorial italic text-2xl sm:text-3xl text-[#ECA8BA]">
              “Good things grow with love.”
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-10 text-xs uppercase tracking-[0.26em] text-[#FFF8F1]/70">
            <button onClick={() => scrollTo('hero')} className="hover:text-[#ECA8BA] transition-colors cursor-pointer">
              Universes
            </button>
            <button onClick={() => scrollTo('story')} className="hover:text-[#ECA8BA] transition-colors cursor-pointer">
              Story
            </button>
            <button onClick={() => scrollTo('collection')} className="hover:text-[#ECA8BA] transition-colors cursor-pointer">
              Collection
            </button>
            <button onClick={() => scrollTo('atelier')} className="hover:text-[#ECA8BA] transition-colors cursor-pointer">
              Atelier
            </button>
            <button onClick={() => scrollTo('occasions')} className="hover:text-[#ECA8BA] transition-colors cursor-pointer">
              Occasions
            </button>
          </div>
        </div>

        {/* Giant bloom. Typography with Flowers Growing into View */}
        <div className="relative pt-12 pb-6 flex flex-col items-center justify-end overflow-hidden">
          <div className="relative z-10 w-full flex items-end justify-center gap-3 sm:gap-8 -mb-10 sm:-mb-16 pointer-events-none">
            {FLORAL_UNIVERSES.map((u) => (
              <img
                key={u.id}
                src={u.flowerSrc}
                alt=""
                aria-hidden="true"
                loading="lazy"
                className="footer-grow-flower h-28 sm:h-44 lg:h-52 w-auto object-contain origin-bottom drop-shadow-[0_14px_24px_rgba(0,0,0,0.65)]"
              />
            ))}
          </div>

          <div className="relative z-20 font-editorial text-[24vw] sm:text-[21vw] lg:text-[18vw] leading-[0.78] font-light tracking-[-0.04em] text-[#FFF8F1] select-none">
            bloom<span className="text-[#C5A46D]">.</span>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="mt-8 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] tracking-[0.22em] uppercase text-[#FFF8F1]/45">
          <span>© 2026 BLOOM Maison Florale</span>
          <span>Let Your Feelings Bloom</span>
        </div>
      </div>
    </footer>
  );
}
