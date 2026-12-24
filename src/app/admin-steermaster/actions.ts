"use server";

import { randomUUID } from 'node:crypto';
import { revalidatePath, updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import type { Product, ProductSpec } from '../../types';
import { parseProductCategories } from '../../lib/productCategories';
import {
  archiveCatalogProduct,
  catalogCacheTag,
  deleteTaxonomyTerm,
  publishCatalogProduct,
  renameTaxonomyTerm,
  type TaxonomyKind,
  updateCatalogProductCategory,
  updateCatalogProductSortOrders,
  updateCatalogProductTags,
  updateCategoryImage,
  updateCategoryOrder,
  updateCategoryTagOrder,
  updateTagOrder,
  upsertCatalogProduct,
  upsertTaxonomyTerm,
} from '../../lib/catalog';
import {
  clearCmsAuthenticated,
  isCmsAuthenticated,
  loginCmsWithSupabase,
} from '../../lib/cmsAuth';

function text(formData: FormData, key: string) {
  return String(formData.get(key) || '').trim();
}

function numberValue(formData: FormData, key: string) {
  return Number(text(formData, key).replace(/[^\d.]/g, '')) || 0;
}

function lines(value: string) {
  return value
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

function parseSpecs(value: string): ProductSpec[] {
  return lines(value).map((line) => {
    const [label, ...rest] = line.split(':');
    return {
      label: label.trim(),
      value: rest.join(':').trim(),
    };
  }).filter((spec) => spec.label && spec.value);
}

async function requireCmsAuth() {
  if (!(await isCmsAuthenticated())) {
    redirect('/admin-steermaster?error=session');
  }
}

function revalidateCatalog(_productId?: string) {
  updateTag(catalogCacheTag);
  revalidatePath('/');
  revalidatePath('/admin-steermaster');
  revalidatePath('/collections');
  // Category listings and product pages are prerendered via generateStaticParams
  // and were never revalidated here, so a rename or price change stayed live-stale
  // until the next deploy. Revalidating the route pattern covers every generated
  // path, which also handles a product whose category (and therefore URL) changed.
  revalidatePath('/collections/[category]', 'page');
  revalidatePath('/collections/[category]/[slug]', 'page');
  // `/sitemap.xml` is force-dynamic now, so it needs no explicit revalidation.
  // The old `/product/${id}` call was dead: that route only 308-redirects.
}

function taxonomyKind(formData: FormData): TaxonomyKind {
  return text(formData, 'kind') === 'tag' ? 'tag' : 'category';
}

function taxonomyErrorRedirect(action: string, error: unknown) {
  const message = error instanceof Error ? error.message : `Unable to ${action} taxonomy.`;
  redirect(`/admin-steermaster?tab=settings&taxonomy=error&message=${encodeURIComponent(message)}`);
}

function getSupabaseUrl() {
  return process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL || '';
}

function getSupabaseServiceRoleKey() {
  return process.env.SUPABASE_SERVICE_ROLE_KEY || '';
}

function safeFileName(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9._-]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export async function loginCms(formData: FormData) {
  const email = text(formData, 'email');
  const password = text(formData, 'password');

  try {
    await loginCmsWithSupabase(email, password);
  } catch {
    redirect('/admin-steermaster?error=login');
  }

  redirect('/admin-steermaster');
}

export async function logoutCms() {
  await clearCmsAuthenticated();
  redirect('/admin-steermaster');
}

export async function uploadProductImage(formData: FormData) {
  await requireCmsAuth();

  const file = formData.get('file');
  if (!(file instanceof File) || file.size === 0) {
    throw new Error('No image file selected.');
  }

  const supabaseUrl = getSupabaseUrl();
  const serviceRoleKey = getSupabaseServiceRoleKey();
  const bucket = process.env.SUPABASE_PRODUCT_IMAGE_BUCKET || 'product-images';

  if (!supabaseUrl || !serviceRoleKey) {
    throw new Error('Supabase storage is not configured.');
  }

  const extension = safeFileName(file.name).split('.').pop() || 'jpg';
  const objectPath = `catalog/${Date.now()}-${randomUUID()}.${extension}`;
  const endpoint = `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/${bucket}/${objectPath}`;

  const response = await fetch(endpoint, {
    method: 'POST',
    headers: {
      apikey: serviceRoleKey,
      Authorization: `Bearer ${serviceRoleKey}`,
      'Content-Type': file.type || 'application/octet-stream',
      'x-upsert': 'true',
    },
    body: file,
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`Image upload failed (${response.status}): ${body}`);
  }

  return {
    url: `${supabaseUrl.replace(/\/$/, '')}/storage/v1/object/public/${bucket}/${objectPath}`,
  };
}

export async function saveProduct(formData: FormData) {
  await requireCmsAuth();

  const id = text(formData, 'id') || randomUUID();
  const images = lines(text(formData, 'images'));
  const image = text(formData, 'image') || images[0] || '';

  const product: Omit<Product, 'slug'> & { slug?: string; sortOrder?: number } = {
    id,
    slug: text(formData, 'slug'),
    name: text(formData, 'name'),
    price: numberValue(formData, 'price'),
    category: parseProductCategories(text(formData, 'category'))[0],
    categories: parseProductCategories(text(formData, 'category')),
    tags: lines(text(formData, 'tags')),
    image,
    images: images.length > 0 ? images : image ? [image] : [],
    videos: lines(text(formData, 'videos')),
    tagline: text(formData, 'tagline'),
    description: text(formData, 'description'),
    features: lines(text(formData, 'features')),
    specs: parseSpecs(text(formData, 'specs')),
    instagramReels: lines(text(formData, 'instagramReels')),
    tiktokVideos: lines(text(formData, 'tiktokVideos')),
    hotSelling: formData.get('hotSelling') === 'on',
    fitment: text(formData, 'fitment') || 'Model check required',
    sortOrder: numberValue(formData, 'sortOrder'),
  };

  await upsertCatalogProduct(product);
  revalidateCatalog(id);
  redirect('/admin-steermaster?saved=1');
}

export async function archiveProduct(formData: FormData) {
  await requireCmsAuth();

  const id = text(formData, 'id');
  if (id) {
    await archiveCatalogProduct(id);
    revalidateCatalog(id);
  }

  redirect('/admin-steermaster?archived=1');
}

export async function publishProduct(formData: FormData) {
  await requireCmsAuth();

  const id = text(formData, 'id');
  if (id) {
    await publishCatalogProduct(id);
    revalidateCatalog(id);
  }

  redirect('/admin-steermaster?published=1');
}

export async function createTaxonomy(formData: FormData) {
  await requireCmsAuth();

  try {
    await upsertTaxonomyTerm(taxonomyKind(formData), text(formData, 'name'));
  } catch (error) {
    taxonomyErrorRedirect('create', error);
  }

  revalidateCatalog();
  redirect('/admin-steermaster?tab=settings&taxonomy=created');
}

export async function renameTaxonomy(formData: FormData) {
  await requireCmsAuth();

  try {
    await renameTaxonomyTerm(
      taxonomyKind(formData),
      text(formData, 'oldName'),
      text(formData, 'newName'),
    );
  } catch (error) {
    taxonomyErrorRedirect('rename', error);
  }

  revalidateCatalog();
  redirect('/admin-steermaster?tab=settings&taxonomy=renamed');
}

export async function removeTaxonomy(formData: FormData) {
  await requireCmsAuth();

  try {
    await deleteTaxonomyTerm(taxonomyKind(formData), text(formData, 'name'));
  } catch (error) {
    taxonomyErrorRedirect('delete', error);
  }

  revalidateCatalog();
  redirect('/admin-steermaster?tab=settings&taxonomy=deleted');
}

export async function updateProductSortOrders(orderedIds: string[]) {
  await requireCmsAuth();
  await updateCatalogProductSortOrders(orderedIds);
  revalidateCatalog();
}

export async function setCategoryImage(name: string, imageUrl: string) {
  await requireCmsAuth();
  await updateCategoryImage(name, imageUrl);
  revalidateCatalog();
}

export async function reorderCategories(orderedNames: string[]) {
  await requireCmsAuth();
  await updateCategoryOrder(orderedNames);
  revalidateCatalog();
}

export async function reorderCategoryTags(category: string, orderedTags: string[]) {
  await requireCmsAuth();
  await updateCategoryTagOrder(category, orderedTags);
  revalidateCatalog();
}

export async function reorderTags(orderedNames: string[]) {
  await requireCmsAuth();
  await updateTagOrder(orderedNames);
  revalidateCatalog();
}

export async function setProductCategory(id: string, category: string) {
  await requireCmsAuth();
  await updateCatalogProductCategory(id, category);
  revalidateCatalog(id);
}

export async function setProductTags(id: string, tags: string[]) {
  await requireCmsAuth();
  await updateCatalogProductTags(id, tags);
  revalidateCatalog(id);
}
