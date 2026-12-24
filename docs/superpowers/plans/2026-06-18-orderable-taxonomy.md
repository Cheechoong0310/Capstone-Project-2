# Orderable Categories & Per-Category Tags Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Let a CMS admin drag-reorder categories and per-category tags in the Settings tab, and have the `/collections` storefront render them in that order.

**Architecture:** Add a `position` column to `catalog_taxonomy` (categories) and a new `catalog_category_tag_order` table (per-category tags). `getCatalogTaxonomy` returns ordering-aware data; new server actions persist reorders; the admin reuses the existing drag-and-drop pattern; the storefront sorts by the provided order with un-ordered items appended last.

**Tech Stack:** Next.js 16 (App Router, server actions), TypeScript, Supabase REST, plain `node:assert` tests run via `tsx`.

---

## File Structure

- `docs/supabase-cms-setup.md` — add DDL for the new column + table (manual run, like existing DDL).
- `src/lib/catalog.ts` — extend `CatalogTaxonomy` type, add pure `applyStoredOrder` helper, make `getCatalogTaxonomy` ordering-aware, add `updateCategoryOrder` / `updateCategoryTagOrder`, extend rename/delete.
- `src/app/admin-steermaster/actions.ts` — add `reorderCategories`, `reorderCategoryTags` server actions.
- `src/app/admin-steermaster/AdminDashboard.tsx` — category drag-to-reorder in `TaxonomyManager`; per-category tag drag-to-reorder in `CategoryCard`; thread tag order through `useCategoryTaxonomy`.
- `src/app/collections/page.tsx` — fetch taxonomy, pass `categoryOrder` + `tagOrderByCategory`.
- `src/app/collections/CollectionsClient.tsx` — consume order, remove `priorityTags`.
- `src/app/collections/CollectionsFallback.tsx` — accept/pass-through new props (no-op if it ignores order).
- `tests/taxonomyOrder.test.ts` — unit tests for `applyStoredOrder`.

A note on conventions discovered in the codebase:
- Reorder server actions take **plain arguments** and are called directly from the client (see `updateProductSortOrders(orderedIds)` at `actions.ts:251`), NOT `FormData`. Follow that style.
- The drag pattern already exists at `AdminDashboard.tsx:2216-2268` (state `draggingIndex`/`dragOverIndex`, handlers `handleDragStart/Over/Leave/Drop`, `GripVertical` handle, opacity-40 + dashed-border styling). Reuse it verbatim in shape.
- Missing-table degradation uses `isMissingTaxonomyTable` (`catalog.ts:60`). Extend the same idea for the new table.

---

## Task 1: Pure ordering helper + tests

**Files:**
- Modify: `src/lib/catalog.ts` (add exported helper near other helpers, ~line 113)
- Test: `tests/taxonomyOrder.test.ts`

- [ ] **Step 1: Write the failing test**

Create `tests/taxonomyOrder.test.ts`:

```ts
import assert from 'node:assert/strict';
import { applyStoredOrder } from '../src/lib/catalog';

// Stored order leads; items still present keep stored order.
assert.deepEqual(
  applyStoredOrder(['A', 'B', 'C'], ['C', 'A']),
  ['C', 'A', 'B'],
);

// Un-ordered (not in stored) items append in derived order, at the end.
assert.deepEqual(
  applyStoredOrder(['X', 'Y', 'Z'], []),
  ['X', 'Y', 'Z'],
);

// Stored names no longer present are dropped.
assert.deepEqual(
  applyStoredOrder(['A', 'B'], ['Z', 'B', 'A']),
  ['B', 'A'],
);

// Duplicates in stored order do not duplicate output.
assert.deepEqual(
  applyStoredOrder(['A', 'B'], ['A', 'A', 'B']),
  ['A', 'B'],
);

console.log('taxonomyOrder tests passed');
```

- [ ] **Step 2: Run test to verify it fails**

