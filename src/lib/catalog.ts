import 'server-only';

import { products as fallbackProducts } from '../data';
import type { CategoryCard, Product, ProductSpec } from '../types';
import { getCollectionCategoryPath, slugifySegment } from './routes';
import { applyStoredOrder } from './taxonomyOrder';
import { getProductCategories, parseProductCategories } from './productCategories';

export { applyStoredOrder } from './taxonomyOrder';
export type { CategoryCard } from '../types';

export type SupabaseProductRow = {
  id: string;
  slug?: string | null;
  name: string;
  price: number;
  category: string;
  tags?: string[] | null;
  image: string;
  images: string[] | null;
  videos: string[] | null;
  tagline: string | null;
  description: string | null;
  features: string[] | null;
  specs: ProductSpec[] | null;
  instagram_reels: string[] | null;
  tiktok_videos: string[] | null;
  hot_selling: boolean | null;
  fitment: string | null;
  sort_order: number | null;
  is_active: boolean | null;
  created_at?: string | null;
};

export type TaxonomyKind = 'category' | 'tag';

export type CatalogTaxonomy = {
  categories: string[];
  tags: string[];
  tagOrderByCategory: Record<string, string[]>;
  /** Admin-chosen cover image per category name, used by the home page cards. */
  categoryImages: Record<string, string>;
};

type SupabaseTaxonomyRow = {
  kind: TaxonomyKind;
  name: string;
  position: number | null;
  image_url?: string | null;
};

type SupabaseCategoryTagOrderRow = {
  category: string;
  tag: string;
  position: number | null;
};

type SupabaseCategoryRow = Pick<SupabaseProductRow, 'id' | 'category' | 'tags'>;

type ProductInput = Omit<Product, 'slug'> & {
  slug?: string;
};

export const catalogCacheTag = 'steermaster-catalog';

class SupabaseCatalogError extends Error {
  constructor(
    message: string,
    readonly status: number,
    readonly body: string,
  ) {
    super(message);
  }
}

function isMissingTaxonomyTable(error: unknown) {
  return (
    error instanceof SupabaseCatalogError &&
    error.status === 404 &&
    error.body.includes('catalog_taxonomy')
  );
}

function isMissingTaxonomyImageColumn(error: unknown) {
  return (
    error instanceof SupabaseCatalogError &&
    error.status === 400 &&
    error.body.toLowerCase().includes('image_url')
  );
}

function isMissingCategoryTagOrderTable(error: unknown) {
  return (
    error instanceof SupabaseCatalogError &&
    error.status === 404 &&
    error.body.includes('catalog_category_tag_order')
  );
}

const installationSpec: ProductSpec = {
  label: 'Installation',
  value: 'Excluded',
};

const steeringStyleCategories = new Set([
  'Full Leather',
  'Flat Bottom',
  'Carbon Fibre',
  'CS Steering',
  'Alcantara Steering',
]);

function getSupabaseConfig({ serviceRole = false } = {}) {
  const url = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.SUPABASE_ANON_KEY || process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const key = serviceRole ? serviceKey : anonKey || serviceKey;

  if (!url || !key) return null;

  return {
    restUrl: `${url.replace(/\/$/, '')}/rest/v1`,
    key,
  };
}

function ensureInstallationSpec(specs: ProductSpec[]) {
  const hasInstallation = specs.some(
    (spec) => spec.label.toLowerCase() === installationSpec.label.toLowerCase(),
  );

  return hasInstallation ? specs : [...specs, installationSpec];
}

function normalizeArray<T>(value: T[] | null | undefined) {
  return Array.isArray(value) ? value : [];
}

function normalizeTextList(values: string[]) {
  return Array.from(new Set(values.map((value) => value.trim()).filter(Boolean)));
}

function normalizeTerm(value: string) {
  return value.trim().replace(/\s+/g, ' ');
}

