/**
 * One-off re-compression of oversized catalogue images.
 *
 * Why: an audit of the live catalogue found 95 MB across 86 assets, with 31
 * files over 1.5 MB and several at 3.1 MB. Files that large exceed the Next
 * image optimizer's fetch timeout — it returns 500 and the image renders blank
 * (ProductImage/ImageCarousel now fall back to the original URL, so nothing is
 * visibly broken, but those images bypass optimization entirely).
 *
 * `src/lib/watermark.ts` has been fixed so NEW uploads are capped at 2048px /
 * quality 0.82. This script cleans up everything uploaded before that.
 *
 * SAFETY — this script is deliberately non-destructive:
 *   - It NEVER deletes or overwrites the original file. Originals stay in R2 /
 *     Supabase Storage exactly as they are, so any run can be rolled back.
 *   - Compressed copies are written to Supabase Storage under `recompressed/`.
 *   - Only the `image` / `images` URLs on the product row are repointed.
 *   - Dry-run is the DEFAULT. Nothing is written without `--commit`.
 *   - `--rollback` restores the previous URLs from the manifest.
 *
 * Every run writes a manifest to scripts/.recompress-manifest.json recording the
 * old and new URL of every image touched. That file is what `--rollback` reads,
 * so keep it until you are happy with the result.
 *
 * Usage:
 *   npx tsx scripts/recompress-catalog-images.ts              # dry run, reports only
 *   npx tsx scripts/recompress-catalog-images.ts --commit     # do it
 *   npx tsx scripts/recompress-catalog-images.ts --rollback --commit
 *
 * Options:
 *   --threshold=<bytes>  only touch files larger than this (default 1500000)
 *   --max-edge=<px>      longest edge of the output (default 2048)
 *   --quality=<1-100>    JPEG quality (default 82)
 *   --limit=<n>          stop after n images (useful for a cautious first pass)
 */

import { config } from 'dotenv';
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

config({ path: '.env.local' });

const MANIFEST = path.join(process.cwd(), 'scripts', '.recompress-manifest.json');

const args = process.argv.slice(2);
const has = (flag: string) => args.includes(flag);
const num = (name: string, fallback: number) => {
  const hit = args.find((a) => a.startsWith(`--${name}=`));
  return hit ? Number(hit.split('=')[1]) : fallback;
};

const shouldCommit = has('--commit');
const isRollback = has('--rollback');
const THRESHOLD = num('threshold', 1_500_000);
const MAX_EDGE = num('max-edge', 2048);
const QUALITY = num('quality', 82);
const LIMIT = num('limit', Number.POSITIVE_INFINITY);

const supabaseUrl = process.env.SUPABASE_URL || process.env.NEXT_PUBLIC_SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const bucket = process.env.SUPABASE_PRODUCT_IMAGE_BUCKET || 'product-images';

if (!supabaseUrl || !serviceRoleKey) {
  console.error('Missing SUPABASE_URL or SUPABASE_SERVICE_ROLE_KEY in .env.local');
  process.exit(1);
}

const restUrl = `${supabaseUrl.replace(/\/$/, '')}/rest/v1`;
const storageUrl = `${supabaseUrl.replace(/\/$/, '')}/storage/v1`;
const authHeaders = {
  apikey: serviceRoleKey,
  Authorization: `Bearer ${serviceRoleKey}`,
};

type ProductRow = { id: string; name: string; image: string; images: string[] | null };
type ManifestEntry = { productId: string; field: 'image' | 'images'; index: number; from: string; to: string };

