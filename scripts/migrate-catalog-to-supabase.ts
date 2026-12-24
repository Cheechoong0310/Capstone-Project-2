import { config } from 'dotenv';
import { products } from '../src/data';
import type { Product } from '../src/types';

config({ path: '.env.local' });

type ProductRow = {
  id: string;
  name: string;
  price: number;
  category: string;
  tags: string[];
  image: string;
  images: string[];
  videos: string[];
  tagline: string;
  description: string;
  features: string[];
  specs: Array<{ label: string; value: string }>;
  instagram_reels: string[];
  tiktok_videos: string[];
  hot_selling: boolean;
  fitment: string;
  sort_order: number;
  is_active: boolean;
};

const args = new Set(process.argv.slice(2));
const shouldCommit = args.has('--commit');

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

function toRow(product: Product, index: number): ProductRow {
  return {
    id: product.id,
    name: product.name,
    price: product.price,
    category: product.category,
    tags: product.tags,
    image: product.image,
    images: product.images,
    videos: product.videos || [],
    tagline: product.tagline,
    description: product.description,
    features: product.features,
    specs: product.specs,
    instagram_reels: product.instagramReels,
    tiktok_videos: product.tiktokVideos,
    hot_selling: Boolean(product.hotSelling),
    fitment: product.fitment,
    sort_order: Number(product.id) || index + 1,
    is_active: true,
  };
}

async function migrate() {
  const rows = products.map(toRow);

  console.log(`Prepared ${rows.length} Steermaster catalog products for Supabase.`);
  console.log(`Mode: ${shouldCommit ? 'commit' : 'dry-run'}`);

  if (!shouldCommit) {
    console.log('No data was written. Re-run with --commit to upload.');
    console.log('First product preview:', JSON.stringify(rows[0], null, 2));
    return;
  }

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.');
  }

  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/rest/v1/products?on_conflict=id`;
  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': 'application/json',
      Prefer: 'resolution=merge-duplicates,return=minimal',
    },
    body: JSON.stringify(rows),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Supabase migration failed (${response.status}): ${body}`);
  }

  console.log(`Uploaded ${rows.length} products to Supabase.`);
}

migrate().catch((error) => {
  if (error instanceof Error) {
    console.error(error.message);

    const cause = error.cause;
    if (cause instanceof Error) {
      console.error('Cause:', cause.message);
    } else if (cause) {
      console.error('Cause:', cause);
    }
  } else {
    console.error(error);
  }

  process.exitCode = 1;
});
