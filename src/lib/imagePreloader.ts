import { optimizedSrc } from './imageUrl';

type PreloadableProduct = {
  image?: string;
  images?: readonly string[];
  videos?: readonly string[];
};

const MAX_CONCURRENT_PRELOADS = 3;
const VIDEO_URL_PATTERN = /\.(mp4|mov|m4v|webm)(\?|#|$)/i;

let activePreloads = 0;
const preloadQueue: Array<() => void> = [];
const preloadCache = new Map<string, Promise<void>>();

function isPreloadableImageUrl(url?: string) {
  return Boolean(url && !VIDEO_URL_PATTERN.test(url));
}

function uniqueImageUrls(urls: readonly (string | undefined)[]) {
  return Array.from(new Set(urls.filter(isPreloadableImageUrl) as string[]));
}

export function getCatalogImagePreloadPlan(products: readonly PreloadableProduct[]) {
  const thumbnailUrls = uniqueImageUrls(products.map((product) => product.image));
  const thumbnailSet = new Set(thumbnailUrls);

  const carouselUrls = uniqueImageUrls(
    products.flatMap((product) => product.images ?? []),
  ).filter((url) => !thumbnailSet.has(url));

  return { thumbnailUrls, carouselUrls };
}

function pumpPreloadQueue() {
  while (activePreloads < MAX_CONCURRENT_PRELOADS && preloadQueue.length > 0) {
    const run = preloadQueue.shift();
    run?.();
  }
}

function preloadImage(url: string) {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  const cached = preloadCache.get(url);
  if (cached) {
    return cached;
  }

  const promise = new Promise<void>((resolve) => {
    preloadQueue.push(() => {
      activePreloads += 1;

      const img = new window.Image();
      let settled = false;
      const finish = () => {
        if (settled) return;
        settled = true;
        activePreloads -= 1;
        resolve();
        pumpPreloadQueue();
      };

      img.onload = finish;
      img.onerror = finish;
      img.decoding = 'async';
      // Preload the optimizer variant the gallery renders (w=1080), never the
      // original: raw Supabase URLs count as Storage egress and blew the quota.
      img.src = optimizedSrc(url, 1080);

      if (img.complete) {
        finish();
      }
    });

    pumpPreloadQueue();
  });

  preloadCache.set(url, promise);
  return promise;
}

function scheduleIdle(callback: () => void, timeout = 2000) {
  if (typeof window === 'undefined') {
    return () => {};
  }

  const idleWindow = window as Window & {
    requestIdleCallback?: (cb: () => void, options?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };

  if (idleWindow.requestIdleCallback) {
    const idleId = idleWindow.requestIdleCallback(callback, { timeout });
    return () => idleWindow.cancelIdleCallback?.(idleId);
  }

  const timerId = window.setTimeout(callback, Math.min(timeout, 800));
  return () => window.clearTimeout(timerId);
}

export function preloadImageUrls(
  urls: readonly string[],
  options: { when?: 'now' | 'idle'; timeout?: number } = {},
) {
  const imageUrls = uniqueImageUrls(urls);
  const start = () => {
    imageUrls.forEach((url) => {
      void preloadImage(url);
    });
  };

  if (options.when === 'idle') {
    return scheduleIdle(start, options.timeout);
  }

  start();
  return () => {};
}

export function preloadProductImages(product: PreloadableProduct, options?: { when?: 'now' | 'idle' }) {
  return preloadImageUrls(product.images ?? [], options);
}
