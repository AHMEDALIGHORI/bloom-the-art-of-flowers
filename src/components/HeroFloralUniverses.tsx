'use client';

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import { ChevronLeft, ChevronRight, Sparkles } from 'lucide-react';
import { FLORAL_UNIVERSES, FloralUniverse } from '@/data/bloomData';

interface PetalParticle {
  id: number;
  layer: 0 | 1 | 2; // 0 = far, 1 = mid, 2 = foreground
  x: number;
  y: number;
  size: number;
  rotation: number;
  speedX: number;
  speedY: number;
  petalIndex: number;
  opacity: number;
}

function createPetalField(count: number): PetalParticle[] {
  const items: PetalParticle[] = [];
  for (let i = 0; i < count; i++) {
    const layer = (i % 3) as 0 | 1 | 2;
    const baseSize = layer === 0 ? 28 : layer === 1 ? 46 : 68;
    items.push({
      id: i,
      layer,
      x: ((i * 37.3 + 11) % 96) + 2,
      y: ((i * 53.7 + 7) % 92) + 4,
      size: baseSize + ((i * 13) % 24),
      rotation: (i * 47) % 360,
      speedX: (layer + 1) * (i % 2 === 0 ? 1 : -1) * 0.6,
      speedY: (layer + 1) * 0.45,
      petalIndex: (i % 6) + 1,
      opacity: layer === 0 ? 0.52 : layer === 1 ? 0.78 : 0.94,
    });
  }
  return items;
}