function fmt(bytes: number) {
  return `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

async function fetchProducts(): Promise<ProductRow[]> {
  const res = await fetch(`${restUrl}/products?select=id,name,image,images`, { headers: authHeaders });
  if (!res.ok) throw new Error(`Failed to read products: ${res.status} ${await res.text()}`);
  return res.json();
}

async function headSize(url: string): Promise<number> {
  try {
    const res = await fetch(url, { method: 'HEAD' });
    const len = res.headers.get('content-length');
    if (len) return Number(len);
    // Some origins omit content-length on HEAD; fall back to a ranged GET.
    const probe = await fetch(url);
    return (await probe.arrayBuffer()).byteLength;
  } catch {
    return 0;
  }
}

async function recompress(url: string): Promise<{ buffer: Buffer; before: number; after: number } | null> {
  const res = await fetch(url);
  if (!res.ok) return null;

  // Some products keep videos (.mov/.mp4) in the `images` array. sharp cannot
  // decode video and would throw mid-run, so anything that is not an image is
  // skipped. Falls back to the file extension when the origin sends a generic
  // content-type.
  const type = res.headers.get('content-type') || '';
  const looksLikeImage = /\.(jpe?g|png|webp|avif|heic|gif)(\?|$)/i.test(url);
  if (!type.startsWith('image/') && !(looksLikeImage && /octet-stream|^$/.test(type))) return null;

  const before = Buffer.from(await res.arrayBuffer());

  const meta = await sharp(before).metadata();
  // Keep PNG only when the image genuinely has an alpha channel; otherwise a
  // photo stored as lossless PNG is megabytes for no benefit.
  const keepPng = meta.format === 'png' && meta.hasAlpha === true;

  const pipeline = sharp(before).rotate().resize({
    width: MAX_EDGE,
    height: MAX_EDGE,
    fit: 'inside',
    withoutEnlargement: true,
  });

  const buffer = keepPng
    ? await pipeline.png({ compressionLevel: 9, palette: true }).toBuffer()
    : await pipeline.jpeg({ quality: QUALITY, mozjpeg: true }).toBuffer();

  return { buffer, before: before.byteLength, after: buffer.byteLength };
}

async function upload(objectPath: string, buffer: Buffer, contentType: string) {
  const res = await fetch(`${storageUrl}/object/${bucket}/${objectPath}`, {
    method: 'POST',
    headers: { ...authHeaders, 'Content-Type': contentType, 'x-upsert': 'true' },
    body: new Uint8Array(buffer),
  });
  if (!res.ok) throw new Error(`Upload failed for ${objectPath}: ${res.status} ${await res.text()}`);
  return `${storageUrl}/object/public/${bucket}/${objectPath}`;
}

async function patchProduct(id: string, body: Record<string, unknown>) {
  const res = await fetch(`${restUrl}/products?id=eq.${encodeURIComponent(id)}`, {
    method: 'PATCH',
    headers: { ...authHeaders, 'Content-Type': 'application/json', Prefer: 'return=minimal' },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`Patch failed for ${id}: ${res.status} ${await res.text()}`);
}

async function rollback() {
  if (!existsSync(MANIFEST)) {
    console.error('No manifest at', MANIFEST, '— nothing to roll back.');
    process.exit(1);
  }
  const entries: ManifestEntry[] = JSON.parse(readFileSync(MANIFEST, 'utf8'));
  const products = await fetchProducts();
  const byId = new Map(products.map((p) => [p.id, p]));

  const grouped = new Map<string, ManifestEntry[]>();
  for (const entry of entries) {
    const list = grouped.get(entry.productId);
    if (list) list.push(entry);
    else grouped.set(entry.productId, [entry]);
  }

  for (const [productId, list] of grouped) {
    const product = byId.get(productId);
    if (!product) {
      console.log(`  ! product ${productId} no longer exists — skipping`);
      continue;
    }
    const patch: Record<string, unknown> = {};
    const images = [...(product.images ?? [])];

    for (const entry of list) {
      if (entry.field === 'image') patch.image = entry.from;
      else images[entry.index] = entry.from;
    }
    if (list.some((e) => e.field === 'images')) patch.images = images;

    console.log(`  ${product.name}: restoring ${list.length} URL(s)`);
    if (shouldCommit) await patchProduct(productId, patch);
  }

  console.log(
    shouldCommit
      ? '\nRollback applied. The compressed copies are still in storage; delete them by hand if you want them gone.'
      : '\nDry run — re-run with --commit to apply the rollback.',
  );
}

function loadManifest(): ManifestEntry[] {
  return existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : [];
}

async function main() {
  if (isRollback) return rollback();

  console.log(
    `Re-compressing catalogue images\n` +
      `  threshold : ${fmt(THRESHOLD)}\n` +
      `  max edge  : ${MAX_EDGE}px\n` +
      `  quality   : ${QUALITY}\n` +
      `  mode      : ${shouldCommit ? 'COMMIT (will write)' : 'DRY RUN (no writes)'}\n`,
  );

  const products = await fetchProducts();

  // Appended to (not overwritten), and saved after EVERY product. If the run
  // dies halfway, everything already repointed is still on record and can be
  // rolled back; a second run never erases the first run's rollback data.
  const manifest = loadManifest();

  let totalBefore = 0;
  let totalAfter = 0;
  let touched = 0;
  let skipped = 0;
  let failed = 0;

  for (const product of products) {
    if (touched >= LIMIT) break;

    const targets: Array<{ field: 'image' | 'images'; index: number; url: string }> = [];
    if (product.image) targets.push({ field: 'image', index: -1, url: product.image });
    (product.images ?? []).forEach((url, index) => {
      if (url) targets.push({ field: 'images', index, url });
    });

    const nextImages = [...(product.images ?? [])];
    let nextImage: string | undefined;
    const entries: ManifestEntry[] = [];
    let printedName = false;

    for (const target of targets) {
      if (touched >= LIMIT) break;
      const short = target.url.split('/').pop()?.slice(0, 44) ?? target.url;

      try {
        const size = await headSize(target.url);
        if (size <= THRESHOLD) continue;

        if (!printedName) {
          console.log(`\n${product.name}  [${product.id}]`);
          printedName = true;
        }

        const result = await recompress(target.url);
        if (!result) {
          skipped += 1;
          console.log(`  - skipped, not an image or unreachable: ${short}`);
          continue;
        }
        if (result.after >= result.before) {
          skipped += 1;
          console.log(`  - skipped, re-encoding would not shrink it: ${short}`);
          continue;
        }

        const saved = ((1 - result.after / result.before) * 100).toFixed(0);
        console.log(`  ${fmt(result.before)} -> ${fmt(result.after)}  (-${saved}%)  ${short}`);
        totalBefore += result.before;
        totalAfter += result.after;
        touched += 1;

        if (shouldCommit) {
          const base = target.url.split('/').pop()?.replace(/\.[^.]+$/, '') || `img-${Date.now()}`;
          const isPng = result.buffer.subarray(0, 4).toString('hex') === '89504e47';
          const objectPath = `recompressed/${product.id}/${base}.${isPng ? 'png' : 'jpg'}`;
          const newUrl = await upload(objectPath, result.buffer, isPng ? 'image/png' : 'image/jpeg');

          if (target.field === 'image') nextImage = newUrl;
          else nextImages[target.index] = newUrl;
          entries.push({
            productId: product.id,
            field: target.field,
            index: target.index,
            from: target.url,
            to: newUrl,
          });
        }
      } catch (error) {
        // One bad file must not abort the run half-committed.
        failed += 1;
        console.log(`  ! failed on ${short}: ${error instanceof Error ? error.message : String(error)}`);
      }
    }

    if (shouldCommit && entries.length) {
      const patch: Record<string, unknown> = {};
      if (nextImage) patch.image = nextImage;
      if (entries.some((entry) => entry.field === 'images')) patch.images = nextImages;
      await patchProduct(product.id, patch);
      manifest.push(...entries);
      writeFileSync(MANIFEST, JSON.stringify(manifest, null, 2));
    }
  }

  console.log(
    `\n${'-'.repeat(58)}\n` +
      `images compressed     : ${touched}\n` +
      `skipped (video/no gain): ${skipped}\n` +
      `failed                : ${failed}\n` +
      `total before          : ${fmt(totalBefore)}\n` +
      `total after           : ${fmt(totalAfter)}\n` +
      `saved                 : ${fmt(totalBefore - totalAfter)}` +
      (totalBefore ? `  (-${(((totalBefore - totalAfter) / totalBefore) * 100).toFixed(0)}%)` : ''),
  );

  if (shouldCommit) {
    console.log(`\nManifest: ${MANIFEST} (${manifest.length} entries total)`);
    console.log('Originals are untouched. Roll back with:');
    console.log('  npx tsx scripts/recompress-catalog-images.ts --rollback --commit');
  } else {
    console.log('\nDry run only — nothing was written. Re-run with --commit to apply.');
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