Run: `npx tsx tests/taxonomyOrder.test.ts`
Expected: FAIL — `applyStoredOrder` is not exported / not a function.

- [ ] **Step 3: Implement the helper**

In `src/lib/catalog.ts`, after `normalizeTerm` (~line 113), add:

```ts
/**
 * Orders `derived` so that names present in `storedOrder` come first (in stored
 * order), then any remaining derived names append in their original order.
 * Stored names no longer present are dropped; duplicates are ignored.
 */
export function applyStoredOrder(derived: string[], storedOrder: string[]): string[] {
  const derivedSet = new Set(derived);
  const seen = new Set<string>();
  const result: string[] = [];

  for (const name of storedOrder) {
    if (derivedSet.has(name) && !seen.has(name)) {
      result.push(name);
      seen.add(name);
    }
  }
  for (const name of derived) {
    if (!seen.has(name)) {
      result.push(name);
      seen.add(name);
    }
  }
  return result;
}
```

- [ ] **Step 4: Run test to verify it passes**

Run: `npx tsx tests/taxonomyOrder.test.ts`
Expected: PASS — prints `taxonomyOrder tests passed`.

- [ ] **Step 5: Commit**

```bash
git add tests/taxonomyOrder.test.ts src/lib/catalog.ts
git commit -m "feat: add applyStoredOrder taxonomy ordering helper"
```

---

## Task 2: Schema docs + ordering-aware `getCatalogTaxonomy`

**Files:**
- Modify: `docs/supabase-cms-setup.md`
- Modify: `src/lib/catalog.ts` (type at ~32, row types at ~37, `getCatalogTaxonomy` at ~263, missing-table guard at ~60)

- [ ] **Step 1: Document the schema**

In `docs/supabase-cms-setup.md`, under the "Existing Database Upgrade" SQL block (after line ~114), append:

````markdown
### Orderable taxonomy upgrade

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
````

Also update the base DDL block (~line 66) and the upgrade block (~line 100) so `catalog_taxonomy` includes `position integer not null default 999`.

- [ ] **Step 2: Extend types**

In `src/lib/catalog.ts`, change `CatalogTaxonomy` (~line 32) and the row type (~line 37):

```ts
export type CatalogTaxonomy = {
  categories: string[];
  tags: string[];
  tagOrderByCategory: Record<string, string[]>;
};

type SupabaseTaxonomyRow = {
  kind: TaxonomyKind;
  name: string;
  position: number | null;
};

type SupabaseCategoryTagOrderRow = {
  category: string;
  tag: string;
  position: number | null;
};
```

- [ ] **Step 3: Add a missing-table guard for the new table**

In `src/lib/catalog.ts`, beside `isMissingTaxonomyTable` (~line 60), add:

```ts
function isMissingCategoryTagOrderTable(error: unknown) {
  return (
    error instanceof SupabaseCatalogError &&
    error.status === 404 &&
    error.body.includes('catalog_category_tag_order')
  );
}
```

- [ ] **Step 4: Make `getCatalogTaxonomy` ordering-aware**

Replace the body of `getCatalogTaxonomy` (~line 263) with:

```ts
export async function getCatalogTaxonomy(products: Product[] = []): Promise<CatalogTaxonomy> {
  const derived = getDerivedTaxonomy(products);

  let categories = derived.categories;
  let tags = derived.tags;
  let tagOrderByCategory: Record<string, string[]> = {};

  try {
    const rows = await supabaseFetch<SupabaseTaxonomyRow[]>(
      '/catalog_taxonomy?select=kind,name,position&order=position.asc,name.asc',
      { serviceRole: true },
    );

    if (rows) {
      const storedCategories = rows.filter((row) => row.kind === 'category').map((row) => row.name);
      const storedTags = rows.filter((row) => row.kind === 'tag').map((row) => row.name);

      const allCategories = Array.from(new Set([...derived.categories, ...storedCategories]));
      const allTags = Array.from(new Set([...derived.tags, ...storedTags]));

      categories = applyStoredOrder(allCategories, storedCategories);
      tags = applyStoredOrder(allTags, storedTags);
    }
  } catch (error) {
    console.error('[catalog_taxonomy] failed to fetch taxonomy, using derived', error);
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

  return { categories, tags, tagOrderByCategory };
}
```

