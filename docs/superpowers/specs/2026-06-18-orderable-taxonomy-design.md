# Orderable Categories & Per-Category Tags — Design

Date: 2026-06-18

## Goal

Let a CMS admin arrange the display order of categories, and the order of tags
within each category, from the Settings tab. The storefront `/collections` page
must render categories and per-category tag filters in that admin-defined order.

## Problem / Current State

- `/collections` (`src/app/collections/CollectionsClient.tsx`) derives categories
  and tags directly from products and sorts them **alphabetically**, with a
  hardcoded `priorityTags` array nudging a few tags to the front. It does **not**
  read the persisted `catalog_taxonomy` table.
- The `catalog_taxonomy` table has `(kind, name)` only — no ordering column.
- The Settings tab has a "Sort" dropdown that only reorders admin cards locally;
  nothing about order is persisted or reflected on the storefront.

## Decisions (from brainstorming)

- **Tag order is per-category** (each category has its own ordered tag list).
- **Reorder interaction is drag-and-drop.**
- **Un-ordered (newly-derived) categories/tags appear at the end**, after the
  explicitly-ordered ones.
- **Storage: Approach A** — position column on `catalog_taxonomy` for categories
  plus a dedicated `catalog_category_tag_order` table for per-category tag order.
- Drag-to-reorder for categories is only active when the admin "Sort" view is set
  to **"Default order"** (reordering while alpha/count-sorted is ambiguous).
- The hardcoded `priorityTags` constant is **removed**, superseded by DB order.
  (Confirmed only used inside `CollectionsClient.tsx`.)

## 1. Data Layer (Supabase + `src/lib/catalog.ts`)

### Schema (manual DDL, documented in `docs/supabase-cms-setup.md`)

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

### `CatalogTaxonomy` type

Extend the returned shape:

```ts
export type CatalogTaxonomy = {
  categories: string[];                          // ordered
  tags: string[];                                // ordered (global, for admin lists)
  tagOrderByCategory: Record<string, string[]>;  // ordered tags per category
};
```

### `getCatalogTaxonomy`

- Fetch categories `order=position.asc,name.asc`. Merge with product-derived
  categories: explicitly-positioned (position < 999) lead in stored order;
  remaining derived ones append at the end (insertion order, not alphabetical).
- Fetch `catalog_category_tag_order` `order=position.asc,tag.asc`; build
  `tagOrderByCategory`.
- Pure merge logic extracted to an exported helper
  (e.g. `orderByStored(derived, stored)`) for unit testing.
- Missing-table fallback: extend `isMissingTaxonomyTable` (or add a sibling
  guard) so a missing `catalog_category_tag_order` table degrades gracefully to
  derived/alphabetical, exactly like the existing taxonomy fallback.

### New write functions (mirror `updateCatalogProductSortOrders`)

- `updateCategoryOrder(orderedNames: string[])` — upsert each category row with
  `position = index` (upsert so derived-only categories persist on first reorder).
- `updateCategoryTagOrder(category: string, orderedTags: string[])` — upsert rows
  into `catalog_category_tag_order` with `position = index`.

### Rename / delete

- `renameTaxonomyTerm`: a category/tag rename carries its `position` /
  `catalog_category_tag_order` rows to the new name.
- `deleteTaxonomyTerm`: remove stale `catalog_category_tag_order` rows for the
  deleted category/tag.

## 2. Server Actions (`src/app/admin-steermaster/actions.ts`)

- `reorderCategories(formData)` — reads ordered names (hidden field, JSON or
  newline-joined), `requireCmsAuth()`, calls `updateCategoryOrder`, then
  `revalidateCatalog()`.
- `reorderCategoryTags(formData)` — reads `{ category, tags }`, `requireCmsAuth()`,
  calls `updateCategoryTagOrder`, then `revalidateCatalog()`.

`revalidateCatalog()` already revalidates `/collections` and `/`, so the
storefront reflects the new order after a reorder.

## 3. Admin UI (`AdminDashboard.tsx`, Settings tab)

- **Categories:** the category cards grid becomes drag-to-reorder. On drop, submit
  `reorderCategories` with the new order. Drag is enabled only when the "Sort"
  dropdown is "Default order"; otherwise show an inline hint that reordering
  requires Default order view.
- **Tags:** inside each `CategoryCard`, the assigned-tags list becomes
  drag-to-reorder; on drop submit `reorderCategoryTags` with `{ category, tags }`.
- **Drag implementation:** lightweight pointer-based reordering supporting mouse +
  touch, no new dependency unless one already exists (none found; confirm before
  adding). Follows the existing no-extra-deps style.

## 4. Storefront (`collections/page.tsx`, `CollectionsClient.tsx`, `CollectionsFallback.tsx`)

- `page.tsx` already fetches products; also call `getCatalogTaxonomy(products)` and
  pass `categoryOrder` + `tagOrderByCategory` as props to client + fallback.
- `CollectionsClient`:
  - `categories` memo: order by `categoryOrder`, unordered appended at end,
    `'All'` pinned first, `'Uncategorized'` still filtered out.
  - `tags` memo: order by `tagOrderByCategory[selectedCategory]`, unordered
    appended at end. Remove `priorityTags` and its usage.
- Same prop wiring for `CollectionsFallback`.

## 5. Edge Cases

- Tag valid in a category but absent from the order table → appended at end
  (default position 999).
- Category deleted → tag-order rows cleaned up; products move to `Uncategorized`
  (existing behavior).
- No Supabase / missing tables → falls back to derived alphabetical via the
  extended missing-table guard; nothing breaks.

## 6. Testing

- Unit tests in `tests/` (plain `node:assert` + `tsx`, matching `catalog.test.ts`):
  - ordered-then-appended merge for categories and per-category tags;
  - `'All'` pinned first, `'Uncategorized'` excluded;
  - rename carries position; delete removes order rows.
- Tests target the exported pure helpers, not Supabase I/O.
