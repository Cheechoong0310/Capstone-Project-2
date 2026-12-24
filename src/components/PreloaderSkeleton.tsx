"use client";

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import steeringPng from '../../steering.png';
import logoSvg from '../../logo.svg';

const IMAGES_TO_PRELOAD = [
  (steeringPng as any).src || (steeringPng as unknown as string),
  (logoSvg as any).src || (logoSvg as unknown as string),
  'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1767365423743_r9i2vz_steering_1.png',
  'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1767365502869_a9lqg4_steering_2.png',
  'https://pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev/1767365560716_gqkxtm_steering_3.png',
];

export default function PreloaderSkeleton() {
  const pathname = usePathname();
  const isAdminRoute = pathname.startsWith('/admin-steermaster');
  const [isVisible, setIsVisible] = useState(true);
  const [isRendered, setIsRendered] = useState(true);

  useEffect(() => {
    if (isAdminRoute) return;

    let loadedCount = 0;
    const totalImages = IMAGES_TO_PRELOAD.length;

    const handleImageLoad = () => {
      loadedCount++;
      if (loadedCount === totalImages) {
        fadeOut();
      }
    };

    const handleImageError = () => {
      // Still count it as completed to prevent blocking forever
      loadedCount++;
      if (loadedCount === totalImages) {
        fadeOut();
      }
    };

    // Preload all images
    IMAGES_TO_PRELOAD.forEach((src) => {
      const img = new Image();
      img.src = src;
      if (img.complete) {
        handleImageLoad();
      } else {
        img.onload = handleImageLoad;
        img.onerror = handleImageError;
      }
    });

    // Fallback timeout: Max 4 seconds loading screen to ensure accessibility
    const fallbackTimer = setTimeout(() => {
      fadeOut();
    }, 4000);

    function fadeOut() {
      setIsVisible(false);
      // Wait for fade transition to finish before unmounting (500ms match duration-500)
      const unmountTimer = setTimeout(() => {
        setIsRendered(false);
      }, 500);
      return () => clearTimeout(unmountTimer);
    }

    return () => {
      clearTimeout(fallbackTimer);
    };
  }, [isAdminRoute]);

  if (isAdminRoute || !isRendered) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col bg-[#FAFAFA] dark:bg-[#000000] transition-opacity duration-500 ease-out select-none pointer-events-auto ${
        isVisible ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
    >
      {/* Skeleton Header */}
      <header className="w-full h-24 max-w-7xl mx-auto px-6 flex justify-between items-center shrink-0">
        {/* Logo Placeholder */}
        <div className="w-28 h-8 rounded-md bg-black/5 dark:bg-white/5 animate-pulse" />

        {/* Links Placeholder */}
        <div className="hidden md:flex items-center gap-8">
          <div className="w-16 h-4 rounded bg-black/5 dark:bg-white/5 animate-pulse" />
          <div className="w-16 h-4 rounded bg-black/5 dark:bg-white/5 animate-pulse" />
          <div className="w-16 h-4 rounded bg-black/5 dark:bg-white/5 animate-pulse" />
        </div>

        {/* Action Button Placeholder */}
        <div className="w-28 h-10 rounded-full bg-black/5 dark:bg-white/5 animate-pulse" />
      </header>

      {/* Skeleton Hero Layout */}
      <main className="flex-1 w-full max-w-7xl mx-auto px-6 flex items-center">
        <div className="w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-12">
          {/* Copy Column */}
          <div className="flex flex-col items-start space-y-6">
            <div className="w-3/4 h-12 md:h-16 rounded-lg bg-black/5 dark:bg-white/5 animate-pulse" />
            <div className="w-1/2 h-12 md:h-16 rounded-lg bg-black/5 dark:bg-white/5 animate-pulse" />
            <div className="w-2/3 h-12 md:h-16 rounded-lg bg-black/5 dark:bg-white/5 animate-pulse" />

            <div className="w-5/6 h-5 rounded bg-black/5 dark:bg-white/5 animate-pulse mt-4" />
            <div className="w-2/3 h-5 rounded bg-black/5 dark:bg-white/5 animate-pulse" />

            {/* Buttons */}
            <div className="flex items-center gap-6 pt-6">
              <div className="w-36 h-12 rounded-full bg-black/5 dark:bg-white/5 animate-pulse" />
              <div className="w-28 h-5 rounded bg-black/5 dark:bg-white/5 animate-pulse" />
            </div>
          </div>

          {/* Asset Column */}
          <div className="flex justify-center lg:justify-end mt-12 lg:mt-0">
            {/* Steering Wheel Circle Placeholder */}
            <div className="w-[280px] h-[280px] sm:w-[360px] sm:h-[360px] md:w-[400px] md:h-[400px] lg:w-[480px] lg:h-[480px] rounded-full border-[18px] border-black/5 dark:border-white/5 bg-transparent flex items-center justify-center relative animate-pulse">
              <div className="w-1/3 h-8 rounded-full bg-black/5 dark:bg-white/5" />
              <div className="absolute top-[18px] bottom-[18px] w-[2px] bg-black/5 dark:bg-white/5 left-1/2 -translate-x-1/2" />
              <div className="absolute left-[18px] right-[18px] h-[2px] bg-black/5 dark:bg-white/5 top-1/2 -translate-y-1/2" />
            </div>
          </div>
        </div>
      </main>

      {/* Progress status */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 text-[10px] font-bold tracking-[0.4em] uppercase text-black/20 dark:text-white/20 animate-pulse">
        Steermaster Loaded
      </div>
    </div>
  );
}
