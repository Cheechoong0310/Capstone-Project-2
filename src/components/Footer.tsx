"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';

export default function Footer() {
  const pathname = usePathname();

  if (pathname.startsWith('/admin-steermaster')) {
    return null;
  }

  return (
    <footer className="px-6 md:px-10 py-8 border-t border-black/10 dark:border-white/5 text-[10px] font-bold tracking-widest text-black/40 dark:text-white/30 uppercase bg-[#F5F5F5] dark:bg-black gap-6 transition-colors duration-300">
      <div className="max-w-7xl mx-auto flex flex-col gap-6 md:gap-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0">
          <div>©2026 Steermaster Automotive</div>
          <div className="flex flex-wrap justify-center gap-8">
            <span>F-SERIES</span>
            <span>G-SERIES</span>
            <span>M-SPORT SPECIALS</span>
          </div>
          <div>Based in Malaysia</div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-4 md:gap-6 text-[11px] tracking-[0.24em]">
          <Link href="/collections" className="hover:text-steer-red transition-colors">
            Collections
          </Link>
          <Link href="/guide" className="hover:text-steer-red transition-colors">
            Guide
          </Link>
          <Link href="/guide/installation-process" className="hover:text-steer-red transition-colors">
            Installation Process
          </Link>
          <Link href="/compare" className="hover:text-steer-red transition-colors">
            Compare
          </Link>
          <Link href="/blog" className="hover:text-steer-red transition-colors">
            Blog
          </Link>
          <Link href="/about" className="hover:text-steer-red transition-colors">
            About
          </Link>
        </div>
      </div>
    </footer>
  );
}
