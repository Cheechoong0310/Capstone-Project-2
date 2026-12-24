"use client";

import { useState, useRef, useCallback, useEffect, useMemo } from 'react';
import type { PointerEvent } from 'react';

import Link from 'next/link';
import Image from 'next/image';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, ChevronLeft, ChevronRight, Check, ExternalLink, Play } from 'lucide-react';
import type { Product } from '../../../types';
import { gsap, useGSAP } from '../../../lib/gsap';
import ProductImage from '../../../components/ProductImage';
import RichTextDescription from '../../../components/RichTextDescription';
import { preloadImageUrls } from '../../../lib/imagePreloader';
import { stripRichTextFormatting } from '../../../lib/richText';
import { getCollectionCategoryPath, getCollectionProductPath } from '../../../lib/routes';
import WhatsAppEnquiryModal from '../../../components/WhatsAppEnquiryModal';

import { optimizedSrc, optimizedSrcSet } from '../../../lib/imageUrl';

const siteUrl = 'https://steermaster.my';

// ─── Platform icons (inline SVG — no extra deps) ─────────────────────────────

function InstagramIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function TikTokIcon({ size = 20 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.22 8.22 0 004.84 1.56V6.81a4.85 4.85 0 01-1.07-.12z" />
    </svg>
  );
}

// ─── Image Carousel ───────────────────────────────────────────────────────────

