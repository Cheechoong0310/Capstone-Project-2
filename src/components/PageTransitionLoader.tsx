"use client";

import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import { Loader2 } from 'lucide-react';

export default function PageTransitionLoader() {
  const [loading, setLoading] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    // Hide loader whenever the pathname changes (navigation completed)
    setLoading(false);
  }, [pathname]);

  useEffect(() => {
    const showLoader = () => setLoading(true);
    const hideLoader = () => setLoading(false);

    window.addEventListener('steermaster-show-loader', showLoader);
    window.addEventListener('steermaster-hide-loader', hideLoader);

    return () => {
      window.removeEventListener('steermaster-show-loader', showLoader);
      window.removeEventListener('steermaster-hide-loader', hideLoader);
    };
  }, []);

  if (!loading) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white/60 dark:bg-black/60 backdrop-blur-[2px] transition-opacity duration-300">
      <div className="flex flex-col items-center">
        {/* Glowing loader */}
        <div className="relative w-16 h-16 mb-5">
          {/* Inner ring */}
          <div className="absolute inset-0 rounded-full border-4 border-black/5 dark:border-white/5" />
          {/* Outer active rotating ring */}
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-steer-red animate-spin" style={{ animationDuration: '0.8s' }} />
        </div>
        
        {/* Loading Text */}
        <p className="text-[10px] font-bold tracking-[0.4em] uppercase text-black/35 dark:text-white/30 animate-pulse">
          Loading Details
        </p>
      </div>
    </div>
  );
}
