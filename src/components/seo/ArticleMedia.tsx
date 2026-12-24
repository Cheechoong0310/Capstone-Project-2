import type { VideoObjectSeed } from '../../content/media';

/**
 * Instagram reel / TikTok embed inside an article.
 *
 * Uses each platform's own embed endpoint, matching the pattern already in
 * SocialProofSection. Lazy-loaded — these iframes are heavy and always sit below
 * the fold in an article.
 *
 * No autoplay: an article is being read, not browsed, and an iframe that starts
 * playing on scroll is both a CLS and a bandwidth problem on mobile.
 */
export default function ArticleMedia({
  items,
  caption,
}: {
  items: VideoObjectSeed[];
  caption?: string;
}) {
  if (!items.length) return null;

  return (
    <figure className="my-10">
      <div
        className={`grid gap-4 ${items.length > 1 ? 'sm:grid-cols-2' : 'max-w-sm'}`}
      >
        {items.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-2xl border border-black/8 dark:border-white/8 bg-[#FAFAFA] dark:bg-[#0B0B0B]"
          >
            <iframe
              src={item.embedUrl}
              title={item.name}
              loading="lazy"
              allow="encrypted-media; picture-in-picture; web-share"
              allowFullScreen
              className="block w-full aspect-9/16 border-0"
            />
            <div className="px-4 py-3">
              <p className="text-[13px] font-medium text-black/70 dark:text-white/65 leading-snug">
                {item.name}
              </p>
              <a
                href={item.linkUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-1 inline-block text-[11px] font-semibold uppercase tracking-widest text-black/35 hover:text-steer-red dark:text-white/30 dark:hover:text-steer-red transition-colors"
              >
                Watch on {item.platform === 'instagram' ? 'Instagram' : 'TikTok'} →
              </a>
            </div>
          </div>
        ))}
      </div>
      {caption ? (
        <figcaption className="mt-3 text-[13px] text-black/45 dark:text-white/40">
          {caption}
        </figcaption>
      ) : null}
    </figure>
  );
}
