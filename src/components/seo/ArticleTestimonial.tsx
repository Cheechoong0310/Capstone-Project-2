import { Star } from 'lucide-react';
import { REVIEW_TOTALS, reviewById, type BusinessReview } from '../../content/reviews';

/**
 * A real Google review, quoted inside an article.
 *
 * Only renders reviews from `content/reviews.ts`, which are verified entries
 * from the Google Business Profile. Never accepts free text — that would make it
 * trivial to slip an invented testimonial into an article.
 */
export default function ArticleTestimonial({ id }: { id: string }) {
  const review: BusinessReview | undefined = reviewById(id);
  if (!review) return null;

  return (
    <figure className="my-10 rounded-3xl border border-black/8 dark:border-white/8 bg-[#FAFAFA] dark:bg-[#0B0B0B] p-6 md:p-7">
      <div className="flex items-center gap-1 mb-3" aria-label={`${review.rating} out of 5 stars`}>
        {Array.from({ length: review.rating }).map((_, index) => (
          <Star key={index} size={14} className="text-[#FBBC04] fill-[#FBBC04]" aria-hidden="true" />
        ))}
      </div>
      <blockquote className="text-base md:text-lg leading-8 text-black/75 dark:text-white/70">
        “{review.text}
        {review.excerpt ? '…' : ''}”
      </blockquote>
      <figcaption className="mt-4 flex flex-wrap items-center gap-x-2 gap-y-1 text-[13px] text-black/50 dark:text-white/45">
        <span className="flex h-7 w-7 items-center justify-center rounded-full bg-steer-red text-[11px] font-bold text-white">
          {review.initial}
        </span>
        <span className="font-semibold text-black/70 dark:text-white/65">{review.name}</span>
        {review.car ? <span>· {review.car}</span> : null}
        <span>· {review.date}</span>
        <a
          href={REVIEW_TOTALS.mapsUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="ml-auto text-[12px] font-medium text-black/40 hover:text-steer-red dark:text-white/35 dark:hover:text-steer-red transition-colors"
        >
          Verified Google review →
        </a>
      </figcaption>
    </figure>
  );
}
