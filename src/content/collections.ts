import type { Product } from '../types';
import { slugifySegment } from '../lib/routes';

/**
 * Per-category SEO copy for the collection listing pages.
 *
 * Category pages previously shipped 49-244 words of templated text, a generic
 * `<category> Collection | Steermaster` title and no intro copy at all — Google
 * left every one of them in "Discovered — currently not indexed".
 *
 * Every factual claim below is taken from the product rows in Supabase (name,
 * fitment, features, specs, description). Do not add specs, fitment or process
 * claims that are not recorded there — an earlier draft of this file described
 * the M5 Design Meter as aftermarket (it is an original BMW unit), gave digital
 * meters G-chassis fitment (none are listed for G) and invented installation
 * times.
 *
 * `{from}` in a description or intro is replaced with the lowest live price in
 * the category, so the "from" figure cannot drift from the catalogue.
 *
 * Keyed by slug (not display name) so an admin renaming a category in the CMS
 * falls back cleanly to `buildFallbackCopy` rather than losing the copy.
 */
export type CollectionCopy = {
  /**
   * Title WITHOUT the brand — pass through `fitTitle()`, which adds
   * ` | Steermaster` only when the total still fits in ~60 characters.
   */
  title: string;
  /** Meta description, under 155 characters after `{from}` is filled in. */
  description: string;
  /** Visible <h1>. Distinct from the title — written for the reader. */
  heading: string;
  /** Lead paragraph shown under the H1 and used as the schema description. */
  intro: string;
  /** Supporting paragraphs rendered under the grid. */
  body: string[];
};

const COPY: Record<string, CollectionCopy> = {
  'steering-wheel': {
    title: 'BMW Steering Wheels Malaysia — Carbon & CS',
    description:
      'BMW steering wheels from RM{from} for E, F and G chassis: leather, Alcantara, carbon fibre and CS style. Airbag retained, fitted in KL and Johor Bahru.',
    heading: 'BMW Steering Wheels',
    intro:
      'Replacement steering wheels for BMW E, F and G chassis cars, from M3/M6-style leather wheels to full carbon CS-style builds. Your original driver airbag is moved onto the new wheel and reconnected through the factory plug, so the SRS system itself is not modified.',
    body: [
      'The range splits by grip material. Full leather is the lowest-maintenance choice and the closest to factory. Alcantara grips better when your hands are warm but needs more cleaning in humid weather. Carbon fibre wheels use a carbon shell with leather or Alcantara at the grip positions, giving the stiffest rim and the most obvious change from the driver’s seat. Most wheels in the range have a flat bottom.',
      'Fitment is listed against each wheel. The M3/M6-style wheels are listed for E and F chassis cars, the CS-style wheels for F and G chassis, and the Original CS in silver trim for G Series. If your car already has paddle shifters, they carry across. If it does not, activation is RM50 where coding alone is enough, or RM250 where wiring is needed.',
      'Installation is RM100 and takes 2-3 hours, in Kuala Lumpur or Johor Bahru. Delivery is free, and the prices on this page are for the wheel only. Send your VIN over WhatsApp and we will confirm fitment before you order.',
    ],
  },
  'digital-meter': {
    title: 'BMW Digital Meters & Clusters Malaysia',
    description:
      'BMW digital instrument clusters from RM{from} for E and F chassis, including original BMW 6WB and M5 Design meters. Fitted in KL and Johor Bahru.',
    heading: 'BMW Digital Instrument Clusters',
    intro:
      'Digital instrument clusters for BMW E and F chassis cars, from digital upgrade meters to original BMW units. Each one replaces the factory instrument panel behind the steering wheel.',
    body: [
      'The Original 6WB Digital Meter and the Original M5 Design Meter are original BMW units, so they keep the factory look. The 6WB adds Sport, Comfort and Eco display modes, and its price includes installation and coding, with your original vehicle data retained. The M5 Design Meter is a half-digital cluster with the M5 interface and a current-gear display, with installation included.',
      'The Digital Meter V1 and the HF Digital Meter V2 are digital upgrades for E and F chassis cars. The V1 offers five interface designs with ID7 and ID8 display themes. The HF V2 adds 16 display themes, a 1080p 60Hz screen, and Apple CarPlay, Android Auto and Huawei HiCar support. Installation is quoted separately for these two.',
      'Fitment matters more here than with a steering wheel: the M5 Design Meter is listed for the F10 only, and the 6WB for F chassis. Send your VIN over WhatsApp and we will confirm which cluster your car accepts before you order. Delivery is free.',
    ],
  },
  'gear-knob': {
    title: 'BMW Gear Knobs & Selectors Malaysia',
    description:
      'BMW gear knobs and selectors from RM{from}: the illuminated Crystal Gear Knob for F and G chassis and the original M3/M5 selector for F series.',
    heading: 'BMW Gear Knobs & Selectors',
    intro:
      'Replacement gear selectors for BMW F and G chassis cars. Both options replace the factory selector directly and keep its original functions, so nothing about how the car shifts changes.',
    body: [
      'The Crystal Gear Knob replaces the standard selector with an illuminated crystal design, giving the centre console a brighter and more modern detail. It is listed for F and G chassis cars and keeps the factory fit and function.',
      'The Original M3/M5 Gear Selector is the design used in BMW’s M models, finished in silver. It keeps the original M gear logic, including Park (P) and Sport (S) modes, and is a plug-and-play replacement for compatible F series cars. Of the two, it is the one that looks most like it came from the factory.',
      'Installation is not included in either price, but we can fit both for you in Kuala Lumpur or Johor Bahru, and delivery is free. Send your VIN over WhatsApp if you are unsure whether your selector is compatible.',
    ],
  },
  'original-retrofit': {
    title: 'BMW OEM Retrofit & EVO ID6 Malaysia',
    description:
      'Original BMW EVO ID6 upgrade for F chassis, RM{from}: 8.8-inch touchscreen, EVO iDrive controller and wireless Apple CarPlay. Coding included.',
    heading: 'BMW Original Retrofit Packages',
    intro:
      'Original BMW components retrofitted into F chassis cars that left the factory without them. Because the parts are genuine, they keep the factory look and work with the car as original equipment.',
    body: [
      'The EVO ID6 Upgrade Package moves an F chassis car from the older CIC or NBT infotainment system to BMW’s EVO platform with the ID6 interface. It includes an original BMW 8.8-inch touchscreen, the original EVO iDrive controller and original wireless Apple CarPlay. The result is a larger, faster screen with the newer ID6 layout.',
      'A retrofit is coding work as much as fitting work, because the car has to be told to expect the new system. Coding is included in the package. The right upgrade path depends on which system your car has now, so send your VIN over WhatsApp first and we will confirm before you order. Fitting is available in Kuala Lumpur or Johor Bahru.',
    ],
  },
};

