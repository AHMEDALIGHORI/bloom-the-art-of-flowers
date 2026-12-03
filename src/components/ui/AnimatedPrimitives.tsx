'use client';

import React, { useEffect, useRef, useState } from 'react';

/**
 * Magic UI-inspired ShimmerButton for luxury CTAs
 */
interface ShimmerButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  shimmerColor?: string;
}

export function ShimmerButton({
  children,
  className = '',
  shimmerColor = 'rgba(255, 248, 241, 0.35)',
  ...props
}: ShimmerButtonProps) {
  return (
    <button
      {...props}
      className={`relative overflow-hidden group ${className}`}
    >
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-out"
        style={{
          background: `linear-gradient(110deg, transparent 20%, ${shimmerColor} 50%, transparent 80%)`,
        }}
      />
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </button>
  );
}

/**
 * Magic UI-inspired BorderBeam tracing a luxury container border
 */
export function BorderBeam({
  colorFrom = '#C5A46D',
  colorTo = '#ECA8BA',
  duration = 8,
}: {
  colorFrom?: string;
  colorTo?: string;
  duration?: number;
}) {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-[inherit] p-[1.5px] overflow-hidden"
      style={{
        mask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        WebkitMask: 'linear-gradient(#fff 0 0) content-box, linear-gradient(#fff 0 0)',
        maskComposite: 'exclude',
        WebkitMaskComposite: 'xor',
      }}
    >
      <div
        className="absolute inset-[-100%] animate-spin"
        style={{
          animationDuration: `${duration}s`,
          background: `conic-gradient(from 0deg, transparent 0deg, transparent 275deg, ${colorFrom} 320deg, ${colorTo} 350deg, transparent 360deg)`,
        }}
      />
    </div>
  );
}

/**
 * React Bits-inspired BlurText word-by-word reveal on scroll into view
 */
export function BlurText({
  text,
  className = '',
  delayStep = 70,
}: {
  text: string;
  className?: string;
  delayStep?: number;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const [shown, setShown] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) {
      setShown(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setShown(true);
          observer.disconnect();
        }
      },
      { threshold: 0.2 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const words = text.split(' ');
  return (
    <span ref={ref} className={`inline-flex flex-wrap justify-center gap-x-[0.26em] ${className}`}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          className="inline-block transition-all duration-700 ease-out"
          style={{
            transitionDelay: `${idx * delayStep}ms`,
            opacity: shown ? 1 : 0,
            filter: shown ? 'blur(0px)' : 'blur(12px)',
            transform: shown ? 'translateY(0px)' : 'translateY(14px)',
          }}
        >
          {word}
        </span>
      ))}
    </span>
  );
}

/**
 * Magic UI-inspired infinite luxury editorial Marquee
 */
export function FloralMarquee({ items }: { items: string[] }) {
  return (
    <div className="relative w-full overflow-hidden border-y border-white/10 bg-[#1B0A11] py-5 select-none">
      <div className="flex w-max animate-[bloomMarquee_32s_linear_infinite] hover:[animation-play-state:paused]">
        {[0, 1].map((dup) => (
          <div key={dup} className="flex items-center gap-10 pr-10">
            {items.map((item, idx) => (
              <div key={`${dup}-${idx}`} className="flex items-center gap-10">
                <span className="font-editorial text-2xl sm:text-3xl font-light tracking-[0.14em] uppercase text-[#FFF8F1]/85 whitespace-nowrap">
                  {item}
                </span>
                <span className="text-[#C5A46D] text-sm" aria-hidden="true">
                  ✦
                </span>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
