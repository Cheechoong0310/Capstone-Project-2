/**
 * One-time, recoverable watermark migration for catalogue images that predate
 * the browser upload watermark (27 August 2026).
 *
 * Originals are never overwritten or deleted. Watermarked copies are written
 * to Supabase Storage under `watermarked-v2/`, product URLs are repointed, and a
 * manifest records every mapping for rollback.
 *
 * Usage:
 *   npx tsx scripts/watermark-catalog-images.ts
 *   npx tsx scripts/watermark-catalog-images.ts --commit --limit=1
 *   npx tsx scripts/watermark-catalog-images.ts --commit
 *   npx tsx scripts/watermark-catalog-images.ts --restyle --commit
 *   npx tsx scripts/watermark-catalog-images.ts --rollback --commit
 *   npx tsx scripts/watermark-catalog-images.ts --rollback --purge --commit
 */

import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { config } from 'dotenv';

config({ path: '.env.local', quiet: true });

// The Sharp/libvips bundle does not always discover Homebrew Fontconfig on
// macOS. Set it before Sharp is loaded so the bundled Clarendon file is used
// instead of silently falling back to a system sans-serif face.
if (!process.env.FONTCONFIG_PATH && existsSync('/opt/homebrew/etc/fonts/fonts.conf')) {
  process.env.FONTCONFIG_PATH = '/opt/homebrew/etc/fonts';
}
const { default: sharp } = await import('sharp');

const MANIFEST_PATH = path.join(process.cwd(), 'scripts', '.watermark-manifest.json');
const FONT_PATH = path.join(process.cwd(), 'public', 'fonts', 'clarendon-regular.otf');
const WATERMARK_TEXT = 'STEERMASTER';
const WATERMARK_FEATURE_LAUNCHED_AT = Date.parse('2026-08-27T15:25:45Z');
const MAX_EDGE = 2048;
const QUALITY = 82;
const WIDTH_RATIO = 0.46;
const BOTTOM_MARGIN_RATIO = 0.08;

const args = process.argv.slice(2);
const shouldCommit = args.includes('--commit');
const shouldRollback = args.includes('--rollback');
const shouldPurge = args.includes('--purge');
const shouldRestyle = args.includes('--restyle');
const limitArg = args.find((arg) => arg.startsWith('--limit='));
const limit = limitArg ? Number(limitArg.split('=')[1]) : Number.POSITIVE_INFINITY;

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = process.env.SUPABASE_PRODUCT_IMAGE_BUCKET || 'product-images';

if (!supabaseUrl || !serviceRoleKey) {
  throw new Error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local.');
}
if (!existsSync(FONT_PATH)) {
  throw new Error(`Watermark font is missing: ${FONT_PATH}`);
}
if (!(limit > 0)) {
  throw new Error('--limit must be greater than zero.');
}

const restUrl = `${supabaseUrl.replace(/\/$/, '')}/rest/v1`;
const storageUrl = `${supabaseUrl.replace(/\/$/, '')}/storage/v1`;
const authHeaders = {
  apikey: serviceRoleKey,
  Authorization: `Bearer ${serviceRoleKey}`,
};

type ProductRow = {
  id: string;
  name: string;
  image: string;
  images: string[] | null;
};

type ManifestEntry = {
  from: string;
  to: string;
  superseded?: string[];
  productIds: string[];
  beforeBytes: number;
  afterBytes: number;
};

type Manifest = {
  version: 1;
  startedAt: string;
  completedAt?: string;
  entries: ManifestEntry[];
};

function loadManifest(): Manifest {
  if (!existsSync(MANIFEST_PATH)) {
    return { version: 1, startedAt: new Date().toISOString(), entries: [] };
  }
  return JSON.parse(readFileSync(MANIFEST_PATH, 'utf8')) as Manifest;
}

function saveManifest(manifest: Manifest) {
  writeFileSync(MANIFEST_PATH, `${JSON.stringify(manifest, null, 2)}\n`);
}

