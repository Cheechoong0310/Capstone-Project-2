"use client";

import { useRef } from 'react';
import SteeringWheelAsset from './SteeringWheelAsset';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';

const FEATURES = [
  {
    title: 'Premium Nappa Leather',
    body: 'Designed for maximum comfort, confidence, and control.',
    pos: 'top-[16%] left-[6%] md:top-[18%] md:left-[12%] items-start text-left',
  },
  {
    title: 'Dry Carbon Fibre Finishing',
    body: 'Showcasing a cleaner carbon weave, refined surface detailing, and precise fitment that complements the original BMW interior design.',
    pos: 'top-[44%] right-[6%] items-end text-right',
  },
  {
    title: 'Premium Quality Materials',
    body: 'Carefully selected materials and refined craftsmanship for lasting quality.',
    pos: 'bottom-[8%] left-[6%] md:bottom-[18%] md:left-[12%] items-start text-left',
  },
];

export default function ScrollLockExperience() {
  const root = useRef<HTMLElement>(null);
  const wheelRef = useRef<HTMLDivElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();

      mm.add(
        {
          animate: '(prefers-reduced-motion: no-preference)',
          reduce: '(prefers-reduced-motion: reduce)',
        },
        (ctx) => {
          const { reduce } = ctx.conditions as { reduce: boolean };

          if (reduce) {
            gsap.set('[data-callout]', { autoAlpha: 1, y: 0 });
            return;
          }

          // Master timeline pinned across the tall section. The scrollbar
          // scrubs the whole choreography (Locomotive-style sequence).
          const tl = gsap.timeline({
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: 'bottom bottom',
              scrub: 1,
              pin: '[data-stage]',
              anticipatePin: 1,
            },
          });

          // Phase 1 — wheel settles into place: scales down, rotates upright.
          tl.fromTo(
            wheelRef.current,
            { scale: 1.35, rotation: -40, yPercent: -12 },
            { scale: 0.9, rotation: 0, yPercent: 0, ease: 'power2.out', duration: 1.2 },
          )
            // Background vignette intensifies.
            .fromTo(
              '[data-vignette]',
              { autoAlpha: 0 },
              { autoAlpha: 1, duration: 0.8 },
              '<',
            );

          // Phase 2 — feature callouts reveal one by one, in rhythm.
          FEATURES.forEach((_, i) => {
            tl.fromTo(
              `[data-callout="${i}"]`,
              { autoAlpha: 0, y: 30 },
              { autoAlpha: 1, y: 0, duration: 0.5, ease: 'power3.out' },
              0.9 + i * 0.7,
            ).to(
              `[data-callout="${i}"] [data-line]`,
              { scaleX: 1, duration: 0.5, ease: 'power2.out' },
              '<0.1',
            );
          });

          // Final state — wheel returns to upright, no rotation offset.
          tl.to(wheelRef.current, { rotation: 0, ease: 'none', duration: 2 }, 1);
        },
      );

      // Ensure layout is measured correctly once images/fonts settle.
      ScrollTrigger.refresh();
    },
    { scope: root },
  );

  return (
    <section
      id="innovation"
      ref={root}
      className="h-[350vh] relative bg-[#FAFAFA] dark:bg-[#000000] transition-colors duration-300"
    >
      <div
        data-stage
        className="h-screen w-full overflow-hidden flex items-center justify-center"
      >
        {/* Background vignette */}
        <div
          data-vignette
          className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,0,0,0.05)_0%,transparent_70%)] dark:bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.05)_0%,transparent_70%)]"
        />

        {/* Section label */}
        <div className="absolute top-10 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-[0.4em] uppercase text-black/40 dark:text-white/40">
          Engineered to the Millimetre
        </div>

        {/* Wheel */}
        <div
          ref={wheelRef}
          className="relative z-20 w-[230px] h-[230px] md:w-[560px] md:h-[560px] drop-shadow-[0_20px_50px_rgba(0,0,0,0.12)] dark:drop-shadow-[0_20px_50px_rgba(255,255,255,0.06)] flex justify-center items-center will-change-transform"
        >
          <SteeringWheelAsset className="w-full h-full" />
        </div>

        {/* Feature callouts */}
        <div className="absolute inset-0 max-w-7xl mx-auto px-6 z-30 pointer-events-none">
          {FEATURES.map((f, i) => (
            <div
              key={f.title}
              data-callout={i}
              className={`absolute flex flex-col ${f.pos} ${i === 1 ? 'hidden md:flex' : 'flex'}`}
            >
              <div className="text-black dark:text-white text-base font-bold tracking-wide">
                {f.title}
              </div>
              <div className="text-black/55 dark:text-white/45 text-sm font-normal mt-1.5 max-w-[200px] leading-relaxed">
                {f.body}
              </div>
              <div
                data-line
                className="w-20 h-[1px] bg-steer-red mt-3 origin-left"
                style={{ transform: 'scaleX(0)' }}
              />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