function normalizeCategoryAndTags(category: string, tags?: string[]) {
  const cleanCategory = category.trim() || 'Uncategorized';
  const cleanTags = normalizeTextList(tags || []);

  if (steeringStyleCategories.has(cleanCategory)) {
    return {
      category: 'Series Steering',
      tags: cleanTags.includes(cleanCategory) ? cleanTags : [...cleanTags, cleanCategory],
    };
  }

  return {
    category: cleanCategory,
    tags: cleanTags,
  };
}

function normalizeProductImages(primaryImage: string, images: string[]) {
  const dedupedImages = Array.from(new Set(images.filter(Boolean)));
  if (!primaryImage) return dedupedImages;

  return [
    primaryImage,
    ...dedupedImages.filter((image) => image !== primaryImage),
  ];
}

function normalizeProduct(product: ProductInput): Product {
  const primaryImage = (product.image || product.images?.[0] || '').trim();
  const memberships = getProductCategories(product).map((name) => normalizeCategoryAndTags(name, product.tags || []));
  const categories = Array.from(new Set(memberships.map((item) => item.category)));
  const category = categories[0];
  const tags = normalizeTextList(memberships.flatMap((item) => item.tags));
  const slug = slugifySegment(product.slug || product.name) || product.id;

  return {
    ...product,
    slug,
    category,
    categories,
    tags,
    image: primaryImage,
    images: normalizeProductImages(primaryImage, (product.images || []).map((img) => img?.trim()).filter(Boolean)),
  };
}

export function mapSupabaseProduct(row: SupabaseProductRow): Product {
  const images = normalizeArray(row.images).map((img) => img?.trim()).filter(Boolean);
  const videos = normalizeArray(row.videos).map((vid) => vid?.trim()).filter(Boolean);
  const primaryImage = (row.image || images[0] || '').trim();

  return normalizeProduct({
    id: row.id,
    slug: row.slug || undefined,
    sortOrder: row.sort_order ?? (Number(row.id) || 999),
    createdAt: row.created_at || undefined,
    isActive: row.is_active ?? true,
    name: row.name,
    price: Number(row.price) || 0,
    category: parseProductCategories(row.category || '')[0],
    categories: parseProductCategories(row.category || ''),
    tags: normalizeArray(row.tags).map((t) => t?.trim()).filter(Boolean),
    image: primaryImage,
    images: images.length > 0 ? images : primaryImage ? [primaryImage] : [],
    videos,
    tagline: row.tagline || '',
    description: row.description || '',
    features: normalizeArray(row.features).map((f) => f?.trim()).filter(Boolean),
    specs: ensureInstallationSpec(normalizeArray(row.specs)),
    instagramReels: normalizeArray(row.instagram_reels).map((r) => r?.trim()).filter(Boolean),
    tiktokVideos: normalizeArray(row.tiktok_videos).map((v) => v?.trim()).filter(Boolean),
    hotSelling: Boolean(row.hot_selling),
    fitment: row.fitment || 'Model check required',
  });
}

async function supabaseFetch<T>(
  path: string,
  init: RequestInit & { serviceRole?: boolean; fresh?: boolean } = {},
) {
  const { serviceRole, fresh, ...requestInit } = init;
  const config = getSupabaseConfig({ serviceRole });
  if (!config) return null;

  const response = await fetch(`${config.restUrl}${path}`, {
    ...requestInit,
    cache: fresh ? 'no-store' : requestInit.cache,
    headers: {
      apikey: config.key,
      Authorization: `Bearer ${config.key}`,
      'Content-Type': 'application/json',
      ...(requestInit.headers || {}),
    },
    next: fresh || (requestInit.method && requestInit.method !== 'GET')
      ? undefined
      // Keep catalog edits, especially image replacements, from remaining in
      // prerendered product pages for a full day when the CMS cache invalidation
      // cannot reach an already-deployed Vercel instance.
      : { revalidate: 300, tags: [catalogCacheTag] },
  });

  if (!response.ok) {
    const body = await response.text();
    throw new SupabaseCatalogError(
      `Supabase catalog request failed: ${response.status}${body ? ` - ${body}` : ''}`,
      response.status,
      body,
    );
  }

  if (response.status === 204) return null;

  const body = await response.text();
  if (!body.trim()) return null;

  return JSON.parse(body) as T;
}

