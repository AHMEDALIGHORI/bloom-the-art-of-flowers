'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { FLORAL_UNIVERSES } from '@/data/bloomData';

export default function IntroPreloader({ onComplete }: { onComplete?: () => void }) {
  const [visible, setVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);
  const petalsGroupRef = useRef<SVGGElement>(null);
  const wordmarkRef = useRef<HTMLDivElement>(null);
  const taglineRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    // Preload hero and adjacent bouquets
    FLORAL_UNIVERSES.slice(0, 3).forEach((u) => {
      const img = new Image();
      img.src = u.bouquetSrc;
    });

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setVisible(false);
      onComplete?.();
      return;
    }

    const ctx = gsap.context(() => {
      const petals = petalsGroupRef.current?.querySelectorAll('.bud-petal');
      const tl = gsap.timeline({
        onComplete: () => {
          setVisible(false);
          onComplete?.();
        },
      });

      if (petals && petals.length > 0) {
        gsap.set(petals, { scale: 0.25, opacity: 0, transformOrigin: '50% 85%' });
        tl.to(petals, {
          scale: 1,
          opacity: 1,
          rotation: (i) => (i - 2) * 18,
          duration: 1.05,
          stagger: 0.09,
          ease: 'power3.out',
        });
      }

      tl.fromTo(
        wordmarkRef.current,
        { opacity: 0, y: 22, letterSpacing: '0.45em' },
        { opacity: 1, y: 0, letterSpacing: '0.26em', duration: 0.75, ease: 'power3.out' },
        '-=0.45'
      )
        .fromTo(
          taglineRef.current,
          { opacity: 0, y: 10 },
          { opacity: 0.8, y: 0, duration: 0.55, ease: 'power2.out' },
          '-=0.35'
        )
        .to(containerRef.current, {
          clipPath: 'inset(0 0 100% 0)',
          duration: 0.75,
          delay: 0.35,
          ease: 'power4.inOut',
        });
    }, containerRef);

    return () => ctx.revert();
  }, [onComplete]);

  if (!visible) return null;

  return (
    <div
      ref={containerRef}
      style={{ clipPath: 'inset(0 0 0% 0)' }}
      className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#1A080F] text-[#FFF8F1] pointer-events-auto"
    >
      <div className="relative flex flex-col items-center gap-6">
        <svg
          width="116"
          height="116"
          viewBox="0 0 120 120"
          fill="none"
          aria-hidden="true"
          className="overflow-visible"
        >
          <defs>
            <linearGradient id="roseGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#ECA8BA" />
              <stop offset="55%" stopColor="#A4133C" />
              <stop offset="100%" stopColor="#590D22" />
            </linearGradient>
            <linearGradient id="goldStem" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#C5A46D" />
              <stop offset="100%" stopColor="#52634B" />
            </linearGradient>
          </defs>
          <path
            d="M60 104 C60 88 60 76 60 66"
            stroke="url(#goldStem)"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
          <g ref={petalsGroupRef}>
            <path
              className="bud-petal"
              d="M60 74 C36 62 34 32 60 20 C86 32 84 62 60 74 Z"
              fill="url(#roseGrad)"
              fillOpacity="0.88"
            />
            <path
              className="bud-petal"
              d="M60 74 C40 64 42 36 60 22 C78 36 80 64 60 74 Z"
              fill="#C9184A"
              fillOpacity="0.78"
            />
            <path
              className="bud-petal"
              d="M60 74 C44 62 46 34 60 24 C74 34 76 62 60 74 Z"
              fill="#ECA8BA"
              fillOpacity="0.82"
            />
            <path
              className="bud-petal"
              d="M60 74 C48 64 50 40 60 28 C70 40 72 64 60 74 Z"
              fill="#FFF8F1"
              fillOpacity="0.55"
            />
            <path
              className="bud-petal"
              d="M60 74 C52 66 54 44 60 34 C66 44 68 66 60 74 Z"
              fill="#C5A46D"
              fillOpacity="0.65"
            />
          </g>
        </svg>

        <div ref={wordmarkRef} className="font-editorial text-4xl sm:text-5xl font-light tracking-[0.26em] uppercase">
          BLOOM
        </div>
        <p ref={taglineRef} className="text-[11px] uppercase tracking-[0.38em] text-[#ECA8BA]/85">
          Let Your Feelings Bloom
        </p>
      </div>
    </div>
  );
}
