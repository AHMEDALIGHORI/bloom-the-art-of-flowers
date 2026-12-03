'use client';

import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { STORY_CHAPTERS } from '@/data/bloomData';

gsap.registerPlugin(ScrollTrigger);

export default function ScrollBloomStory() {
  const bloomPinRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const headlineRef = useRef<HTMLDivElement>(null);
  const progressBarRef = useRef<HTMLDivElement>(null);
  const storyContainerRef = useRef<HTMLDivElement>(null);
  const [bloomPercent, setBloomPercent] = useState(0);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const video = videoRef.current;

    const ctx = gsap.context(() => {
      if (!prefersReduced && bloomPinRef.current) {
        let targetTime = 0;
        let rafId = 0;

        const syncVideo = () => {
          if (video && video.readyState >= 2 && Number.isFinite(video.duration) && video.duration > 0) {
            const diff = targetTime - video.currentTime;
            if (Math.abs(diff) > 0.015) {
              video.currentTime += diff * 0.18;
            }
          }
          rafId = requestAnimationFrame(syncVideo);
        };
        rafId = requestAnimationFrame(syncVideo);

        ScrollTrigger.create({
          trigger: bloomPinRef.current,
          start: 'top top',
          end: '+=220%',
          pin: true,
          scrub: true,
          onUpdate: (self) => {
            const p = self.progress;
            setBloomPercent(Math.round(p * 100));
            if (video && Number.isFinite(video.duration) && video.duration > 0) {
              targetTime = p * Math.max(0.1, video.duration - 0.05);
            }
            if (progressBarRef.current) {
              progressBarRef.current.style.transform = `scaleX(${p})`;
            }
            if (headlineRef.current) {
              const reveal = gsap.utils.clamp(0, 1, (p - 0.18) / 0.45);
              headlineRef.current.style.opacity = String(reveal);
              headlineRef.current.style.transform = `translate3d(0, ${(1 - reveal) * 44}px, 0)`;
            }
          },
        });

        return () => cancelAnimationFrame(rafId);
      }

      // Story chapters cinematic masks, parallax & slow zoom
      const cards = storyContainerRef.current?.querySelectorAll('.story-chapter-card');
      cards?.forEach((card) => {
        const media = card.querySelector('.story-media-wrap');
        const img = card.querySelector('.story-media-img');
        const text = card.querySelector('.story-text-col');

        if (media) {
          gsap.fromTo(
            media,
            { clipPath: 'inset(14% 6% 14% 6% round 28px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 24px)',
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top 85%',
                end: 'center center',
                scrub: 1,
              },
            }
          );
        }

        if (img) {
          gsap.fromTo(
            img,
            { scale: 1.18, yPercent: -6 },
            {
              scale: 1.0,
              yPercent: 6,
              ease: 'none',
              scrollTrigger: {
                trigger: card,
                start: 'top bottom',
                end: 'bottom top',
                scrub: true,
              },
            }
          );
        }

        if (text) {
          gsap.fromTo(
            text,
            { opacity: 0, y: 42 },
            {
              opacity: 1,
              y: 0,
              duration: 0.9,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: card,
                start: 'top 72%',
                toggleActions: 'play none none reverse',
              },
            }
          );
        }
      });
    });

    return () => ctx.revert();
  }, []);

  return (
    <section id="story" className="relative bg-[#14070C] text-[#FFF8F1]">
      {/* Pinned Scroll-Controlled Macro Rosebud Blooming Scene */}
      <div
        ref={bloomPinRef}
        className="relative h-[100svh] w-full overflow-hidden flex items-center justify-center bg-[#0F0509]"
      >
        <video
          ref={videoRef}
          src="/assets/videos/rose-bloom.mp4"
          muted
          playsInline
          preload="auto"
          className="absolute inset-0 w-full h-full object-cover opacity-90"
        />

        {/* Cinematic Vignette */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 50% 50%, transparent 28%, rgba(15, 5, 9, 0.78) 100%)',
          }}
        />

        {/* Overlay Typography */}
        <div
          ref={headlineRef}
          className="relative z-20 max-w-4xl mx-auto px-6 text-center pointer-events-none"
          style={{ opacity: 0 }}
        >
          <p className="text-[11px] uppercase tracking-[0.42em] text-[#C5A46D] mb-4">
            Scroll to Unfold
          </p>
          <h2 className="font-editorial text-4xl sm:text-6xl lg:text-7xl font-light leading-[1.06] text-[#FFF8F1] drop-shadow-[0_10px_30px_rgba(0,0,0,0.7)]">
            Beautiful things take time to <span className="italic text-[#ECA8BA]">bloom.</span>
          </h2>
        </div>

        {/* Bottom Bloom Progress Bar */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-2.5 w-64 sm:w-80">
          <div className="w-full flex items-center justify-between text-[10px] uppercase tracking-[0.3em] text-[#FFF8F1]/70">
            <span>Rosebud</span>
            <span className="text-[#C5A46D]">{bloomPercent}%</span>
            <span>Full Bloom</span>
          </div>
          <div className="w-full h-[2px] bg-white/15 rounded-full overflow-hidden">
            <div
              ref={progressBarRef}
              className="h-full w-full bg-gradient-to-r from-[#792B43] via-[#ECA8BA] to-[#C5A46D] origin-left"
              style={{ transform: 'scaleX(0)' }}
            />
          </div>
        </div>
      </div>

      {/* Brand Story Chapters */}
      <div ref={storyContainerRef} className="relative py-28 sm:py-36 px-6 sm:px-12 max-w-7xl mx-auto">
        <div className="text-center max-w-2xl mx-auto mb-20 sm:mb-28">
          <p className="text-[11px] uppercase tracking-[0.38em] text-[#C5A46D] mb-4">
            The BLOOM Maison
          </p>
          <h3 className="font-editorial text-4xl sm:text-5xl lg:text-6xl font-light leading-tight">
            From sunrise fields to <span className="italic text-[#ECA8BA]">silk-wrapped poetry.</span>
          </h3>
        </div>

        <div className="space-y-24 sm:space-y-36">
          {STORY_CHAPTERS.map((chapter, idx) => {
            const isReversed = idx % 2 === 1;
            return (
              <div
                key={chapter.id}
                className="story-chapter-card grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-center"
              >
                <div
                  className={`lg:col-span-7 ${isReversed ? 'lg:order-2' : 'lg:order-1'}`}
                >
                  <div className="story-media-wrap relative aspect-[16/10] w-full overflow-hidden rounded-3xl border border-white/10 bg-[#230E15]">
                    <img
                      src={chapter.imageSrc}
                      alt={chapter.title}
                      loading="lazy"
                      className="story-media-img w-full h-full object-cover gpu-layer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent pointer-events-none" />
                  </div>
                </div>

                <div
                  className={`story-text-col lg:col-span-5 ${isReversed ? 'lg:order-1 lg:pr-6' : 'lg:order-2 lg:pl-6'}`}
                >
                  <p className="text-[11px] uppercase tracking-[0.36em] text-[#C5A46D] mb-4">
                    {chapter.eyebrow}
                  </p>
                  <h4 className="font-editorial text-3xl sm:text-5xl font-light text-[#FFF8F1] leading-[1.1] mb-5">
                    {chapter.title}
                  </h4>
                  <p className="text-sm sm:text-base text-[#FFF8F1]/75 leading-relaxed">
                    {chapter.caption}
                  </p>
                  <div className="mt-8 h-[1px] w-20 bg-gradient-to-r from-[#C5A46D] to-transparent" />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
