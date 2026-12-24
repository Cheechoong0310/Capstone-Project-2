"use client";

import { useRef, useState, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ChevronLeft, ChevronRight, ExternalLink, Play } from 'lucide-react';
import { gsap, useGSAP } from '../lib/gsap';

// ─── CONFIG — max 4 items recommended ────────────────────────────────────────

const INSTAGRAM_POSTS: Array<{ shortcode: string; caption: string; isReel?: boolean }> = [
  { shortcode: 'DUFqRKTE39b', caption: 'Full Leather M-Sport — live install', isReel: true },
  { shortcode: 'DXq78sxEXXs', caption: 'BMW F10 Full Interior Upgrade Spotlight' },
  { shortcode: 'DULY-9xk0IS', caption: 'BMW F30 Full Interior Upgrade' },
  { shortcode: 'DSMi82LE0gm', caption: 'BMW F10 — Carbon M5 Steering + Digital Cluster' },
];

const TIKTOK_VIDEOS: Array<{ videoId: string; caption: string }> = [
  // { videoId: '7583247618738769153', caption: 'Carbon Fibre wheel — before & after' },
];

// ─── Types ────────────────────────────────────────────────────────────────────

interface VideoItem {
  id: string;
  platform: 'instagram' | 'tiktok';
  mediaType: 'reel' | 'post' | 'video';
  /** Embed URL for the thumbnail preview (no autoplay) */
  thumbUrl: string;
  /** Embed URL that triggers autoplay immediately on mount */
  playUrl: string;
  linkUrl: string;
  caption: string;
}

// ─── Platform icons ───────────────────────────────────────────────────────────

function InstagramIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
    </svg>
  );
}

function TikTokIcon({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.89-2.89 2.89 2.89 0 012.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 00-.79-.05 6.34 6.34 0 00-6.34 6.34 6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.33-6.34V8.69a8.22 8.22 0 004.84 1.56V6.81a4.85 4.85 0 01-1.07-.12z" />
    </svg>
  );
}

// ─── Build video list (cap at 4) ──────────────────────────────────────────────

function buildVideos(): VideoItem[] {
  const ig = INSTAGRAM_POSTS.slice(0, 4).map((r) => {
    const path = r.isReel ? 'reel' : 'p';
    const base = `https://www.instagram.com/${path}/${r.shortcode}/embed`;
    return {
      id: `ig-${r.shortcode}`,
      platform: 'instagram' as const,
      mediaType: (r.isReel ? 'reel' : 'post') as VideoItem['mediaType'],
      // Thumb: no autoplay — shows cover frame
      thumbUrl: `${base}/?cr=1&v=14`,
      // Play: autoplay=1 triggers playback the moment the iframe mounts
      playUrl: `${base}/?cr=1&v=14&autoplay=1`,
      linkUrl: `https://www.instagram.com/${path}/${r.shortcode}/`,
      caption: r.caption,
    };
  });

  const tt = TIKTOK_VIDEOS.slice(0, Math.max(0, 4 - ig.length)).map((t) => ({
    id: `tt-${t.videoId}`,
    platform: 'tiktok' as const,
    mediaType: 'video' as VideoItem['mediaType'],
    thumbUrl: `https://www.tiktok.com/player/v1/${t.videoId}?autoplay=0&loop=0&music_info=1&description=1&rel=0`,
    playUrl: `https://www.tiktok.com/player/v1/${t.videoId}?autoplay=1&loop=0&music_info=1&description=1&rel=0`,
    linkUrl: `https://www.tiktok.com/@steermaster_automotive/video/${t.videoId}`,
    caption: t.caption,
  }));

  return [...ig, ...tt].slice(0, 4);
}

const VIDEOS = buildVideos();

// ─── Individual video slide ───────────────────────────────────────────────────
// The thumbnail iframe is always mounted (shows poster frame = visual preview).
// When the user hits Play, we swap it for the playUrl iframe which auto-starts.

interface SlideProps {
  video: VideoItem;
  isActive: boolean;
}