- [ ] **Step 5: Verify nothing else broke at type level**

Run: `npx tsc --noEmit`
Expected: PASS (no new errors). If `getDerivedTaxonomy` callers expected the old shape, none should — only `page.tsx` consumes the result and `.categories`/`.tags` still exist.

- [ ] **Step 6: Commit**

```bash
git add docs/supabase-cms-setup.md src/lib/catalog.ts
git commit -m "feat: ordering-aware getCatalogTaxonomy + schema docs"
```

---

## Task 3: Persistence write functions + rename/delete carry-over

**Files:**
- Modify: `src/lib/catalog.ts` (`renameTaxonomyTerm` ~326, `deleteTaxonomyTerm` ~366, add new functions near `updateCatalogProductSortOrders` ~552)

- [ ] **Step 1: Add `updateCategoryOrder` and `updateCategoryTagOrder`**

After `updateCatalogProductSortOrders` (~line 565), add:

```ts
export async function updateCategoryOrder(orderedNames: string[]) {
  await Promise.all(
    orderedNames.map((name, index) =>
      supabaseFetch('/catalog_taxonomy?on_conflict=kind,name', {
        method: 'POST',
        serviceRole: true,
        headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ kind: 'category', name: normalizeTerm(name), position: index }),
      }),
    ),
  );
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
```

Note: `updateCategoryOrder` upserts onto the existing `(kind, name)` conflict target, so derived-only categories get a persisted row (with their position) the first time they are reordered.

- [ ] **Step 2: Carry category position / tag-order rows on rename**

In `renameTaxonomyTerm` (~line 326), the category branch currently calls `updateProductCategories`. Update the tag-order rows too. Replace the `if (kind === 'category') { ... }` block with:

```ts
  if (kind === 'category') {
    await updateProductCategories(cleanOldName, cleanNewName);
    await renameCategoryTagOrderRows(cleanOldName, cleanNewName);
    return;
  }
```

And add this helper near `deleteTaxonomyOnly` (~line 347):

```ts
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
```

For a **tag** rename, update the tag name in order rows. In the tag branch of `renameTaxonomyTerm` (after the existing `updateProductTags(...)` call), add:

```ts
  await renameCategoryTagOrderTag(cleanOldName, cleanNewName);
```

And add the helper:

```ts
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
```

- [ ] **Step 3: Clean up order rows on delete**

In `deleteTaxonomyTerm` (~line 366), after `deleteTaxonomyOnly(kind, cleanName)`, add cleanup of order rows:

```ts
  if (kind === 'category') {
    await deleteCategoryTagOrderRows({ category: cleanName });
    await updateProductCategories(cleanName, 'Uncategorized');
    return;
  }

  await deleteCategoryTagOrderRows({ tag: cleanName });
  await updateProductTags(cleanName, (tags) =>
    tags.filter((tag) => normalizeTerm(tag).toLowerCase() !== cleanName.toLowerCase()),
  );
```

(The two `updateProduct*` calls already exist in this function — keep them; only add the `deleteCategoryTagOrderRows` calls and reorder so the existing body matches.)

Add the helper near `deleteTaxonomyOnly`:

```ts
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
```

- [ ] **Step 4: Typecheck**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 5: Commit**

```bash
git add src/lib/catalog.ts
git commit -m "feat: persist category/tag order + carry on rename/delete"
```

---

## Task 4: Server actions

**Files:**
- Modify: `src/app/admin-steermaster/actions.ts` (imports ~line 6, add actions after `updateProductSortOrders` ~line 255)

- [ ] **Step 1: Import the new lib functions**

Add to the `../../lib/catalog` import block (~line 6):