export async function getCatalogProducts() {
  try {
    const rows = await supabaseFetch<SupabaseProductRow[]>(
      '/products?select=*&is_active=eq.true&order=sort_order.asc,id.asc',
    );

    if (!rows || rows.length === 0) {
      return fallbackProducts.map(normalizeProduct);
    }

    return rows.map(mapSupabaseProduct);
  } catch {
    return fallbackProducts.map(normalizeProduct);
  }
}

export async function getAdminCatalogProducts() {
  try {
    const rows = await supabaseFetch<SupabaseProductRow[]>(
      '/products?select=*&order=is_active.desc,sort_order.asc,id.asc',
      { serviceRole: true, fresh: true },
    );

    if (!rows || rows.length === 0) {
      return fallbackProducts.map(normalizeProduct);
    }

    return rows.map(mapSupabaseProduct);
  } catch {
    return fallbackProducts.map(normalizeProduct);
  }
}

function getDerivedTaxonomy(products: Product[]): { categories: string[]; tags: string[] } {
  return {
    categories: Array.from(new Set(products.flatMap(getProductCategories))).sort(),
    tags: Array.from(new Set(products.flatMap((product) => product.tags))).sort(),
  };
}

/**
 * Reads the stored taxonomy rows, retrying without `image_url` when the column
 * has not been added yet so an un-migrated database still returns names/order.
 */
async function fetchTaxonomyRows(
  { serviceRole = false, kind }: { serviceRole?: boolean; kind?: TaxonomyKind } = {},
) {
  const filter = kind ? `&kind=eq.${encodeURIComponent(kind)}` : '';
  try {
    return await supabaseFetch<SupabaseTaxonomyRow[]>(
      `/catalog_taxonomy?select=kind,name,position,image_url${filter}&order=position.asc,name.asc`,
      { serviceRole },
    );
  } catch (error) {
    if (!isMissingTaxonomyImageColumn(error)) throw error;
    return await supabaseFetch<SupabaseTaxonomyRow[]>(
      `/catalog_taxonomy?select=kind,name,position${filter}&order=position.asc,name.asc`,
      { serviceRole },
    );
  }
}

function collectCategoryImages(rows: SupabaseTaxonomyRow[]) {
  return rows.reduce<Record<string, string>>((acc, row) => {
    if (row.kind !== 'category') return acc;
    const image = (row.image_url || '').trim();
    if (image) acc[row.name] = image;
    return acc;
  }, {});
}

export async function getCatalogTaxonomy(products: Product[] = []): Promise<CatalogTaxonomy> {
  const derived = getDerivedTaxonomy(products);

  let categories = derived.categories;
  let tags = derived.tags;
  let tagOrderByCategory: Record<string, string[]> = {};
  let categoryImages: Record<string, string> = {};

  try {
    const rows = await fetchTaxonomyRows({ serviceRole: true });

    if (rows) {
      const storedCategories = rows.filter((row) => row.kind === 'category').map((row) => row.name);
      const storedTags = rows.filter((row) => row.kind === 'tag').map((row) => row.name);

      const allCategories = Array.from(new Set([...derived.categories, ...storedCategories]));
      const allTags = Array.from(new Set([...derived.tags, ...storedTags]));

      categories = applyStoredOrder(allCategories, storedCategories);
      tags = applyStoredOrder(allTags, storedTags);
      categoryImages = collectCategoryImages(rows);
    }
  } catch (error) {
    console.error('[catalog_taxonomy] failed to fetch taxonomy, using derived product taxonomy', error);
  }

  try {
    const orderRows = await supabaseFetch<SupabaseCategoryTagOrderRow[]>(
      '/catalog_category_tag_order?select=category,tag,position&order=position.asc,tag.asc',
      { serviceRole: true },
    );
    if (orderRows) {
      tagOrderByCategory = orderRows.reduce<Record<string, string[]>>((acc, row) => {
        (acc[row.category] ||= []).push(row.tag);
        return acc;
      }, {});
    }
  } catch (error) {
    if (!isMissingCategoryTagOrderTable(error)) {
      console.error('[catalog_category_tag_order] failed to fetch tag order', error);
    }
  }

  return { categories, tags, tagOrderByCategory, categoryImages };
}