export default function HeroFloralUniverses() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const bouquetWrapRef = useRef<HTMLDivElement>(null);
  const bouquetImgRef = useRef<HTMLImageElement>(null);
  const bigTitleRef = useRef<HTMLDivElement>(null);
  const infoRef = useRef<HTMLDivElement>(null);
  const ribbonTopRef = useRef<SVGPathElement>(null);
  const ribbonBotRef = useRef<SVGPathElement>(null);
  const petalNodesRef = useRef<(HTMLImageElement | null)[]>([]);
  const dragStartRef = useRef<{ x: number; y: number; active: boolean }>({ x: 0, y: 0, active: false });

  const universe: FloralUniverse = FLORAL_UNIVERSES[activeIndex];

  useEffect(() => {
    const check = () => setIsMobile(window.innerWidth < 768);
    check();
    window.addEventListener('resize', check);
    return () => window.removeEventListener('resize', check);
  }, []);

  const particles = useMemo(() => createPetalField(isMobile ? 16 : 30), [isMobile]);

  // Preload adjacent bouquets whenever index changes
  useEffect(() => {
    const nextIdx = (activeIndex + 1) % FLORAL_UNIVERSES.length;
    const prevIdx = (activeIndex - 1 + FLORAL_UNIVERSES.length) % FLORAL_UNIVERSES.length;
    [nextIdx, prevIdx].forEach((idx) => {
      const img = new Image();
      img.src = FLORAL_UNIVERSES[idx].bouquetSrc;
    });
  }, [activeIndex]);

  // Idle floating petal drift (pauses when offscreen via IntersectionObserver)
  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const tweens: gsap.core.Tween[] = [];
    petalNodesRef.current.forEach((node, idx) => {
      if (!node) return;
      const p = particles[idx];
      if (!p) return;
      const t = gsap.to(node, {
        y: `+=${(p.layer + 1) * 18}`,
        x: `+=${p.speedX * 22}`,
        rotation: `+=${(idx % 2 === 0 ? 1 : -1) * 28}`,
        duration: 4.5 + (idx % 4) * 1.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut',
      });
      tweens.push(t);
    });

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? true;
        tweens.forEach((t) => (visible ? t.play() : t.pause()));
      },
      { threshold: 0.05 }
    );
    if (sectionRef.current) observer.observe(sectionRef.current);

    return () => {
      observer.disconnect();
      tweens.forEach((t) => t.kill());
    };
  }, [particles, activeIndex]);

  // Signature Petal Storm transition (1.45s coordinated timeline)
  const triggerUniverseTransition = useCallback(
    (direction: 1 | -1, targetIdx?: number) => {
      if (isTransitioning) return;
      const nextIndex =
        typeof targetIdx === 'number'
          ? targetIdx
          : (activeIndex + direction + FLORAL_UNIVERSES.length) % FLORAL_UNIVERSES.length;
      if (nextIndex === activeIndex) return;

      const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (prefersReduced) {
        setActiveIndex(nextIndex);
        return;
      }

      setIsTransitioning(true);
      const nextUniverse = FLORAL_UNIVERSES[nextIndex];
      const petals = petalNodesRef.current.filter(Boolean) as HTMLImageElement[];

      const tl = gsap.timeline({
        onComplete: () => {
          setIsTransitioning(false);
        },
      });

      // Phase 1: Enlarge current bouquet & accelerate petals into a vortex sweeping across viewport
      tl.to(
        bouquetWrapRef.current,
        {
          scale: 1.14,
          duration: 0.28,
          ease: 'power2.out',
        },
        0
      )
        .to(
          [bigTitleRef.current, infoRef.current],
          {
            opacity: 0,
            x: -direction * 60,
            duration: 0.32,
            ease: 'power2.in',
          },
          0
        )
        .to(
          petals,
          {
            x: (i) => -direction * (220 + (i % 5) * 140),
            y: (i) => Math.sin(i * 1.3) * 180,
            rotation: (i) => `+=${direction * (220 + (i % 4) * 110)}`,
            scale: (i) => 1.35 + (i % 3) * 0.45,
            opacity: 1,
            duration: 0.55,
            stagger: { each: 0.008, from: 'center' },
            ease: 'power3.in',
          },
          0.05
        )
        // Phase 2: Move bouquet out in the swipe direction while petals cover viewport
        .to(
          bouquetWrapRef.current,
          {
            x: -direction * 420,
            rotation: -direction * 14,
            opacity: 0,
            scale: 0.9,
            duration: 0.42,
            ease: 'power3.in',
          },
          0.24
        )
        // Phase 3: Transform palette & swap to next universe mid-storm
        .to(
          bgRef.current,
          {
            background: `radial-gradient(circle at 50% 44%, ${nextUniverse.palette.mid}55 0%, ${nextUniverse.palette.bgTo} 46%, ${nextUniverse.palette.bgFrom} 100%)`,
            duration: 0.65,
            ease: 'power2.inOut',
          },
          0.35
        )
        .call(
          () => {
            setActiveIndex(nextIndex);
            gsap.set(bouquetWrapRef.current, {
              x: direction * 420,
              rotation: direction * 14,
              scale: 0.88,
              opacity: 0,
            });
            gsap.set([bigTitleRef.current, infoRef.current], {
              x: direction * 70,
              opacity: 0,
            });
          },
          undefined,
          0.66
        )
        // Phase 4: Bring next bouquet in from opposite side & settle petals
        .to(
          bouquetWrapRef.current,
          {
            x: 0,
            rotation: 0,
            scale: 1,
            opacity: 1,
            duration: 0.72,
            ease: 'power3.out',
          },
          0.7
        )
        .to(
          petals,
          {
            x: 0,
            y: 0,
            scale: 1,
            opacity: (i) => particles[i]?.opacity ?? 0.75,
            duration: 0.78,
            stagger: { each: 0.01, from: 'random' },
            ease: 'power3.out',
          },
          0.72
        )
        .to(
          [bigTitleRef.current, infoRef.current],
          {
            x: 0,
            opacity: 1,
            duration: 0.62,
            stagger: 0.08,
            ease: 'power3.out',
          },
          0.8
        );

      // Ribbon stroke reveal
      if (ribbonTopRef.current && ribbonBotRef.current) {
        tl.fromTo(
          [ribbonTopRef.current, ribbonBotRef.current],
          { strokeDashoffset: 1200, opacity: 0.2 },
          { strokeDashoffset: 0, opacity: 0.65, duration: 0.9, ease: 'power2.out' },
          0.72
        );
      }
    },
    [activeIndex, isTransitioning, particles]
  );

  // Keyboard navigation
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight') triggerUniverseTransition(1);
      if (e.key === 'ArrowLeft') triggerUniverseTransition(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerUniverseTransition]);

  // Pointer / Touch swipe handlers
  const handlePointerDown = (e: React.PointerEvent) => {
    dragStartRef.current = { x: e.clientX, y: e.clientY, active: true };
  };

  const handlePointerUp = (e: React.PointerEvent) => {
    if (!dragStartRef.current.active) return;
    dragStartRef.current.active = false;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) {
      triggerUniverseTransition(dx < 0 ? 1 : -1);
    }
  };

  return (
    <section
      id="hero"
      ref={sectionRef}
      onPointerDown={handlePointerDown}
      onPointerUp={handlePointerUp}
      className="relative h-[100svh] min-h-[680px] w-full overflow-hidden select-none touch-pan-y"
    >
      {/* Dynamic Floral Universe Background */}
      <div
        ref={bgRef}
        className="absolute inset-0 transition-colors duration-700"
        style={{
          background: `radial-gradient(circle at 50% 44%, ${universe.palette.mid}55 0%, ${universe.palette.bgTo} 46%, ${universe.palette.bgFrom} 100%)`,
        }}
      />

      {/* Ambient glow halo behind bouquet */}
      <div
        className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[62vw] max-w-[760px] aspect-square rounded-full blur-[120px] opacity-35 pointer-events-none transition-colors duration-700"
        style={{ backgroundColor: universe.palette.soft }}
      />

      {/* Flowing Silk Ribbons SVG */}
      <svg
        className="absolute inset-0 w-full h-full pointer-events-none z-10 opacity-60"
        viewBox="0 0 1440 900"
        preserveAspectRatio="none"
        aria-hidden="true"
      >
        <path
          ref={ribbonTopRef}
          d="M-80 220 C 260 120, 520 340, 820 210 C 1100 90, 1280 260, 1520 150"
          fill="none"
          stroke={universe.ribbonColor}
          strokeWidth="2.5"
          strokeDasharray="1200"
          strokeDashoffset="0"
          strokeLinecap="round"
        />
        <path
          ref={ribbonBotRef}
          d="M-60 720 C 340 600, 620 820, 960 680 C 1200 580, 1340 740, 1520 650"
          fill="none"
          stroke={universe.palette.soft}
          strokeWidth="1.5"
          strokeDasharray="1200"
          strokeDashoffset="0"
          strokeLinecap="round"
        />
      </svg>

      {/* Layer 0: Far Background Individual Petals */}
      <div className="absolute inset-0 pointer-events-none z-10 overflow-hidden">
        {particles
          .filter((p) => p.layer === 0)
          .map((p) => (
            <img
              key={`p-${p.id}`}
              ref={(el) => {
                petalNodesRef.current[p.id] = el;
              }}
              src={`/assets/petals/${universe.id}/${universe.id}-${p.petalIndex}.webp`}
              alt=""
              aria-hidden="true"
              className="absolute gpu-layer blur-[1.5px]"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: 'auto',
                opacity: p.opacity,
                transform: `rotate(${p.rotation}deg)`,
              }}
            />
          ))}
      </div>

      {/* Oversized Editorial Typography Behind Bouquet */}
      <div
        ref={bigTitleRef}
        className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none z-20 px-4"
      >
        <span
          className="font-editorial text-[22vw] sm:text-[18vw] lg:text-[15.5vw] leading-[0.82] font-light tracking-[-0.02em] uppercase text-center whitespace-nowrap opacity-22"
          style={{ color: universe.palette.soft }}
        >
          {universe.shortName}
        </span>
      </div>

      {/* Layer 1: Midground Petals */}
      <div className="absolute inset-0 pointer-events-none z-20 overflow-hidden">
        {particles
          .filter((p) => p.layer === 1)
          .map((p) => (
            <img
              key={`p-${p.id}`}
              ref={(el) => {
                petalNodesRef.current[p.id] = el;
              }}
              src={`/assets/petals/${universe.id}/${universe.id}-${p.petalIndex}.webp`}
              alt=""
              aria-hidden="true"
              className="absolute gpu-layer drop-shadow-md"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: 'auto',
                opacity: p.opacity,
                transform: `rotate(${p.rotation}deg)`,
              }}
            />
          ))}
      </div>

      {/* Centerpiece Giant Floating Bouquet (65–80% viewport height) */}
      <div className="absolute inset-0 flex items-center justify-center z-30 pointer-events-none">
        <div
          ref={bouquetWrapRef}
          className="gpu-layer flex items-center justify-center h-[68vh] sm:h-[76vh] max-h-[820px] w-auto"
        >
          <img
            ref={bouquetImgRef}
            src={universe.bouquetSrc}
            alt={universe.name}
            draggable={false}
            className="animate-bouquet-float h-full w-auto max-w-[88vw] object-contain drop-shadow-[0_32px_55px_rgba(0,0,0,0.55)]"
          />
        </div>
      </div>

      {/* Layer 2: Foreground Petals (in front of bouquet for 3D depth) */}
      <div className="absolute inset-0 pointer-events-none z-40 overflow-hidden">
        {particles
          .filter((p) => p.layer === 2)
          .map((p) => (
            <img
              key={`p-${p.id}`}
              ref={(el) => {
                petalNodesRef.current[p.id] = el;
              }}
              src={`/assets/petals/${universe.id}/${universe.id}-${p.petalIndex}.webp`}
              alt=""
              aria-hidden="true"
              className="absolute gpu-layer drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)]"
              style={{
                left: `${p.x}%`,
                top: `${p.y}%`,
                width: `${p.size}px`,
                height: 'auto',
                opacity: p.opacity,
                transform: `rotate(${p.rotation}deg)`,
              }}
            />
          ))}
      </div>

      {/* Bottom Editorial HUD: Description, Counter, Arrows & Swipe Hint */}
      <div className="absolute bottom-0 left-0 right-0 z-50 px-6 sm:px-10 pb-7 sm:pb-10 flex flex-col sm:flex-row items-start sm:items-end justify-between gap-5 pointer-events-none">
        <div ref={infoRef} className="max-w-md pointer-events-auto">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-[11px] font-medium tracking-[0.34em] uppercase text-[#C5A46D]">
              Universe {universe.index} / 06
            </span>
            <span className="h-[1px] w-10 bg-white/25" />
            <span className="text-[11px] tracking-[0.22em] uppercase text-white/70">
              {universe.languageMeaning}
            </span>
          </div>
          <h1 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-light tracking-tight text-[#FFF8F1] leading-[1.02]">
            {universe.name}
          </h1>
          <p className="font-editorial italic text-xl sm:text-2xl text-[#ECA8BA] mt-1">
            “{universe.quote}”
          </p>
          <p className="text-xs sm:text-sm text-[#FFF8F1]/75 mt-2.5 leading-relaxed max-w-sm">
            {universe.description}
          </p>
        </div>

        {/* Controls: Arrows + Universe Dots + Swipe Cue */}
        <div className="flex flex-col items-start sm:items-end gap-4 pointer-events-auto w-full sm:w-auto">
          <div className="flex items-center gap-2.5">
            {FLORAL_UNIVERSES.map((item, idx) => (
              <button
                key={item.id}
                onClick={() => triggerUniverseTransition(idx > activeIndex ? 1 : -1, idx)}
                aria-label={`Switch to ${item.name}`}
                className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                  idx === activeIndex ? 'w-8 bg-[#FFF8F1]' : 'w-2 bg-[#FFF8F1]/30 hover:bg-[#FFF8F1]/60'
                }`}
              />
            ))}
          </div>

          <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
            <span className="flex items-center gap-1.5 text-[10px] uppercase tracking-[0.28em] text-[#FFF8F1]/65">
              <Sparkles className="w-3.5 h-3.5 text-[#C5A46D]" />
              Drag, Swipe or Use Arrows
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => triggerUniverseTransition(-1)}
                disabled={isTransitioning}
                aria-label="Previous floral universe"
                className="w-11 h-11 rounded-full border border-white/25 bg-black/25 backdrop-blur-md flex items-center justify-center text-[#FFF8F1] hover:border-[#C5A46D] hover:bg-[#C5A46D]/20 transition-all cursor-pointer disabled:opacity-40"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                onClick={() => triggerUniverseTransition(1)}
                disabled={isTransitioning}
                aria-label="Next floral universe"
                className="w-11 h-11 rounded-full border border-white/25 bg-black/25 backdrop-blur-md flex items-center justify-center text-[#FFF8F1] hover:border-[#C5A46D] hover:bg-[#C5A46D]/20 transition-all cursor-pointer disabled:opacity-40"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