```ts
  updateCategoryOrder,
  updateCategoryTagOrder,
```

- [ ] **Step 2: Add the actions**

After `updateProductSortOrders` (~line 255), add:

```ts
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
```

- [ ] **Step 3: Typecheck**

Run: `npx tsc --noEmit`
Expected: PASS.

- [ ] **Step 4: Commit**

```bash
git add src/app/admin-steermaster/actions.ts
git commit -m "feat: reorderCategories + reorderCategoryTags server actions"
```

---

## Task 5: Admin — category drag-to-reorder

**Files:**
- Modify: `src/app/admin-steermaster/AdminDashboard.tsx` (`TaxonomyManager` ~905-1048; action imports near top ~14)

Drag is enabled only when `sortBy === 'default'` (the "Default order" view), because reordering while alpha/count-sorted is ambiguous.

- [ ] **Step 1: Import the action and icon**

Ensure `reorderCategories` is imported from `./actions` (add to the existing actions import) and `GripVertical` from `lucide-react` (already imported for product cards — confirm; if not, add it).

- [ ] **Step 2: Add drag state + handler to `TaxonomyManager`**

Inside `TaxonomyManager` (after `sortBy` state ~line 920), add:

```tsx
  const [orderedCategories, setOrderedCategories] = useState<string[]>(categories);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const canReorder = sortBy === 'default';

  useEffect(() => {
    setOrderedCategories(categories);
  }, [categories]);

  const handleCatDragStart = (e: React.DragEvent, index: number) => {
    if (!canReorder) return;
    setDraggingIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };
  const handleCatDragOver = (e: React.DragEvent, index: number) => {
    if (!canReorder) return;
    e.preventDefault();
    if (draggingIndex === null || draggingIndex === index) return;
    setDragOverIndex(index);
  };
  const handleCatDragLeave = () => setDragOverIndex(null);
  const handleCatDrop = async (e: React.DragEvent, targetIndex: number) => {
    if (!canReorder) return;
    e.preventDefault();
    if (draggingIndex === null || draggingIndex === targetIndex) {
      setDraggingIndex(null);
      setDragOverIndex(null);
      return;
    }
    const next = [...orderedCategories];
    const [moved] = next.splice(draggingIndex, 1);
    next.splice(targetIndex, 0, moved);
    const previous = orderedCategories;
    setOrderedCategories(next);
    setDraggingIndex(null);
    setDragOverIndex(null);
    try {
      await reorderCategories(next);
    } catch (error) {
      console.error('Failed to reorder categories:', error);
      setOrderedCategories(previous);
    }
  };
```

- [ ] **Step 3: Render from the ordered list when reordering**

Change the `sortedCategories` rendering source so that in default mode it uses `orderedCategories`. Update `sortedCategories` (~line 936) default case to return `orderedCategories` instead of `[...categories]`:

```tsx
      default:
        return orderedCategories;
```

(Keep the other `sortBy` cases sorting `categories` as before.)

- [ ] **Step 4: Make the category cards draggable**

At the `sortedCategories.map((category) => ...)` block (~line 1036), pass index + drag props. Change the map to `(category, index)` and wrap each `CategoryCard` so the card root carries the drag handlers. Add props to `CategoryCard`:

```tsx
          {sortedCategories.map((category, index) => (
            <CategoryCard
              key={category}
              category={category}
              allProducts={products}
              availableTags={tags}
              tagOrder={tagOrderByCategory[category] || []}
              onSetTags={onSetTags}
              onRequestDelete={(name) => setDeleteTarget({ kind: 'category', name })}
              onViewDetails={setDetailCategory}
              dragEnabled={canReorder}
              dragging={draggingIndex === index}
              dragOver={dragOverIndex === index}
              onDragStart={(e) => handleCatDragStart(e, index)}
              onDragOver={(e) => handleCatDragOver(e, index)}
              onDragLeave={handleCatDragLeave}
              onDrop={(e) => handleCatDrop(e, index)}
            />
          ))}
```