/**
 * Copy for a category with no hand-written entry — an admin can add a category
 * in the CMS at any time, and a listing page with no H1 or intro is exactly the
 * state that got these pages left out of the index.
 */
function buildFallbackCopy(category: string, products: Product[]): CollectionCopy {
  const count = products.length;
  const noun = count === 1 ? 'product' : 'products';
  const fitments = Array.from(new Set(products.map((product) => product.fitment))).slice(0, 3);
  const fitmentSentence = fitments.length ? ` Listed fitment: ${fitments.join(', ')}.` : '';

  return {
    title: `BMW ${category} Malaysia`,
    description: `${count} BMW ${category.toLowerCase()} ${noun} from RM{from}. Free delivery, with fitting in Kuala Lumpur and Johor Bahru.`,
    heading: `BMW ${category}`,
    intro: `${count} ${category.toLowerCase()} ${noun} for BMW, from RM{from}, supplied and fitted by Steermaster.${fitmentSentence}`,
    body: [
      'Delivery is free, and fitting is available in Kuala Lumpur and Johor Bahru. Send your VIN over WhatsApp and we will confirm fitment for your car before you order.',
    ],
  };
}

function fill(text: string, fromPrice: string) {
  return text.replaceAll('{from}', fromPrice);
}

/** `products` must be the products IN this category. */
export function getCollectionCopy(category: string, products: Product[]): CollectionCopy {
  const copy = COPY[slugifySegment(category)] ?? buildFallbackCopy(category, products);
  const prices = products.map((product) => product.price).filter((price) => price > 0);
  const fromPrice = prices.length ? Math.min(...prices).toLocaleString() : '—';

  return {
    title: copy.title,
    description: fill(copy.description, fromPrice),
    heading: copy.heading,
    intro: fill(copy.intro, fromPrice),
    body: copy.body.map((paragraph) => fill(paragraph, fromPrice)),
  };
}

/** Copy for the top-level `/collections` hub. Title goes through `fitTitle()`. */
export const COLLECTIONS_HUB_COPY = {
  title: 'BMW Steering Wheels & Upgrades Malaysia',
  description:
    'BMW steering wheels, digital instrument clusters, gear knobs and OEM retrofits for E, F and G chassis. Free delivery; fitting in KL and Johor Bahru.',
  heading: 'BMW Steering Wheels & Interior Upgrades',
  intro:
    'The full Steermaster catalogue for BMW E, F and G chassis cars: steering wheels, digital instrument clusters, gear selectors and original BMW retrofits. Delivery is free, and fitting is available in Kuala Lumpur and Johor Bahru.',
} as const;
