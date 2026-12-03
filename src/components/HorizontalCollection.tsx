'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FLORAL_UNIVERSES } from '@/data/bloomData';

gsap.registerPlugin(ScrollTrigger);

export default function HorizontalCollection() {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      const track = trackRef.current;
      const wrapper = wrapperRef.current;
      if (!track || !wrapper) return;

      const panels = gsap.utils.toArray<HTMLElement>('.collection-panel');
      const totalShift = () => -(track.scrollWidth - window.innerWidth);

      const scrollTween = gsap.to(track, {
        x: totalShift,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapper,
          pin: true,
          scrub: 1,
          invalidateOnRefresh: true,
          end: () => `+=${Math.max(track.scrollWidth - window.innerWidth, window.innerWidth * 3)}`,
        },
      });

      // Parallax depth inside each editorial panel
      panels.forEach((panel) => {
        const bouquet = panel.querySelector('.panel-bouquet');
        const bigText = panel.querySelector('.panel-big-text');
        if (bouquet) {
          gsap.fromTo(
            bouquet,
            { xPercent: 10, scale: 0.92 },
            {
              xPercent: -10,
              scale: 1.04,
              ease: 'none',
              scrollTrigger: {
                trigger: panel,
                containerAnimation: scrollTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        }
        if (bigText) {
          gsap.fromTo(
            bigText,
            { xPercent: -14 },
            {
              xPercent: 14,
              ease: 'none',
              scrollTrigger: {
                trigger: panel,
                containerAnimation: scrollTween,
                start: 'left right',
                end: 'right left',
                scrub: true,
              },
            }
          );
        }
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  return (
    <section id="collection" className="relative bg-[#14070C] overflow-hidden">
      {/* Intro Header */}
      <div className="px-6 sm:px-12 pt-20 pb-12 max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <p className="text-[11px] uppercase tracking-[0.38em] text-[#C5A46D] mb-3">
            Signature Collection
          </p>
          <h2 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-light text-[#FFF8F1] leading-[1.02]">
            Six flowers. <span className="italic text-[#ECA8BA]">Infinite feelings.</span>
          </h2>
        </div>
        <p className="text-xs sm:text-sm text-[#FFF8F1]/65 max-w-sm leading-relaxed">
          Scroll down to glide through six living editorial worlds—each bouquet composed to capture a single human emotion.
        </p>
      </div>

      {/* Pinned Horizontal Track */}
      <div ref={wrapperRef} className="relative h-[100svh] w-full overflow-hidden">
        <div
          ref={trackRef}
          className="flex h-full w-max will-change-transform"
        >
          {FLORAL_UNIVERSES.map((item) => (
            <article
              key={item.id}
              className="collection-panel relative w-[100vw] h-full shrink-0 flex items-center justify-center overflow-hidden px-6 sm:px-16"
              style={{
                background: `radial-gradient(circle at 55% 48%, ${item.palette.mid}50 0%, ${item.palette.bgTo} 52%, ${item.palette.bgFrom} 100%)`,
              }}
            >
              {/* Decorative Ribbon Line */}
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none opacity-40"
                viewBox="0 0 1440 900"
                preserveAspectRatio="none"
                aria-hidden="true"
              >
                <path
                  d="M-50 640 C 320 460, 740 760, 1490 280"
                  fill="none"
                  stroke={item.ribbonColor}
                  strokeWidth="2"
                />
              </svg>

              {/* Oversized Background Name */}
              <div className="panel-big-text absolute inset-0 flex items-center justify-center pointer-events-none select-none">
                <span
                  className="font-editorial text-[20vw] lg:text-[15vw] font-light uppercase tracking-tight opacity-15 whitespace-nowrap"
                  style={{ color: item.palette.soft }}
                >
                  {item.shortName}
                </span>
              </div>

              {/* Scattered Individual Petals */}
              {[1, 2, 3, 4, 5].map((pIdx) => (
                <img
                  key={pIdx}
                  src={`/assets/petals/${item.id}/${item.id}-${pIdx}.webp`}
                  alt=""
                  aria-hidden="true"
                  loading="lazy"
                  className="absolute pointer-events-none opacity-75 drop-shadow-lg"
                  style={{
                    left: `${12 + pIdx * 17}%`,
                    top: `${16 + ((pIdx * 29) % 62)}%`,
                    width: `${38 + (pIdx % 3) * 18}px`,
                    transform: `rotate(${pIdx * 52}deg)`,
                  }}
                />
              ))}

              {/* Main Editorial Composition */}
              <div className="relative z-20 grid grid-cols-1 lg:grid-cols-12 items-center w-full max-w-6xl gap-6">
                <div className="lg:col-span-5 order-2 lg:order-1 text-left">
                  <div className="flex items-center gap-4 mb-4">
                    <span className="font-editorial text-5xl sm:text-6xl font-light text-[#C5A46D]">
                      {item.index}
                    </span>
                    <div className="h-[1px] w-12 bg-white/30" />
                    <span className="text-[11px] uppercase tracking-[0.32em] text-white/75">
                      {item.languageMeaning}
                    </span>
                  </div>
                  <h3 className="font-editorial text-4xl sm:text-6xl font-light text-[#FFF8F1] leading-none mb-3">
                    {item.name}
                  </h3>
                  <p className="font-editorial italic text-2xl sm:text-3xl mb-4" style={{ color: item.palette.soft }}>
                    “{item.quote}”
                  </p>
                  <p className="text-sm text-[#FFF8F1]/80 leading-relaxed max-w-md">
                    {item.description}
                  </p>
                </div>

                <div className="lg:col-span-7 order-1 lg:order-2 flex items-center justify-center">
                  <img
                    src={item.bouquetSrc}
                    alt={item.name}
                    loading="lazy"
                    className="panel-bouquet h-[48vh] sm:h-[68vh] lg:h-[74vh] w-auto object-contain drop-shadow-[0_30px_50px_rgba(0,0,0,0.55)] gpu-layer"
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
