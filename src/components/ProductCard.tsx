"use client";

import { useEffect, useMemo, useRef, useState } from 'react';
import { motion } from 'motion/react';
import Link from 'next/link';
import { ArrowRight, Check, Flame, Loader2 } from 'lucide-react';
import type { Product } from '../types';
import ProductImage from './ProductImage';

// Crawlable anchor: renders a real <a href> so Googlebot can discover the page,
// while keeping motion animations and client-side navigation.
const MotionLink = motion.create(Link);

interface ProductCardProps {
  product: Product;
  /** Destination URL — rendered as a real <a href> for crawlability. */
  href: string;
  index?: number;
  onPreload?: () => void;
}

export default function ProductCard({ product, href, index = 0, onPreload }: ProductCardProps) {
  const previewImages = useMemo(
    () => [product.image, ...(product.images || []).filter((image) => image !== product.image)],
    [product.image, product.images],
  );
  const imageStripRef = useRef<HTMLDivElement>(null);
  const [isHovering, setIsHovering] = useState(false);
  const [previewIndex, setPreviewIndex] = useState(0);
  const scrollingToIndexRef = useRef<number | null>(null);

  useEffect(() => {
    if (!imageStripRef.current) return;

    const container = imageStripRef.current;
    const isResetting = !isHovering && previewIndex === 0;

    if (isHovering || isResetting) {
      const targetChild = container.children[previewIndex] as HTMLElement;
      if (targetChild) {
        const targetLeft = targetChild.offsetLeft - container.offsetLeft;
        if (Math.abs(container.scrollLeft - targetLeft) > 10) {
          scrollingToIndexRef.current = previewIndex;
          container.scrollTo({
            left: targetLeft,
            behavior: 'smooth',
          });
        }
      }
    }
  }, [previewIndex, isHovering]);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    const container = e.currentTarget;
    const { scrollLeft, clientWidth } = container;
    if (clientWidth > 0 && container.children.length > 0) {
      let minDiff = Infinity;
      let index = 0;

      for (let i = 0; i < container.children.length; i++) {
        const child = container.children[i] as HTMLElement;
        const childLeft = child.offsetLeft - container.offsetLeft;
        const diff = Math.abs(scrollLeft - childLeft);
        if (diff < minDiff) {
          minDiff = diff;
          index = i;
        }
      }

      if (scrollingToIndexRef.current !== null) {
        if (index === scrollingToIndexRef.current) {
          scrollingToIndexRef.current = null;
        }
        return;
      }

      if (index !== previewIndex && index >= 0 && index < previewImages.length) {
        setPreviewIndex(index);
      }
    }
  };

  useEffect(() => {
    if (!isHovering || previewImages.length < 2) return;

    let cyclePreview: number | undefined;
    const firstPreview = window.setTimeout(() => {
      setPreviewIndex(1);

      cyclePreview = window.setInterval(() => {
        setPreviewIndex((current) => (current + 1) % previewImages.length);
      }, 2000);
    }, 1000);

    return () => {
      window.clearTimeout(firstPreview);
      if (cyclePreview) window.clearInterval(cyclePreview);
    };
  }, [isHovering, previewImages.length]);

  const handleClick = () => {
    // Navigation is handled by the <Link>; just fire the loader + image preload.
    window.dispatchEvent(new CustomEvent('steermaster-show-loader'));
    onPreload?.();
  };

  const startPreview = () => {
    onPreload?.();
    setIsHovering(true);
  };

  const stopPreview = () => {
    setIsHovering(false);
    setPreviewIndex(0);
  };

  return (
    <MotionLink
      href={href}
      layout
      onClick={handleClick}
      onMouseEnter={startPreview}
      onMouseLeave={stopPreview}
      onFocus={startPreview}
      onBlur={stopPreview}
      onPointerDown={onPreload}
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      whileHover={{ y: -4 }}
      transition={{
        layout: { duration: 0.35, ease: [0.16, 1, 0.3, 1] },
        default: { duration: 0.55, delay: index * 0.04, ease: [0.16, 1, 0.3, 1] },
      }}
      className="relative group cursor-pointer flex flex-col p-6 rounded-3xl bg-[#FAFAFA] dark:bg-[#080808] border border-transparent hover:border-steer-red/20 hover:shadow-xl hover:shadow-steer-red/5 transition-colors duration-400 overflow-hidden"
    >
      {product.hotSelling && (
        <span className="absolute top-4 right-4 z-10 flex items-center gap-1 bg-steer-red text-white text-[9px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full">
          <Flame size={9} /> Hot
        </span>
      )}

      <div className="mb-5 pr-14 min-h-[5rem]">
        <h2 className="text-base font-semibold tracking-tight text-black dark:text-white leading-tight line-clamp-2">
          {product.name}
        </h2>
        <div className="text-[10px] font-medium text-black/40 dark:text-white/40 mt-0.5 uppercase tracking-widest">
          {product.category} · {product.fitment}
        </div>
        <div className="mt-2 flex flex-wrap gap-1">
          {product.tags.length > 0 ? (
            product.tags.slice(0, 3).map((tag) => (
              <span key={tag} className="rounded-full bg-black/5 px-2 py-0.5 text-[9px] font-semibold text-black/45 dark:bg-white/8 dark:text-white/40">
                {tag}
              </span>
            ))
          ) : (
            <span className="invisible px-2 py-0.5 text-[9px] font-semibold">&nbsp;</span>
          )}
        </div>
      </div>

      {/* Scrollable image carousel — swipeable on mobile */}
      {previewImages.length > 1 ? (
        <div className="mb-5">
          <div
            ref={imageStripRef}
            className="flex overflow-x-auto snap-x snap-mandatory gap-2"
            style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
            onScroll={handleScroll}
          >
            {previewImages.map((src, i) => (
              <ProductImage
                key={i}
                src={src}
                alt={`${product.name} ${i + 1}`}
                className="shrink-0 min-w-full snap-center aspect-square rounded-2xl p-4"
                imgClassName="scale-95"
              />
            ))}
          </div>
          <div className="flex justify-center items-center gap-1.5 mt-3">
            {previewImages.map((_, i) => (
              <span
                key={i}
                className={`rounded-full transition-all duration-300 ${
                  i === previewIndex
                    ? 'w-5 h-1.5 bg-steer-red'
                    : 'w-1.5 h-1.5 bg-black/20 dark:bg-white/25'
                }`}
              />
            ))}
          </div>
        </div>
      ) : (
        <ProductImage
          src={product.image}
          alt={product.name}
          className="aspect-square rounded-2xl p-4 mb-5"
          imgClassName="scale-95 group-hover:scale-105 transition-transform duration-500 ease-out"
        />
      )}

      <div className="grid grid-cols-2 gap-x-4 gap-y-2 mb-5 border-t border-black/5 dark:border-white/5 pt-4">
        {product.specs.slice(0, 4).map((spec) => (
          <div key={spec.label}>
            <div className="text-[9px] font-bold uppercase tracking-widest text-black/35 dark:text-white/30">
              {spec.label}
            </div>
            <div className="text-[11px] font-medium text-black/75 dark:text-white/70 leading-tight mt-0.5 truncate">
              {spec.value}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-col gap-1.5 mb-5">
        {product.features.slice(0, 2).map((feature) => (
          <div key={feature} className="flex items-center gap-2 text-[11px] text-black/60 dark:text-white/55">
            <Check size={11} className="text-steer-red shrink-0" />
            {feature}
          </div>
        ))}
      </div>

      <div className="mt-auto flex items-center justify-between border-t border-black/5 dark:border-white/5 pt-4">
        <div>
          <div className="text-lg font-bold text-steer-red">
            RM {product.price.toLocaleString()}
          </div>
          <div className="text-[9px] text-black/35 dark:text-white/30 mt-0.5">
            Excl. installation
          </div>
        </div>
        <span className="flex items-center gap-1 text-[11px] font-semibold text-black/40 dark:text-white/40 group-hover:text-steer-red transition-colors">
          Details <ArrowRight size={12} className="group-hover:translate-x-0.5 transition-transform" />
        </span>
      </div>
    </MotionLink>
  );
}