`tagOrderByCategory` must be passed into `TaxonomyManager` — add it to the component props (`tagOrderByCategory: Record<string, string[]>`) and pass it from the dashboard render where `<TaxonomyManager ... />` is used (the dashboard already has `taxonomy`; pass `taxonomy.tagOrderByCategory`).

- [ ] **Step 5: Apply drag props on the `CategoryCard` root**

In `CategoryCard` (~line 554), extend the props signature with:

```tsx
  tagOrder,
  dragEnabled,
  dragging,
  dragOver,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  category: string;
  allProducts: Product[];
  availableTags: string[];
  tagOrder: string[];
  onSetTags: (productId: string, tags: string[]) => void;
  onRequestDelete: (name: string) => void;
  onViewDetails: (category: string) => void;
  dragEnabled: boolean;
  dragging: boolean;
  dragOver: boolean;
  onDragStart: (e: React.DragEvent) => void;
  onDragOver: (e: React.DragEvent) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent) => void;
}) {
```

And on the root `<div>` (~line 572) add:

```tsx
    <div
      draggable={dragEnabled}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
      className={`w-full min-w-0 overflow-hidden rounded-[1.75rem] border border-zinc-200 bg-white shadow-[0_20px_40px_-28px_rgba(39,39,42,0.45)] transition ${
        dragging ? 'opacity-40 bg-zinc-100' : ''
      } ${dragOver ? 'border-2 border-dashed border-steer-red/40 bg-steer-red/5' : ''}`}
    >
```

Add a `GripVertical` handle next to the rename form header (~line 575), shown only when `dragEnabled`:

```tsx
          {dragEnabled && (
            <GripVertical size={16} className="shrink-0 cursor-grab active:cursor-grabbing text-zinc-400" />
          )}
```

(Place it as the first child of the header grid; widen the grid template by one `auto` column to fit it.)

- [ ] **Step 6: Inline hint when reordering is disabled**

Near the "Sort" dropdown block (~line 1014), when `sortBy !== 'default'` show:

```tsx
          {sortBy !== 'default' && (
            <p className="text-[10px] font-medium text-zinc-400">
              Switch to “Default order” to drag-reorder categories.
            </p>
          )}
```

- [ ] **Step 7: Verify in the browser**

Run: `npm run dev` then open `http://localhost:3003/admin-steermaster?tab=settings`, log in, ensure "Sort" is "Default order", drag a category card to a new position. Confirm the order persists after refresh (server action + revalidate).
Expected: card order changes and survives reload.

- [ ] **Step 8: Typecheck + commit**

Run: `npx tsc --noEmit` (Expected: PASS)

```bash
git add src/app/admin-steermaster/AdminDashboard.tsx
git commit -m "feat: drag-reorder categories in CMS settings"
```

---

## Task 6: Admin — per-category tag drag-to-reorder

**Files:**
- Modify: `src/app/admin-steermaster/AdminDashboard.tsx` (`useCategoryTaxonomy` ~513, `CategoryCard` tag list ~600-619)

- [ ] **Step 1: Order `categoryTags` by the stored per-category order**

Change `useCategoryTaxonomy` (~line 513) to accept an optional `tagOrder` and use `applyStoredOrder`. Import `applyStoredOrder` from `../../lib/catalog`. Update signature and `categoryTags`:

```tsx
function useCategoryTaxonomy(
  category: string,
  allProducts: Product[],
  onSetTags: (productId: string, tags: string[]) => void,
  tagOrder: string[] = [],
) {
  const productsInCategory = useMemo(
    () => allProducts.filter((product) => product.category === category),
    [allProducts, category],
  );

  const categoryTags = useMemo(
    () =>
      applyStoredOrder(
        Array.from(new Set(productsInCategory.flatMap((product) => product.tags))),
        tagOrder,
      ),
    [productsInCategory, tagOrder],
  );
```

