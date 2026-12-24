"use client";

import { useRef } from 'react';
import SteeringWheelAsset from './SteeringWheelAsset';
import MagneticButton from './MagneticButton';
import { ChevronDown } from 'lucide-react';
import { gsap, useGSAP } from '../lib/gsap';

export default function Hero() {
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

          // Reduced motion: just make everything visible, no movement.
          if (reduce) {
            gsap.set('[data-hero-line] span, [data-hero-fade], [data-hero-wheel]', {
              autoAlpha: 1,
              yPercent: 0,
              y: 0,
            });
            return;
          }

          // Intro choreography.
          const tl = gsap.timeline({ defaults: { ease: 'power4.out' } });

          tl.from('[data-hero-line] span', {
            yPercent: 120,
            duration: 1.1,
            stagger: 0.12,
          })
            .from(
              '[data-hero-fade]',
              { autoAlpha: 0, y: 24, duration: 0.9, stagger: 0.12 },
              '-=0.6',
            )
            .from(
              '[data-hero-wheel]',
              { autoAlpha: 0, scale: 0.9, x: 40, filter: 'blur(12px)', duration: 1.4 },
              '-=1.1',
            );

          // Perpetual float on the wheel.
          gsap.to(wheelRef.current, {
            y: 18,
            duration: 4,
            ease: 'sine.inOut',
            repeat: -1,
            yoyo: true,
          });

          // Parallax: wheel drifts up and scales subtly as the hero scrolls away.
          gsap.to('[data-hero-wheel]', {
            yPercent: -18,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          });

          // Copy lifts and fades on scroll-out for depth.
          gsap.to('[data-hero-copy]', {
            yPercent: -30,
            autoAlpha: 0,
            ease: 'none',
            scrollTrigger: {
              trigger: root.current,
              start: 'top top',
              end: 'bottom top',
              scrub: 1,
            },
          });
        },
      );
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden bg-[#FAFAFA] dark:bg-[#000000] transition-colors duration-500 pt-24"
    >
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(0,0,0,0.03)_0%,transparent_70%)] dark:bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.03)_0%,transparent_70%)]" />

      <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center relative z-10">
        {/* Content */}
        <div data-hero-copy className="flex flex-col justify-center items-start z-20">
          <h1 className="font-sans text-5xl md:text-7xl lg:text-[80px] font-semibold leading-[1.05] tracking-tight text-black dark:text-white mb-6">
            <span data-hero-line className="block overflow-hidden">
              <span className="block">Premium.</span>
            </span>
            <span data-hero-line className="block overflow-hidden">
              <span className="block text-black/40 dark:text-white/40">Precise.</span>
            </span>
            <span data-hero-line className="block overflow-hidden">
              <span className="block text-steer-red">Personal.</span>
            </span>
          </h1>
          <p
            data-hero-fade
            className="text-black/60 dark:text-white/60 text-lg max-w-md font-sans font-normal tracking-tight leading-relaxed"
          >
            Bespoke steering wheels engineered exclusively for BMW. The ultimate connection between driver and machine.
          </p>

          <div data-hero-fade className="flex items-center gap-6 mt-10">
            <MagneticButton
              href="/collections"
              className="bg-steer-red text-white px-8 py-4 rounded-full font-medium tracking-wide shadow-lg shadow-steer-red/20 text-sm transition-colors hover:bg-steer-red-hover"
            >
              View Collection
            </MagneticButton>
            <a
              href="#innovation"
              className="text-black dark:text-white font-medium hover:opacity-70 transition-opacity flex items-center gap-2 text-sm"
            >
              Explore More <ChevronDown size={16} />
            </a>
          </div>
        </div>

        {/* Visual Asset */}
        <div
          data-hero-wheel
          className="relative flex justify-center lg:justify-end mt-12 lg:mt-0"
        >
          <div ref={wheelRef} className="will-change-transform">
            <SteeringWheelAsset className="w-[300px] sm:w-[400px] md:w-[450px] lg:w-[550px] drop-shadow-2xl relative z-10" />
          </div>
        </div>
      </div>

      {/* Scroll cue */}
      <div
        data-hero-fade
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2 text-black/40 dark:text-white/40"
      >
        <span className="text-[10px] font-medium tracking-[0.3em] uppercase">Scroll</span>
        <ChevronDown size={16} className="animate-bounce" />
      </div>
    </section>
  );
}
