/**
 * Real Google Business Profile reviews — single source of truth.
 *
 * Verified against the live listing on 10 Sep 2026:
 *   Steermaster Automotive · 5.0 · 28 reviews
 *   Place ID ChIJuX-o2vcP2zERdK5Ci6uwxHA
 *   https://maps.app.goo.gl/JeVhiPZZfVi9gREWA
 *
 * Consumed by ReviewsSection (home page), the blog articles, and the
 * AggregateRating on the LocalBusiness node in layout.tsx. Keeping one copy
 * stops the count drifting — ReviewsSection had 7 hardcoded while the profile
 * showed 28, and a rating that disagrees with the linked profile is the kind of
 * mismatch Google discards outright.
 *
 * NEVER add an entry that is not a real review from the profile. Invented
 * testimonials are a Google review-policy violation and a consumer-law problem.
 * `excerpt: true` marks a review whose full text is truncated on the listing —
 * quote it as an excerpt, never pad it out.
 */

export type BusinessReview = {
  id: string;
  name: string;
  initial: string;
  rating: number;
  date: string;
  text: string;
  /** Text is truncated on the Google listing; render with a trailing ellipsis. */
  excerpt?: boolean;
  /** Chassis mentioned by the reviewer, where they named one. */
  car?: string;
  /** What the job actually involved — used to pick a relevant quote per article. */
  topics: Array<'steering' | 'cluster' | 'wiring' | 'coding' | 'service' | 'retrofit'>;
};

/** Totals as displayed on the Google Business Profile. */
export const REVIEW_TOTALS = {
  ratingValue: 5.0,
  reviewCount: 28,
  placeId: 'ChIJuX-o2vcP2zERdK5Ci6uwxHA',
  mapsUrl: 'https://maps.app.goo.gl/JeVhiPZZfVi9gREWA',
} as const;

export const BUSINESS_REVIEWS: BusinessReview[] = [
  {
    id: 'gogulan',
    name: 'Gogulan Nantha Prasad C Chandarkumar',
    initial: 'G',
    rating: 5,
    date: 'a month ago',
    text:
      'Had a great experience with the service! Own a G28, it was very last minute that I called up for the CS steering appointment. Despite he was on busy schedule, he immediately understood my needs and allowed me to come over to get it done',
    excerpt: true,
    car: 'BMW G28',
    topics: ['steering', 'service'],
  },
  {
    id: 'einx',
    name: 'einx solihin',
    initial: 'E',
    rating: 5,
    date: '2 months ago',
    text:
      'Had a great experience with SteerMaster. They professionally upgraded my steering wheel and digital cluster, and the workmanship was excellent. The installation was neat, everything works perfectly, and the transformation really modernized',
    excerpt: true,
    topics: ['steering', 'cluster'],
  },
  {
    id: 'kerwin',
    name: 'Kerwin Chiam',
    initial: 'K',
    rating: 5,
    date: '3 months ago',
    text:
      'Had a great experience with Steermaster Automotive for installing accessories on my BMW F10. They were professional, knowledgeable, and provided excellent service from start to finish. They explained the installation process clearly and paid attention to every detail. The workmanship and quality of the accessories installed were top-notch, and everything was completed neatly and efficiently. They even went the extra mile to source for the specs I wanted. Highly recommended for anyone looking to upgrade their car. Great service, quality work, and reasonable pricing!',
    car: 'BMW F10',
    topics: ['steering', 'service', 'retrofit'],
  },
  {
    id: 'horyuanli',
    name: 'Hor Yuan Li',
    initial: 'H',
    rating: 5,
    date: '4 months ago',
    text:
      'Great service from Steermaster! Clean wiring, solid coding, and careful installation. Very satisfied—will return again',
    topics: ['wiring', 'coding'],
  },
  {
    id: 'hady',
    name: 'hady',
    initial: 'H',
    rating: 5,
    date: '4 months ago',
    text:
      'Solid experience with Steermaster. Had to change timing a few times and he was super chill about it. Got my steering wheel fixed fast and everything went smooth. Honest guy, good work',
    topics: ['steering', 'service'],
  },
  {
    id: 'shaqiv',
    name: 'Shaqiv David',
    initial: 'S',
    rating: 5,
    date: '5 months ago',
    text: 'awesome service and friendly seller',
    topics: ['service'],
  },
];

/** First review matching any of `topics`, for pulling a relevant quote. */
export function reviewFor(...topics: BusinessReview['topics']): BusinessReview | undefined {
  return BUSINESS_REVIEWS.find((review) => review.topics.some((t) => topics.includes(t)));
}

export function reviewById(id: string): BusinessReview | undefined {
  return BUSINESS_REVIEWS.find((review) => review.id === id);
}