(Pass `tagOrder` from `CategoryCard`: `useCategoryTaxonomy(category, allProducts, onSetTags, tagOrder)`. `CategoryDetailView` at ~674 also calls `useCategoryTaxonomy` — pass `[]` there or thread the same order; for this task pass `[]` to keep scope tight, the detail view is not the reorder surface.)

- [ ] **Step 2: Add tag drag state + handler in `CategoryCard`**

Inside `CategoryCard`, add local drag state for chips and a persist handler:

```tsx
  const [tagDragIndex, setTagDragIndex] = useState<number | null>(null);
  const [tagOverIndex, setTagOverIndex] = useState<number | null>(null);
  const [localTags, setLocalTags] = useState<string[]>(categoryTags);

  useEffect(() => {
    setLocalTags(categoryTags);
  }, [categoryTags]);

  const handleTagDrop = async (targetIndex: number) => {
    if (tagDragIndex === null || tagDragIndex === targetIndex) {
      setTagDragIndex(null);
      setTagOverIndex(null);
      return;
    }
    const next = [...localTags];
    const [moved] = next.splice(tagDragIndex, 1);
    next.splice(targetIndex, 0, moved);
    const previous = localTags;
    setLocalTags(next);
    setTagDragIndex(null);
    setTagOverIndex(null);
    try {
      await reorderCategoryTags(category, next);
    } catch (error) {
      console.error('Failed to reorder tags:', error);
      setLocalTags(previous);
    }
  };
```

Import `reorderCategoryTags` from `./actions`.

- [ ] **Step 3: Make the tag chips draggable**

Replace the `categoryTags.map(...)` chip render (~line 602) to map over `localTags` with drag props on each chip `<span>`:

```tsx
            {localTags.map((tag, index) => (
              <span
                key={tag}
                draggable
                onDragStart={(e) => { setTagDragIndex(index); e.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={(e) => { e.preventDefault(); if (tagDragIndex !== null && tagDragIndex !== index) setTagOverIndex(index); }}
                onDragLeave={() => setTagOverIndex(null)}
                onDrop={(e) => { e.preventDefault(); void handleTagDrop(index); }}
                className={`inline-flex items-center gap-1 rounded-full bg-steer-red/10 py-1 pl-2.5 pr-1 text-[10px] font-bold text-steer-red cursor-grab active:cursor-grabbing transition ${
                  tagDragIndex === index ? 'opacity-40' : ''
                } ${tagOverIndex === index ? 'ring-1 ring-steer-red/40' : ''}`}
              >
                {tag}
                <button
                  type="button"
                  onClick={() => removeTagFromCategory(tag)}
                  aria-label={`Remove ${tag} from ${category}`}
                  title={`Remove ${tag} from every product in ${category}`}
                  className="grid h-4 w-4 place-items-center rounded-full text-steer-red/70 transition hover:bg-steer-red hover:text-white"
                >
                  <X size={10} />
                </button>
              </span>
            ))}
```

- [ ] **Step 4: Verify in the browser**

Run (if not running): `npm run dev`; open the Settings tab, drag a tag chip within a category card to reorder. Reload and confirm the new order persists, and that `/collections` (Task 7) reflects it.
Expected: chip order changes and survives reload.

- [ ] **Step 5: Typecheck + commit**

Run: `npx tsc --noEmit` (Expected: PASS)

```bash
git add src/app/admin-steermaster/AdminDashboard.tsx
git commit -m "feat: drag-reorder per-category tags in CMS settings"
```

---

## Task 7: Storefront consumes the order

**Files:**
- Modify: `src/app/collections/page.tsx`
- Modify: `src/app/collections/CollectionsClient.tsx` (props ~30, `categories` memo ~137, `tags` memo ~165, remove `priorityTags` ~13)
- Modify: `src/app/collections/CollectionsFallback.tsx`

- [ ] **Step 1: Fetch + pass order in `page.tsx`**

Update `page.tsx`:

