"use client";

import Image from 'next/image';
import { useEffect, useRef, useState } from 'react';

interface ProductImageProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  /** Set on the first above-the-fold image so it is not lazy-loaded. */
  priority?: boolean;
}

export default function ProductImage({
  src,
  alt,
  className = '',
  imgClassName = '',
  priority = false,
}: ProductImageProps) {
  const [loaded, setLoaded] = useState(false);
  // Existing catalog images predate the uploader size fix and some are 3.3 MB,
  // which exceeds the image optimizer's fetch timeout — it 500s and the image
  // renders blank. Falling back to the original URL keeps those visible (just
  // unoptimized) instead of losing them, and self-heals as images are re-uploaded.
  const [optimizerFailed, setOptimizerFailed] = useState(false);
  const imageRef = useRef<HTMLImageElement>(null);

  useEffect(() => {
    setLoaded(false);
    setOptimizerFailed(false);
  }, [src]);

  useEffect(() => {
    if (imageRef.current?.complete) {
      setLoaded(true);
    }
  }, [src]);

  if (!src) {
    return (
      <div className={`relative overflow-hidden rounded-2xl bg-[#F5F5F5] dark:bg-[#111] ${className}`} />
    );
  }

  return (
    <div className={`relative overflow-hidden rounded-2xl bg-[#F5F5F5] dark:bg-[#111] ${className}`}>
      {!loaded && (
        <div className="absolute inset-0 animate-pulse bg-linear-to-r from-black/5 via-black/10 to-black/5 dark:from-white/5 dark:via-white/10 dark:to-white/5" />
      )}
      <Image
        ref={imageRef}
        src={src}
        alt={alt}
        fill
        priority={priority}
        unoptimized={optimizerFailed}
        sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (optimizerFailed) setLoaded(true);
          else setOptimizerFailed(true);
        }}
        className={`h-full w-full rounded-[inherit] object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${imgClassName}`}
      />
    </div>
  );
}