/**
 * Home page "Shop by Category" cards: every category that still has an active
 * product, in the admin-defined taxonomy order. The cover image is the one the
 * admin picked, falling back to a hot-selling product in the category and then
 * to the category's first product.
 */
export async function getCategoryCards(products: Product[]): Promise<CategoryCard[]> {
  const productsByCategory = products.reduce<Record<string, Product[]>>((acc, product) => {
    getProductCategories(product).forEach((category) => (acc[category] ||= []).push(product));
    return acc;
  }, {});

  const derivedCategories = Object.keys(productsByCategory).sort();

  let storedOrder: string[] = [];
  let categoryImages: Record<string, string> = {};

  try {
    // Anon key is enough here — `catalog_taxonomy` is publicly readable.
    const rows = await fetchTaxonomyRows({ kind: 'category' });
    if (rows) {
      storedOrder = rows.map((row) => row.name);
      categoryImages = collectCategoryImages(rows);
    }
  } catch (error) {
    if (!isMissingTaxonomyTable(error)) {
      console.error('[catalog_taxonomy] failed to fetch category cards, using derived order', error);
    }
  }

  return applyStoredOrder(derivedCategories, storedOrder).flatMap((name) => {
    const inCategory = productsByCategory[name] || [];
    if (inCategory.length === 0) return [];

    const hero = inCategory.find((product) => product.hotSelling) ?? inCategory[0];
    const image = categoryImages[name] || hero.image;
    if (!image) return [];

    return [{ name, image, href: getCollectionCategoryPath(name) }];
  });
}

export async function getCatalogProduct(id: string) {
  const products = await getCatalogProducts();
  return products.find((product) => product.slug === id || product.id === id) || null;
}

