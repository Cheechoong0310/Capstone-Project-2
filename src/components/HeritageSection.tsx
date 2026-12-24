"use client";

import { useRef, useState, useCallback, useEffect } from 'react';
import { gsap, useGSAP } from '../lib/gsap';
import oldF10 from '../../old_f10.png';
import newF10 from '../../new_f10.png';

// ─── Before / After slider ────────────────────────────────────────────────────

function BeforeAfterSlider() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [pct, setPct] = useState(50); // 0–100, position of the divider
  const dragging = useRef(false);

  const clamp = (v: number) => Math.min(100, Math.max(0, v));

  const updateFromEvent = useCallback((clientX: number) => {
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    setPct(clamp(((clientX - rect.left) / rect.width) * 100));
  }, []);

  // Mouse
  const onMouseDown = (e: React.MouseEvent) => {
    dragging.current = true;
    updateFromEvent(e.clientX);
  };
  useEffect(() => {
    const onMove = (e: MouseEvent) => { if (dragging.current) updateFromEvent(e.clientX); };
    const onUp   = () => { dragging.current = false; };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    return () => { window.removeEventListener('mousemove', onMove); window.removeEventListener('mouseup', onUp); };
  }, [updateFromEvent]);

  // Touch
  const onTouchStart = (e: React.TouchEvent) => {
    dragging.current = true;
    updateFromEvent(e.touches[0].clientX);
  };
  useEffect(() => {
    const onMove = (e: TouchEvent) => { if (dragging.current) updateFromEvent(e.touches[0].clientX); };
    const onEnd  = () => { dragging.current = false; };
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend', onEnd);
    return () => { window.removeEventListener('touchmove', onMove); window.removeEventListener('touchend', onEnd); };
  }, [updateFromEvent]);

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[4/3] overflow-hidden rounded-2xl cursor-col-resize select-none touch-none bg-black shadow-xl shadow-black/10"
      onMouseDown={onMouseDown}
      onTouchStart={onTouchStart}
      aria-label="Drag to compare before and after"
      role="slider"
      aria-valuenow={Math.round(pct)}
      aria-valuemin={0}
      aria-valuemax={100}
    >
      {/* ── AFTER (new) — full width, always visible beneath ── */}
      <img
        src={(newF10 as any).src || (newF10 as unknown as string)}
        alt="After — Steermaster upgrade installed"
        className="absolute inset-0 w-full h-full object-contain object-center"
        draggable={false}
      />

      {/* ── BEFORE (old) — clipped to left of divider ── */}
      <div
        className="absolute inset-0 overflow-hidden"
        style={{ clipPath: `inset(0 ${100 - pct}% 0 0)` }}
      >
        <img
          src={(oldF10 as any).src || (oldF10 as unknown as string)}
          alt="Before — Stock steering wheel"
          className="absolute inset-0 w-full h-full object-contain object-center"
          draggable={false}
        />
        {/* Faint grayscale overlay on the "before" side */}
        <div className="absolute inset-0 bg-black/10" />
      </div>

      {/* ── Divider line ── */}
      <div
        className="absolute top-0 bottom-0 w-[2px] bg-white shadow-[0_0_8px_rgba(0,0,0,0.5)] pointer-events-none"
        style={{ left: `${pct}%`, transform: 'translateX(-50%)' }}
      />

      {/* ── Handle knob ── */}
      <div
        className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-white shadow-xl flex items-center justify-center pointer-events-none z-10"
        style={{ left: `${pct}%` }}
      >
        {/* Left-right arrows */}
        <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
          <path d="M6 9H2M2 9L4.5 6.5M2 9L4.5 11.5" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          <path d="M12 9H16M16 9L13.5 6.5M16 9L13.5 11.5" stroke="#111" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
        </svg>
      </div>

      {/* ── Labels ── */}
      <div className="absolute bottom-4 left-4 bg-black/60 backdrop-blur-sm text-white text-[11px] font-bold tracking-[0.2em] uppercase px-3 py-1.5 rounded-full pointer-events-none">
        Before
      </div>
      <div className="absolute bottom-4 right-4 bg-steer-red text-white text-[11px] font-bold tracking-[0.2em] uppercase px-3 py-1.5 rounded-full pointer-events-none">
        After
      </div>
    </div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────



export default function HeritageSection() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-hs-reveal]', {
          autoAlpha: 0,
          y: 36,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: root.current, start: 'top 78%' },
        });
        gsap.from('[data-hs-slider]', {
          autoAlpha: 0,
          scale: 0.97,
          duration: 1.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-hs-slider]', start: 'top 82%' },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      id="heritage"
      ref={root}
      className="py-24 md:py-32 bg-[#F9F9F9] dark:bg-[#050505] relative overflow-hidden transition-colors duration-300"
    >
      {/* Ambient glow */}
      <div className="absolute top-0 left-0 w-1/3 h-full bg-steer-red/5 blur-[150px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6">

        {/* ── Header ── */}
        <div className="mb-12 flex flex-col gap-6">
          <div>
            <div data-hs-reveal className="flex items-center gap-2 mb-4">
              <div className="w-5 h-px bg-steer-red" />
              <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-steer-red">
                Installation Showcase
              </span>
            </div>
            <h2
              data-hs-reveal
              className="text-4xl md:text-5xl font-semibold tracking-tight text-black dark:text-white leading-tight"
            >
              Spot the
              <br />
              <span className="text-black/35 dark:text-white/30">difference.</span>
            </h2>
          </div>


        </div>

        {/* ── Before / After slider ── */}
        <div data-hs-slider className="mx-auto max-w-4xl">
          <BeforeAfterSlider />
          <p className="mt-4 text-center text-xs text-black/35 dark:text-white/30 tracking-wide">
            Drag the handle left and right to compare
          </p>
        </div>

        {/* ── Copy strip below slider ── */}
        <div className="mt-14 grid grid-cols-1 md:grid-cols-3 gap-8 border-t border-black/5 dark:border-white/5 pt-12">
          {[
            { stat: 'Plug & Play Installation', body: 'Designed for seamless BMW integration with no cutting, no wiring modifications, and factory-like fitment.' },
            { stat: 'Paddle Shift Activation Available', body: 'Change gears effortlessly without taking your hands off the steering wheel.' },
            { stat: 'M1 & M2 Activation Available', body: 'Switch between your preferred driving modes without taking your hands off the steering wheel.' },
          ].map((item) => (
            <div data-hs-reveal key={item.stat}>
              <div className="text-lg font-bold text-black dark:text-white mb-2 border-l-2 border-steer-red pl-4">
                {item.stat}
              </div>
              <p className="text-sm text-black/55 dark:text-white/50 leading-relaxed pl-4">
                {item.body}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
