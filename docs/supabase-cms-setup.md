# Steermaster Supabase CMS Setup

This site can read collection products from Supabase and falls back to `src/data.ts` if Supabase is unavailable.

## Environment Variables

Add these to `.env.local`.

```bash
SUPABASE_URL="https://your-project.supabase.co"
SUPABASE_ANON_KEY="your-anon-key"
SUPABASE_SERVICE_ROLE_KEY="your-service-role-key"
STEERMASTER_ADMIN_EMAILS="steeringmasterautomotive@gmail.com"
SUPABASE_PRODUCT_IMAGE_BUCKET="product-images"
NEXT_PUBLIC_MEDIA_UPLOAD_WORKER_URL="https://media-uploader-r2.alphaone-formula.workers.dev"
```

Only `SUPABASE_URL` and `SUPABASE_ANON_KEY` are needed for public reads. The private CMS at `/admin-steermaster` uses Supabase Auth email/password login and requires `SUPABASE_SERVICE_ROLE_KEY` plus `STEERMASTER_ADMIN_EMAILS` for admin writes.

Create the admin user in Supabase Auth first, then add the same email to `STEERMASTER_ADMIN_EMAILS`. Multiple admin emails can be comma-separated.

Never expose `SUPABASE_SERVICE_ROLE_KEY` in client components or public environment variables.

## Storage Bucket

Create a public Supabase Storage bucket named `product-images`.

The CMS uploads image files with the server-only service role key and stores the returned public URL in the product `image` / `images` fields.

Product videos upload directly from the browser to the Cloudflare R2 Worker at `NEXT_PUBLIC_MEDIA_UPLOAD_WORKER_URL`. The returned public R2 URL is stored in the product `videos` field in Supabase.

If you choose a different bucket name, update `SUPABASE_PRODUCT_IMAGE_BUCKET`.

## SQL Schema

Run this in the Supabase SQL editor.

```sql
create table if not exists public.products (
  id text primary key,
  slug text,
  name text not null,
  price integer not null default 0,
  category text not null default 'Uncategorized',
  tags jsonb not null default '[]'::jsonb,
  image text not null default '',
  images jsonb not null default '[]'::jsonb,
  videos jsonb not null default '[]'::jsonb,
  tagline text not null default '',
  description text not null default '',
  features jsonb not null default '[]'::jsonb,
  specs jsonb not null default '[]'::jsonb,
  instagram_reels jsonb not null default '[]'::jsonb,
  tiktok_videos jsonb not null default '[]'::jsonb,
  hot_selling boolean not null default false,
  fitment text not null default 'Model check required',
  sort_order integer not null default 999,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists products_active_sort_idx
  on public.products (is_active, sort_order, id);

create table if not exists public.catalog_taxonomy (
  kind text not null check (kind in ('category', 'tag')),
  name text not null,
  position integer not null default 999,
  image_url text,
  created_at timestamptz not null default now(),
  primary key (kind, name)
);

create table if not exists public.catalog_category_tag_order (
  category text not null,
  tag text not null,
  position integer not null default 999,
  primary key (category, tag)
);

alter table public.products enable row level security;
alter table public.catalog_taxonomy enable row level security;
alter table public.catalog_category_tag_order enable row level security;

drop policy if exists "Public can read category tag order" on public.catalog_category_tag_order;
create policy "Public can read category tag order"
  on public.catalog_category_tag_order
  for select
  using (true);

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products
  for select
  using (is_active = true);

drop policy if exists "Public can read catalog taxonomy" on public.catalog_taxonomy;
create policy "Public can read catalog taxonomy"
  on public.catalog_taxonomy
  for select
  using (true);
```

The CMS verifies the logged-in Supabase Auth user before writing. Writes still use the server-only service role key, so no public insert/update/delete policy is needed.

## Existing Database Upgrade

If your `products` table already exists from the earlier CMS setup, run this once:

```sql
alter table public.products
  add column if not exists tags jsonb not null default '[]'::jsonb,
  add column if not exists slug text;

create table if not exists public.catalog_taxonomy (
  kind text not null check (kind in ('category', 'tag')),
  name text not null,
  created_at timestamptz not null default now(),
  primary key (kind, name)
);

alter table public.catalog_taxonomy enable row level security;

drop policy if exists "Public can read catalog taxonomy" on public.catalog_taxonomy;
create policy "Public can read catalog taxonomy"
  on public.catalog_taxonomy
  for select
  using (true);
```

### Orderable taxonomy upgrade

Adds admin-defined ordering for categories and per-category tags:

```sql
alter table public.catalog_taxonomy
  add column if not exists position integer not null default 999;

create table if not exists public.catalog_category_tag_order (
  category text not null,
  tag text not null,
  position integer not null default 999,
  primary key (category, tag)
);

alter table public.catalog_category_tag_order enable row level security;

drop policy if exists "Public can read category tag order"
  on public.catalog_category_tag_order;
create policy "Public can read category tag order"
  on public.catalog_category_tag_order for select using (true);
```

### Category cover image upgrade

Lets the CMS pick the image shown on each home page "Shop by Category" card:

```sql
alter table public.catalog_taxonomy
  add column if not exists image_url text;
```

Until this column exists the home page still lists categories dynamically, but it
falls back to a product image for every cover and the CMS shows an error when you
try to save a custom one.

The `category` text column stores one or more product families, separated by newlines. Existing single-category rows remain valid. The first family is the primary category used for canonical product URLs; all assigned families participate in category listings and filters. The admin editor supports selecting several categories and removing individual selections. Category rename/delete updates each membership and preserves the others.

Use `category` for product family, such as `Series Steering`, `Digital Meter`, or `Gear Knob`. Use `tags` for flexible collection filters, such as `Flat Bottom`, `Alcantara`, or `Carbon Fibre`.

Use `catalog_taxonomy` to persist category and collection tag names before they are assigned to products. The CMS writes to this table with the server-only service role key.

## Current Data Migration

The first CMS page load will show the fallback products if Supabase has no rows. You can manually add products from `/admin-steermaster`, or we can add a one-time migration script later to upload the current `src/data.ts` catalog into Supabase.

## Home page category cards

The home page "Shop by Category" grid is fully driven by the CMS. It lists every
category that has at least one active product, in the order set by dragging cards
in **Settings → Catalog taxonomy**. Each card's cover image is
`catalog_taxonomy.image_url` when set, otherwise a hot-selling product in that
category, otherwise the category's first product. A category with no usable image
is skipped rather than rendering an empty card.
