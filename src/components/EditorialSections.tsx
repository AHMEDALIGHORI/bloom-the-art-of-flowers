'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { FLORAL_UNIVERSES, OCCASION_CAMPAIGNS } from '@/data/bloomData';

gsap.registerPlugin(ScrollTrigger);

export default function EditorialSections() {
  const waterfallRef = useRef<HTMLDivElement>(null);
  const finaleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const ctx = gsap.context(() => {
      // Scroll-controlled petal waterfall revealing "Let life bloom."
      if (waterfallRef.current) {
        const drops = waterfallRef.current.querySelectorAll('.waterfall-petal');
        const revealText = waterfallRef.current.querySelector('.waterfall-reveal');

        gsap.fromTo(
          drops,
          { yPercent: -140, rotation: -45, opacity: 0.2 },
          {
            yPercent: 220,
            rotation: (i) => (i % 2 === 0 ? 180 : -180),
            opacity: 1,
            ease: 'none',
            stagger: { each: 0.04, from: 'random' },
            scrollTrigger: {
              trigger: waterfallRef.current,
              start: 'top bottom',
              end: 'bottom top',
              scrub: 1.1,
            },
          }
        );

        if (revealText) {
          gsap.fromTo(
            revealText,
            { opacity: 0, scale: 0.9, y: 40 },
            {
              opacity: 1,
              scale: 1,
              y: 0,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: waterfallRef.current,
                start: 'top 55%',
                end: 'center center',
                scrub: 1,
              },
            }
          );
        }
      }

      // Grand Finale six bouquets fan entrance
      if (finaleRef.current) {
        const finaleBouquets = finaleRef.current.querySelectorAll('.finale-bouquet');
        gsap.fromTo(
          finaleBouquets,
          { y: 90, opacity: 0, scale: 0.85 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 1,
            stagger: 0.1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: finaleRef.current,
              start: 'top 72%',
              toggleActions: 'play none none reverse',
            },
          }
        );
      }
    });

    return () => ctx.revert();
  }, []);

  const waterfallPetals = Array.from({ length: 24 }).map((_, i) => {
    const u = FLORAL_UNIVERSES[i % FLORAL_UNIVERSES.length];
    return {
      id: i,
      src: `/assets/petals/${u.id}/${u.id}-${(i % 6) + 1}.webp`,
      left: `${((i * 17.5 + 4) % 92) + 3}%`,
      size: 32 + (i % 4) * 14,
      top: `${(i % 5) * 16}%`,
    };
  });

  return (
    <div className="bg-[#15070D] text-[#FFF8F1]">
      {/* 1. Language of Flowers */}
      <section className="py-28 sm:py-36 px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
          <div>
            <p className="text-[11px] uppercase tracking-[0.38em] text-[#C5A46D] mb-3">
              Floriography
            </p>
            <h2 className="font-editorial text-4xl sm:text-6xl font-light leading-tight">
              The language of <span className="italic text-[#ECA8BA]">flowers.</span>
            </h2>
          </div>
          <p className="text-sm text-[#FFF8F1]/65 max-w-md">
            Every bloom carries a quiet vocabulary—an unspoken message preserved in color, fragrance, and form.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FLORAL_UNIVERSES.map((u) => (
            <div
              key={u.id}
              className="group relative p-7 rounded-3xl border border-white/10 bg-white/[0.025] hover:bg-white/[0.05] transition-all overflow-hidden"
            >
              <div
                className="absolute -top-16 -right-16 w-44 h-44 rounded-full blur-3xl opacity-25 group-hover:opacity-45 transition-opacity"
                style={{ backgroundColor: u.palette.mid }}
              />
              <div className="relative z-10 flex items-start justify-between gap-4">
                <div>
                  <span className="text-[10px] uppercase tracking-[0.32em] text-[#C5A46D]">
                    {u.index} — {u.name}
                  </span>
                  <h3 className="font-editorial text-3xl sm:text-4xl font-light mt-2 text-[#FFF8F1]">
                    {u.languageMeaning}
                  </h3>
                </div>
                <img
                  src={u.flowerSrc}
                  alt={u.name}
                  loading="lazy"
                  className="w-16 h-20 object-contain drop-shadow-lg group-hover:scale-110 group-hover:rotate-3 transition-transform duration-500"
                />
              </div>
              <p className="relative z-10 font-editorial italic text-xl text-[#ECA8BA]/90 mt-6 leading-snug">
                “{u.languagePoem}”
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* 2. Occasion Campaigns */}
      <section id="occasions" className="py-24 sm:py-32 px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-[11px] uppercase tracking-[0.38em] text-[#C5A46D] mb-3">
            Editorial Campaigns
          </p>
          <h2 className="font-editorial text-4xl sm:text-6xl font-light leading-tight">
            For every chapter worth <span className="italic text-[#ECA8BA]">remembering.</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {OCCASION_CAMPAIGNS.map((occ) => {
            const flower = FLORAL_UNIVERSES.find((f) => f.id === occ.flowerId) ?? FLORAL_UNIVERSES[0];
            return (
              <div
                key={occ.id}
                className="group relative h-[360px] rounded-[28px] border border-white/10 overflow-hidden flex flex-col justify-between p-7"
                style={{
                  background: `linear-gradient(155deg, ${flower.palette.bgTo} 0%, ${flower.palette.bgFrom} 100%)`,
                }}
              >
                <img
                  src={flower.bouquetSrc}
                  alt={occ.title}
                  loading="lazy"
                  className="absolute -right-8 -bottom-8 h-[78%] w-auto object-contain opacity-85 group-hover:scale-108 group-hover:-translate-y-2 transition-transform duration-700 drop-shadow-2xl pointer-events-none"
                />
                <div className="relative z-10 flex items-center justify-between">
                  <span
                    className="text-[10px] uppercase tracking-[0.3em] px-3 py-1 rounded-full border border-white/20 bg-black/20 backdrop-blur-sm"
                    style={{ color: occ.moodColor }}
                  >
                    {occ.tagline}
                  </span>
                </div>
                <div className="relative z-10 max-w-[65%]">
                  <h3 className="font-editorial text-3xl sm:text-4xl font-light text-[#FFF8F1]">
                    {occ.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-[#FFF8F1]/75 mt-2 leading-relaxed">
                    {occ.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 3. Scroll-Controlled Petal Waterfall revealing "Let life bloom." */}
      <section
        ref={waterfallRef}
        className="relative h-[88svh] min-h-[560px] w-full overflow-hidden flex items-center justify-center bg-[radial-gradient(circle_at_50%_50%,#3A1424_0%,#14060B_75%)]"
      >
        <div className="absolute inset-0 pointer-events-none">
          {waterfallPetals.map((p) => (
            <img
              key={p.id}
              src={p.src}
              alt=""
              aria-hidden="true"
              loading="lazy"
              className="waterfall-petal absolute gpu-layer drop-shadow-lg"
              style={{
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: 'auto',
              }}
            />
          ))}
        </div>

        <div className="waterfall-reveal relative z-20 text-center px-6">
          <p className="text-[11px] uppercase tracking-[0.42em] text-[#C5A46D] mb-4">
            A Living Pause
          </p>
          <h2 className="font-editorial text-6xl sm:text-8xl lg:text-9xl font-light tracking-tight text-[#FFF8F1]">
            Let life <span className="italic text-[#ECA8BA]">bloom.</span>
          </h2>
        </div>
      </section>

      {/* 4. Grand Final Campaign — All Six Bouquets */}
      <section
        ref={finaleRef}
        className="relative py-28 sm:py-36 px-6 sm:px-12 overflow-hidden bg-gradient-to-b from-[#14060B] via-[#280F19] to-[#17080E]"
      >
        <div className="max-w-7xl mx-auto text-center">
          <p className="text-[11px] uppercase tracking-[0.4em] text-[#C5A46D] mb-4">
            The Grand Finale
          </p>
          <h2 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-light text-[#FFF8F1] leading-[1.06]">
            Let Your Feelings <span className="italic text-[#ECA8BA]">Bloom.</span>
          </h2>
          <p className="text-sm sm:text-base text-[#FFF8F1]/70 max-w-xl mx-auto mt-4">
            Six distinct worlds. One timeless house of floral artistry.
          </p>

          {/* Six Bouquets Editorial Tableau */}
          <div className="mt-16 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 sm:gap-6 items-end">
            {FLORAL_UNIVERSES.map((u, idx) => (
              <div
                key={u.id}
                className="finale-bouquet group flex flex-col items-center"
                style={{ marginTop: idx % 2 === 1 ? '28px' : '0px' }}
              >
                <div className="relative h-52 sm:h-64 w-full flex items-center justify-center">
                  <div
                    className="absolute inset-4 rounded-full blur-2xl opacity-25 group-hover:opacity-50 transition-opacity"
                    style={{ backgroundColor: u.palette.mid }}
                  />
                  <img
                    src={u.bouquetSrc}
                    alt={u.name}
                    loading="lazy"
                    className="relative z-10 h-full w-auto object-contain drop-shadow-[0_20px_30px_rgba(0,0,0,0.5)] group-hover:-translate-y-2.5 transition-transform duration-500"
                  />
                </div>
                <span className="mt-4 font-editorial text-xl text-[#FFF8F1]">
                  {u.name}
                </span>
                <span className="text-[10px] uppercase tracking-[0.28em] text-[#C5A46D]/85 mt-0.5">
                  {u.languageMeaning}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