async function fetchProducts(): Promise<ProductRow[]> {
  const response = await fetch(
    `${restUrl}/products?select=id,name,image,images&order=id`,
    { headers: authHeaders },
  );
  if (!response.ok) {
    throw new Error(`Could not read products (${response.status}): ${await response.text()}`);
  }
  return response.json() as Promise<ProductRow[]>;
}

async function patchProduct(product: ProductRow, replacements: Map<string, string>) {
  const nextImage = replacements.get(product.image) || product.image;
  const nextImages = (product.images || []).map((url) => replacements.get(url) || url);
  if (nextImage === product.image && nextImages.every((url, index) => url === product.images?.[index])) {
    return;
  }

  const response = await fetch(
    `${restUrl}/products?id=eq.${encodeURIComponent(product.id)}`,
    {
      method: 'PATCH',
      headers: {
        ...authHeaders,
        'Content-Type': 'application/json',
        Prefer: 'return=minimal',
      },
      body: JSON.stringify({ image: nextImage, images: nextImages }),
    },
  );
  if (!response.ok) {
    throw new Error(`Could not update product ${product.id} (${response.status}): ${await response.text()}`);
  }

  product.image = nextImage;
  product.images = nextImages;
}

function uploadTimestamp(url: string) {
  try {
    const fileName = decodeURIComponent(new URL(url).pathname.split('/').pop() || '');
    const match = fileName.match(/(1\d{12})/);
    return match ? Number(match[1]) : null;
  } catch {
    return null;
  }
}

