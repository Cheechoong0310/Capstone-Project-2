"use client";

import { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, Star } from 'lucide-react';
import { gsap, useGSAP } from '../lib/gsap';
import { BUSINESS_REVIEWS, REVIEW_TOTALS } from '../content/reviews';

// ─── CONFIG ───────────────────────────────────────────────────────────────────
// ✅ Place ID decoded from Maps URL (0x31da0df7daa87fb9:0x70c4b0ab8b42ae74)
// ✅ Rating confirmed: 5.0 stars
// ✅ Location confirmed: Johor Bahru, Johor
// To add real review text: copy from your Google Business → Reviews tab and
// paste into the REVIEWS array below.

// Reviews and totals now live in content/reviews.ts — one source shared with the
// blog articles and the AggregateRating in layout.tsx. The count here was
// hardcoded at 7 while the Google profile showed 28.
const TOTAL_REVIEWS = REVIEW_TOTALS.reviewCount;

const PLACE_ID           = REVIEW_TOTALS.placeId;
const GOOGLE_MAPS_URL    = REVIEW_TOTALS.mapsUrl;

const REVIEWS = BUSINESS_REVIEWS.map((review) => ({
  name: review.name,
  initial: review.initial,
  rating: review.rating,
  date: review.date,
  text: review.excerpt ? `${review.text}…` : review.text,
  car: review.car,
}));

// ─── Star display ─────────────────────────────────────────────────────────────

function Stars({ rating, size = 14 }: { rating: number; size?: number }) {
  return (
    <div className="flex gap-0.5">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={s}
          size={size}
          className={s <= rating ? 'text-[#FBBC04] fill-[#FBBC04]' : 'text-black/20 dark:text-white/20'}
        />
      ))}
    </div>
  );
}

// ─── Google "G" logo (official colours) ──────────────────────────────────────

function GoogleLogo({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" aria-label="Google">
      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z" fill="#FBBC05"/>
      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
    </svg>
  );
}

// ─── Review card ──────────────────────────────────────────────────────────────

function ReviewCard({ review }: { review: typeof REVIEWS[number] }) {
  const [expanded, setExpanded] = useState(false);
  const isLong = review.text.length > 140;
  const displayText = isLong && !expanded ? review.text.slice(0, 140).trimEnd() + '…' : review.text;

  return (
    <div className="flex flex-col gap-4 p-6 rounded-2xl bg-white dark:bg-[#111] border border-black/5 dark:border-white/5 h-full shadow-sm shadow-black/5 hover:shadow-md hover:shadow-black/8 transition-shadow duration-300">
      {/* Top row */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          {/* Avatar */}
          <div className="w-10 h-10 rounded-full bg-steer-red flex items-center justify-center text-white font-bold text-sm shrink-0">
            {review.initial}
          </div>
          <div>
            <div className="text-sm font-semibold text-black dark:text-white leading-tight">{review.name}</div>
            {review.car && (
              <div className="text-[10px] text-black/40 dark:text-white/35 mt-0.5 font-medium tracking-wide">{review.car}</div>
            )}
          </div>
        </div>
        {/* Google logo + date */}
        <div className="flex flex-col items-end gap-1 shrink-0">
          <GoogleLogo size={16} />
          <span className="text-[10px] text-black/35 dark:text-white/30">{review.date}</span>
        </div>
      </div>

      {/* Stars */}
      <Stars rating={review.rating} size={13} />

      {/* Text */}
      <div className="flex-1">
        <p className="text-sm text-black/65 dark:text-white/60 leading-relaxed">
          {displayText}
        </p>
        {isLong && (
          <button
            onClick={() => setExpanded((v) => !v)}
            className="text-[11px] font-semibold text-steer-red hover:text-steer-red-hover mt-1 transition-colors"
          >
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────

export default function ReviewsSection() {
  const root = useRef<HTMLElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  // Show 3 cards per "page" on desktop, 1 on mobile
  const CARDS_PER_PAGE = 3;
  const totalPages = Math.ceil(REVIEWS.length / CARDS_PER_PAGE);

  const go = (delta: number) =>
    setActiveIdx((i) => (i + delta + totalPages) % totalPages);

  const pageReviews = REVIEWS.slice(
    activeIdx * CARDS_PER_PAGE,
    activeIdx * CARDS_PER_PAGE + CARDS_PER_PAGE,
  );

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-rev-hdr]', {
          autoAlpha: 0,
          y: 28,
          duration: 0.9,
          stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-rev-hdr]', start: 'top 84%' },
        });
      });
    },
    { scope: root },
  );

  return (
    <section
      ref={root}
      id="reviews"
      className="py-24 md:py-32 bg-[#F9F9F9] dark:bg-[#050505] relative overflow-hidden transition-colors duration-300"
    >
      {/* Ambient glow */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[300px] bg-[#FBBC04]/5 dark:bg-[#FBBC04]/3 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">

        {/* ── Header ── */}
        <div className="mb-14">
          <div data-rev-hdr className="flex items-center gap-2 mb-4">
            <div className="w-5 h-px bg-[#FBBC04]" />
            <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-[#FBBC04]">
              Google Reviews
            </span>
          </div>
          <h2
            data-rev-hdr
            className="text-4xl md:text-5xl font-semibold tracking-tight text-black dark:text-white leading-tight"
          >
            Trusted by drivers
            <br />
            <span className="text-black/35 dark:text-white/30">across Malaysia.</span>
          </h2>
        </div>

        {/* ── Review carousel ── */}
        <div className="relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeIdx}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="grid grid-cols-1 md:grid-cols-3 gap-5"
            >
              {pageReviews.map((review, i) => (
                <ReviewCard key={`${activeIdx}-${i}`} review={review} />
              ))}
            </motion.div>
          </AnimatePresence>
        </div>

        {/* ── Pagination only ── */}
        <div className="mt-10 flex items-center justify-center gap-4">
          <button
            onClick={() => go(-1)}
            disabled={totalPages <= 1}
            className="hidden md:flex w-9 h-9 rounded-full border border-black/10 dark:border-white/10 items-center justify-center text-black/50 dark:text-white/40 hover:border-steer-red hover:text-steer-red transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Previous reviews"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="flex gap-1.5">
            {Array.from({ length: totalPages }).map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIdx(i)}
                className={`rounded-full transition-all duration-300 ${
                  i === activeIdx
                    ? 'w-5 h-1.5 bg-[#FBBC04]'
                    : 'w-1.5 h-1.5 bg-black/20 dark:bg-white/20'
                }`}
                aria-label={`Reviews page ${i + 1}`}
              />
            ))}
          </div>

          <button
            onClick={() => go(1)}
            disabled={totalPages <= 1}
            className="hidden md:flex w-9 h-9 rounded-full border border-black/10 dark:border-white/10 items-center justify-center text-black/50 dark:text-white/40 hover:border-steer-red hover:text-steer-red transition-all duration-200 disabled:opacity-30 disabled:cursor-not-allowed"
            aria-label="Next reviews"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </section>
  );
}
