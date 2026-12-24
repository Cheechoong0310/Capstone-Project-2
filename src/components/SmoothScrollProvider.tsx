"use client";

import { useEffect, useState, useRef, type ReactNode } from 'react';
import { usePathname } from 'next/navigation';
import Lenis from 'lenis';
import { gsap, ScrollTrigger } from '../lib/gsap';

function isCollectionsListPage(path: string): boolean {
  const clean = path.replace(/^\/|\/$/g, '');
  const segments = clean.split('/');
  return segments[0] === 'collections' && segments.length <= 2;
}

function isCollectionDetailPage(path: string): boolean {
  const clean = path.replace(/^\/|\/$/g, '');
  const segments = clean.split('/');
  return segments[0] === 'collections' && segments.length === 3;
}

/**
 * Wraps the app in a Lenis smooth-scroll instance and bridges it to GSAP's
 * ScrollTrigger so every scroll-driven animation stays perfectly in sync.
 *
 * Smooth scrolling is disabled automatically for users who prefer reduced
 * motion, leaving native scrolling intact.
 */
export default function SmoothScrollProvider({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [lenisInst, setLenisInst] = useState<Lenis | null>(null);

  const pathnameRef = useRef(pathname);
  const scrollPositionsRef = useRef<Record<string, number>>({});
  const prevPathnameRef = useRef<string | null>(null);

  useEffect(() => {
    pathnameRef.current = pathname;
  }, [pathname]);

  useEffect(() => {
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    setLenisInst(lenis);
    (window as any).lenis = lenis;

    // Keep ScrollTrigger updated and track collections scroll positions
    lenis.on('scroll', (e) => {
      ScrollTrigger.update();
      const currentPath = pathnameRef.current;
      if (isCollectionsListPage(currentPath)) {
        scrollPositionsRef.current[currentPath] = e.scroll ?? window.scrollY;
      }
    });

    // Drive Lenis from GSAP's ticker (single rAF loop, no jank from two loops).
    const raf = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    // Anchor links should route through Lenis for smooth in-page navigation.
    const handleAnchorClick = (e: MouseEvent) => {
      const anchor = (e.target as HTMLElement)?.closest('a[href^="#"]');
      if (!anchor) return;
      const href = anchor.getAttribute('href');
      if (!href || href === '#') return;
      const target = document.querySelector(href);
      if (!target) return;
      e.preventDefault();
      lenis.scrollTo(target as HTMLElement, { offset: -80 });
    };
    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      gsap.ticker.remove(raf);
      lenis.destroy();
      setLenisInst(null);
      delete (window as any).lenis;
    };
  }, []);

  useEffect(() => {
    if (lenisInst) {
      const hash = window.location.hash;
      if (hash) {
        const target = document.querySelector(hash);
        if (target) {
          requestAnimationFrame(() => {
            lenisInst.scrollTo(target as HTMLElement, { offset: -80, immediate: true });
          });
          prevPathnameRef.current = pathname;
          return;
        }
      }

      const prevPath = prevPathnameRef.current;
      const isGoingBackToCollections =
        isCollectionsListPage(pathname) &&
        prevPath &&
        isCollectionDetailPage(prevPath);

      if (isGoingBackToCollections) {
        const restoredScroll = scrollPositionsRef.current[pathname] || 0;
        lenisInst.scrollTo(restoredScroll, { immediate: true });
        
        // Secondary backup scroll in case DOM updates/reflows asynchronously
        setTimeout(() => {
          lenisInst.scrollTo(restoredScroll, { immediate: true });
        }, 50);
      } else {
        lenisInst.scrollTo(0, { immediate: true });
      }

      prevPathnameRef.current = pathname;
    }
  }, [pathname, lenisInst]);

  return <>{children}</>;
}
