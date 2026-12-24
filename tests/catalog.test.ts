import assert from 'node:assert/strict';
import { mapSupabaseProduct, upsertCatalogProduct, getCategoryCards, renameTaxonomyTerm, deleteTaxonomyTerm } from '../src/lib/catalog';

const product = mapSupabaseProduct({
  id: 'demo',
  name: 'Demo Product',
  price: 100,
  category: 'Demo',
  image: 'https://cdn.example.com/primary.jpg',
  images: [
    'https://cdn.example.com/alternate.jpg',
    'https://cdn.example.com/primary.jpg',
  ],
  videos: [],
  tagline: '',
  description: '',
  features: [],
  specs: [],
  instagram_reels: [],
  tiktok_videos: [],
  hot_selling: false,
  fitment: 'Demo fitment',
  sort_order: 1,
  is_active: true,
});

assert.equal(product.image, 'https://cdn.example.com/primary.jpg');
assert.deepEqual(product.images, [
  'https://cdn.example.com/primary.jpg',
  'https://cdn.example.com/alternate.jpg',
]);

assert.deepEqual(product.categories, ['Demo']);
const multi = mapSupabaseProduct({
  ...product,
  category: 'Original Retrofit\nOthers\nOriginal Retrofit',
  hot_selling: false, videos: [],
  instagram_reels: [], tiktok_videos: [], sort_order: 1, is_active: true,
});
assert.equal(multi.category, 'Original Retrofit');
assert.deepEqual(multi.categories, ['Original Retrofit', 'Others']);

// Exercise the real REST payload without touching the live catalog.
process.env.SUPABASE_URL = 'https://catalog.example.com';
process.env.SUPABASE_SERVICE_ROLE_KEY = 'test-key';
const writes: { path: string; body: any }[] = [];
const originalFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  const path = String(input);
  if (init?.method && init.method !== 'GET') {
    writes.push({ path, body: init.body ? JSON.parse(String(init.body)) : null });
    return new Response(null, { status: 204 });
  }
  const rows = path.includes('/products?') ? [{ id: multi.id, category: 'Original Retrofit\nOthers', tags: [] }] : [];
  return Response.json(rows);
};
try {
  await upsertCatalogProduct(multi);
  assert.equal(writes.find((write) => write.path.endsWith('/products?on_conflict=id'))?.body.category, 'Original Retrofit\nOthers');
  const cards = await getCategoryCards([multi]);
  assert.deepEqual(cards.map((card) => card.name), ['Original Retrofit', 'Others']);
  writes.length = 0;
  await renameTaxonomyTerm('category', 'Others', 'Accessories');
  assert.equal(writes.find((write) => write.path.includes('/products?id='))?.body.category, 'Original Retrofit\nAccessories');
  writes.length = 0;
  await deleteTaxonomyTerm('category', 'Original Retrofit');
  assert.equal(writes.find((write) => write.path.includes('/products?id='))?.body.category, 'Others');
} finally {
  globalThis.fetch = originalFetch;
}
console.log('catalog tests passed');