export async function upsertTaxonomyTerm(kind: TaxonomyKind, name: string) {
  const cleanName = normalizeTerm(name);
  if (!cleanName) return;

  try {
    console.log('[catalog_taxonomy] creating taxonomy term', { kind, name: cleanName });
    await supabaseFetch('/catalog_taxonomy?on_conflict=kind,name', {
      method: 'POST',
      serviceRole: true,
      headers: {
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify({ kind, name: cleanName }),
    });
    console.log('[catalog_taxonomy] created taxonomy term', { kind, name: cleanName });
  } catch (error) {
    if (!isMissingTaxonomyTable(error)) {
      console.error('[catalog_taxonomy] failed to create taxonomy term', { kind, name: cleanName, error });
      throw error;
    }
    console.error('[catalog_taxonomy] table missing, cannot persist unused taxonomy term', { kind, name: cleanName, error });
  }
}

async function getCategoryImage(name: string) {
  try {
    const rows = await supabaseFetch<SupabaseTaxonomyRow[]>(
      `/catalog_taxonomy?select=image_url&kind=eq.category&name=eq.${encodeURIComponent(name)}`,
      { serviceRole: true },
    );
    return (rows?.[0]?.image_url || '').trim();
  } catch (error) {
    if (!isMissingTaxonomyImageColumn(error) && !isMissingTaxonomyTable(error)) throw error;
    return '';
  }
}

export async function renameTaxonomyTerm(kind: TaxonomyKind, oldName: string, newName: string) {
  const cleanOldName = normalizeTerm(oldName);
  const cleanNewName = normalizeTerm(newName);

  if (!cleanOldName || !cleanNewName || cleanOldName === cleanNewName) return;

  // Read the cover image before the old row is dropped so a rename keeps it.
  const previousImage = kind === 'category' ? await getCategoryImage(cleanOldName) : '';

  await upsertTaxonomyTerm(kind, cleanNewName);
  await deleteTaxonomyOnly(kind, cleanOldName);

  if (kind === 'category') {
    if (previousImage) await updateCategoryImage(cleanNewName, previousImage);
    await updateProductCategories(cleanOldName, cleanNewName);
    await renameCategoryTagOrderRows(cleanOldName, cleanNewName);
    return;
  }

  await updateProductTags(cleanOldName, (tags) =>
    normalizeTextList(tags.map((tag) =>
      normalizeTerm(tag).toLowerCase() === cleanOldName.toLowerCase() ? cleanNewName : tag,
    )),
  );
  await renameCategoryTagOrderTag(cleanOldName, cleanNewName);
}

async function renameCategoryTagOrderRows(oldCategory: string, newCategory: string) {
  try {
    await supabaseFetch(
      `/catalog_category_tag_order?category=eq.${encodeURIComponent(oldCategory)}`,
      {
        method: 'PATCH',
        serviceRole: true,
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ category: newCategory }),
      },
    );
  } catch (error) {
    if (!isMissingCategoryTagOrderTable(error)) throw error;
  }
}

async function renameCategoryTagOrderTag(oldTag: string, newTag: string) {
  try {
    await supabaseFetch(
      `/catalog_category_tag_order?tag=eq.${encodeURIComponent(oldTag)}`,
      {
        method: 'PATCH',
        serviceRole: true,
        headers: { Prefer: 'return=minimal' },
        body: JSON.stringify({ tag: newTag }),
      },
    );
  } catch (error) {
    if (!isMissingCategoryTagOrderTable(error)) throw error;
  }
}

async function deleteCategoryTagOrderRows(filter: { category?: string; tag?: string }) {
  const query = filter.category
    ? `category=eq.${encodeURIComponent(filter.category)}`
    : `tag=eq.${encodeURIComponent(filter.tag || '')}`;
  try {
    await supabaseFetch(`/catalog_category_tag_order?${query}`, {
      method: 'DELETE',
      serviceRole: true,
      headers: { Prefer: 'return=minimal' },
    });
  } catch (error) {
    if (!isMissingCategoryTagOrderTable(error)) throw error;
  }
}

async function deleteTaxonomyOnly(kind: TaxonomyKind, name: string) {
  try {
    await supabaseFetch(
      `/catalog_taxonomy?kind=eq.${encodeURIComponent(kind)}&name=eq.${encodeURIComponent(name)}`,
      {
        method: 'DELETE',
        serviceRole: true,
        headers: {
          Prefer: 'return=minimal',
        },
      },
    );
  } catch (error) {
    if (!isMissingTaxonomyTable(error)) {
      throw error;
    }
  }
}

export async function deleteTaxonomyTerm(kind: TaxonomyKind, name: string) {
  const cleanName = normalizeTerm(name);
  if (!cleanName) return;

  await deleteTaxonomyOnly(kind, cleanName);

  if (kind === 'category') {
    await deleteCategoryTagOrderRows({ category: cleanName });
    await updateProductCategories(cleanName, '');
    return;
  }

  await deleteCategoryTagOrderRows({ tag: cleanName });
  await updateProductTags(cleanName, (tags) =>
    tags.filter((tag) => normalizeTerm(tag).toLowerCase() !== cleanName.toLowerCase()),
  );
}

