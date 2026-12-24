/**
 * Builds Next image-optimizer URLs for raw `<img>` elements.
 *
 * The product gallery uses a plain `<img>` on purpose — it is a swipeable
 * carousel driven by refs and drag handlers, which `next/image` makes awkward.
 * The cost was that the LCP image bypassed the optimizer entirely and shipped at
 * source size (one product PNG measured 906 KB). This hands the same file to
 * `/_next/image`, which serves a resized WebP instead.
 *
 * Only works for hosts allowlisted in `next.config.ts` → `images.remotePatterns`.
 * An unrecognised host would 400 at the optimizer, so unknown sources fall back
 * to the original URL.
 */

const OPTIMIZABLE_HOSTS = [
  'pub-41197c0bd6324fee9cdadfb6c87b2768.r2.dev',
  'agyuvnvyssyhjpupvslp.supabase.co',
];

/** Widths mirroring the default Next `deviceSizes`. */
const WIDTHS = [640, 750, 828, 1080, 1200, 1920];

function isOptimizable(src: string) {
  if (!src) return false;
  try {
    return OPTIMIZABLE_HOSTS.includes(new URL(src).hostname);
  } catch {
    // Relative path — served from /public, already optimizable.
    return src.startsWith('/');
  }
}

export function optimizedSrc(src: string, width = 1080, quality = 75) {
  if (!isOptimizable(src)) return src;
  return `/_next/image?url=${encodeURIComponent(src)}&w=${width}&q=${quality}`;
}

export function optimizedSrcSet(src: string, quality = 75) {
  if (!isOptimizable(src)) return undefined;
  return WIDTHS.map((width) => `${optimizedSrc(src, width, quality)} ${width}w`).join(', ');
}
