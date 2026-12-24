"use client";

import { useRef, type ReactNode } from 'react';
import { gsap, useGSAP } from '../lib/gsap';

interface MagneticButtonProps {
  children: ReactNode;
  href?: string;
  className?: string;
  strength?: number;
  onClick?: () => void;
}

/**
 * A button/anchor that physically pulls toward the cursor. Movement is driven
 * by gsap.quickTo (a single reused tween per axis) so high-frequency mouse
 * moves never create new tweens or trigger React re-renders.
 *
 * Magnetism is skipped on touch / reduced-motion via matchMedia.
 */
export default function MagneticButton({
  children,
  href,
  className = '',
  strength = 0.4,
  onClick,
}: MagneticButtonProps) {
  const ref = useRef<HTMLElement>(null);

  useGSAP(() => {
    const el = ref.current;
    if (!el) return;

    const mm = gsap.matchMedia();
    mm.add('(min-width: 768px) and (prefers-reduced-motion: no-preference)', () => {
      const xTo = gsap.quickTo(el, 'x', { duration: 0.6, ease: 'power3.out' });
      const yTo = gsap.quickTo(el, 'y', { duration: 0.6, ease: 'power3.out' });

      const handleMove = (e: MouseEvent) => {
        const rect = el.getBoundingClientRect();
        const relX = e.clientX - (rect.left + rect.width / 2);
        const relY = e.clientY - (rect.top + rect.height / 2);
        xTo(relX * strength);
        yTo(relY * strength);
      };
      const handleLeave = () => {
        xTo(0);
        yTo(0);
      };

      el.addEventListener('mousemove', handleMove);
      el.addEventListener('mouseleave', handleLeave);
      return () => {
        el.removeEventListener('mousemove', handleMove);
        el.removeEventListener('mouseleave', handleLeave);
      };
    });
  }, []);

  const sharedProps = {
    ref: ref as never,
    className: `inline-block will-change-transform ${className}`,
    onClick,
  };

  if (href) {
    return (
      <a href={href} {...sharedProps}>
        {children}
      </a>
    );
  }
  return <button {...sharedProps}>{children}</button>;
}