async function updateProductCategories(targetCategory: string, nextCategory: string) {
  const normalizedTargetCategory = normalizeTerm(targetCategory).toLowerCase();
  const rows = await supabaseFetch<SupabaseCategoryRow[]>(
    '/products?select=id,category,tags',
    { serviceRole: true },
  );

  if (!rows) return;

  await Promise.all(
    rows
      .map((row) => ({ id: row.id, categories: Array.from(new Set(parseProductCategories(row.category || '').map((name) => normalizeCategoryAndTags(name).category))) }))
      .filter(({ categories }) => categories.some((name) => normalizeTerm(name).toLowerCase() === normalizedTargetCategory))
      .map(({ id, categories }) => {
        const nextCategories = categories.map((name) =>
          normalizeTerm(name).toLowerCase() === normalizedTargetCategory ? nextCategory : name,
        ).filter(Boolean);
        return supabaseFetch(`/products?id=eq.${encodeURIComponent(id)}`, {
          method: 'PATCH',
          serviceRole: true,
          headers: { Prefer: 'return=minimal' },
          body: JSON.stringify({ category: parseProductCategories(nextCategories.join('\n')).join('\n') }),
        });
      },
      ),
  );
}

async function updateProductTags(
  targetTag: string,
  getNextTags: (tags: string[]) => string[],
) {
  const normalizedTargetTag = normalizeTerm(targetTag).toLowerCase();
  const rows = await supabaseFetch<SupabaseProductRow[]>(
    '/products?select=id,tags',
    { serviceRole: true },
  );

  if (!rows) return;

  await Promise.all(
    rows
      .map((row) => ({
        id: row.id,
        tags: normalizeArray(row.tags),
      }))
      .filter(({ tags }) =>
        tags.some((tag) => normalizeTerm(tag).toLowerCase() === normalizedTargetTag),
      )
      .map(({ id, tags }) =>
        supabaseFetch(`/products?id=eq.${encodeURIComponent(id)}`, {
          method: 'PATCH',
          serviceRole: true,
          headers: {
            Prefer: 'return=minimal',
          },
          body: JSON.stringify({ tags: getNextTags(tags) }),
        }),
      ),
  );
}

export async function upsertCatalogProduct(product: ProductInput & { sortOrder?: number }) {
  const normalizedProduct = normalizeProduct(product);
  const payload: SupabaseProductRow = {
    id: normalizedProduct.id,
    slug: normalizedProduct.slug,
    name: normalizedProduct.name,
    price: normalizedProduct.price,
    category: getProductCategories(normalizedProduct).join('\n'),
    tags: normalizedProduct.tags,
    image: normalizedProduct.image,
    images: normalizedProduct.images,
    videos: normalizedProduct.videos || [],
    tagline: normalizedProduct.tagline,
    description: normalizedProduct.description,
    features: normalizedProduct.features,
    specs: normalizedProduct.specs,
    instagram_reels: normalizedProduct.instagramReels,
    tiktok_videos: normalizedProduct.tiktokVideos,
    hot_selling: Boolean(normalizedProduct.hotSelling),
    fitment: normalizedProduct.fitment,
    sort_order: product.sortOrder ?? normalizedProduct.sortOrder ?? (Number(normalizedProduct.id) || 999),
    is_active: true,
  };

  const writeProduct = (body: Record<string, unknown>) =>
    supabaseFetch('/products?on_conflict=id', {
      method: 'POST',
      serviceRole: true,
      headers: {
        Prefer: 'resolution=merge-duplicates,return=minimal',
      },
      body: JSON.stringify(body),
    });

  try {
    await writeProduct(payload as unknown as Record<string, unknown>);
  } catch (error) {
    const isMissingTagsColumn =
      error instanceof SupabaseCatalogError &&
      error.status === 400 &&
      error.body.toLowerCase().includes('tags');
    const isMissingSlugColumn =
      error instanceof SupabaseCatalogError &&
      error.status === 400 &&
      error.body.toLowerCase().includes('slug');

    if (!isMissingTagsColumn && !isMissingSlugColumn) {
      throw error;
    }

    const fallbackPayload = { ...payload } as Partial<SupabaseProductRow>;
    if (isMissingTagsColumn) delete fallbackPayload.tags;
    if (isMissingSlugColumn) delete fallbackPayload.slug;
    await writeProduct(fallbackPayload as unknown as Record<string, unknown>);
  }
}

