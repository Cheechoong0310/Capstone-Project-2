"use client";

import { motion, AnimatePresence } from 'motion/react';
import { Menu, X, Moon, Sun, Search } from 'lucide-react';
import { useState, useEffect } from 'react';
import { usePathname } from 'next/navigation';
import Link from 'next/link';
import logoSvg from '../../logo.svg';
import OrderModal from './OrderModal';
import SearchBar from './SearchBar';
import type { Product } from '../types';

export default function Navbar({ products, categories }: { products: Product[]; categories: string[] }) {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [orderOpen, setOrderOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isDark, setIsDark] = useState(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('theme') === 'dark';
    }
    return false;
  });

  useEffect(() => {
    if (isDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('theme', 'light');
    }
  }, [isDark]);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Lock scroll when mobile menu or search modal is open.
  // Uses position:fixed + saved scrollY — the only reliable cross-browser/iOS fix.
  useEffect(() => {
    const locked = isOpen || searchOpen;
    if (!locked) return;

    const scrollY = window.scrollY;
    const body = document.body;
    body.style.position = 'fixed';
    body.style.top = `-${scrollY}px`;
    body.style.left = '0';
    body.style.right = '0';
    body.style.overflow = 'hidden';

    return () => {
      body.style.position = '';
      body.style.top = '';
      body.style.left = '';
      body.style.right = '';
      body.style.overflow = '';
      window.scrollTo(0, scrollY);
    };
  }, [isOpen, searchOpen]);

  if (pathname.startsWith('/admin-steermaster')) {
    return null;
  }

  const isCollectionActive =
    pathname.startsWith('/collections') || pathname.startsWith('/product');
  const isGuideActive = pathname.startsWith('/guide');
  const isCompareActive = pathname.startsWith('/compare');
  const isBlogActive = pathname.startsWith('/blog');

  const navClass = (active: boolean) =>
    `${active ? 'text-steer-red' : 'text-black/65 dark:text-white/65 hover:text-steer-red dark:hover:text-steer-red'} transition-colors duration-200`;

  const mobileNavClass = (active: boolean) =>
    `${active ? 'text-steer-red' : 'text-black dark:text-white hover:text-steer-red'} text-base font-medium tracking-wide transition-colors`;

  return (
    <nav className="fixed w-full z-50 top-0 h-24">
      {/*
        Glass layer — CSS transition handles backdrop-filter (not Framer Motion)
        because vendor-prefixed properties aren't accepted in Framer's animate prop.
      */}
      <div
        className="absolute inset-0 transition-opacity duration-300"
        style={{
          backdropFilter: scrolled ? 'blur(22px) saturate(180%)' : 'blur(0px) saturate(100%)',
          WebkitBackdropFilter: scrolled ? 'blur(22px) saturate(180%)' : 'blur(0px) saturate(100%)',
        }}
      >
        {/* Light mode tint */}
        <div
          className="absolute inset-0 dark:hidden transition-opacity duration-300"
          style={{
            opacity: scrolled ? 1 : 0,
            background: 'rgba(255,255,255,0.62)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.55)',
          }}
        />
        {/* Dark mode tint */}
        <div
          className="absolute inset-0 hidden dark:block transition-opacity duration-300"
          style={{
            opacity: scrolled ? 1 : 0,
            background: 'rgba(10,10,10,0.52)',
            boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07)',
          }}
        />
      </div>

      {/* ── Content ── */}
      <div className="relative z-50 max-w-7xl mx-auto px-6 h-full flex justify-between items-center">
        {/* Logo */}
        <Link href="/" className="flex items-center">
          <img src={(logoSvg as any).src || (logoSvg as unknown as string)} alt="Steermaster" className="h-28 w-auto" />
        </Link>

        {/* Desktop Nav */}
        <div className="hidden lg:flex items-center gap-8 text-[15px] font-medium tracking-wide">
          <Link href="/collections" className={navClass(isCollectionActive)}>Collection</Link>
          <Link href="/guide" className={navClass(isGuideActive)}>Guide</Link>
          <Link href="/compare" className={navClass(isCompareActive)}>Compare</Link>
          <Link href="/blog" className={navClass(isBlogActive)}>Blog</Link>
        </div>

        {/* Desktop Actions */}
        <div className="hidden lg:flex items-center gap-6">
          <SearchBar products={products} />
          <button
            onClick={() => setIsDark(!isDark)}
            className="text-black/60 hover:text-steer-red dark:text-white/60 dark:hover:text-steer-red transition-colors duration-200"
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            onClick={() => setOrderOpen(true)}
            className="bg-steer-red text-white px-5 py-2 hover:bg-steer-red-hover transition-colors duration-200 font-sans font-medium text-[15px] rounded-full"
          >
            Order Now
          </button>
        </div>

        {/* Mobile Actions: theme, search, hamburger */}
        <div className="lg:hidden flex items-center gap-4">
          <button
            className="text-black dark:text-white"
            onClick={() => setIsDark(!isDark)}
            aria-label="Toggle theme"
          >
            {isDark ? <Sun size={22} /> : <Moon size={22} />}
          </button>
          <button
            className="text-black dark:text-white"
            onClick={() => setSearchOpen(true)}
            aria-label="Open search"
          >
            <Search size={22} />
          </button>
          <button
            className="text-black dark:text-white"
            onClick={() => setIsOpen(!isOpen)}
            aria-label={isOpen ? 'Close menu' : 'Open menu'}
          >
            {isOpen ? <X size={28} /> : <Menu size={28} />}
          </button>
        </div>
      </div>

      {/* ── Mobile Dropdown — full-height overlay to prevent bg scroll ── */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-0 z-40 flex flex-col lg:hidden overflow-y-auto pt-24"
            style={{
              backdropFilter: 'blur(22px) saturate(180%)',
              WebkitBackdropFilter: 'blur(22px) saturate(180%)',
            }}
          >
            {/* Light mode background */}
            <div className="absolute inset-0 dark:hidden" style={{
              background: 'rgba(255,255,255,0.95)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.5)',
            }} />
            {/* Dark mode background */}
            <div className="absolute inset-0 hidden dark:block" style={{
              background: 'rgba(10,10,10,0.95)',
              boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.07)',
            }} />

            {/* Menu content */}
            <div className="relative z-10 flex flex-col gap-6 p-6">
              <Link href="/collections" onClick={() => setIsOpen(false)} className={mobileNavClass(isCollectionActive)}>Collection</Link>
              <Link href="/guide" onClick={() => setIsOpen(false)} className={mobileNavClass(isGuideActive)}>Guide</Link>
              <Link href="/compare" onClick={() => setIsOpen(false)} className={mobileNavClass(isCompareActive)}>Compare</Link>
              <Link href="/blog" onClick={() => setIsOpen(false)} className={mobileNavClass(isBlogActive)}>Blog</Link>
              <button
                onClick={() => { setIsOpen(false); setOrderOpen(true); }}
                className="bg-steer-red text-white py-3 text-center font-sans font-medium text-[13px] rounded-full mt-2 hover:bg-steer-red-hover transition-colors"
              >
                Order Now
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Mobile Search Modal ── */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.18 }}
            className="fixed inset-0 z-[60] flex flex-col lg:hidden overflow-hidden"
            style={{
              backdropFilter: 'blur(24px) saturate(180%)',
              WebkitBackdropFilter: 'blur(24px) saturate(180%)',
            }}
          >
            {/* Backdrop tint */}
            <div className="absolute inset-0 dark:hidden bg-white/90" />
            <div className="absolute inset-0 hidden dark:block bg-black/90" />

            {/* Header row — close button is rendered inside SearchBar when mobileModal */}
            <div className="relative z-10 px-5 pt-6 pb-3 border-b border-black/8 dark:border-white/8">
              <SearchBar products={products} mobileModal onClose={() => setSearchOpen(false)} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <OrderModal open={orderOpen} onClose={() => setOrderOpen(false)} products={products} categories={categories} />
    </nav>
  );
}