function shouldMigrate(url: string) {
  if (!/^https?:\/\//.test(url)) return false;
  if (new URL(url).pathname.includes('/watermarked')) return false;
  const timestamp = uploadTimestamp(url);
  return timestamp === null || timestamp < WATERMARK_FEATURE_LAUNCHED_AT;
}

function safeBaseName(url: string) {
  const raw = decodeURIComponent(new URL(url).pathname.split('/').pop() || 'image')
    .replace(/\.[^.]+$/, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 70);
  return raw || 'image';
}

async function renderWordmark(targetWidth: number, color: string, alpha: string) {
  const rendered = await sharp({
    text: {
      text: `<span foreground="${color}" alpha="${alpha}">${WATERMARK_TEXT}</span>`,
      font: 'Clarendon',
      fontfile: FONT_PATH,
      dpi: 300,
      rgba: true,
    },
  })
    .resize({ width: targetWidth })
    .png()
    .toBuffer({ resolveWithObject: true });
  return rendered;
}

async function addWatermark(source: Buffer) {
  const originalMeta = await sharp(source).metadata();
  const prepared = await sharp(source, { animated: false })
    .rotate()
    .resize({
      width: MAX_EDGE,
      height: MAX_EDGE,
      fit: 'inside',
      withoutEnlargement: true,
    })
    .png()
    .toBuffer({ resolveWithObject: true });

  const targetWidth = Math.max(80, Math.round(prepared.info.width * WIDTH_RATIO));
  const [black, white] = await Promise.all([
    renderWordmark(targetWidth, '#000000', '45%'),
    renderWordmark(targetWidth, '#ffffff', '40%'),
  ]);
  const left = Math.round((prepared.info.width - white.info.width) / 2);
  const top = Math.max(
    0,
    Math.round(prepared.info.height * (1 - BOTTOM_MARGIN_RATIO) - white.info.height),
  );
  const outline = Math.max(2, Math.round(prepared.info.width * 0.0025));
  const outlineLayers = [
    [-outline, 0], [outline, 0], [0, -outline], [0, outline],
    [-outline, -outline], [outline, -outline], [-outline, outline], [outline, outline],
  ].map(([x, y]) => ({ input: black.data, left: left + x, top: top + y }));

  const composited = sharp(prepared.data).composite([
    ...outlineLayers,
    { input: white.data, left, top },
  ]);
  const hasAlpha = originalMeta.hasAlpha === true;
  const output = hasAlpha
    ? await composited.webp({ quality: QUALITY, alphaQuality: 100 }).toBuffer()
    : await composited.jpeg({ quality: QUALITY, mozjpeg: true }).toBuffer();

  return {
    buffer: output,
    extension: hasAlpha ? 'webp' : 'jpg',
    contentType: hasAlpha ? 'image/webp' : 'image/jpeg',
  };
}

async function uploadCopy(
  sourceUrl: string,
  data: Buffer,
  extension: string,
  contentType: string,
  directory = 'watermarked-v3',
) {
  const hash = createHash('sha256').update(sourceUrl).digest('hex').slice(0, 12);
  const objectPath = `${directory}/${hash}-${safeBaseName(sourceUrl)}.${extension}`;
  const response = await fetch(`${storageUrl}/object/${bucket}/${objectPath}`, {
    method: 'POST',
    headers: {
      ...authHeaders,
      'Content-Type': contentType,
      'x-upsert': 'true',
    },
    body: new Uint8Array(data),
  });
  if (!response.ok) {
    throw new Error(`Could not upload ${objectPath} (${response.status}): ${await response.text()}`);
  }
  return `${storageUrl}/object/public/${bucket}/${objectPath}`;
}

async function restyle() {
  if (!existsSync(MANIFEST_PATH)) throw new Error('No watermark manifest exists to restyle.');
  const manifest = loadManifest();
  const products = await fetchProducts();
  const candidates = manifest.entries
    .filter((entry) => !new URL(entry.to).pathname.includes('/watermarked-v3/'))
    .slice(0, limit);

  console.log(`${candidates.length} backfilled image(s) would be restyled from their clean originals.`);
  if (!shouldCommit) {
    console.log('Dry run only. Add --commit to create v3 copies and update the catalogue.');
    return;
  }

  for (const [index, entry] of candidates.entries()) {
    process.stdout.write(`[${index + 1}/${candidates.length}] ${safeBaseName(entry.from).slice(0, 48)} ... `);
    const response = await fetch(entry.from);
    if (!response.ok) throw new Error(`Could not download original (${response.status}): ${entry.from}`);
    const source = Buffer.from(await response.arrayBuffer());
    const watermarked = await addWatermark(source);
    const destinationUrl = await uploadCopy(
      entry.from,
      watermarked.buffer,
      watermarked.extension,
      watermarked.contentType,
    );

    const replacements = new Map([[entry.to, destinationUrl]]);
    for (const product of products.filter((product) =>
      product.image === entry.to || (product.images || []).includes(entry.to)
    )) {
      await patchProduct(product, replacements);
    }

    entry.superseded = [...(entry.superseded || []), entry.to];
    entry.to = destinationUrl;
    entry.afterBytes = watermarked.buffer.byteLength;
    saveManifest(manifest);
    console.log('done');
  }

  manifest.completedAt = new Date().toISOString();
  saveManifest(manifest);
  console.log(`Restyle complete: ${candidates.length} image(s). Original URLs remain available for rollback.`);
}

async function rollback() {
  if (!existsSync(MANIFEST_PATH)) throw new Error('No watermark manifest exists to roll back.');
  const manifest = loadManifest();
  const products = await fetchProducts();
  const replacements = new Map(manifest.entries.map((entry) => [entry.to, entry.from]));
  const affected = products.filter((product) =>
    replacements.has(product.image) || (product.images || []).some((url) => replacements.has(url)),
  );
  console.log(`${affected.length} product(s) would be restored from ${manifest.entries.length} mapping(s).`);
  if (!shouldCommit) {
    console.log('Dry run only. Add --commit to restore the original URLs.');
    return;
  }
  for (const product of affected) await patchProduct(product, replacements);
  if (!shouldPurge) {
    console.log(`Rollback complete: restored ${affected.length} product(s). Watermarked copies remain in storage.`);
    return;
  }

  // Only delete the generated watermark objects recorded in this manifest.
  // Original images are never deletion candidates.
  const candidates = new Set(
    manifest.entries.flatMap((entry) => [entry.to, ...(entry.superseded || [])]),
  );
  let deleted = 0;
  for (const url of candidates) {
    const parsed = new URL(url);
    const prefix = `/storage/v1/object/public/${bucket}/`;
    if (!parsed.pathname.startsWith(prefix)) continue;
    const objectPath = parsed.pathname.slice(prefix.length);
    if (!objectPath.startsWith('watermarked-v2/') && !objectPath.startsWith('watermarked-v3/')) continue;
    const response = await fetch(`${storageUrl}/object/${bucket}/${objectPath}`, {
      method: 'DELETE',
      headers: authHeaders,
    });
    const body = response.ok ? '' : await response.text();
    // Supabase Storage may surface a missing key as HTTP 400 with its S3
    // `NoSuchKey` code instead of HTTP 404. Either result means the desired
    // end state (the generated copy is gone) has already been reached.
    if (!response.ok && response.status !== 404 && !body.includes('NoSuchKey')) {
      throw new Error(`Could not delete ${objectPath} (${response.status}): ${body}`);
    }
    deleted += 1;
  }
  console.log(`Rollback complete: restored ${affected.length} product(s) and deleted ${deleted} generated watermarked copy/copies.`);
}

async function migrate() {
  const products = await fetchProducts();
  const referencedBy = new Map<string, Set<string>>();
  for (const product of products) {
    for (const url of [product.image, ...(product.images || [])].filter(Boolean)) {
      const ids = referencedBy.get(url) || new Set<string>();
      ids.add(product.id);
      referencedBy.set(url, ids);
    }
  }

  const candidates = [...referencedBy.keys()].filter(shouldMigrate).slice(0, limit);
  console.log(
    `${products.length} products, ${referencedBy.size} unique images, ${candidates.length} pre-watermark image(s) selected.`,
  );
  if (!shouldCommit) {
    console.log('Dry run only. Add --commit to create copies and update the catalogue.');
    return;
  }

  const manifest = loadManifest();
  const completed = new Map(manifest.entries.map((entry) => [entry.from, entry.to]));
  let migrated = 0;
  let beforeTotal = 0;
  let afterTotal = 0;

  for (const [index, sourceUrl] of candidates.entries()) {
    const productIds = [...(referencedBy.get(sourceUrl) || [])];
    process.stdout.write(`[${index + 1}/${candidates.length}] ${safeBaseName(sourceUrl).slice(0, 48)} ... `);

    let destinationUrl = completed.get(sourceUrl);
    let entry = manifest.entries.find((item) => item.from === sourceUrl);
    if (!destinationUrl) {
      const response = await fetch(sourceUrl);
      if (!response.ok) throw new Error(`Could not download image (${response.status}): ${sourceUrl}`);
      const source = Buffer.from(await response.arrayBuffer());
      const watermarked = await addWatermark(source);
      destinationUrl = await uploadCopy(
        sourceUrl,
        watermarked.buffer,
        watermarked.extension,
        watermarked.contentType,
      );
      entry = {
        from: sourceUrl,
        to: destinationUrl,
        productIds,
        beforeBytes: source.byteLength,
        afterBytes: watermarked.buffer.byteLength,
      };
    }

    const replacement = new Map([[sourceUrl, destinationUrl]]);
    for (const product of products.filter((item) => productIds.includes(item.id))) {
      await patchProduct(product, replacement);
    }
    if (!completed.has(sourceUrl) && entry) {
      manifest.entries.push(entry);
      saveManifest(manifest);
    }
    completed.set(sourceUrl, destinationUrl);
    migrated += 1;
    beforeTotal += entry?.beforeBytes || 0;
    afterTotal += entry?.afterBytes || 0;
    console.log('done');
  }

  manifest.completedAt = new Date().toISOString();
  saveManifest(manifest);
  console.log(
    `Migration complete: ${migrated} image(s), ${(beforeTotal / 1024 / 1024).toFixed(1)} MB -> ${(afterTotal / 1024 / 1024).toFixed(1)} MB.`,
  );
  console.log(`Rollback manifest: ${MANIFEST_PATH}`);
}

(shouldRollback ? rollback() : shouldRestyle ? restyle() : migrate()).catch((error) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