export async function archiveCatalogProduct(id: string) {
  await supabaseFetch(`/products?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    serviceRole: true,
    headers: {
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ is_active: false }),
  });
}

export async function publishCatalogProduct(id: string) {
  await supabaseFetch(`/products?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    serviceRole: true,
    headers: {
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ is_active: true }),
  });
}

export async function updateCatalogProductCategory(id: string, category: string) {
  await supabaseFetch(`/products?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    serviceRole: true,
    headers: {
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ category: parseProductCategories(category).join('\n') }),
  });
}

export async function updateCatalogProductTags(id: string, tags: string[]) {
  const normalizedTags = Array.from(
    new Set(tags.map((tag) => tag.trim().replace(/\s+/g, ' ')).filter(Boolean)),
  );
  await supabaseFetch(`/products?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    serviceRole: true,
    headers: {
      Prefer: 'return=minimal',
    },
    body: JSON.stringify({ tags: normalizedTags }),
  });
}

export async function updateCatalogProductSortOrders(orderedIds: string[]) {
  await Promise.all(
    orderedIds.map((id, index) =>
      supabaseFetch(`/products?id=eq.${encodeURIComponent(id)}`, {
        method: 'PATCH',
        serviceRole: true,
        headers: {
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({ sort_order: index + 1 }),
      })
    )
  );
}

async function updateTaxonomyOrder(kind: TaxonomyKind, orderedNames: string[]) {
  await Promise.all(
    orderedNames.map((name, index) =>
      supabaseFetch('/catalog_taxonomy?on_conflict=kind,name', {
        method: 'POST',
        serviceRole: true,
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ kind, name: normalizeTerm(name), position: index }),
      }),
    ),
  );
}

/**
 * Stores (or clears, with an empty url) the home page cover image for a category.
 * Silently no-ops when the database predates the `image_url` column.
 */
export async function updateCategoryImage(name: string, imageUrl: string) {
  const cleanName = normalizeTerm(name);
  if (!cleanName) return;

  try {
    await supabaseFetch('/catalog_taxonomy?on_conflict=kind,name', {
      method: 'POST',
      serviceRole: true,
      headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify({
        kind: 'category',
        name: cleanName,
        image_url: imageUrl.trim() || null,
      }),
    });
  } catch (error) {
    if (isMissingTaxonomyImageColumn(error)) {
      console.error(
        '[catalog_taxonomy] image_url column missing — run the category cover image migration',
        { name: cleanName },
      );
      throw new Error(
        'Category cover images need the catalog_taxonomy.image_url column. Run the migration in docs/supabase-cms-setup.md.',
      );
    }
    throw error;
  }
}

export async function updateCategoryOrder(orderedNames: string[]) {
  await updateTaxonomyOrder('category', orderedNames);
}

export async function updateTagOrder(orderedNames: string[]) {
  await updateTaxonomyOrder('tag', orderedNames);
}

export async function updateCategoryTagOrder(category: string, orderedTags: string[]) {
  const cleanCategory = normalizeTerm(category);
  if (!cleanCategory) return;
  try {
    await Promise.all(
      orderedTags.map((tag, index) =>
        supabaseFetch('/catalog_category_tag_order?on_conflict=category,tag', {
          method: 'POST',
          serviceRole: true,
          headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify({ category: cleanCategory, tag: normalizeTerm(tag), position: index }),
        }),
      ),
    );
  } catch (error) {
    if (!isMissingCategoryTagOrderTable(error)) throw error;
  }
}
