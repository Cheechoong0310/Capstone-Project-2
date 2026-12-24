/**
 * Real Steermaster social posts, keyed so articles can reference them by id.
 *
 * Shortcodes are the ones already published in `SocialProofSection` and on the
 * product rows in Supabase — no invented links. If a post is deleted from the
 * platform the embed degrades to an empty frame, so prune this list when that
 * happens rather than leaving a dead embed inside an article.
 *
 * NOTE: the site currently uses two different handles for each platform —
 * `steermaster.my` vs `steermaster_my` on Instagram, `@steermaster` vs
 * `@steermaster_automotive` on TikTok. Both return 200 (these platforms soft-404
 * with JavaScript), so the correct one could not be determined automatically.
 * The values below match SocialProofSection, which is the one rendering working
 * embeds today. Confirm and then make `sameAs` in layout.tsx agree.
 */

export type VideoObjectSeed = {
  id: string;
  platform: 'instagram' | 'tiktok';
  name: string;
  embedUrl: string;
  linkUrl: string;
};

const IG_HANDLE = 'steermaster_my';
const TT_HANDLE = 'steermaster_automotive';

function instagram(shortcode: string, name: string, isReel = true): VideoObjectSeed {
  const kind = isReel ? 'reel' : 'p';
  return {
    id: `ig-${shortcode}`,
    platform: 'instagram',
    name,
    embedUrl: `https://www.instagram.com/${kind}/${shortcode}/embed/?cr=1&v=14`,
    linkUrl: `https://www.instagram.com/${kind}/${shortcode}/`,
  };
}

function tiktok(videoId: string, name: string): VideoObjectSeed {
  return {
    id: `tt-${videoId}`,
    platform: 'tiktok',
    name,
    embedUrl: `https://www.tiktok.com/player/v1/${videoId}?autoplay=0&loop=0&music_info=1&description=1&rel=0`,
    linkUrl: `https://www.tiktok.com/@${TT_HANDLE}/video/${videoId}`,
  };
}

export const SOCIAL_MEDIA: Record<string, VideoObjectSeed> = {
  'ig-msport-install': instagram('DUFqRKTE39b', 'Full Leather M-Sport steering — live install'),
  'ig-f10-interior': instagram('DXq78sxEXXs', 'BMW F10 full interior upgrade', false),
  'ig-f30-interior': instagram('DULY-9xk0IS', 'BMW F30 full interior upgrade', false),
  'ig-f10-carbon-cluster': instagram('DSMi82LE0gm', 'BMW F10 — carbon M5 steering and digital cluster', false),
  'ig-cs-silver': instagram('DW0qXr_kS7p', 'BMW Original CS steering [Silver Trim] fitted'),
  'tt-m3m6': tiktok('7576529671852969232', 'BMW M3 / M6 style steering — fitted and tested'),
  'tt-cs-carbon-trim': tiktok('7635617359117487361', 'CS Style full leather with carbon trim'),
};

export function mediaByIds(ids: string[]): VideoObjectSeed[] {
  return ids.map((id) => SOCIAL_MEDIA[id]).filter(Boolean);
}

export { IG_HANDLE, TT_HANDLE };
