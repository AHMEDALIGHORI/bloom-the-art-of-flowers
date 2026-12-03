'use client';

import { useRef, useState } from 'react';
import gsap from 'gsap';
import { Gift, RotateCcw, Sparkles, Trash2 } from 'lucide-react';
import { FLORAL_UNIVERSES, FloralUniverse, WRAP_STYLES, WrapStyle } from '@/data/bloomData';
import { BorderBeam, ShimmerButton, BlurText, FloralMarquee } from '@/components/ui/AnimatedPrimitives';

interface PlacedStem {
  uid: string;
  flowerId: FloralUniverse['id'];
  flowerSrc: string;
  name: string;
  angle: number;
  offsetX: number;
  offsetY: number;
  scale: number;
  zIndex: number;
}

interface BurstPetal {
  uid: string;
  src: string;
  angle: number;
  distance: number;
}

export default function BouquetBuilder() {
  const [stems, setStems] = useState<PlacedStem[]>([]);
  const [isWrapped, setIsWrapped] = useState(false);
  const [isWrappingAnim, setIsWrappingAnim] = useState(false);
  const [selectedWrap, setSelectedWrap] = useState<WrapStyle>(WRAP_STYLES[0]);
  const [giftNote, setGiftNote] = useState('Let your feelings bloom.');
  const [burstPetals, setBurstPetals] = useState<BurstPetal[]>([]);

  const centerStageRef = useRef<HTMLDivElement>(null);
  const stemsGroupRef = useRef<HTMLDivElement>(null);
  const paperLeftRef = useRef<HTMLDivElement>(null);
  const paperRightRef = useRef<HTMLDivElement>(null);
  const ribbonRef = useRef<HTMLDivElement>(null);
  const wrappedViewRef = useRef<HTMLDivElement>(null);
  const tagRef = useRef<HTMLDivElement>(null);

  const addFlower = (universe: FloralUniverse, sourceEl: HTMLElement | null) => {
    if (isWrapped) {
      setIsWrapped(false);
    }
    if (stems.length >= 12) return;

    const index = stems.length;
    const spreadPattern = [0, -14, 14, -26, 26, -8, 8, -20, 20, -32, 32, 0];
    const angle = spreadPattern[index % spreadPattern.length];
    const offsetX = angle * 1.45;
    const offsetY = Math.abs(angle) * 0.65 - (index % 3) * 8;
    const scale = 0.94 + (index % 3) * 0.06;
    const uid = `${universe.id}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;

    const newStem: PlacedStem = {
      uid,
      flowerId: universe.id,
      flowerSrc: universe.flowerSrc,
      name: universe.name,
      angle,
      offsetX,
      offsetY,
      scale,
      zIndex: 10 + index,
    };

    setStems((prev) => [...prev, newStem]);

    // Animate newly placed stem along a curved path from clicked flower to center
    requestAnimationFrame(() => {
      const stemNode = document.getElementById(`stem-${uid}`);
      if (stemNode && sourceEl && centerStageRef.current) {
        const srcRect = sourceEl.getBoundingClientRect();
        const dstRect = centerStageRef.current.getBoundingClientRect();
        const startX = srcRect.left + srcRect.width / 2 - (dstRect.left + dstRect.width / 2);
        const startY = srcRect.top + srcRect.height / 2 - (dstRect.top + dstRect.height / 2);

        gsap.fromTo(
          stemNode,
          {
            x: startX,
            y: startY,
            rotation: startX > 0 ? 35 : -35,
            scale: 0.48,
            opacity: 0.2,
          },
          {
            x: offsetX,
            y: offsetY,
            rotation: angle,
            scale,
            opacity: 1,
            duration: 0.78,
            ease: 'back.out(1.25)',
          }
        );
      }
    });

    // Burst matching individual petals
    const burst: BurstPetal[] = Array.from({ length: 7 }).map((_, i) => ({
      uid: `${uid}-p-${i}`,
      src: `/assets/petals/${universe.id}/${universe.id}-${(i % 6) + 1}.webp`,
      angle: (i / 7) * Math.PI * 2 + Math.random() * 0.4,
      distance: 90 + Math.random() * 110,
    }));
    setBurstPetals(burst);

    requestAnimationFrame(() => {
      burst.forEach((bp) => {
        const el = document.getElementById(`burst-${bp.uid}`);
        if (!el) return;
        gsap.fromTo(
          el,
          { x: 0, y: 0, scale: 0.4, opacity: 1, rotation: 0 },
          {
            x: Math.cos(bp.angle) * bp.distance,
            y: Math.sin(bp.angle) * bp.distance - 30,
            scale: 1.15,
            opacity: 0,
            rotation: (Math.random() - 0.5) * 260,
            duration: 0.95,
            ease: 'power3.out',
          }
        );
      });
    });
  };

  const removeLastStem = () => {
    setIsWrapped(false);
    setStems((prev) => prev.slice(0, -1));
  };

  const resetBouquet = () => {
    setIsWrapped(false);
    setStems([]);
  };

  const handleWrapBouquet = () => {
    if (stems.length === 0 || isWrappingAnim) return;
    setIsWrappingAnim(true);

    const tl = gsap.timeline({
      onComplete: () => {
        setIsWrapped(true);
        setIsWrappingAnim(false);
      },
    });

    // 1. Lift the arrangement
    tl.to(stemsGroupRef.current, {
      y: -24,
      scale: 0.94,
      duration: 0.45,
      ease: 'power2.out',
    })
      // 2. Fold wrapping paper panels around stems
      .fromTo(
        paperLeftRef.current,
        { opacity: 0, x: -70, rotation: -22, scaleY: 0.7 },
        { opacity: 0.95, x: 0, rotation: -6, scaleY: 1, duration: 0.55, ease: 'power3.out' },
        '-=0.15'
      )
      .fromTo(
        paperRightRef.current,
        { opacity: 0, x: 70, rotation: 22, scaleY: 0.7 },
        { opacity: 0.95, x: 0, rotation: 6, scaleY: 1, duration: 0.55, ease: 'power3.out' },
        '-=0.48'
      )
      // 3. Wrap satin ribbon into a bow
      .fromTo(
        ribbonRef.current,
        { scaleX: 0, opacity: 0 },
        { scaleX: 1, opacity: 1, duration: 0.48, ease: 'back.out(1.6)' },
        '-=0.1'
      )
      // 4. Crossfade cleanly into the studio-wrapped bouquet + reveal gift tag
      .to(
        [stemsGroupRef.current, paperLeftRef.current, paperRightRef.current, ribbonRef.current],
        { opacity: 0, duration: 0.35, ease: 'power2.in' },
        '+=0.15'
      );

    requestAnimationFrame(() => {
      if (wrappedViewRef.current) {
        gsap.fromTo(
          wrappedViewRef.current,
          { opacity: 0, scale: 0.9, y: 20 },
          { opacity: 1, scale: 1, y: 0, duration: 0.7, delay: 1.45, ease: 'power3.out' }
        );
      }
      if (tagRef.current) {
        gsap.fromTo(
          tagRef.current,
          { opacity: 0, y: 18, rotation: -6 },
          { opacity: 1, y: 0, rotation: -3, duration: 0.6, delay: 1.75, ease: 'back.out(1.4)' }
        );
      }
    });
  };

  return (
    <>
      <FloralMarquee
        items={[
          'Eternal Roses',
          'Peony Dreams',
          'Golden Sunshine',
          'Lavender Whisper',
          'Ivory Elegance',
          'Tulip Symphony',
        ]}
      />
      <section
        id="atelier"
        className="relative py-28 sm:py-36 px-6 sm:px-10 bg-gradient-to-b from-[#16080E] via-[#220D16] to-[#17090F] text-[#FFF8F1] overflow-hidden"
      >
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="text-center max-w-2xl mx-auto mb-14 sm:mb-18">
            <p className="text-[11px] uppercase tracking-[0.38em] text-[#C5A46D] mb-3">
              Interactive Floral Atelier
            </p>
            <h2 className="font-editorial text-4xl sm:text-6xl font-light leading-[1.05]">
              <BlurText text="Build your own bouquet." />
            </h2>
          <p className="text-sm text-[#FFF8F1]/70 mt-4 leading-relaxed">
            Tap any isolated stem below to place it into your arrangement—then wrap it in French cotton paper and silk ribbon.
          </p>
        </div>

        {/* Interactive Stage: 3 flowers left | Center Bouquet Stage | 3 flowers right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left 3 Flowers */}
          <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-3.5">
            {FLORAL_UNIVERSES.slice(0, 3).map((u) => (
              <button
                key={u.id}
                onClick={(e) => addFlower(u, e.currentTarget)}
                className="group relative flex flex-col lg:flex-row items-center gap-3 p-3.5 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] hover:border-[#C5A46D]/50 transition-all cursor-pointer text-left"
              >
                <div className="w-16 h-20 sm:w-20 sm:h-24 shrink-0 flex items-center justify-center">
                  <img
                    src={u.flowerSrc}
                    alt={u.name}
                    className="h-full w-auto object-contain group-hover:scale-110 transition-transform duration-300 drop-shadow-md"
                  />
                </div>
                <div className="text-center lg:text-left">
                  <span className="block font-editorial text-lg sm:text-xl text-[#FFF8F1]">
                    {u.name}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.26em] text-[#ECA8BA]/80">
                    + Add Stem
                  </span>
                </div>
              </button>
            ))}
          </div>

          {/* Center Bouquet Assembly & Wrapping Stage */}
          <div className="lg:col-span-6 flex flex-col items-center">
            <div
              ref={centerStageRef}
              className="relative w-full max-w-[460px] h-[440px] sm:h-[520px] rounded-[36px] border border-white/12 bg-[radial-gradient(circle_at_50%_40%,rgba(236,168,186,0.14),rgba(18,6,11,0.85))] flex items-center justify-center overflow-hidden shadow-[0_30px_90px_rgba(0,0,0,0.5)]"
            >
              <BorderBeam duration={10} colorFrom="#C5A46D" colorTo="#ECA8BA" />
              {/* Empty Prompt */}
              {stems.length === 0 && !isWrapped && (
                <div className="text-center px-8 pointer-events-none">
                  <Sparkles className="w-7 h-7 text-[#C5A46D]/70 mx-auto mb-3" />
                  <p className="font-editorial text-2xl sm:text-3xl text-[#FFF8F1]/85">
                    Your vessel awaits
                  </p>
                  <p className="text-xs text-[#FFF8F1]/50 mt-2 uppercase tracking-[0.24em]">
                    Select stems from either side
                  </p>
                </div>
              )}

              {/* Placed Photorealistic Stems */}
              {!isWrapped && (
                <div
                  ref={stemsGroupRef}
                  className="relative w-full h-full flex items-center justify-center"
                >
                  {stems.map((s) => (
                    <img
                      key={s.uid}
                      id={`stem-${s.uid}`}
                      src={s.flowerSrc}
                      alt={s.name}
                      className="absolute bottom-14 h-[74%] w-auto object-contain origin-bottom pointer-events-none drop-shadow-[0_14px_24px_rgba(0,0,0,0.45)] gpu-layer"
                      style={{
                        zIndex: s.zIndex,
                        transform: `translate3d(${s.offsetX}px, ${s.offsetY}px, 0) rotate(${s.angle}deg) scale(${s.scale})`,
                      }}
                    />
                  ))}
                </div>
              )}

              {/* Animated Folding Paper & Satin Ribbon Overlay during Wrap Transition */}
              <div
                ref={paperLeftRef}
                className="absolute bottom-6 left-1/2 -ml-28 w-28 h-52 rounded-tl-[40px] rounded-bl-[14px] pointer-events-none opacity-0 z-30 shadow-xl"
                style={{ backgroundColor: selectedWrap.paperColor }}
              />
              <div
                ref={paperRightRef}
                className="absolute bottom-6 left-1/2 w-28 h-52 rounded-tr-[40px] rounded-br-[14px] pointer-events-none opacity-0 z-30 shadow-xl"
                style={{ backgroundColor: selectedWrap.paperColor }}
              />
              <div
                ref={ribbonRef}
                className="absolute bottom-24 left-1/2 -translate-x-1/2 w-40 h-5 rounded-full pointer-events-none opacity-0 z-40 flex items-center justify-center shadow-lg"
                style={{ backgroundColor: selectedWrap.ribbonColor }}
              >
                <span className="w-6 h-6 rounded-full border-2 border-white/70 bg-white/20" />
              </div>

              {/* Wrapped Result State */}
              {isWrapped && (
                <div
                  ref={wrappedViewRef}
                  className="relative w-full h-full flex flex-col items-center justify-center p-6 z-40"
                >
                  <img
                    src={selectedWrap.wrappedSrc}
                    alt={`Wrapped in ${selectedWrap.name}`}
                    className="h-[78%] w-auto object-contain drop-shadow-[0_26px_45px_rgba(0,0,0,0.55)]"
                  />
                  {/* Luxury Gift Tag */}
                  <div
                    ref={tagRef}
                    className="absolute bottom-7 right-7 max-w-[200px] px-4 py-3 rounded-xl bg-[#FFF8F1] text-[#2A1019] shadow-2xl border border-[#C5A46D]/50"
                  >
                    <p className="text-[9px] uppercase tracking-[0.3em] text-[#792B43] font-semibold">
                      Wrapped with love.
                    </p>
                    <p className="font-editorial italic text-base leading-snug mt-0.5">
                      “{giftNote}”
                    </p>
                  </div>
                </div>
              )}

              {/* Petal Burst Particles */}
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none z-50">
                {burstPetals.map((bp) => (
                  <img
                    key={bp.uid}
                    id={`burst-${bp.uid}`}
                    src={bp.src}
                    alt=""
                    aria-hidden="true"
                    className="absolute w-10 h-auto object-contain opacity-0"
                  />
                ))}
              </div>

              {/* Stem Counter Pill */}
              <div className="absolute top-4 left-4 px-3.5 py-1.5 rounded-full bg-black/35 backdrop-blur-md border border-white/10 text-[10px] uppercase tracking-[0.26em] text-[#FFF8F1]/80 z-50">
                {isWrapped ? selectedWrap.name : `${stems.length} / 12 Stems`}
              </div>
            </div>

            {/* Wrapping Style Selector + Actions */}
            <div className="w-full max-w-[460px] mt-6 space-y-4">
              <div className="grid grid-cols-3 gap-2.5">
                {WRAP_STYLES.map((style) => {
                  const active = selectedWrap.id === style.id;
                  return (
                    <button
                      key={style.id}
                      onClick={() => setSelectedWrap(style)}
                      className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                        active
                          ? 'border-[#C5A46D] bg-[#C5A46D]/15'
                          : 'border-white/10 bg-white/[0.03] hover:border-white/30'
                      }`}
                    >
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/30"
                          style={{ backgroundColor: style.paperColor }}
                        />
                        <span
                          className="w-3.5 h-3.5 rounded-full border border-white/30"
                          style={{ backgroundColor: style.ribbonColor }}
                        />
                      </div>
                      <span className="block text-[11px] font-medium text-[#FFF8F1]">
                        {style.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Gift Note Input */}
              <input
                type="text"
                value={giftNote}
                onChange={(e) => setGiftNote(e.target.value)}
                maxLength={48}
                placeholder="Write a note for the gift tag..."
                className="w-full px-4 py-2.5 rounded-xl bg-white/[0.04] border border-white/12 text-xs text-[#FFF8F1] placeholder:text-[#FFF8F1]/40 focus:outline-none focus:border-[#C5A46D]"
              />

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5">
                <ShimmerButton
                  onClick={handleWrapBouquet}
                  disabled={stems.length === 0 || isWrappingAnim}
                  className="flex-1 py-3.5 px-6 rounded-full bg-gradient-to-r from-[#792B43] via-[#A4133C] to-[#792B43] hover:brightness-110 text-[#FFF8F1] text-xs uppercase tracking-[0.26em] font-medium transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shadow-lg"
                >
                  <Gift className="w-4 h-4" />
                  {isWrapped ? 'Re-Wrap Bouquet' : 'Wrap My Bouquet'}
                </ShimmerButton>
                <button
                  onClick={removeLastStem}
                  disabled={stems.length === 0}
                  title="Remove last stem"
                  className="p-3.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#ECA8BA] text-[#FFF8F1]/80 transition-colors cursor-pointer disabled:opacity-30"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
                <button
                  onClick={resetBouquet}
                  disabled={stems.length === 0 && !isWrapped}
                  title="Reset bouquet"
                  className="p-3.5 rounded-full border border-white/15 bg-white/[0.04] hover:border-[#ECA8BA] text-[#FFF8F1]/80 transition-colors cursor-pointer disabled:opacity-30"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Right 3 Flowers */}
          <div className="lg:col-span-3 grid grid-cols-3 lg:grid-cols-1 gap-3.5">
            {FLORAL_UNIVERSES.slice(3, 6).map((u) => (
              <button
                key={u.id}
                onClick={(e) => addFlower(u, e.currentTarget)}
                className="group relative flex flex-col lg:flex-row items-center gap-3 p-3.5 rounded-2xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.08] hover:border-[#C5A46D]/50 transition-all cursor-pointer text-left"
              >
                <div className="w-16 h-20 sm:w-20 sm:h-24 shrink-0 flex items-center justify-center">
                  <img
                    src={u.flowerSrc}
                    alt={u.name}
                    className="h-full w-auto object-contain group-hover:scale-110 transition-transform duration-300 drop-shadow-md"
                  />
                </div>
                <div className="text-center lg:text-left">
                  <span className="block font-editorial text-lg sm:text-xl text-[#FFF8F1]">
                    {u.name}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.26em] text-[#ECA8BA]/80">
                    + Add Stem
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>
      </div>
    </section>
    </>
  );
}
