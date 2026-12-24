"use client";

import { useRef } from 'react';
import { gsap, ScrollTrigger, useGSAP } from '../lib/gsap';

/**
 * A thin progress bar fixed to the top of the viewport that scrubs with the
 * full page scroll. Uses scaleX (transform only) for compositor-friendly work.
 */
export default function ScrollProgress() {
  const barRef = useRef<HTMLDivElement>(null);

  useGSAP(() => {
    gsap.set(barRef.current, { transformOrigin: 'left center', scaleX: 0 });
    gsap.to(barRef.current, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        start: 0,
        end: 'max',
        scrub: 0.3,
      },
    });
  }, []);

  return (
    <div className="fixed top-0 left-0 w-full h-[3px] z-[60] pointer-events-none">
      <div
        ref={barRef}
        className="h-full w-full bg-steer-red"
        style={{ willChange: 'transform' }}
      />
    </div>
  );
}