function VideoSlide({ video, isActive }: SlideProps) {
  const [playing, setPlaying] = useState(false);
  const isIG = video.platform === 'instagram';

  // Reset playback when user navigates away
  useEffect(() => {
    if (!isActive) setPlaying(false);
  }, [isActive]);

  return (
    <div className="relative w-full h-full">
      {/* ── 9:16 phone frame — data-lenis-prevent stops Lenis scroll capture ── */}
      <div
        className="relative mx-auto rounded-[2rem] overflow-hidden bg-[#111] shadow-[0_32px_80px_-12px_rgba(0,0,0,0.8)]"
        style={{ width: '100%', maxWidth: 320, paddingBottom: '177.78%' }}
        data-lenis-prevent
      >
        {/* Thumbnail iframe — always rendered, shows real IG/TT poster */}
        <iframe
          key={`thumb-${video.id}`}
          src={video.thumbUrl}
          title={`Preview: ${video.caption}`}
          className={`absolute inset-0 w-full h-full border-0 transition-opacity duration-300 ${playing ? 'opacity-0 pointer-events-none' : 'opacity-100'}`}
          tabIndex={playing ? -1 : 0}
          scrolling="no"
          sandbox={isIG ? 'allow-scripts allow-same-origin' : undefined}
          aria-hidden={playing}
        />

        {/* Playback iframe — mounts only after Play is tapped, autoplay=1 fires immediately */}
        {playing && (
          <iframe
            key={`play-${video.id}`}
            src={video.playUrl}
            title={video.caption}
            className="absolute inset-0 w-full h-full border-0"
            allowFullScreen
            allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share"
            scrolling="no"
          />
        )}

        {/* Play overlay — shown while not playing */}
        {!playing && (
          <div className="absolute inset-0 flex items-end justify-between p-5 bg-linear-to-t from-black/70 via-black/10 to-transparent pointer-events-none">
            {/* Platform pill */}
            <div
              className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-white text-[10px] font-bold tracking-widest uppercase ${
                isIG
                  ? 'bg-linear-to-r from-[#f9ce34] via-[#ee2a7b] to-[#6228d7]'
                  : 'bg-zinc-900 border border-white/20'
              }`}
            >
              {isIG ? <InstagramIcon size={10} /> : <TikTokIcon size={10} />}
              {video.mediaType === 'reel' ? 'Reel' : video.mediaType === 'video' ? 'TikTok' : 'Post'}
            </div>
          </div>
        )}

        {/* Play button — centred, pointer-events active */}
        {!playing && (
          <button
            onClick={() => setPlaying(true)}
            className="absolute inset-0 flex items-center justify-center group"
            aria-label={`Play: ${video.caption}`}
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.93 }}
              transition={{ type: 'spring', stiffness: 400, damping: 22 }}
              className="w-16 h-16 rounded-full bg-white/15 border border-white/30 backdrop-blur-md flex items-center justify-center shadow-[inset_0_1px_0_rgba(255,255,255,0.2)] group-hover:bg-steer-red group-hover:border-steer-red transition-colors duration-200"
            >
              <Play size={22} fill="white" className="text-white ml-1" />
            </motion.div>
          </button>
        )}
      </div>
    </div>
  );
}

// ─── Section ──────────────────────────────────────────────────────────────────

export default function SocialProofSection() {
  const root = useRef<HTMLElement>(null);
  const [idx, setIdx] = useState(0);
  const [dir, setDir] = useState<1 | -1>(1);
  const total = VIDEOS.length;

  const go = useCallback(
    (delta: 1 | -1) => {
      setDir(delta);
      setIdx((i) => (i + delta + total) % total);
    },
    [total],
  );

  // Touch/swipe support
  const touchStart = useRef(0);
  const onTouchStart = (e: React.TouchEvent) => { touchStart.current = e.touches[0].clientX; };
  const onTouchEnd = (e: React.TouchEvent) => {
    const diff = touchStart.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) go(diff > 0 ? 1 : -1);
  };

  // GSAP scroll reveal
  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add('(prefers-reduced-motion: no-preference)', () => {
        gsap.from('[data-sps-hdr]', {
          autoAlpha: 0, y: 28, duration: 0.9, stagger: 0.1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-sps-hdr]', start: 'top 84%' },
        });
        gsap.from('[data-sps-stage]', {
          autoAlpha: 0, y: 40, duration: 1,
          ease: 'power3.out',
          scrollTrigger: { trigger: '[data-sps-stage]', start: 'top 88%' },
        });
      });
    },
    { scope: root },
  );

  const active = VIDEOS[idx];

  return (
    <section
      ref={root}
      id="social"
      className="py-24 md:py-32 bg-zinc-950 relative overflow-hidden"
    >
      {/* Ambient glows — compositor-only, pointer-events none */}
      <div className="absolute -top-40 -right-40 w-[480px] h-[480px] bg-steer-red/6 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-[380px] h-[380px] bg-steer-red/4 rounded-full blur-[100px] pointer-events-none" />

      <div className="max-w-7xl mx-auto px-6 relative z-10">

        {/* ── Header — asymmetric split ── */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-8 mb-16">
          <div>
            <div data-sps-hdr className="flex items-center gap-2.5 mb-5">
              <div className="w-5 h-px bg-steer-red" />
              <span className="text-[10px] font-bold tracking-[0.4em] uppercase text-steer-red">
                In the Wild
              </span>
            </div>
            <h2
              data-sps-hdr
              className="text-4xl md:text-5xl font-semibold tracking-tight text-white leading-[1.1]"
            >
              Craftsmanship,
              <br />
              <span className="text-white/30">documented.</span>
            </h2>
          </div>

          {/* Follow links */}
          <div data-sps-hdr className="flex flex-row gap-2 flex-wrap">
            <a
              href="https://www.instagram.com/steermaster_my/"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2.5 px-4 py-2.5 rounded-full border border-white/10 text-white/50 hover:border-steer-red hover:text-white transition-all duration-300 text-xs font-medium"
            >
              <InstagramIcon size={13} />
              @steermaster_my
              <ExternalLink size={10} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
            <a
              href="https://www.tiktok.com/@steermaster_automotive"
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center gap-2.5 px-4 py-2.5 rounded-full border border-white/10 text-white/50 hover:border-steer-red hover:text-white transition-all duration-300 text-xs font-medium"
            >
              <TikTokIcon size={13} />
              @steermaster_automotive
              <ExternalLink size={10} className="ml-auto opacity-0 group-hover:opacity-100 transition-opacity" />
            </a>
          </div>
        </div>

        {/* ── Stage ── */}
        <div
          data-sps-stage
          className="flex flex-col items-center gap-10"
          onTouchStart={onTouchStart}
          onTouchEnd={onTouchEnd}
        >
          {/* Video + side arrows row */}
          <div className="flex items-center gap-6 md:gap-10 w-full justify-center">
            {/* Prev arrow - hidden on mobile */}
            <motion.button
              onClick={() => go(-1)}
              whileHover={{ x: -2 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="hidden md:flex shrink-0 w-11 h-11 rounded-full border border-white/12 bg-white/5 backdrop-blur-sm items-center justify-center text-white/50 hover:border-steer-red hover:text-white hover:bg-steer-red/10 transition-colors duration-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              aria-label="Previous video"
            >
              <ChevronLeft size={18} />
            </motion.button>

            {/* Slide container */}
            <div className="relative w-full" style={{ maxWidth: 320 }}>
              <AnimatePresence mode="popLayout" initial={false} custom={dir}>
                <motion.div
                  key={idx}
                  custom={dir}
                  variants={{
                    enter: (d: number) => ({ x: d * 80, opacity: 0, scale: 0.96 }),
                    center: { x: 0, opacity: 1, scale: 1 },
                    exit: (d: number) => ({ x: d * -80, opacity: 0, scale: 0.96 }),
                  }}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ type: 'spring', stiffness: 280, damping: 28, mass: 0.8 }}
                  className="w-full"
                >
                  <VideoSlide video={active} isActive />
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Next arrow - hidden on mobile */}
            <motion.button
              onClick={() => go(1)}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.9 }}
              transition={{ type: 'spring', stiffness: 400, damping: 20 }}
              className="hidden md:flex shrink-0 w-11 h-11 rounded-full border border-white/12 bg-white/5 backdrop-blur-sm items-center justify-center text-white/50 hover:border-steer-red hover:text-white hover:bg-steer-red/10 transition-colors duration-200 shadow-[inset_0_1px_0_rgba(255,255,255,0.06)]"
              aria-label="Next video"
            >
              <ChevronRight size={18} />
            </motion.button>
          </div>

          {/* Caption + counter + dots */}
          <div className="flex flex-col items-center gap-4">
            {/* Caption */}
            <AnimatePresence mode="wait">
              <motion.p
                key={idx}
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.25 }}
                className="text-sm text-white/45 text-center max-w-xs leading-relaxed"
              >
                {active.caption}
              </motion.p>
            </AnimatePresence>

            {/* Dots + counter */}
            <div className="flex items-center gap-4">
              {/* Dot track */}
              <div className="flex items-center gap-2">
                {VIDEOS.map((_, i) => (
                  <button
                    key={i}
                    onClick={() => { setDir(i > idx ? 1 : -1); setIdx(i); }}
                    className={`rounded-full transition-all duration-300 ${
                      i === idx
                        ? 'w-6 h-[5px] bg-steer-red'
                        : 'w-[5px] h-[5px] bg-white/20 hover:bg-white/40'
                    }`}
                    aria-label={`Go to video ${i + 1}`}
                  />
                ))}
              </div>
              {/* Counter */}
              <span className="text-[11px] font-bold text-white/25 tabular-nums tracking-wider">
                {String(idx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>
            </div>

            {/* External link */}
            <a
              href={active.linkUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-[11px] text-white/25 hover:text-steer-red transition-colors font-medium mt-1"
              aria-label="Open on platform"
            >
              Open on {active.platform === 'instagram' ? 'Instagram' : 'TikTok'}
              <ExternalLink size={10} />
            </a>
          </div>
        </div>

      </div>
    </section>
  );
}
