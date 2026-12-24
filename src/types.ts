export interface ProductSpec {
  label: string;
  value: string;
}

/** A "Shop by Category" card on the home page. */
export interface CategoryCard {
  /** Category name, as managed in the CMS taxonomy */
  name: string;
  /** Cover image: admin-chosen, else derived from a product in the category */
  image: string;
  href: string;
}

export interface Product {
  id: string;
  /** URL-friendly product identifier derived from the name */
  slug: string;
  /** Lower numbers appear first in CMS/public catalog sorting */
  sortOrder?: number;
  /** Product creation timestamp from CMS/Supabase, used for latest sorting */
  createdAt?: string;
  /** CMS visibility flag. Public catalog queries only return active products. */
  isActive?: boolean;
  name: string;
  price: number;
  /** Product family, e.g. Series Steering, Digital Meter, Gear Knob */
  category: string;
  /** All assigned families; category remains the primary family for canonical URLs. */
  categories?: string[];
  /** Flexible collection filters, e.g. Flat Bottom, Alcantara, Carbon Fibre */
  tags: string[];
  /** Primary image — also used as the card thumbnail */
  image: string;
  /** Additional images shown in the product page carousel */
  images: string[];
  /** Optional product videos shown in the product page carousel */
  videos?: string[];
  /** Short marketing line shown on the card */
  tagline: string;
  description: string;
  features: string[];
  /** Structured spec table rows */
  specs: ProductSpec[];
  /** Instagram Reel embed URLs — store just the shortcode, e.g. "DUFqRKTE39b" */
  instagramReels: string[];
  /** TikTok video IDs, e.g. "7583247618738769153" */
  tiktokVideos: string[];
  /** Marks the product with a "Hot Selling" badge */
  hotSelling?: boolean;
  /** Series fitment, e.g. "F30 / F80 / G80" */
  fitment: string;
}