function ImageCarousel({
  images,
  videos = [],
  name,
}: {
  images: string[];
  videos?: string[];
  name: string;
}) {
  const [active, setActive] = useState(0);
  const [loadedImages, setLoadedImages] = useState<Record<number, boolean>>({});
  const [failedOptimize, setFailedOptimize] = useState<Record<number, boolean>>({});
  const markAsLoaded = useCallback((idx: number) => {
    setLoadedImages((current) => {
      if (current[idx]) return current;
      return { ...current, [idx]: true };
    });
  }, []);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [containerWidth, setContainerWidth] = useState(0);
  const imageRefs = useRef<Record<number, HTMLImageElement | null>>({});
  const [playingVideos, setPlayingVideos] = useState<Record<number, boolean>>({});
  const videoRefs = useRef<Record<number, HTMLVideoElement | null>>({});

  const handleVideoTap = useCallback((idx: number) => {
    const video = videoRefs.current[idx];
    if (!video) return;

    if (video.paused) {
      // Pause all other videos
      Object.keys(videoRefs.current).forEach((key) => {
        const i = Number(key);
        if (i !== idx && videoRefs.current[i]) {
          videoRefs.current[i]?.pause();
          setPlayingVideos((prev) => ({ ...prev, [i]: false }));
        }
      });

      video.play()
        .then(() => {
          setPlayingVideos((prev) => ({ ...prev, [idx]: true }));
        })
        .catch((err) => console.error("Play failed", err));
    } else {
      video.pause();
      setPlayingVideos((prev) => ({ ...prev, [idx]: false }));
    }
  }, []);

  useEffect(() => {
    // Pause all videos when active index changes
    Object.keys(videoRefs.current).forEach((key) => {
      const idx = Number(key);
      const video = videoRefs.current[idx];
      if (video && idx !== active && !video.paused) {
        video.pause();
        setPlayingVideos((prev) => ({ ...prev, [idx]: false }));
      }
    });
  }, [active]);

  useEffect(() => {
    const container = scrollContainerRef.current;
    if (!container) return;

    setContainerWidth(container.clientWidth || container.getBoundingClientRect().width);

    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        setContainerWidth(entry.contentRect.width);
      }
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  const media = useMemo(() => [
    ...(images || []).filter(Boolean).map((src) => ({ type: 'image' as const, src })),
    ...(videos || []).filter(Boolean).map((src) => ({ type: 'video' as const, src })),
  ], [images, videos]);

  useEffect(() => {
    return preloadImageUrls(images.slice(1), { when: 'idle', timeout: 1800 });
  }, [images]);

  // Check if any image is already complete (from cache) on load/mount
  useEffect(() => {
    const updates: Record<number, boolean> = {};
    let hasUpdates = false;

    Object.keys(imageRefs.current).forEach((key) => {
      const idx = Number(key);
      const img = imageRefs.current[idx];
      if (img?.complete) {
        updates[idx] = true;
        hasUpdates = true;
      }
    });

    if (hasUpdates) {
      setLoadedImages((current) => {
        const next = { ...current };
        let realChange = false;
        Object.keys(updates).forEach((k) => {
          const idx = Number(k);
          if (!next[idx]) {
            next[idx] = true;
            realChange = true;
          }
        });
        return realChange ? next : current;
      });
    }
  }, [media]);

  const scrollToIndex = (index: number) => {
    setActive(index);
  };

  const goPrev = () => {
    const nextIndex = active === 0 ? media.length - 1 : active - 1;
    setActive(nextIndex);
  };

  const goNext = () => {
    const nextIndex = active === media.length - 1 ? 0 : active + 1;
    setActive(nextIndex);
  };

  const handleDragEnd = (event: any, info: any) => {
    const swipeThreshold = 50;
    const velocityThreshold = 200;
    const offset = info.offset.x;
    const velocity = info.velocity.x;

    if (offset < -swipeThreshold || velocity < -velocityThreshold) {
      if (active < media.length - 1) {
        setActive(active + 1);
      }
    } else if (offset > swipeThreshold || velocity > velocityThreshold) {
      if (active > 0) {
        setActive(active - 1);
      }
    }
  };

  return (
    <div className="flex min-w-0 flex-col gap-4">
      {/* Main frame */}
      <div 
        ref={scrollContainerRef}
        className="relative w-full aspect-square bg-[#F5F5F5] dark:bg-[#0d0d0d] rounded-3xl overflow-hidden select-none"
      >
        
        {/* Scroll Container Track */}
        <motion.div
          drag="x"
          dragConstraints={{
            left: -containerWidth * (media.length - 1),
            right: 0,
          }}
          dragElastic={0.15}
          onDragEnd={handleDragEnd}
          animate={{ x: -active * containerWidth }}
          transition={{ type: 'spring', stiffness: 300, damping: 30 }}
          className="flex w-full h-full cursor-grab active:cursor-grabbing"
        >
          {media.map((item, i) => (
            <div
              key={i}
              className="w-full h-full shrink-0 relative aspect-square"
            >
              {!loadedImages[i] && (
                <div className="absolute inset-0 animate-pulse bg-linear-to-r from-black/5 via-black/10 to-black/5 dark:from-white/5 dark:via-white/10 dark:to-white/5" />
              )}
              {item.type === 'video' ? (
                <div className="relative w-full h-full">
                  <video
                    ref={(el) => {
                      videoRefs.current[i] = el;
                    }}
                    src={item.src}
                    className="w-full h-full object-cover"
                    controls={playingVideos[i]}
                    playsInline
                    muted
                    preload="metadata"
                    onPlay={() => setPlayingVideos((prev) => ({ ...prev, [i]: true }))}
                    onPause={() => setPlayingVideos((prev) => ({ ...prev, [i]: false }))}
                    onLoadedData={() => markAsLoaded(i)}
                  />
                  {/* Custom Play Overlay - shown only when video is paused */}
                  {!playingVideos[i] && (
                    <div 
                      className="absolute inset-0 flex items-center justify-center bg-black/20 cursor-pointer"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleVideoTap(i);
                      }}
                    >
                      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-white/90 text-steer-red shadow-md hover:scale-105 transition-transform">
                        <Play size={20} fill="currentColor" className="ml-1" />
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                item.src ? (
                  <img
                    ref={(el) => {
                      imageRefs.current[i] = el;
                    }}
                    src={failedOptimize[i] ? item.src : optimizedSrc(item.src, 1080)}
                    srcSet={failedOptimize[i] ? undefined : optimizedSrcSet(item.src)}
                    sizes="(min-width: 1024px) 620px, 100vw"
                    alt={`${name} — view ${i + 1}`}
                    loading={i === 0 ? 'eager' : 'lazy'}
                    fetchPriority={i === 0 ? 'high' : 'auto'}
                    decoding="async"
                    className={`w-full h-full object-cover transition-opacity duration-300 ${
                      loadedImages[i] ? 'opacity-100' : 'opacity-0'
                    }`}
                    onLoad={() => markAsLoaded(i)}
                    onError={() => {
                      // Oversized legacy originals time out in the optimizer;
                      // retry once against the raw URL before giving up.
                      if (failedOptimize[i]) markAsLoaded(i);
                      else setFailedOptimize((current) => ({ ...current, [i]: true }));
                    }}
                    draggable={false}
                  />
                ) : null
              )}
            </div>
          ))}
        </motion.div>

        {media.length > 1 && (
          <>
            <button
              onClick={goPrev}
              className="absolute left-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-steer-red hover:text-white transition-colors z-10"
              aria-label="Previous image"
            >
              <ChevronLeft size={18} />
            </button>
            <button
              onClick={goNext}
              className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/80 dark:bg-black/60 backdrop-blur-sm flex items-center justify-center shadow-md hover:bg-steer-red hover:text-white transition-colors z-10"
              aria-label="Next image"
            >
              <ChevronRight size={18} />
            </button>

            {/* Dot indicators */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
              {media.map((item, i) => (
                <button
                  key={`${item.type}-${item.src}`}
                  onClick={() => scrollToIndex(i)}
                  className={`rounded-full transition-all duration-300 ${
                    i === active
                      ? 'w-6 h-2 bg-steer-red'
                      : 'w-2 h-2 bg-black/20 dark:bg-white/30 hover:bg-steer-red/60'
                  }`}
                  aria-label={`View image ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Thumbnail strip */}
      {media.length > 1 && (
        <div className="w-full min-w-0 overflow-x-auto scrollbar-hide">
          <div className="flex w-max max-w-none gap-3 pr-6">
            {media.map((item, i) => (
              <button
                key={`${item.type}-${item.src}`}
                onClick={() => scrollToIndex(i)}
                className={`relative h-14 w-14 sm:h-16 sm:w-16 rounded-xl overflow-hidden border-2 transition-all duration-200 shrink-0 bg-[#F5F5F5] dark:bg-[#0d0d0d] ${
                  i === active
                    ? 'border-steer-red'
                    : 'border-transparent opacity-50 hover:opacity-80'
                }`}
                aria-label={`Thumbnail ${i + 1}`}
              >
                {item.type === 'video' ? (
                  <div className="relative w-full h-full bg-black">
                    <video
                      src={item.src}
                      className="w-full h-full object-cover"
                      preload="metadata"
                      muted
                      playsInline
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/20">
                      <span className="flex h-6 w-6 items-center justify-center rounded-full bg-white/90 text-steer-red shadow-sm">
                        <Play size={12} fill="currentColor" />
                      </span>
                    </div>
                  </div>
                ) : (
                  <Image
                    src={item.src}
                    alt=""
                    fill
                    sizes="64px"
                    className="object-cover"
                  />
                )}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Social video embeds ──────────────────────────────────────────────────────

/**
 * Instagram Reel embed.
 *
 * Correct embed URL format: https://www.instagram.com/reel/{shortcode}/embed/
 * The trailing /embed/ path is required — the plain reel URL won't load in an iframe.
 * We also append ?cr=1&v=14&wp=480&rd= to suppress the sign-in prompt on desktop.
 */
function InstagramEmbed({ shortcode }: { shortcode: string }) {
  const [loaded, setLoaded] = useState(false);
  const embedUrl = `https://www.instagram.com/reel/${shortcode}/embed/?cr=1&v=14`;

  return (
    <div className="flex flex-col gap-3 w-full max-w-[360px]">
      {/* data-lenis-prevent stops Lenis from capturing scroll inside the iframe */}
      <div
        className="relative w-full rounded-2xl overflow-hidden bg-[#111] shadow-xl"
        style={{ paddingBottom: '177.78%' }}
        data-lenis-prevent
      >
        {!loaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#111]">
            <InstagramIcon size={32} />
            <span className="text-white/40 text-xs tracking-wide">Loading reel…</span>
          </div>
        )}
        <iframe
          src={embedUrl}
          title="Instagram Reel"
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          onLoad={() => setLoaded(true)}
          scrolling="no"
        />
      </div>
      <a
        href={`https://www.instagram.com/reel/${shortcode}/`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 text-[11px] text-black/40 dark:text-white/40 hover:text-steer-red transition-colors"
      >
        <ExternalLink size={11} />
        Open on Instagram
      </a>
    </div>
  );
}

/**
 * TikTok video embed.
 *
 * TikTok's legacy /embed/v2 player can load the post shell while failing the
 * actual media request. The newer /player/v1 endpoint uses TikTok's current
 * playback stack and keeps the video playable inside an iframe.
 * The video ID is the numeric string from the TikTok URL path.
 */
function TikTokEmbed({ videoId }: { videoId: string }) {
  const [loaded, setLoaded] = useState(false);
  const embedUrl = `https://www.tiktok.com/player/v1/${videoId}?autoplay=0&loop=0&music_info=1&description=1&rel=0`;

  return (
    <div className="flex flex-col gap-3 w-full max-w-[360px]">
      {/* data-lenis-prevent stops Lenis from capturing scroll inside the iframe */}
      <div
        className="relative w-full rounded-2xl overflow-hidden bg-[#111] shadow-xl"
        style={{ paddingBottom: '177.78%' }}
        data-lenis-prevent
      >
        {!loaded && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-[#111]">
            <TikTokIcon size={32} />
            <span className="text-white/40 text-xs tracking-wide">Loading video…</span>
          </div>
        )}
        <iframe
          src={embedUrl}
          title="TikTok Video"
          className="absolute inset-0 w-full h-full border-0"
          allowFullScreen
          allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
          onLoad={() => setLoaded(true)}
          scrolling="no"
        />
      </div>
      {/* Fallback link */}
      <a
        href={`https://www.tiktok.com/@steermaster_automotive/video/${videoId}`}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-1.5 text-[11px] text-black/40 dark:text-white/40 hover:text-steer-red transition-colors"
      >
        <ExternalLink size={11} />
        Open on TikTok
      </a>
    </div>
  );
}

// ─── Social videos section — tabbed IG + TikTok ───────────────────────────────

type Platform = 'instagram' | 'tiktok';

function SocialVideosSection({
  instagramReels,
  tiktokVideos,
}: {
  instagramReels: string[];
  tiktokVideos: string[];
}) {
  const hasIG = instagramReels.length > 0;
  const hasTT = tiktokVideos.length > 0;
  const defaultTab: Platform = hasIG ? 'instagram' : 'tiktok';
  const [tab, setTab] = useState<Platform>(defaultTab);

  // If neither has content, render nothing
  if (!hasIG && !hasTT) return null;

  const tabs: { id: Platform; label: string; icon: React.ReactNode; count: number }[] = [
    ...(hasIG
      ? [{ id: 'instagram' as Platform, label: 'Instagram Reels', icon: <InstagramIcon size={15} />, count: instagramReels.length }]
      : []),
    ...(hasTT
      ? [{ id: 'tiktok' as Platform, label: 'TikTok', icon: <TikTokIcon size={15} />, count: tiktokVideos.length }]
      : []),
  ];

  return (
    <section className="mt-20 border-t border-black/5 dark:border-white/5 pt-16">
      {/* Header + tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center gap-4 mb-8">
        <h2 className="text-2xl font-semibold tracking-tight text-black dark:text-white">
          See It In Action
        </h2>

        {tabs.length > 1 && (
          <div className="flex gap-2 sm:ml-auto">
            {tabs.map((t) => (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-[12px] font-semibold transition-all duration-200 ${
                  tab === t.id
                    ? 'bg-steer-red text-white shadow-sm shadow-steer-red/20'
                    : 'bg-black/5 dark:bg-white/5 text-black/60 dark:text-white/50 hover:text-steer-red'
                }`}
              >
                {t.icon}
                {t.label}
                <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-bold ${tab === t.id ? 'bg-white/20' : 'bg-black/10 dark:bg-white/10'}`}>
                  {t.count}
                </span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Video grid */}
      <AnimatePresence mode="wait">
        <motion.div
          key={tab}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -8 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="flex flex-wrap gap-6"
        >
          {tab === 'instagram' &&
            instagramReels.map((shortcode) => (
              <InstagramEmbed key={shortcode} shortcode={shortcode} />
            ))}
          {tab === 'tiktok' &&
            tiktokVideos.map((videoId) => (
              <TikTokEmbed key={videoId} videoId={videoId} />
            ))}
        </motion.div>
      </AnimatePresence>

      {/* Social follow row */}
      <div className="flex flex-wrap gap-5 mt-8">
        {hasIG && (
          <a
            href="https://www.instagram.com/steermaster_my"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-black/50 dark:text-white/40 hover:text-steer-red transition-colors font-medium"
          >
            <InstagramIcon size={14} />
            @steermaster_my
          </a>
        )}
        {hasTT && (
          <a
            href="https://www.tiktok.com/@steermaster_automotive"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 text-xs text-black/50 dark:text-white/40 hover:text-steer-red transition-colors font-medium"
          >
            <TikTokIcon size={14} />
            @steermaster_automotive
          </a>
        )}
      </div>
    </section>
  );
}

// ─── Similar product card ─────────────────────────────────────────────────────

const MotionLink = motion.create(Link);

function SimilarCard({ product }: { product: Product }) {
  return (
    <MotionLink
      href={getCollectionProductPath(product)}
      whileHover={{ y: -4 }}
      transition={{ type: 'spring', stiffness: 300, damping: 20 }}
      onClick={() => {
        window.dispatchEvent(new CustomEvent('steermaster-show-loader'));
      }}
      className="cursor-pointer group flex flex-col rounded-2xl bg-[#FAFAFA] dark:bg-[#0d0d0d] border border-black/5 dark:border-white/5 overflow-hidden hover:border-steer-red/30 transition-colors duration-300"
    >
      <ProductImage
        src={product.image}
        alt={product.name}
        className="aspect-square p-6"
        imgClassName="group-hover:scale-105 transition-transform duration-500"
      />
      <div className="p-5">
        <div className="text-[10px] font-bold uppercase tracking-widest text-black/40 dark:text-white/40 mb-1">
          {product.category}
        </div>
        <div className="text-sm font-semibold text-black dark:text-white leading-tight mb-2">
          {product.name}
        </div>
        <div className="text-steer-red font-bold text-sm">RM {product.price.toLocaleString()}</div>
      </div>
    </MotionLink>
  );
}

// ─── Page ─────────────────────────────────────────────────────────────────────

export default function ProductClient({ id, products }: { id: string; products: Product[] }) {
  const root = useRef<HTMLDivElement>(null);
  const [orderOpen, setOrderOpen] = useState(false);

  const product = products.find((p) => p.slug === id || p.id === id);

  // Scroll to top when product changes
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [id]);

  useGSAP(
    () => {
      if (!product) return;
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-pg-col]', {
          autoAlpha: 0,
          y: 32,
          duration: 0.8,
          stagger: 0.12,
          ease: 'power3.out',
        });
        gsap.from('[data-pg-row]', {
          autoAlpha: 0,
          y: 24,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          delay: 0.3,
        });
      });
    },
    { scope: root, dependencies: [id] },
  );

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-6">
        <p className="text-black/50 dark:text-white/50">Product not found.</p>
        <Link href="/collections" className="text-steer-red font-medium hover:underline">
          ← Back to collection
        </Link>
      </div>
    );
  }

  const similar = products.filter((p) => p.id !== product.id && p.category === product.category);
  const related = similar.length > 0 ? similar : products.filter((p) => p.id !== product.id).slice(0, 4);

  // Product Structured Data
  const priceInRM = product.price;
  const productUrl = `${siteUrl}${getCollectionProductPath(product)}`;
  const categoryPath = getCollectionCategoryPath(product.category);

  // The spec table historically carried its own "Price" row, which could drift from
  // product.price and contradict the price in Offer/schema. Price is rendered once,
  // from product.price, and filtered out of the spec rows.
  const displaySpecs = product.specs.filter(
    (spec) => !/^\s*(price|rrp|retail price)\s*$/i.test(spec.label),
  );

  // Rolling one-year validity. A hardcoded date makes Google treat the offer as
  // expired the moment it passes, silently dropping the price from the result.
  const priceValidUntil = new Date(Date.now() + 365 * 24 * 60 * 60 * 1000)
    .toISOString()
    .slice(0, 10);

  const productStructuredData = {
    "@context": "https://schema.org",
    "@type": "Product",
    "name": product.name,
    "description": stripRichTextFormatting(product.description),
    "image": product.images,
    "brand": { "@type": "Brand", "name": "Steermaster" },
    "offers": {
      "@type": "Offer",
      "url": productUrl,
      "priceCurrency": "MYR",
      "price": priceInRM,
      "priceValidUntil": priceValidUntil,
      "availability": "https://schema.org/InStock",
      "seller": { "@type": "Organization", "name": "Steermaster" },
      "itemCondition": "https://schema.org/NewCondition",
      "shippingDetails": {
        "@type": "OfferShippingDetails",
        "shippingDestination": { "@type": "DefinedRegion", "addressCountry": "MY" },
        // Confirmed: delivery is free. Revenue is on the installation fee, not
        // postage — and installation is quoted per job, since customers can also
        // bring the car to the workshop. So the SHIPPING rate is genuinely RM0;
        // installation is priced separately and is not part of this Offer.
        "shippingRate": {
          "@type": "MonetaryAmount",
          "value": 0,
          "currency": "MYR"
        },
        "deliveryTime": {
          "@type": "ShippingDeliveryTime",
          "handlingTime": { "@type": "QuantitativeValue", "minValue": 1, "maxValue": 3, "unitCode": "DAY" },
          "transitTime": { "@type": "QuantitativeValue", "minValue": 2, "maxValue": 7, "unitCode": "DAY" }
        }
      },
      // Mirrors /return-policy: 14-day window, defective items only, customer pays
      // return shipping on non-defective exchanges.
      "hasMerchantReturnPolicy": {
        "@type": "MerchantReturnPolicy",
        "applicableCountry": "MY",
        "returnPolicyCategory": "https://schema.org/MerchantReturnFiniteReturnWindow",
        "merchantReturnDays": 14,
        "returnMethod": "https://schema.org/ReturnByMail",
        "returnFees": "https://schema.org/ReturnShippingFees",
        "merchantReturnLink": `${siteUrl}/return-policy`
      }
    },
    "category": product.category,
    "sku": product.slug,
    // No `mpn`: Steermaster is not the manufacturer of record and has no
    // manufacturer part number. It previously duplicated `sku` (both "9"), which
    // tells Google nothing and risks a mismatch against real product feeds.
    "material": product.tags.join(', '),
    "audience": { "@type": "PeopleAudience", "audienceType": "BMW owners, car enthusiasts" },
    "additionalProperty": displaySpecs.map(spec => ({
      "@type": "PropertyValue",
      "name": spec.label,
      "value": spec.value
    }))
    // NOTE: no aggregateRating. Google's review snippet policy requires the rated
    // reviews to be visible on the page; emitting a hardcoded site-wide rating here
    // is a policy violation. Re-add only when real per-product reviews are rendered.
  };

  // Breadcrumb schema — helps AI engines understand site hierarchy
  const breadcrumbSchema = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Collections", "item": `${siteUrl}/collections` },
      { "@type": "ListItem", "position": 2, "name": product.category, "item": `${siteUrl}${categoryPath}` },
      { "@type": "ListItem", "position": 3, "name": product.name, "item": productUrl }
    ]
  };

  return (
    <div ref={root} className="min-h-screen bg-white dark:bg-steer-darker pt-28 pb-24">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(productStructuredData) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div className="max-w-7xl mx-auto px-6">

        {/* Breadcrumb — real anchors so crawlers can walk back up the hierarchy */}
        <nav aria-label="Breadcrumb" className="mb-4">
          <ol className="flex flex-wrap items-center gap-2 text-xs text-black/45 dark:text-white/45">
            <li>
              <Link href="/collections" className="hover:text-steer-red transition-colors">
                Collections
              </Link>
            </li>
            <li aria-hidden className="text-black/20 dark:text-white/20">/</li>
            <li>
              <Link
                href={getCollectionCategoryPath(product.category)}
                className="hover:text-steer-red transition-colors"
              >
                {product.category}
              </Link>
            </li>
            <li aria-hidden className="text-black/20 dark:text-white/20">/</li>
            <li aria-current="page" className="text-black/70 dark:text-white/70">
              {product.name}
            </li>
          </ol>
        </nav>

        {/* Back */}
        <Link
          href={getCollectionCategoryPath(product.category)}
          onClick={() => {
            window.dispatchEvent(new CustomEvent('steermaster-show-loader'));
          }}
          className="inline-flex items-center gap-2 text-black/50 dark:text-white/50 hover:text-steer-red dark:hover:text-steer-red transition-colors text-sm font-medium mb-10"
        >
          <ArrowLeft size={16} />
          Back to {product.category}
        </Link>

        {/* ── Main grid ── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-start">
          {/* Left — carousel */}
          <div data-pg-col className="min-w-0">
            <ImageCarousel images={product.images} videos={product.videos} name={product.name} />
          </div>

          {/* Right — details */}
          <div data-pg-col className="flex flex-col gap-8">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-3">
                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/40 dark:text-white/40">
                  {product.category}
                </span>
                <span className="text-black/20 dark:text-white/20">·</span>
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-black/40 dark:text-white/40">
                  {product.fitment}
                </span>
                {product.hotSelling && (
                  <span className="ml-auto bg-steer-red text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full">
                    Hot Selling
                  </span>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-black dark:text-white leading-tight mb-2">
                {product.name}
              </h1>
              <p className="text-black/50 dark:text-white/40 text-base italic">{product.tagline}</p>
            </div>

            {/* Price */}
            <div className="border-t border-black/5 dark:border-white/5 pt-6">
              <div className="text-4xl font-bold text-steer-red tracking-tight">
                RM {product.price.toLocaleString()}
              </div>
              <p className="text-[11px] text-black/40 dark:text-white/40 mt-1">
                *Price excludes installation & paddle shift activation
              </p>
            </div>

            <RichTextDescription value={product.description} />

            {/* Features */}
            <div>
              <h3 className="text-[10px] font-bold uppercase tracking-[0.3em] text-black/40 dark:text-white/40 mb-4">
                Included
              </h3>
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.features.map((f) => (
                  <li key={f} className="flex items-center gap-2.5 text-sm text-black/75 dark:text-white/75">
                    <Check size={14} className="text-steer-red shrink-0" />
                    {f}
                  </li>
                ))}
              </ul>
            </div>

            {/* CTAs */}
            <div className="flex flex-col sm:flex-row gap-3 pt-2">
              <button
                type="button"
                onClick={() => setOrderOpen(true)}
                className="flex-1 bg-steer-red text-white py-4 rounded-full font-semibold tracking-wide text-center hover:bg-steer-red-hover transition-colors text-sm"
              >
                Order via WhatsApp
              </button>
              <a
                href="#related-products"
                className="flex-1 border border-black/15 dark:border-white/15 text-black dark:text-white py-4 rounded-full font-semibold tracking-wide text-center hover:border-steer-red hover:text-steer-red dark:hover:border-steer-red dark:hover:text-steer-red transition-colors text-sm"
              >
                View Related Products
              </a>
            </div>
          </div>
        </div>

        {/* ── Specs table ── */}
        <section className="mt-20 border-t border-black/5 dark:border-white/5 pt-16">
          <h2 data-pg-row className="text-2xl font-semibold tracking-tight text-black dark:text-white mb-8">
            Technical Specifications
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-px bg-black/5 dark:bg-white/5 rounded-2xl overflow-hidden">
            {displaySpecs.map((spec, i) => (
              <div
                data-pg-row
                key={spec.label}
                className={`flex justify-between items-center px-6 py-4 bg-white dark:bg-steer-darker ${
                  i === displaySpecs.length - 1 && displaySpecs.length % 2 !== 0
                    ? 'md:col-span-2'
                    : ''
                }`}
              >
                <span className="text-[11px] font-bold uppercase tracking-widest text-black/40 dark:text-white/35">
                  {spec.label}
                </span>
                <span className="text-sm font-medium text-black dark:text-white text-right">
                  {spec.value}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* ── Social videos (Instagram + TikTok) ── */}
        <SocialVideosSection
          instagramReels={product.instagramReels}
          tiktokVideos={product.tiktokVideos}
        />


        {/* ── Similar products ── */}
        <section id="related-products" className="mt-20 border-t border-black/5 dark:border-white/5 pt-16">
          <h2 data-pg-row className="text-2xl font-semibold tracking-tight text-black dark:text-white mb-8">
            You May Also Like
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
            {related.slice(0, 4).map((p) => (
              <SimilarCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      </div>

      <WhatsAppEnquiryModal
        open={orderOpen}
        onClose={() => setOrderOpen(false)}
        product={{
          name: product.name,
          price: product.price,
          url: `${siteUrl}${getCollectionProductPath(product)}`,
        }}
      />
    </div>
  );
}