```tsx
import { getCatalogProducts, getCatalogTaxonomy } from '../../lib/catalog';

export default async function CollectionsPage() {
  const products = await getCatalogProducts();
  const taxonomy = await getCatalogTaxonomy(products);
  return (
    <Suspense fallback={<CollectionsFallback products={products} />}>
      <CollectionsClient
        products={products}
        categoryOrder={taxonomy.categories}
        tagOrderByCategory={taxonomy.tagOrderByCategory}
      />
    </Suspense>
  );
}
```

- [ ] **Step 2: Accept the new props in `CollectionsClient`**

Add to the props type (~line 30) and destructure:

```tsx
  categoryOrder?: string[];
  tagOrderByCategory?: Record<string, string[]>;
```

Default them: `categoryOrder = []`, `tagOrderByCategory = {}`.

- [ ] **Step 3: Order `categories` by `categoryOrder`**

Replace the `categories` memo (~line 137):

```tsx
  const categories = useMemo(() => {
    const derived = Array.from(new Set(products.map((product) => product.category)))
      .filter((category) => category !== 'Uncategorized');
    return ['All', ...applyStoredOrder(derived, categoryOrder)];
  }, [products, categoryOrder]);
```

Import `applyStoredOrder` from `../../lib/catalog`.

- [ ] **Step 4: Order `tags` by per-category order; remove `priorityTags`**

Delete the `priorityTags` constant (~line 13). Replace the `tags` memo (~line 165):

```tsx
  const tags = useMemo(() => {
    const filteredProducts = categoryFilter === 'All'
      ? products
      : products.filter((p) => p.category === categoryFilter);
    const existing = Array.from(new Set(filteredProducts.flatMap((product) => product.tags)));
    const order = categoryFilter === 'All' ? [] : (tagOrderByCategory[categoryFilter] || []);
    return applyStoredOrder(existing, order);
  }, [products, categoryFilter, tagOrderByCategory]);
```

(For the "All" category there is no per-category order, so tags fall back to derived order — acceptable per spec; un-ordered items at the end.)

- [ ] **Step 5: Keep `CollectionsFallback` compiling**

`CollectionsFallback` is rendered with only `products`. If it imports the same props type or shares it, give the new props defaults so it still compiles. Open `CollectionsFallback.tsx`; if it does not use category/tag order, no change is needed beyond confirming it still typechecks. If it shares `CollectionsClient`'s props type, add the optional props there too.

- [ ] **Step 6: Typecheck + build**

Run: `npx tsc --noEmit` (Expected: PASS)
Run: `npm run build` (Expected: succeeds)

- [ ] **Step 7: Verify end-to-end in the browser**

Run: `npm run dev`; in the CMS Settings tab reorder a category and a tag, then open `http://localhost:3003/collections` and confirm the category pills and (after selecting that category) the tag pills appear in the admin-defined order, with any un-ordered ones at the end.
Expected: storefront order matches admin order.

- [ ] **Step 8: Commit**

```bash
git add src/app/collections/page.tsx src/app/collections/CollectionsClient.tsx src/app/collections/CollectionsFallback.tsx
git commit -m "feat: render collections categories/tags in admin-defined order"
```

---

## Self-Review Notes

- **Spec coverage:** data layer (Tasks 1–3), server actions (Task 4), admin category drag (Task 5), admin tag drag (Task 6), storefront consumption + `priorityTags` removal (Task 7), edge cases (un-ordered at end via `applyStoredOrder`; missing-table fallback in Tasks 2–3; delete/rename carry-over in Task 3), testing (Task 1). All spec sections mapped.
- **Type consistency:** `applyStoredOrder`, `CatalogTaxonomy.tagOrderByCategory`, `updateCategoryOrder`, `updateCategoryTagOrder`, `reorderCategories`, `reorderCategoryTags` names are used consistently across tasks.
- **Manual step:** the SQL in Task 2 must be run against Supabase before the feature works end-to-end; until then, missing-table guards keep the app on derived/alphabetical order.
