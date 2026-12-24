"use client";

import { useCallback, useDeferredValue, useEffect, useMemo, useRef, useState } from 'react';
import { getProductCategories, hasProductCategory, parseProductCategories } from '../../lib/productCategories';
import { createPortal } from 'react-dom';
import type { ReactNode } from 'react';
import { useFormStatus } from 'react-dom';
import { useRouter, useSearchParams } from 'next/navigation';
import { Archive, Check, ChevronLeft, ChevronRight, Edit3, Flame, GripVertical, ImagePlus, Loader2, Plus, Save, Search, Trash2, Video, X } from 'lucide-react';
import type { Product } from '../../types';
import CustomDropdown from '../../components/CustomDropdown';
import { slugifySegment } from '../../lib/routes';
import { applyStoredOrder } from '../../lib/taxonomyOrder';
import {
  archiveProduct,
  createTaxonomy,
  logoutCms,
  publishProduct,
  removeTaxonomy,
  renameTaxonomy,
  reorderCategories,
  reorderCategoryTags,
  reorderTags,
  saveProduct,
  setCategoryImage,
  setProductCategory,
  setProductTags,
  updateProductSortOrders,
  uploadProductImage,
} from './actions';

const mediaUploadWorkerUrl =
  process.env.NEXT_PUBLIC_MEDIA_UPLOAD_WORKER_URL ||
  'https://media-uploader-r2.alphaone-formula.workers.dev';
const maxVideoUploadSize = 100 * 1024 * 1024;

function listValue(value: string[]) {
  return value.join('\n');
}

function usePersistentState(key: string, defaultValue: string) {
  const [value, setValue] = useState(defaultValue);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(key);
      if (stored) setValue(stored);
    } catch {
      // localStorage unavailable (private mode / SSR) — keep default
    }
  }, [key]);

  const update = useCallback(
    (next: string) => {
      setValue(next);
      try {
        window.localStorage.setItem(key, next);
      } catch {
        // ignore write failures
      }
    },
    [key],
  );

  return [value, update] as const;
}

const taxonomySortOptions = [
  { value: 'default', label: 'Default order' },
  { value: 'alpha-asc', label: 'Name (A - Z)' },
  { value: 'alpha-desc', label: 'Name (Z - A)' },
  { value: 'count-desc', label: 'Most products' },
  { value: 'count-asc', label: 'Fewest products' },
];

function specsValue(product?: Product) {
  return (product?.specs || [])
    .map((spec) => `${spec.label}: ${spec.value}`)
    .join('\n');
}

function Field({
  label,
  name,
  defaultValue = '',
  type = 'text',
  required = false,
  onChange,
}: {
  label: string;
  name: string;
  defaultValue?: string | number;
  type?: string;
  required?: boolean;
  onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
        {label}
      </span>
      <input
        name={name}
        type={type}
        required={required}
        defaultValue={defaultValue}
        onChange={onChange}
        className="h-11 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-950 outline-none transition focus:border-steer-red"
      />
    </label>
  );
}

function TextArea({
  label,
  name,
  defaultValue = '',
  rows = 4,
  helper,
}: {
  label: string;
  name: string;
  defaultValue?: string;
  rows?: number;
  helper?: string;
}) {
  return (
    <label className="grid gap-2">
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
        {label}
      </span>
      {helper && (
        <span className="text-xs leading-5 text-zinc-500">
          {helper}
        </span>
      )}
      <textarea
        name={name}
        rows={rows}
        defaultValue={defaultValue}
        className="rounded-xl border border-zinc-200 bg-white px-3 py-3 text-sm font-medium text-zinc-950 outline-none transition focus:border-steer-red"
      />
    </label>
  );
}

function CategoryField({ categories, defaultValue = [] }: { categories: string[]; defaultValue?: string[] }) {
  const [selected, setSelected] = useState<string[]>(defaultValue);
  const options = Array.from(new Set([...categories, ...defaultValue]));

  return (
    <fieldset className="min-w-0">
      <legend className="mb-2 text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">Categories</legend>
      <input type="hidden" name="category" value={selected.join('\n')} readOnly />
      <div className="grid grid-cols-1 gap-x-4 rounded-xl border border-zinc-200 bg-white px-3 py-1 sm:grid-cols-2 md:grid-cols-3">
        {options.map((category) => (
          <label key={category} className="flex min-h-11 cursor-pointer items-center gap-3 py-2 text-sm font-medium text-zinc-800">
            <input
              type="checkbox"
              checked={selected.includes(category)}
              onChange={(event) => setSelected((current) => event.target.checked
                ? [...current, category]
                : current.filter((name) => name !== category))}
              className="h-4 w-4 shrink-0 accent-steer-red focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-steer-red"
            />
            {category}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function CollectionTagsField({
  availableTags,
  defaultValue = [],
}: {
  availableTags: string[];
  defaultValue?: string[];
}) {
  const [selectedTags, setSelectedTags] = useState(() => Array.from(new Set(defaultValue.filter(Boolean))));
  const selectableTags = availableTags.filter((tag) => !selectedTags.includes(tag));

  const addTags = (tags: string[]) => {
    setSelectedTags((current) => {
      const next = [...current];
      tags.forEach((tag) => {
        const cleanTag = tag.trim().replace(/\s+/g, ' ');
        if (cleanTag && !next.includes(cleanTag)) {
          next.push(cleanTag);
        }
      });
      return next;
    });
  };

  const removeTag = (tag: string) => {
    setSelectedTags((current) => current.filter((item) => item !== tag));
  };

  return (
    <div className="grid gap-2">
      <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
        Category Tags
      </span>
      <textarea name="tags" value={selectedTags.join('\n')} readOnly hidden />
      <MultiQuickAssigner
        options={selectableTags.map((tag) => ({ value: tag, label: tag }))}
        onAdd={addTags}
        emptyLabel="No more existing tags"
        triggerLabel="Select tags"
        noun="tag"
      />
      {selectedTags.length > 0 ? (
        <div className="flex flex-wrap gap-2 pt-1">
          {selectedTags.map((tag) => (
            <span key={tag} className="inline-flex items-center gap-2 rounded-full bg-steer-red/10 px-3 py-1 text-xs font-bold text-steer-red">
              {tag}
              <button type="button" onClick={() => removeTag(tag)} aria-label={`Remove ${tag}`}>
                <X size={12} />
              </button>
            </span>
          ))}
        </div>
      ) : (
        <p className="text-xs text-zinc-500">
          Add tags from the existing category tag list. Manage tag names from the Catalog taxonomy settings.
        </p>
      )}
    </div>
  );
}

function TaxonomySubmitButton({ label, pendingLabel }: { label: string; pendingLabel: string }) {
  const { pending } = useFormStatus();
  const isCreate = label.toLowerCase() === 'create';

  return (
    <button
      disabled={pending}
      aria-label={pending ? pendingLabel : label}
      title={pending ? pendingLabel : label}
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-zinc-950 text-white transition hover:-translate-y-px hover:bg-steer-red active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? (
        <Loader2 size={15} className="animate-spin" />
      ) : isCreate ? (
        <Plus size={15} />
      ) : (
        <Save size={15} />
      )}
    </button>
  );
}

function TaxonomyDeleteIconButton({ onClick }: { onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label="Delete"
      title="Delete"
      className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-red-100 bg-red-50 text-red-700 transition hover:-translate-y-px hover:border-red-200 active:scale-[0.98]"
    >
      <Trash2 size={15} />
    </button>
  );
}

function ConfirmDeleteButton() {
  const { pending } = useFormStatus();

  return (
    <button
      disabled={pending}
      className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-steer-red px-5 text-sm font-semibold text-white transition hover:bg-steer-red-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60"
    >
      {pending ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
      {pending ? 'Deleting' : 'Delete'}
    </button>
  );
}

function ConfirmTaxonomyDeleteModal({
  kind,
  name,
  onClose,
}: {
  kind: 'category' | 'tag';
  name: string;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-zinc-950/45 px-4 backdrop-blur-sm">
      <button
        type="button"
        aria-label="Close confirmation"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div className="relative w-full max-w-sm rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-2xl">
        <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-red-700">
          <Trash2 size={18} />
        </div>
        <h3 className="text-lg font-semibold tracking-tight text-zinc-950">
          Delete this {kind}?
        </h3>
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          This will remove <span className="font-semibold text-zinc-800">{name}</span>
          {kind === 'category'
            ? ' from affected products. Products with no remaining categories move to Uncategorized.'
            : ' from every product that currently uses it.'}
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full border border-zinc-200 px-5 text-sm font-semibold text-zinc-700 transition hover:border-steer-red hover:text-steer-red"
          >
            Cancel
          </button>
          <form action={removeTaxonomy}>
            <input type="hidden" name="kind" value={kind} />
            <input type="hidden" name="name" value={name} />
            <ConfirmDeleteButton />
          </form>
        </div>
      </div>
    </div>
  );
}


function MultiQuickAssigner({
  options,
  onAdd,
  emptyLabel,
  triggerLabel = 'Select products',
  noun = 'product',
}: {
  options: { value: string; label: string }[];
  onAdd: (values: string[]) => void;
  emptyLabel: string;
  triggerLabel?: string;
  noun?: string;
}) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [coords, setCoords] = useState<{ left: number; top: number; width: number } | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Drop selections that are no longer available (e.g. after they were added).
  useEffect(() => {
    setSelected((current) => current.filter((value) => options.some((option) => option.value === value)));
  }, [options]);

  const hasOptions = options.length > 0;

  const updateCoords = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const margin = 8;
    const viewportWidth = window.innerWidth;
    // Prefer a roomy menu so full product names are visible, but never wider than
    // the screen. On phones this fills almost the entire width.
    const width = Math.min(Math.max(rect.width, 420), viewportWidth - margin * 2);
    let left = rect.left;
    if (left + width > viewportWidth - margin) left = viewportWidth - margin - width;
    if (left < margin) left = margin;

    const menuHeight = Math.min(300, options.length * 40 + 88);
    const spaceBelow = window.innerHeight - rect.bottom;
    const flipUp = spaceBelow < menuHeight + 12 && rect.top > spaceBelow;
    const top = flipUp ? Math.max(8, rect.top - 6 - menuHeight) : rect.bottom + 6;
    setCoords({ left, top, width });
  }, [options.length]);

  useEffect(() => {
    if (!open) return;

    updateCoords();

    const closeOnOutsideClick = (event: MouseEvent) => {
      const target = event.target as Node;
      if (rootRef.current?.contains(target) || menuRef.current?.contains(target)) return;
      setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };

    document.addEventListener('mousedown', closeOnOutsideClick);
    document.addEventListener('keydown', closeOnEscape);
    window.addEventListener('scroll', updateCoords, true);
    window.addEventListener('resize', updateCoords);

    return () => {
      document.removeEventListener('mousedown', closeOnOutsideClick);
      document.removeEventListener('keydown', closeOnEscape);
      window.removeEventListener('scroll', updateCoords, true);
      window.removeEventListener('resize', updateCoords);
    };
  }, [open, updateCoords]);

  const toggle = (value: string) => {
    setSelected((current) =>
      current.includes(value) ? current.filter((entry) => entry !== value) : [...current, value],
    );
  };

  const commit = () => {
    if (selected.length === 0) return;
    onAdd(selected);
    setSelected([]);
    setOpen(false);
  };

  const triggerText =
    selected.length > 0
      ? `${selected.length} selected`
      : hasOptions
        ? triggerLabel
        : emptyLabel;

  return (
    <div ref={rootRef} className="grid grid-cols-[1fr_auto] gap-2">
      <button
        ref={triggerRef}
        type="button"
        disabled={!hasOptions}
        aria-expanded={open}
        aria-label={triggerLabel}
        onClick={() => setOpen((current) => !current)}
        className="flex h-11 w-full items-center rounded-xl border border-zinc-200 bg-white px-3 text-left text-xs font-semibold text-zinc-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-steer-red transition hover:border-steer-red disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span className="truncate">{triggerText}</span>
      </button>
      <button
        type="button"
        onClick={commit}
        disabled={selected.length === 0}
        className="inline-flex items-center gap-1 rounded-xl bg-zinc-950 px-3 text-xs font-semibold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
      >
        <Plus size={12} />
        Add{selected.length > 0 ? ` ${selected.length}` : ''}
      </button>

      {open && mounted && coords &&
        createPortal(
          <div
            ref={menuRef}
            style={{ position: 'fixed', left: coords.left, top: coords.top, width: coords.width }}
            className="z-[120] flex max-h-[300px] flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white p-1 shadow-2xl shadow-zinc-950/10"
          >
            <div className="flex items-center justify-between gap-2 px-2 py-1.5">
              <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                {selected.length} selected
              </span>
              {selected.length > 0 && (
                <button
                  type="button"
                  onClick={() => setSelected([])}
                  className="text-[10px] font-semibold text-zinc-400 transition hover:text-steer-red"
                >
                  Clear
                </button>
              )}
            </div>
            <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain" data-lenis-prevent>
              {options.map((option) => {
                const checked = selected.includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    aria-pressed={checked}
                    onClick={() => toggle(option.value)}
                    className={`flex min-h-11 w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-semibold transition ${
                      checked ? 'bg-steer-red/10 text-steer-red' : 'text-zinc-600 hover:bg-zinc-50'
                    }`}
                  >
                    <span
                      className={`grid h-4 w-4 shrink-0 place-items-center rounded border ${
                        checked ? 'border-steer-red bg-steer-red text-white' : 'border-zinc-300 bg-white'
                      }`}
                    >
                      {checked && <Check size={11} />}
                    </span>
                    <span className="min-w-0 flex-1 truncate">{option.label}</span>
                  </button>
                );
              })}
            </div>
            <div className="border-t border-zinc-100 p-1">
              <button
                type="button"
                onClick={commit}
                disabled={selected.length === 0}
                className="w-full rounded-xl bg-zinc-950 px-3 py-2 text-xs font-semibold text-white transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50"
              >
                Add {selected.length > 0 ? `${selected.length} ` : ''}
                {selected.length === 1 ? noun : noun === 'category' ? 'categories' : `${noun}s`}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function useCategoryTaxonomy(
  category: string,
  allProducts: Product[],
  onSetTags: (productId: string, tags: string[]) => void,
  tagOrder: string[] = [],
) {
  const productsInCategory = useMemo(
    () => allProducts.filter((product) => hasProductCategory(product, category)),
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

  const unassignedProducts = useMemo(
    () => allProducts.filter((product) => !hasProductCategory(product, category)),
    [allProducts, category],
  );

  // Tags are managed at the category level, but persisted per-product: adding a
  // tag applies it to every product in the category, removing strips it from all.
  const addTagToCategory = (tag: string) => {
    productsInCategory.forEach((product) => {
      if (!product.tags.includes(tag)) {
        onSetTags(product.id, [...product.tags, tag]);
      }
    });
  };

  const removeTagFromCategory = (tag: string) => {
    productsInCategory.forEach((product) => {
      if (product.tags.includes(tag)) {
        onSetTags(product.id, product.tags.filter((entry) => entry !== tag));
      }
    });
  };

  return { productsInCategory, categoryTags, unassignedProducts, addTagToCategory, removeTagFromCategory };
}

/**
 * Home page cover image for one category. The stored image wins; when none is
 * set the card previews the same fallback the storefront uses (a hot-selling
 * product in the category, else its first product) so the admin sees exactly
 * what visitors get.
 */
function CategoryCoverImage({
  category,
  storedImage,
  productsInCategory,
}: {
  category: string;
  storedImage: string;
  productsInCategory: Product[];
}) {
  const [image, setImage] = useState(storedImage);
  const [picking, setPicking] = useState(false);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setImage(storedImage);
  }, [storedImage]);

  const fallbackImage = useMemo(() => {
    const hero =
      productsInCategory.find((product) => product.hotSelling) ?? productsInCategory[0];
    return hero?.image || '';
  }, [productsInCategory]);

  const productImages = useMemo(
    () => Array.from(new Set(productsInCategory.flatMap((product) => product.images).filter(Boolean))),
    [productsInCategory],
  );

  const preview = image || fallbackImage;

  const persist = async (nextImage: string) => {
    const previous = image;
    setImage(nextImage);
    setSaving(true);
    setError('');
    try {
      await setCategoryImage(category, nextImage);
    } catch (err) {
      console.error('Failed to save category cover image:', err);
      setImage(previous);
      setError(err instanceof Error ? err.message : 'Could not save the cover image.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpload = async (file: File) => {
    if (!file.type.startsWith('image/')) {
      setError('Only image files are allowed.');
      return;
    }
    setUploading(true);
    setError('');
    try {
      const body = new FormData();
      body.append('file', file);
      body.append('compress', 'false');
      const response = await fetch(`${mediaUploadWorkerUrl.replace(/\/$/, '')}/upload`, {
        method: 'POST',
        body,
      });
      const result = (await response.json()) as { success?: boolean; url?: string; error?: string };
      if (!response.ok || !result.success || !result.url) {
        throw new Error(result.error || `Upload failed (${response.status})`);
      }
      await persist(result.url);
    } catch (err) {
      console.error('Category cover upload failed:', err);
      setError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const busy = saving || uploading;

  return (
    <div className="mt-4 rounded-2xl border border-zinc-200 bg-zinc-50/60 p-3">
      <span className="mb-2 block text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
        Home page cover
      </span>
      <div className="flex items-start gap-3">
        <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-zinc-200 bg-white">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt={`${category} cover`} className="h-full w-full object-cover" />
          ) : (
            <div className="grid h-full w-full place-items-center text-zinc-300">
              <ImagePlus size={18} />
            </div>
          )}
          {busy && (
            <div className="absolute inset-0 grid place-items-center bg-white/70">
              <Loader2 size={16} className="animate-spin text-steer-red" />
            </div>
          )}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap gap-1.5">
            <label
              className={`inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-[11px] font-semibold text-zinc-700 transition hover:border-steer-red hover:text-steer-red ${
                busy ? 'pointer-events-none opacity-50' : ''
              }`}
            >
              <ImagePlus size={12} />
              {uploading ? 'Uploading' : 'Upload'}
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                disabled={busy}
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleUpload(file);
                }}
              />
            </label>
            <button
              type="button"
              disabled={busy || productImages.length === 0}
              onClick={() => setPicking(true)}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-[11px] font-semibold text-zinc-700 transition hover:border-steer-red hover:text-steer-red disabled:opacity-40 disabled:hover:border-zinc-200 disabled:hover:text-zinc-700"
            >
              <Search size={12} />
              Choose from products
            </button>
            {image && (
              <button
                type="button"
                disabled={busy}
                onClick={() => void persist('')}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-2.5 text-[11px] font-semibold text-zinc-500 transition hover:border-red-300 hover:text-red-600 disabled:opacity-40"
              >
                <X size={12} />
                Reset
              </button>
            )}
          </div>
          <p className="mt-1.5 text-[10px] font-medium leading-4 text-zinc-400">
            {image
              ? 'Custom cover — shown on the home page category card.'
              : preview
                ? 'Auto: using a product image from this category.'
                : 'No image yet — this category will not show a home page card.'}
          </p>
          {error && <p className="mt-1 text-[10px] font-semibold text-red-600">{error}</p>}
        </div>
      </div>

      {picking &&
        createPortal(
          <div className="fixed inset-0 z-[90] flex items-center justify-center bg-zinc-950/45 px-4 backdrop-blur-sm">
            <button
              type="button"
              aria-label="Close image picker"
              className="absolute inset-0 cursor-default"
              onClick={() => setPicking(false)}
            />
            <div className="relative flex max-h-[80vh] w-full max-w-2xl flex-col rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-2xl">
              <h3 className="text-lg font-semibold tracking-tight text-zinc-950">
                Cover image for {category}
              </h3>
              <p className="mt-1 text-sm text-zinc-500">
                Pick any image from the products in this category.
              </p>
              <div className="mt-4 grid grid-cols-3 gap-3 overflow-y-auto sm:grid-cols-4">
                {productImages.map((url) => (
                  <button
                    key={url}
                    type="button"
                    onClick={() => {
                      setPicking(false);
                      void persist(url);
                    }}
                    className={`relative aspect-square overflow-hidden rounded-xl border-2 transition ${
                      url === image ? 'border-steer-red' : 'border-transparent hover:border-steer-red/50'
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={url} alt="" className="h-full w-full object-cover" />
                    {url === image && (
                      <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-full bg-steer-red text-white">
                        <Check size={12} />
                      </span>
                    )}
                  </button>
                ))}
              </div>
              <div className="mt-5 flex justify-end">
                <button
                  type="button"
                  onClick={() => setPicking(false)}
                  className="h-11 rounded-full border border-zinc-200 px-5 text-sm font-semibold text-zinc-700 transition hover:border-steer-red hover:text-steer-red"
                >
                  Close
                </button>
              </div>
            </div>
          </div>,
          document.body,
        )}
    </div>
  );
}

function CategoryCard({
  category,
  coverImage,
  allProducts,
  availableTags,
  tagOrder,
  onSetTags,
  onRequestDelete,
  onViewDetails,
  dragEnabled,
  dragging,
  dragOver,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  category: string;
  coverImage: string;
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
  const { productsInCategory, categoryTags, addTagToCategory, removeTagFromCategory } =
    useCategoryTaxonomy(category, allProducts, onSetTags, tagOrder);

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

  return (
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
      <div className="border-b border-zinc-100 bg-zinc-50/80 px-4 py-3">
        <div className="grid min-w-0 grid-cols-[minmax(0,1fr)_2.5rem_2.5rem] items-center gap-2">
          <form action={renameTaxonomy} className="contents">
            <input type="hidden" name="kind" value="category" />
            <input type="hidden" name="oldName" value={category} />
            <input
              name="newName"
              defaultValue={category}
              required
              className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-semibold text-zinc-950 outline-none transition focus:border-steer-red"
            />
            <TaxonomySubmitButton label="Update" pendingLabel="Updating" />
          </form>
          <TaxonomyDeleteIconButton onClick={() => onRequestDelete(category)} />
        </div>
        <div className="mt-2 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
          {dragEnabled && (
            <GripVertical size={14} className="shrink-0 cursor-grab active:cursor-grabbing text-zinc-400" />
          )}
          <span>{productsInCategory.length} product{productsInCategory.length === 1 ? '' : 's'}</span>
          <span className="h-3 w-px bg-zinc-200" />
          <span>{categoryTags.length} tag{categoryTags.length === 1 ? '' : 's'}</span>
        </div>
      </div>

      <div className="p-4">
        <span className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
          Category tags
        </span>
        {localTags.length ? (
          <div className="flex flex-wrap gap-1.5">
            {localTags.map((tag, index) => (
              <span
                key={tag}
                draggable
                onDragStart={(e) => { e.stopPropagation(); setTagDragIndex(index); e.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={(e) => { e.preventDefault(); e.stopPropagation(); if (tagDragIndex !== null && tagDragIndex !== index) setTagOverIndex(index); }}
                onDragLeave={(e) => { e.stopPropagation(); setTagOverIndex(null); }}
                onDrop={(e) => { e.preventDefault(); e.stopPropagation(); void handleTagDrop(index); }}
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
          </div>
        ) : (
          <p className="text-xs text-zinc-400">No tags in this category yet.</p>
        )}

        <div className="mt-3">
          <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
            Add tag to category
          </span>
          <MultiQuickAssigner
            options={
              productsInCategory.length === 0
                ? []
                : availableTags
                    .filter((tag) => !categoryTags.includes(tag))
                    .map((tag) => ({ value: tag, label: tag }))
            }
            onAdd={(tags) => {
              tags.forEach(addTagToCategory);
            }}
            emptyLabel={productsInCategory.length === 0 ? 'Add a product first' : 'All tags added'}
            triggerLabel="Select tags"
            noun="tag"
          />
        </div>

        <CategoryCoverImage
          category={category}
          storedImage={coverImage}
          productsInCategory={productsInCategory}
        />

        <button
          type="button"
          onClick={() => onViewDetails(category)}
          className="mt-4 flex w-full items-center justify-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-xs font-semibold text-zinc-700 transition hover:border-steer-red hover:text-steer-red"
        >
          View details &amp; manage tags
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}

function CategoryDetailView({
  category,
  allProducts,
  availableTags,
  tagOrder,
  onSetCategory,
  onSetTags,
  onBack,
}: {
  category: string;
  allProducts: Product[];
  availableTags: string[];
  tagOrder: string[];
  onSetCategory: (productId: string, category: string) => void;
  onSetTags: (productId: string, tags: string[]) => void;
  onBack: () => void;
}) {
  const { productsInCategory, categoryTags, unassignedProducts, addTagToCategory } =
    useCategoryTaxonomy(category, allProducts, onSetTags, tagOrder);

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

  return (
    <div className="w-full min-w-0 overflow-hidden rounded-[2rem] border border-zinc-200 bg-white shadow-[0_24px_60px_-40px_rgba(39,39,42,0.65)]">
      <div className="flex items-center justify-between gap-3 border-b border-zinc-100 bg-zinc-50/80 px-4 py-4 md:px-5">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to categories"
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-600 transition hover:border-steer-red hover:text-steer-red"
          >
            <ChevronLeft size={16} />
          </button>
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-steer-red">Category details</p>
            <h3 className="truncate text-lg font-semibold tracking-tight text-zinc-950">{category}</h3>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-3 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
          <span>{productsInCategory.length} product{productsInCategory.length === 1 ? '' : 's'}</span>
          <span className="h-3 w-px bg-zinc-200" />
          <span>{categoryTags.length} tag{categoryTags.length === 1 ? '' : 's'}</span>
        </div>
      </div>

      <div className="p-4 md:p-5">
        <p className="mb-3 text-xs leading-5 text-zinc-500">
          Manage which products carry each tag in{' '}
          <span className="font-semibold text-zinc-700">{category}</span>. Use the controls under a tag to add or remove its products.
        </p>

        {productsInCategory.length === 0 ? (
          <p className="rounded-2xl border border-dashed border-zinc-200 bg-zinc-50 px-3 py-6 text-center text-xs text-zinc-400">
            No products in this category yet. Add one below to start tagging.
          </p>
        ) : (
          <div className="grid gap-2">
            {localTags.map((tag, index) => {
              const tagged = productsInCategory.filter((product) => product.tags.includes(tag));
              const addable = productsInCategory.filter((product) => !product.tags.includes(tag));
              return (
                <div
                  key={tag}
                  draggable
                  onDragStart={(e) => { setTagDragIndex(index); e.dataTransfer.effectAllowed = 'move'; }}
                  onDragOver={(e) => { e.preventDefault(); if (tagDragIndex !== null && tagDragIndex !== index) setTagOverIndex(index); }}
                  onDragLeave={() => setTagOverIndex(null)}
                  onDrop={(e) => { e.preventDefault(); void handleTagDrop(index); }}
                  className={`rounded-2xl border bg-zinc-50 px-3 py-2.5 transition ${
                    tagDragIndex === index ? 'opacity-40' : ''
                  } ${tagOverIndex === index ? 'border-steer-red/40 border-dashed bg-steer-red/5' : 'border-zinc-100'}`}
                >
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5">
                      <GripVertical size={14} className="shrink-0 cursor-grab active:cursor-grabbing text-zinc-400" />
                      <span className="rounded-full bg-steer-red/10 px-2.5 py-0.5 text-[10px] font-bold text-steer-red">
                        {tag}
                      </span>
                      <span className="text-[10px] font-bold text-zinc-400">
                        {tagged.length} product{tagged.length === 1 ? '' : 's'}
                      </span>
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {tagged.map((product) => (
                      <span
                        key={product.id}
                        className="inline-flex max-w-full items-center gap-1 rounded-full border border-zinc-200 bg-white py-1 pl-2.5 pr-1 text-[10px] font-semibold text-zinc-600"
                        title={product.name}
                      >
                        <span className="max-w-[150px] truncate">{product.name}</span>
                        <button
                          type="button"
                          onClick={() => onSetTags(product.id, product.tags.filter((entry) => entry !== tag))}
                          aria-label={`Remove ${tag} from ${product.name}`}
                          title={`Remove ${tag} from ${product.name}`}
                          className="grid h-4 w-4 place-items-center rounded-full text-zinc-400 transition hover:bg-red-50 hover:text-steer-red"
                        >
                          <X size={10} />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="mt-1.5">
                    <MultiQuickAssigner
                      options={addable.map((product) => ({ value: product.id, label: product.name }))}
                      onAdd={(productIds) => {
                        productIds.forEach((productId) => {
                          const product = productsInCategory.find((entry) => entry.id === productId);
                          if (product) onSetTags(productId, [...product.tags, tag]);
                        });
                      }}
                      emptyLabel="All products tagged"
                      triggerLabel="Add products to tag"
                    />
                  </div>
                </div>
              );
            })}

            {(() => {
              const untagged = productsInCategory.filter((product) => product.tags.length === 0);
              if (untagged.length === 0) return null;
              return (
                <div className="rounded-2xl border border-dashed border-zinc-200 bg-white px-3 py-2.5">
                  <div className="mb-1.5 flex items-center justify-between gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
                      No tags yet
                    </span>
                    <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-bold text-zinc-500">
                      {untagged.length} product{untagged.length === 1 ? '' : 's'}
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {untagged.map((product) => (
                      <span
                        key={product.id}
                        className="inline-flex max-w-full items-center gap-1 rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-[10px] font-semibold text-zinc-500"
                        title={product.name}
                      >
                        <span className="max-w-[160px] truncate">{product.name}</span>
                      </span>
                    ))}
                  </div>
                </div>
              );
            })()}
          </div>
        )}

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div>
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
              Add tag to category
            </span>
            <MultiQuickAssigner
              options={
                productsInCategory.length === 0
                  ? []
                  : availableTags
                      .filter((tag) => !categoryTags.includes(tag))
                      .map((tag) => ({ value: tag, label: tag }))
              }
              onAdd={(tags) => {
                tags.forEach(addTagToCategory);
              }}
              emptyLabel={productsInCategory.length === 0 ? 'Add a product first' : 'All tags added'}
              triggerLabel="Select tags"
              noun="tag"
            />
          </div>
          <div>
            <span className="mb-1 block text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
              Add product to category
            </span>
            <MultiQuickAssigner
              options={unassignedProducts.map((product) => ({ value: product.id, label: product.name }))}
              onAdd={(productIds) => productIds.forEach((productId) => {
                const product = allProducts.find((item) => item.id === productId);
                onSetCategory(productId, [...(product ? getProductCategories(product).filter((name) => name !== 'Uncategorized') : []), category].join('\n'));
              })}
              emptyLabel="All products assigned"
              triggerLabel="Select products"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

function TagLibrary({
  tags,
  onRequestDelete,
}: {
  tags: string[];
  onRequestDelete: (name: string) => void;
}) {
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  const [localTags, setLocalTags] = useState<string[]>(tags);

  useEffect(() => {
    setLocalTags(tags);
  }, [tags]);

  const handleDrop = async (targetIndex: number) => {
    if (dragIndex === null || dragIndex === targetIndex) {
      setDragIndex(null);
      setOverIndex(null);
      return;
    }
    const next = [...localTags];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(targetIndex, 0, moved);
    const previous = localTags;
    setLocalTags(next);
    setDragIndex(null);
    setOverIndex(null);
    try {
      await reorderTags(next);
    } catch (error) {
      console.error('Failed to reorder tags:', error);
      setLocalTags(previous);
    }
  };

  return (
    <div className="mt-6 w-full min-w-0 overflow-hidden rounded-[1.75rem] border border-zinc-200 bg-white shadow-[0_20px_40px_-28px_rgba(39,39,42,0.45)]">
      <div className="border-b border-zinc-100 bg-zinc-50/80 px-4 py-4">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold tracking-tight text-zinc-950">Category tag library</h3>
          <span className="rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-500">
            {tags.length} tag{tags.length === 1 ? '' : 's'}
          </span>
        </div>
        <p className="mt-1 text-xs leading-5 text-zinc-500">
          Create, rename, or delete tag names here. Assign them to products from each category above so they appear under the right category.
        </p>
      </div>

      <div className="p-4">
        <form action={createTaxonomy} className="grid min-w-0 gap-2 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50 p-3 sm:grid-cols-[1fr_auto]">
          <input type="hidden" name="kind" value="tag" />
          <label className="grid gap-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">
              Add tag
            </span>
            <input
              name="name"
              placeholder="Carbon Fibre"
              required
              className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-950 outline-none transition focus:border-steer-red"
            />
          </label>
          <div className="flex items-end">
            <TaxonomySubmitButton label="Create" pendingLabel="Creating" />
          </div>
        </form>

        {tags.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-zinc-100 bg-zinc-50 px-4 py-8 text-center">
            <p className="text-sm font-semibold text-zinc-800">No tags yet.</p>
            <p className="mt-1 text-xs text-zinc-500">Create one above, then assign it to products in a category.</p>
          </div>
        ) : (
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {localTags.map((tag, index) => (
              <div
                key={tag}
                draggable
                onDragStart={(e) => { setDragIndex(index); e.dataTransfer.effectAllowed = 'move'; }}
                onDragOver={(e) => { e.preventDefault(); if (dragIndex !== null && dragIndex !== index) setOverIndex(index); }}
                onDragLeave={() => setOverIndex(null)}
                onDrop={(e) => { e.preventDefault(); void handleDrop(index); }}
                className={`grid min-w-0 grid-cols-[auto_minmax(0,1fr)_2.5rem_2.5rem] items-center gap-2 rounded-xl transition ${
                  dragIndex === index ? 'opacity-40' : ''
                } ${overIndex === index ? 'ring-1 ring-steer-red/40' : ''}`}
              >
                <GripVertical size={16} className="shrink-0 cursor-grab active:cursor-grabbing text-zinc-400" />
                <form action={renameTaxonomy} className="contents">
                  <input type="hidden" name="kind" value="tag" />
                  <input type="hidden" name="oldName" value={tag} />
                  <input
                    name="newName"
                    defaultValue={tag}
                    required
                    className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-950 outline-none transition focus:border-steer-red"
                  />
                  <TaxonomySubmitButton label="Update" pendingLabel="Updating" />
                </form>
                <TaxonomyDeleteIconButton onClick={() => onRequestDelete(tag)} />
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function TaxonomyManager({
  categories,
  tags,
  tagOrderByCategory,
  categoryImages,
  products,
  onSetCategory,
  onSetTags,
}: {
  categories: string[];
  tags: string[];
  tagOrderByCategory: Record<string, string[]>;
  categoryImages: Record<string, string>;
  products: Product[];
  onSetCategory: (productId: string, category: string) => void;
  onSetTags: (productId: string, tags: string[]) => void;
}) {
  const [deleteTarget, setDeleteTarget] = useState<{ kind: 'category' | 'tag'; name: string } | null>(null);
  const [detailCategory, setDetailCategory] = useState<string | null>(null);
  const [sortBy, setSortBy] = usePersistentState('cms-taxonomy-sort-category', 'default');
  const [orderedCategories, setOrderedCategories] = useState<string[]>(categories);
  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const canReorder = sortBy === 'default';

  // Leave the detail view if its category was renamed or deleted underneath it.
  useEffect(() => {
    if (detailCategory && !categories.includes(detailCategory)) {
      setDetailCategory(null);
    }
  }, [categories, detailCategory]);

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

  const productCountByCategory = useMemo(() => {
    return categories.reduce<Record<string, number>>((acc, category) => {
      acc[category] = products.filter((product) => hasProductCategory(product, category)).length;
      return acc;
    }, {});
  }, [categories, products]);

  const sortedCategories = useMemo(() => {
    const list = [...categories];
    const count = (category: string) => productCountByCategory[category] || 0;
    switch (sortBy) {
      case 'alpha-asc':
        return list.sort((a, b) => a.localeCompare(b));
      case 'alpha-desc':
        return list.sort((a, b) => b.localeCompare(a));
      case 'count-desc':
        return list.sort((a, b) => count(b) - count(a) || a.localeCompare(b));
      case 'count-asc':
        return list.sort((a, b) => count(a) - count(b) || a.localeCompare(b));
      default:
        return orderedCategories;
    }
  }, [categories, orderedCategories, sortBy, productCountByCategory]);

  if (detailCategory && categories.includes(detailCategory)) {
    return (
      <section className="w-full min-w-0 max-w-full overflow-hidden rounded-[2rem] border border-zinc-200 bg-[#fbfaf7] p-4 shadow-[0_24px_60px_-40px_rgba(39,39,42,0.65)] md:p-6">
        <CategoryDetailView
          category={detailCategory}
          allProducts={products}
          availableTags={tags}
          tagOrder={tagOrderByCategory[detailCategory] || []}
          onSetCategory={onSetCategory}
          onSetTags={onSetTags}
          onBack={() => setDetailCategory(null)}
        />
      </section>
    );
  }

  return (
    <section className="w-full min-w-0 max-w-full overflow-hidden rounded-[2rem] border border-zinc-200 bg-[#fbfaf7] p-4 shadow-[0_24px_60px_-40px_rgba(39,39,42,0.65)] md:p-6">
      <div className="mb-6 grid min-w-0 gap-4 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.24em] text-steer-red">
            Settings
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-zinc-950">
            Catalog taxonomy
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
            Manage categories and the tags grouped under each one. A category only surfaces the tags its products actually use, so storefront filters never return an empty result.
          </p>
        </div>
        <div className="rounded-2xl border border-zinc-200 bg-white p-4">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <p className="text-2xl font-semibold tracking-tight text-zinc-950">{categories.length}</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">Categories</p>
            </div>
            <div>
              <p className="text-2xl font-semibold tracking-tight text-zinc-950">{tags.length}</p>
              <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">Tags</p>
            </div>
          </div>
        </div>
      </div>

      <div className="mb-5 grid min-w-0 gap-3 rounded-[1.75rem] border border-zinc-200 bg-white p-4 shadow-[0_20px_40px_-28px_rgba(39,39,42,0.45)] sm:grid-cols-[1fr_auto] sm:items-end">
        <form action={createTaxonomy} className="grid min-w-0 gap-2 sm:grid-cols-[1fr_auto]">
          <input type="hidden" name="kind" value="category" />
          <label className="grid gap-1">
            <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-zinc-400">
              Add category
            </span>
            <input
              name="name"
              placeholder="Series Steering"
              required
              className="h-10 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-950 outline-none transition focus:border-steer-red"
            />
          </label>
          <div className="flex items-end">
            <TaxonomySubmitButton label="Create" pendingLabel="Creating" />
          </div>
        </form>
        {categories.length > 1 && (
          <div className="grid grid-cols-[auto_1fr] items-center gap-2 sm:w-56">
            <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-zinc-400">
              Sort
            </span>
            <CustomDropdown
              value={sortBy}
              onChange={setSortBy}
              options={taxonomySortOptions}
              buttonClassName="h-10 rounded-xl text-zinc-950"
            />
            {sortBy !== 'default' && (
              <p className="col-span-2 text-[10px] font-medium text-zinc-400">
                Switch to “Default order” to drag-reorder categories.
              </p>
            )}
          </div>
        )}
      </div>

      {categories.length === 0 ? (
        <div className="rounded-[1.75rem] border border-zinc-200 bg-white px-6 py-16 text-center">
          <p className="text-sm font-semibold text-zinc-700">No categories yet.</p>
          <p className="mt-2 text-sm text-zinc-500">Create one above to start grouping products and tags.</p>
        </div>
      ) : (
        <div className="grid min-w-0 gap-4 xl:grid-cols-2">
          {sortedCategories.map((category, index) => (
            <CategoryCard
              key={category}
              category={category}
              coverImage={categoryImages[category] || ''}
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
        </div>
      )}

      <TagLibrary tags={tags} onRequestDelete={(name) => setDeleteTarget({ kind: 'tag', name })} />

      {deleteTarget && (
        <ConfirmTaxonomyDeleteModal
          kind={deleteTarget.kind}
          name={deleteTarget.name}
          onClose={() => setDeleteTarget(null)}
        />
      )}
    </section>
  );
}

function AdminTabs({
  activeTab,
  onChange,
}: {
  activeTab: 'items' | 'settings';
  onChange: (tab: 'items' | 'settings') => void;
}) {
  return (
    <div className="mb-5 grid w-full min-w-0 grid-cols-2 rounded-2xl border border-zinc-200 bg-white p-1 shadow-[0_18px_45px_-35px_rgba(39,39,42,0.55)] sm:inline-grid sm:w-auto">
      {[
        { value: 'items' as const, label: 'Items' },
        { value: 'settings' as const, label: 'Settings' },
      ].map((tab) => (
        <button
          key={tab.value}
          type="button"
          onClick={() => onChange(tab.value)}
          className={`rounded-xl px-5 py-2.5 text-sm font-semibold transition active:scale-[0.98] ${
            activeTab === tab.value
              ? 'bg-zinc-950 text-white shadow-sm'
              : 'text-zinc-500 hover:text-steer-red'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  );
}

function AdminToast({
  tone,
  title,
  message,
  onClose,
}: {
  tone: 'success' | 'error';
  title: string;
  message: string;
  onClose: () => void;
}) {
  const isError = tone === 'error';

  useEffect(() => {
    const timer = setTimeout(onClose, 3000);
    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div className="fixed right-4 top-4 z-[100] w-[calc(100vw-2rem)] max-w-sm animate-[fadeIn_180ms_ease-out] rounded-3xl border border-zinc-200 bg-white p-4 shadow-[0_24px_70px_-35px_rgba(24,24,27,0.7)] sm:right-6 sm:top-6">
      <div className="flex gap-3">
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
          isError ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
        }`}>
          {isError ? <X size={17} /> : <Check size={17} />}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-sm font-semibold text-zinc-950">{title}</p>
          <p className="mt-1 text-sm leading-5 text-zinc-500">{message}</p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close notification"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-100 hover:text-zinc-700"
        >
          <X size={15} />
        </button>
      </div>
    </div>
  );
}

function SaveProductButton() {
  const { pending } = useFormStatus();

  return (
    <button
      disabled={pending}
      className="inline-flex items-center justify-center gap-2 rounded-full bg-steer-red px-6 py-2 text-sm font-semibold text-white transition hover:bg-steer-red-hover active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {pending && <Loader2 size={15} className="animate-spin" />}
      {pending ? 'Saving' : 'Save product'}
    </button>
  );
}

function ProductStatusSubmitButton({ action }: { action: 'archive' | 'publish' }) {
  const { pending } = useFormStatus();
  const isPublish = action === 'publish';

  return (
    <button
      disabled={pending}
      className={`inline-flex h-11 items-center justify-center gap-2 rounded-full px-5 text-sm font-semibold transition active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-60 ${
        isPublish
          ? 'bg-zinc-950 text-white hover:bg-steer-red'
          : 'bg-steer-red text-white hover:bg-steer-red-hover'
      }`}
    >
      {pending ? (
        <Loader2 size={15} className="animate-spin" />
      ) : isPublish ? (
        <Check size={15} />
      ) : (
        <Archive size={15} />
      )}
      {pending ? (isPublish ? 'Publishing' : 'Archiving') : (isPublish ? 'Publish' : 'Archive')}
    </button>
  );
}

function ProductIconButton({
  label,
  icon,
  onClick,
  tone = 'neutral',
}: {
  label: string;
  icon: ReactNode;
  onClick: () => void;
  tone?: 'neutral' | 'danger' | 'success';
}) {
  const toneClass =
    tone === 'danger'
      ? 'border-red-100 bg-red-50 text-red-700 hover:border-red-200'
      : tone === 'success'
        ? 'border-emerald-100 bg-emerald-50 text-emerald-700 hover:border-emerald-200'
        : 'border-zinc-200 bg-white text-zinc-700 hover:border-steer-red hover:text-steer-red';

  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      title={label}
      className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border transition active:scale-[0.98] ${toneClass}`}
    >
      {icon}
    </button>
  );
}

function ConfirmProductStatusModal({
  product,
  action,
  onClose,
}: {
  product: Product;
  action: 'archive' | 'publish';
  onClose: () => void;
}) {
  const isPublish = action === 'publish';

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-zinc-950/45 px-4 backdrop-blur-sm">
      <button
        type="button"
        aria-label="Close confirmation"
        className="absolute inset-0 cursor-default"
        onClick={onClose}
      />
      <div className="relative w-full max-w-sm rounded-[1.75rem] border border-zinc-200 bg-white p-5 shadow-2xl">
        <div className={`mb-4 flex h-11 w-11 items-center justify-center rounded-2xl ${
          isPublish ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
        }`}>
          {isPublish ? <Check size={18} /> : <Archive size={18} />}
        </div>
        <h3 className="text-lg font-semibold tracking-tight text-zinc-950">
          {isPublish ? 'Publish this product?' : 'Archive this product?'}
        </h3>
        <p className="mt-2 text-sm leading-6 text-zinc-500">
          {isPublish ? (
            <>
              This will make <span className="font-semibold text-zinc-800">{product.name}</span> visible in the public catalog again.
            </>
          ) : (
            <>
              This will hide <span className="font-semibold text-zinc-800">{product.name}</span> from the public catalog without deleting it.
            </>
          )}
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            onClick={onClose}
            className="h-11 rounded-full border border-zinc-200 px-5 text-sm font-semibold text-zinc-700 transition hover:border-steer-red hover:text-steer-red"
          >
            Cancel
          </button>
          <form action={isPublish ? publishProduct : archiveProduct}>
            <input type="hidden" name="id" value={product.id} />
            <ProductStatusSubmitButton action={action} />
          </form>
        </div>
      </div>
    </div>
  );
}

function ProductStatusBadge({ product }: { product: Product }) {
  return product.isActive === false ? (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-500">
      <Archive size={12} />
      Archived
    </span>
  ) : (
    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
      <Check size={12} />
      Active
    </span>
  );
}

function ProductActionButtons({ product, onEdit }: { product: Product; onEdit: () => void }) {
  const [confirmAction, setConfirmAction] = useState<'archive' | 'publish' | null>(null);
  const isArchived = product.isActive === false;

  return (
    <>
      <div className="flex w-full min-w-0 flex-nowrap items-center justify-end gap-2">
        <ProductIconButton
          label="Edit"
          icon={<Edit3 size={15} />}
          onClick={onEdit}
        />
        <ProductIconButton
          label={isArchived ? 'Publish' : 'Archive'}
          icon={isArchived ? <Check size={15} /> : <Archive size={15} />}
          onClick={() => setConfirmAction(isArchived ? 'publish' : 'archive')}
          tone={isArchived ? 'success' : 'danger'}
        />
      </div>
      {confirmAction && (
        <ConfirmProductStatusModal
          product={product}
          action={confirmAction}
          onClose={() => setConfirmAction(null)}
        />
      )}
    </>
  );
}
function MobileProductCards({
  products,
  onEdit,
  isDragEnabled,
  draggingIndex,
  dragOverIndex,
  onDragStart,
  onDragOver,
  onDragLeave,
  onDrop,
}: {
  products: Product[];
  onEdit: (product: Product) => void;
  isDragEnabled: boolean;
  draggingIndex: number | null;
  dragOverIndex: number | null;
  onDragStart: (e: React.DragEvent, index: number) => void;
  onDragOver: (e: React.DragEvent, index: number) => void;
  onDragLeave: () => void;
  onDrop: (e: React.DragEvent, index: number) => void;
}) {
  return (
    <div className="grid w-full min-w-0 max-w-full gap-3 md:hidden">
      {products.map((product, index) => (
        <article
          key={product.id}
          draggable={isDragEnabled}
          onDragStart={(e) => onDragStart(e, index)}
          onDragOver={(e) => onDragOver(e, index)}
          onDragLeave={onDragLeave}
          onDrop={(e) => onDrop(e, index)}
          className={`w-full min-w-0 max-w-full overflow-hidden rounded-[1.5rem] border border-zinc-200 bg-white p-3 shadow-[0_20px_45px_-35px_rgba(39,39,42,0.55)] transition ${
            draggingIndex === index ? 'opacity-40 bg-zinc-100' : ''
          } ${
            dragOverIndex === index ? 'bg-steer-red/5 border-2 border-dashed border-steer-red/40' : ''
          }`}
        >
          <div className="flex min-w-0 gap-3 items-center">
            <img
              src={product.image}
              alt=""
              className="h-20 w-20 shrink-0 rounded-2xl border border-zinc-100 object-cover"
            />
            <div className="min-w-0 flex-1">
              <div className="mb-2 flex min-w-0 items-start justify-between gap-2">
                <div className="flex min-w-0 items-start gap-2">
                  {isDragEnabled && (
                    <GripVertical
                      size={16}
                      className="mt-1 shrink-0 cursor-grab active:cursor-grabbing text-zinc-400 hover:text-zinc-600 transition"
                    />
                  )}
                  <div className="min-w-0">
                    <h3 className="truncate text-sm font-semibold text-zinc-950">{product.name}</h3>
                    <p className="mt-0.5 truncate text-xs text-zinc-500">{product.fitment}</p>
                  </div>
                </div>
                <ProductStatusBadge product={product} />
              </div>
              <p className="text-base font-bold text-steer-red">RM {product.price.toLocaleString()}</p>
            </div>
          </div>
          <div className="mt-3 grid min-w-0 grid-cols-2 gap-2 text-xs">
            <div className="min-w-0 rounded-2xl bg-zinc-50 px-3 py-2">
              <p className="font-bold uppercase tracking-[0.16em] text-zinc-400">Category</p>
              <p className="mt-1 truncate font-semibold text-zinc-800">{getProductCategories(product).join(', ')}</p>
            </div>
            <div className="min-w-0 rounded-2xl bg-zinc-50 px-3 py-2">
              <p className="font-bold uppercase tracking-[0.16em] text-zinc-400">Sort</p>
              <p className="mt-1 font-semibold text-zinc-800">{product.sortOrder ?? (Number(product.id) || 999)}</p>
            </div>
          </div>

          {product.tags.length > 0 && (
            <div className="mt-3 flex flex-wrap gap-1">
              {product.tags.slice(0, 4).map((tag) => (
                <span key={tag} className="rounded-full bg-zinc-100 px-2 py-1 text-[10px] font-semibold text-zinc-500">
                  {tag}
                </span>
              ))}
              {product.tags.length > 4 && (
                <span className="rounded-full bg-zinc-100 px-2 py-1 text-[10px] font-semibold text-zinc-500">
                  +{product.tags.length - 4}
                </span>
              )}
            </div>
          )}

          <div className="mt-4 border-t border-zinc-100 pt-3">
            <ProductActionButtons product={product} onEdit={() => onEdit(product)} />
          </div>
        </article>
      ))}
    </div>
  );
}

interface UploadItem {
  id: string;
  file: File;
  name: string;
  type: 'image' | 'video';
  progress: number;
  status: 'pending' | 'uploading' | 'success' | 'error';
  error?: string;
  previewUrl?: string;
  xhr?: XMLHttpRequest;
}

function ProductEditor({
  product,
  categories,
  availableTags,
  onClose,
}: {
  product?: Product;
  categories: string[];
  availableTags: string[];
  onClose: () => void;
}) {
  const [images, setImages] = useState(() => product?.images || []);
  const [primaryImage, setPrimaryImage] = useState(() => product?.image || product?.images?.[0] || '');
  const [videos, setVideos] = useState(() => product?.videos || []);
  const [uploads, setUploads] = useState<UploadItem[]>([]);
  const uploadsRef = useRef<UploadItem[]>([]);
  const cancelledUploadsRef = useRef<Set<string>>(new Set());
  const [uploadError, setUploadError] = useState('');
  const [videoUploadError, setVideoUploadError] = useState('');
  const [isDirty, setIsDirty] = useState(false);
  const [slug, setSlug] = useState(() => product?.slug || slugifySegment(product?.name || ''));

  const uploading = uploads.some((u) => u.type === 'image' && u.status === 'uploading');
  const videoUploading = uploads.some((u) => u.type === 'video' && u.status === 'uploading');

  const removeUploadItem = (id: string) => {
    cancelledUploadsRef.current.add(id);

    setUploads((prev) => {
      const item = prev.find((u) => u.id === id);
      if (item) {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
        if (item.xhr && item.status === 'uploading') {
          item.xhr.abort();
        }
      }
      return prev.filter((u) => u.id !== id);
    });
  };

  useEffect(() => {
    uploadsRef.current = uploads;
  }, [uploads]);

  useEffect(() => {
    return () => {
      uploadsRef.current.forEach((item) => {
        if (item.previewUrl) {
          URL.revokeObjectURL(item.previewUrl);
        }
      });
    };
  }, []);
  const [confirmingClose, setConfirmingClose] = useState(false);

  const handleClose = () => {
    if (isDirty) {
      setConfirmingClose(true);
    } else {
      onClose();
    }
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const addImageUrl = (url: string) => {
    const trimmed = url.trim();
    if (!trimmed) return;

    setImages((current) => {
      if (current.includes(trimmed)) return current;
      return [...current, trimmed];
    });
    setPrimaryImage((current) => current || trimmed);
    setIsDirty(true);
  };

  const removeImageUrl = (url: string) => {
    setImages((current) => {
      const next = current.filter((item) => item !== url);
      setPrimaryImage(next[0] || '');
      return next;
    });
    setIsDirty(true);
  };

  const moveImageUrl = (url: string, direction: -1 | 1) => {
    setImages((current) => {
      const index = current.indexOf(url);
      const nextIndex = index + direction;

      if (index < 0 || nextIndex < 0 || nextIndex >= current.length) {
        return current;
      }

      const next = [...current];
      [next[index], next[nextIndex]] = [next[nextIndex], next[index]];
      setPrimaryImage(next[0] || '');
      return next;
    });
    setIsDirty(true);
  };

  const setCoverImage = (url: string) => {
    setImages((current) => [url, ...current.filter((item) => item !== url)]);
    setPrimaryImage(url);
    setIsDirty(true);
  };

  const handleMultipleUpload = (fileList: FileList | null, type: 'image' | 'video') => {
    if (!fileList || fileList.length === 0) return;

    if (type === 'image') {
      setUploadError('');
    } else {
      setVideoUploadError('');
    }

    const filesArray = Array.from(fileList);
    const newItems: UploadItem[] = [];

    for (const file of filesArray) {
      if (type === 'image' && !file.type.startsWith('image/')) {
        setUploadError('Only image files are allowed.');
        continue;
      }
      if (type === 'video' && !file.type.startsWith('video/')) {
        setVideoUploadError('Only video files are allowed.');
        continue;
      }
      if (type === 'video' && file.size > maxVideoUploadSize) {
        setVideoUploadError(`Video ${file.name} exceeds the 100MB limit.`);
        continue;
      }

      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
      const previewUrl = type === 'image' ? URL.createObjectURL(file) : undefined;

      newItems.push({
        id,
        file,
        name: file.name,
        type,
        progress: 0,
        status: 'pending',
        previewUrl,
      });
    }

    if (newItems.length === 0) return;

    setUploads((prev) => [...prev, ...newItems]);
    setIsDirty(true);

    newItems.forEach((item) => {
      const xhr = new XMLHttpRequest();
      
      setUploads((prev) =>
        prev.map((u) => (u.id === item.id ? { ...u, xhr, status: 'uploading' } : u))
      );

      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percentage = Math.round((event.loaded / event.total) * 100);
          setUploads((prev) =>
            prev.map((u) => (u.id === item.id ? { ...u, progress: percentage } : u))
          );
        }
      };

      xhr.onload = () => {
        if (xhr.status >= 200 && xhr.status < 300) {
          try {
            const response = JSON.parse(xhr.responseText) as { success?: boolean; url?: string; error?: string };
            if (response.success && response.url) {
              if (item.type === 'image') {
                addImageUrl(response.url);
              } else {
                setVideos((current) => {
                  if (current.includes(response.url as string)) return current;
                  return [...current, response.url as string];
                });
              }

              setUploads((prev) =>
                prev.map((u) => (u.id === item.id ? { ...u, status: 'success', progress: 100 } : u))
              );

              setTimeout(() => {
                removeUploadItem(item.id);
              }, 2500);
            } else {
              setUploads((prev) =>
                prev.map((u) =>
                  u.id === item.id
                    ? { ...u, status: 'error', error: response.error || 'Upload failed' }
                    : u
                )
              );
            }
          } catch {
            setUploads((prev) =>
              prev.map((u) => (u.id === item.id ? { ...u, status: 'error', error: 'Invalid response' } : u))
            );
          }
        } else {
          let errMsg = 'Upload failed';
          try {
            const response = JSON.parse(xhr.responseText) as { error?: string };
            if (response.error) errMsg = response.error;
          } catch {}
          setUploads((prev) =>
            prev.map((u) =>
              u.id === item.id
                ? { ...u, status: 'error', error: `${errMsg} (${xhr.status})` }
                : u
            )
          );
        }
      };

      xhr.onerror = () => {
        setUploads((prev) =>
          prev.map((u) => (u.id === item.id ? { ...u, status: 'error', error: 'Network error' } : u))
        );
      };

      xhr.onabort = () => {
        setUploads((prev) =>
          prev.map((u) => (u.id === item.id ? { ...u, status: 'error', error: 'Cancelled' } : u))
        );
      };

      void (async () => {
        if (cancelledUploadsRef.current.has(item.id)) return;

        const formData = new FormData();
        formData.append('file', item.file);
        formData.append('compress', 'false');

        xhr.open('POST', `${mediaUploadWorkerUrl.replace(/\/$/, '')}/upload`, true);
        xhr.send(formData);
      })();
    });
  };

  const removeVideoUrl = (url: string) => {
    setVideos((current) => current.filter((item) => item !== url));
    setIsDirty(true);
  };

  return (
    <div className="fixed inset-0 z-[70] bg-zinc-950/35 backdrop-blur-sm">
      <button
        aria-label="Close editor"
        className="absolute inset-0 cursor-default"
        onClick={handleClose}
        type="button"
      />
      <section className="absolute right-0 top-0 flex h-full w-full max-w-3xl flex-col bg-[#f8f4ed] shadow-2xl">
        <div className="flex items-center justify-between border-b border-zinc-200 px-5 py-4">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.28em] text-steer-red">
              {product ? 'Edit Product' : 'New Product'}
            </p>
            <h2 className="mt-1 text-xl font-semibold tracking-tight text-zinc-950">
              {product?.name || 'Add collection item'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleClose}
            className="grid h-10 w-10 place-items-center rounded-full border border-zinc-200 bg-white text-zinc-500 transition hover:text-steer-red"
          >
            <X size={18} />
          </button>
        </div>

        <form action={saveProduct} className="flex min-h-0 flex-1 flex-col" onChange={() => setIsDirty(true)}>
          <input type="hidden" name="id" defaultValue={product?.id || ''} />
          <input type="hidden" name="image" value={primaryImage} readOnly />
          <textarea name="images" value={images.join('\n')} readOnly hidden />
          <textarea name="videos" value={videos.join('\n')} readOnly hidden />

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-5 py-5" data-lenis-prevent>
          <div className="grid gap-5">
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Field
                label="Name"
                name="name"
                defaultValue={product?.name}
                required
              />
              <label className="grid gap-2">
                <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-500">
                  URL Slug
                </span>
                <input
                  name="slug"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'))}
                  placeholder="bmw-crystal-gear-knob"
                  className="h-11 rounded-xl border border-zinc-200 bg-white px-3 text-sm font-medium text-zinc-950 outline-none transition focus:border-steer-red"
                />
              </label>
              <Field label="Price" name="price" type="number" defaultValue={product?.price} required />
              <Field label="Fitment" name="fitment" defaultValue={product?.fitment || 'Model check required'} />
              <Field label="Tagline" name="tagline" defaultValue={product?.tagline} />
              <Field label="Sort Order" name="sortOrder" type="number" defaultValue={product?.sortOrder ?? (Number(product?.id) || 999)} />
            </div>

            <CategoryField categories={categories} defaultValue={product ? getProductCategories(product) : []} />

            <CollectionTagsField availableTags={availableTags} defaultValue={product?.tags || []} />

            <label className="flex items-center gap-3 rounded-xl border border-zinc-200 bg-white px-4 py-3 text-sm font-semibold text-zinc-800">
              <input name="hotSelling" type="checkbox" defaultChecked={Boolean(product?.hotSelling)} />
              Mark as hot selling
            </label>

            <div className="rounded-3xl border border-zinc-200 bg-white p-4">
              <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-950">Product Images</h3>
                  <p className="mt-1 text-xs text-zinc-500">
                    Use the arrows to arrange carousel order. Image #1 is saved as the cover and collection thumbnail.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition active:scale-[0.98]">
                  {uploading ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
                  {uploading ? 'Uploading' : 'Upload'}
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    hidden
                    disabled={uploading}
                    onChange={(event) => {
                      handleMultipleUpload(event.target.files, 'image');
                      event.currentTarget.value = '';
                    }}
                  />
                </label>
              </div>

              {uploadError && (
                <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {uploadError}
                </div>
              )}

              {/* Image Upload Progress Section */}
              {uploads.filter((u) => u.type === 'image').length > 0 && (
                <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
                  {uploads
                    .filter((u) => u.type === 'image')
                    .map((item) => (
                      <div
                        key={item.id}
                        className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-2 flex flex-col justify-between aspect-square animate-pulse"
                        style={{ animationDuration: item.status === 'uploading' ? '2s' : '0s' }}
                      >
                        {item.previewUrl && (
                          <img
                            src={item.previewUrl}
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover rounded-2xl"
                          />
                        )}
                        <div className="absolute inset-0 bg-linear-to-t from-white/65 via-transparent to-white/20" />
                        <div className="relative z-10 flex flex-col h-full justify-between">
                          <div className="flex justify-between items-start gap-1">
                            <span className="truncate text-[9px] font-semibold text-zinc-700 bg-white/80 px-1.5 py-0.5 rounded backdrop-blur-sm max-w-[80%]" title={item.name}>
                              {item.name}
                            </span>
                            <button
                              type="button"
                              onClick={() => removeUploadItem(item.id)}
                              className="grid h-5 w-5 place-items-center rounded-full bg-white/95 text-zinc-500 hover:text-steer-red shadow-sm transition hover:scale-105 active:scale-95"
                              title="Cancel upload"
                            >
                              <X size={10} />
                            </button>
                          </div>

                          <div className="space-y-1">
                            {item.status === 'uploading' && (
                              <>
                                <div className="flex justify-between text-[9px] font-bold text-zinc-800">
                                  <span className="flex items-center gap-1">
                                    <Loader2 size={10} className="animate-spin text-steer-red" />
                                    Uploading
                                  </span>
                                  <span>{item.progress}%</span>
                                </div>
                                <div className="h-1 w-full bg-zinc-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-steer-red transition-all duration-300"
                                    style={{ width: `${item.progress}%` }}
                                  />
                                </div>
                              </>
                            )}
                            {item.status === 'success' && (
                              <div className="flex items-center gap-1 text-[9px] font-bold text-emerald-600 bg-white/90 p-1 rounded backdrop-blur-sm justify-center">
                                <Check size={10} /> Completed
                              </div>
                            )}
                            {item.status === 'error' && (
                              <div className="text-[8px] font-semibold text-red-600 bg-red-50/95 p-1 rounded border border-red-100 max-h-[60px] overflow-y-auto leading-tight">
                                {item.error || 'Failed'}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {images.length > 0 ? (
                <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
                  {images.map((url, index) => (
                    <div key={url} className="group relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-100">
                      <img src={url} alt="" className="aspect-square w-full object-cover" />
                      <div className="absolute left-2 top-2 flex gap-1">
                        <button
                          type="button"
                          onClick={() => moveImageUrl(url, -1)}
                          disabled={index === 0}
                          className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-zinc-700 shadow-sm transition hover:text-steer-red disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label="Move image earlier"
                          title="Move earlier"
                        >
                          <ChevronLeft size={14} />
                        </button>
                        <button
                          type="button"
                          onClick={() => moveImageUrl(url, 1)}
                          disabled={index === images.length - 1}
                          className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-zinc-700 shadow-sm transition hover:text-steer-red disabled:cursor-not-allowed disabled:opacity-40"
                          aria-label="Move image later"
                          title="Move later"
                        >
                          <ChevronRight size={14} />
                        </button>
                      </div>
                      <span className="absolute right-2 top-2 rounded-full bg-zinc-950/80 px-2 py-1 text-[10px] font-bold text-white">
                        #{index + 1}
                      </span>
                      <div className="absolute inset-x-2 bottom-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => setCoverImage(url)}
                          className={`flex-1 rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-[0.16em] ${
                            index === 0 || primaryImage === url ? 'bg-steer-red text-white' : 'bg-white/90 text-zinc-700'
                          }`}
                        >
                          {index === 0 || primaryImage === url ? 'Cover' : 'Set'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeImageUrl(url)}
                          className="grid h-7 w-7 place-items-center rounded-full bg-white/90 text-zinc-600 transition hover:text-steer-red"
                          aria-label="Remove image"
                        >
                          <X size={13} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500">
                  No images yet. Upload an image or paste a URL to begin.
                </div>
              )}
            </div>

            <div className="rounded-3xl border border-zinc-200 bg-white p-4">
              <div className="mb-4 flex flex-col justify-between gap-3 md:flex-row md:items-center">
                <div>
                  <h3 className="text-sm font-semibold text-zinc-950">Product Videos</h3>
                  <p className="mt-1 text-xs text-zinc-500">
                    Upload product videos to Cloudflare R2. Videos are stored as public URLs and shown after product images.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-full bg-zinc-950 px-4 py-2 text-xs font-semibold text-white transition active:scale-[0.98]">
                  {videoUploading ? <Loader2 size={14} className="animate-spin" /> : <Video size={14} />}
                  {videoUploading ? 'Uploading' : 'Upload'}
                  <input
                    type="file"
                    accept="video/*"
                    multiple
                    hidden
                    disabled={videoUploading}
                    onChange={(event) => {
                      handleMultipleUpload(event.target.files, 'video');
                      event.currentTarget.value = '';
                    }}
                  />
                </label>
              </div>

              {videoUploadError && (
                <div className="mb-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-xs font-medium text-red-700">
                  {videoUploadError}
                </div>
              )}

              {/* Video Upload Progress Section */}
              {uploads.filter((u) => u.type === 'video').length > 0 && (
                <div className="mb-4 grid gap-3 md:grid-cols-2">
                  {uploads
                    .filter((u) => u.type === 'video')
                    .map((item) => (
                      <div
                        key={item.id}
                        className="relative overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50 p-3 flex gap-3 items-center min-h-[70px]"
                      >
                        <div className="relative shrink-0 w-10 h-10 bg-zinc-200 rounded-xl flex items-center justify-center text-zinc-500">
                          {item.status === 'uploading' ? (
                            <Loader2 className="animate-spin text-steer-red" size={14} />
                          ) : (
                            <Video size={14} />
                          )}
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start gap-1">
                            <p className="truncate text-xs font-semibold text-zinc-800" title={item.name}>
                              {item.name}
                            </p>
                            <button
                              type="button"
                              onClick={() => removeUploadItem(item.id)}
                              className="grid h-5 w-5 place-items-center rounded-full bg-zinc-100 text-zinc-500 hover:text-steer-red transition"
                              title="Cancel upload"
                            >
                              <X size={10} />
                            </button>
                          </div>

                          <div className="mt-1">
                            {item.status === 'uploading' && (
                              <>
                                <div className="flex justify-between text-[9px] font-bold text-zinc-500">
                                  <span>Uploading...</span>
                                  <span>{item.progress}%</span>
                                </div>
                                <div className="mt-1 h-1 w-full bg-zinc-200 rounded-full overflow-hidden">
                                  <div
                                    className="h-full bg-steer-red transition-all duration-300"
                                    style={{ width: `${item.progress}%` }}
                                  />
                                </div>
                              </>
                            )}
                            {item.status === 'success' && (
                              <p className="flex items-center gap-1 text-[9px] font-bold text-emerald-600">
                                <Check size={10} /> Upload completed!
                              </p>
                            )}
                            {item.status === 'error' && (
                              <p className="text-[9px] font-semibold text-red-600 truncate" title={item.error}>
                                {item.error || 'Failed'}
                              </p>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}

              {videos.length > 0 ? (
                <div className="grid gap-3 md:grid-cols-2">
                  {videos.map((url, index) => (
                    <div key={url} className="overflow-hidden rounded-2xl border border-zinc-200 bg-zinc-50">
                      <video src={url} controls preload="metadata" className="aspect-video w-full bg-zinc-950 object-cover" />
                      <div className="flex items-center justify-between gap-3 px-3 py-2">
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-zinc-800">Video #{index + 1}</p>
                          <p className="truncate text-[10px] text-zinc-400">{url}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => removeVideoUrl(url)}
                          className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-white text-zinc-500 transition hover:text-steer-red"
                          aria-label="Remove video"
                          title="Remove video"
                        >
                          <X size={14} />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-2xl border border-dashed border-zinc-300 px-4 py-8 text-center text-sm text-zinc-500">
                  No product videos uploaded yet.
                </div>
              )}
            </div>

            <TextArea
              label="Description"
              name="description"
              defaultValue={product?.description}
              rows={6}
              helper="Use **bold text** for emphasis. Leave one blank line between sections to create separate paragraphs."
            />
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <TextArea label="Features, one per line" name="features" defaultValue={listValue(product?.features || [])} rows={5} />
              <TextArea label="Specs, label: value" name="specs" defaultValue={specsValue(product)} rows={5} />
              <div className="grid gap-4">
                <TextArea label="Instagram reel shortcodes" name="instagramReels" defaultValue={listValue(product?.instagramReels || [])} rows={3} />
                <TextArea label="TikTok video IDs" name="tiktokVideos" defaultValue={listValue(product?.tiktokVideos || [])} rows={3} />
              </div>
            </div>
          </div>

          </div>

          <div className="flex shrink-0 justify-end gap-3 border-t border-zinc-200 bg-[#f8f4ed] px-5 py-4">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-semibold text-zinc-700 transition hover:border-steer-red hover:text-steer-red"
            >
              Cancel
            </button>
            <SaveProductButton />
          </div>
        </form>
      </section>

      {/* Unsaved changes confirmation */}
      {confirmingClose && (
        <div className="absolute inset-0 z-10 flex items-center justify-center">
          <div className="mx-4 w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-6 shadow-2xl">
            <h3 className="text-base font-semibold text-zinc-950">Discard changes?</h3>
            <p className="mt-1.5 text-sm text-zinc-500">
              You have unsaved changes. They will be lost if you close now.
            </p>
            <div className="mt-5 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setConfirmingClose(false)}
                className="rounded-full border border-zinc-300 px-5 py-2 text-sm font-semibold text-zinc-700 transition hover:border-zinc-400"
              >
                Keep editing
              </button>
              <button
                type="button"
                onClick={onClose}
                className="rounded-full bg-steer-red px-5 py-2 text-sm font-semibold text-white transition hover:bg-steer-red-hover"
              >
                Discard
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function AdminDashboard({
  products,
  taxonomy,
}: {
  products: Product[];
  taxonomy: {
    categories: string[];
    tags: string[];
    tagOrderByCategory: Record<string, string[]>;
    categoryImages: Record<string, string>;
  };
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [editorProduct, setEditorProduct] = useState<Product | undefined>();
  const [editorOpen, setEditorOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'items' | 'settings'>(
    searchParams.get('tab') === 'settings' ? 'settings' : 'items',
  );
  const [sortBy, setSortBy] = useState<string>('default');
  const deferredQuery = useDeferredValue(query);

  const categories = useMemo(() => ['All', ...taxonomy.categories], [taxonomy.categories]);
  const availableTags = useMemo(() => taxonomy.tags, [taxonomy.tags]);
  const toast = useMemo(() => {
    if (searchParams.get('saved')) {
      return {
        tone: 'success' as const,
        title: 'Product saved',
        message: 'The latest product changes are now saved.',
      };
    }

    if (searchParams.get('archived')) {
      return {
        tone: 'success' as const,
        title: 'Product archived',
        message: 'The product is hidden from the public catalog.',
      };
    }

    if (searchParams.get('published')) {
      return {
        tone: 'success' as const,
        title: 'Product published',
        message: 'The product is active again in the public catalog.',
      };
    }

    const taxonomyStatus = searchParams.get('taxonomy');
    if (taxonomyStatus === 'created') {
      return {
        tone: 'success' as const,
        title: 'Created successfully',
        message: 'The new category or category tag is available.',
      };
    }

    if (taxonomyStatus === 'renamed') {
      return {
        tone: 'success' as const,
        title: 'Updated successfully',
        message: 'The category or category tag name has been updated.',
      };
    }

    if (taxonomyStatus === 'deleted') {
      return {
        tone: 'success' as const,
        title: 'Deleted successfully',
        message: 'The category or category tag has been removed.',
      };
    }

    if (taxonomyStatus === 'error') {
      return {
        tone: 'error' as const,
        title: 'Update failed',
        message: searchParams.get('message') || 'Something went wrong. Please try again.',
      };
    }

    return null;
  }, [searchParams]);

  const [localProducts, setLocalProducts] = useState(products);

  useEffect(() => {
    setLocalProducts(products);
  }, [products]);

  const [draggingIndex, setDraggingIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [updatingSort, setUpdatingSort] = useState(false);

  const isDragEnabled = category === 'All' && !deferredQuery.trim() && sortBy === 'default';

  const filteredProducts = useMemo(() => {
    const needle = deferredQuery.trim().toLowerCase();
    const result = localProducts.filter((product) => {
      const matchesCategory = category === 'All' || hasProductCategory(product, category);
      const matchesSearch =
        !needle ||
        product.name.toLowerCase().includes(needle) ||
        getProductCategories(product).some((name) => name.toLowerCase().includes(needle)) ||
        product.fitment.toLowerCase().includes(needle);

      return matchesCategory && matchesSearch;
    });

    if (sortBy === 'date-newest') {
      return [...result].sort((a, b) => {
        const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return db - da;
      });
    }
    if (sortBy === 'date-oldest') {
      return [...result].sort((a, b) => {
        const da = a.createdAt ? new Date(a.createdAt).getTime() : 0;
        const db = b.createdAt ? new Date(b.createdAt).getTime() : 0;
        return da - db;
      });
    }
    if (sortBy === 'alpha-asc') {
      return [...result].sort((a, b) => a.name.localeCompare(b.name));
    }
    if (sortBy === 'alpha-desc') {
      return [...result].sort((a, b) => b.name.localeCompare(a.name));
    }
    if (sortBy === 'price-desc') {
      return [...result].sort((a, b) => b.price - a.price);
    }
    if (sortBy === 'price-asc') {
      return [...result].sort((a, b) => a.price - b.price);
    }

    return result;
  }, [category, deferredQuery, localProducts, sortBy]);

  const handleDragStart = (e: React.DragEvent, index: number) => {
    if (!isDragEnabled) return;
    setDraggingIndex(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    if (!isDragEnabled) return;
    e.preventDefault();
    if (draggingIndex === null || draggingIndex === index) return;
    setDragOverIndex(index);
  };

  const handleDragLeave = () => {
    setDragOverIndex(null);
  };

  const handleDrop = async (e: React.DragEvent, targetIndex: number) => {
    if (!isDragEnabled) return;
    e.preventDefault();
    if (draggingIndex === null || draggingIndex === targetIndex) {
      setDraggingIndex(null);
      setDragOverIndex(null);
      return;
    }

    const sourceIndexInLocal = localProducts.findIndex(p => p.id === filteredProducts[draggingIndex].id);
    const targetIndexInLocal = localProducts.findIndex(p => p.id === filteredProducts[targetIndex].id);

    if (sourceIndexInLocal !== -1 && targetIndexInLocal !== -1) {
      const updatedProducts = [...localProducts];
      const [moved] = updatedProducts.splice(sourceIndexInLocal, 1);
      updatedProducts.splice(targetIndexInLocal, 0, moved);
      
      // Update local state immediately for snappy feel
      setLocalProducts(updatedProducts);
      setUpdatingSort(true);

      try {
        const orderedIds = updatedProducts.map(p => p.id);
        await updateProductSortOrders(orderedIds);
      } catch (error) {
        console.error('Failed to update sort order:', error);
        // Revert on error
        setLocalProducts(localProducts);
      } finally {
        setUpdatingSort(false);
      }
    }

    setDraggingIndex(null);
    setDragOverIndex(null);
  };

  const handleSetCategory = async (productId: string, category: string) => {
    const previous = localProducts;
    setLocalProducts((current) =>
      current.map((product) => (product.id === productId ? { ...product, category: parseProductCategories(category)[0], categories: parseProductCategories(category) } : product)),
    );
    try {
      await setProductCategory(productId, category);
    } catch (error) {
      console.error('Failed to update product category:', error);
      setLocalProducts(previous);
    }
  };

  const handleSetTags = async (productId: string, tags: string[]) => {
    const nextTags = Array.from(new Set(tags.map((tag) => tag.trim()).filter(Boolean)));
    const previous = localProducts;
    setLocalProducts((current) =>
      current.map((product) => (product.id === productId ? { ...product, tags: nextTags } : product)),
    );
    try {
      await setProductTags(productId, nextTags);
    } catch (error) {
      console.error('Failed to update product tags:', error);
      setLocalProducts(previous);
    }
  };

  const openEditor = (product?: Product) => {
    setEditorProduct(product);
    setEditorOpen(true);
  };

  const changeTab = (tab: 'items' | 'settings') => {
    setActiveTab(tab);
    router.replace(tab === 'settings' ? '/admin-steermaster?tab=settings' : '/admin-steermaster', {
      scroll: false,
    });
  };

  const dismissToast = useCallback(() => {
    router.replace(activeTab === 'settings' ? '/admin-steermaster?tab=settings' : '/admin-steermaster', {
      scroll: false,
    });
  }, [router, activeTab]);

  return (
    <main className="min-h-screen w-full max-w-full overflow-x-hidden bg-[#f8f4ed] px-4 py-5 text-zinc-950 md:px-8 md:py-6">
      {toast && (
        <AdminToast
          tone={toast.tone}
          title={toast.title}
          message={toast.message}
          onClose={dismissToast}
        />
      )}
      <div className="mx-auto w-full max-w-7xl min-w-0 overflow-x-hidden">
        <header className="mb-5 flex min-w-0 flex-col justify-between gap-4 border-b border-zinc-200 pb-5 md:mb-6 md:flex-row md:items-end">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.32em] text-steer-red">
              Steermaster CMS
            </p>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight md:text-4xl">
              Collection Manager
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-zinc-500">
              Manage product details, pricing, image galleries, and hot-selling status from one table.
            </p>
            {isDragEnabled ? (
              <p className="mt-1 text-xs font-semibold text-steer-red animate-pulse">
                💡 Tip: Click and drag any item row to automatically update its sort order sequence.
              </p>
            ) : (
              <p className="mt-1 text-xs font-medium text-zinc-400">
                💡 Note: Clear search query and filter to "All" categories to enable drag-and-drop sorting.
              </p>
            )}
          </div>
          <div className="grid w-full min-w-0 gap-2 sm:flex sm:w-auto sm:flex-wrap">
            {activeTab === 'items' && (
              <button
                type="button"
                onClick={() => openEditor()}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-steer-red px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-steer-red-hover active:scale-[0.98]"
              >
                <Plus size={16} />
                Add Product
              </button>
            )}
            <form action={logoutCms}>
              <button className="w-full rounded-full border border-zinc-300 px-5 py-2.5 text-sm font-semibold text-zinc-700 transition hover:border-steer-red hover:text-steer-red sm:w-auto">
                Log out
              </button>
            </form>
          </div>
        </header>

        <AdminTabs activeTab={activeTab} onChange={changeTab} />

        {activeTab === 'items' ? (
          <>
            <section className="mb-5 grid w-full min-w-0 max-w-full gap-3 rounded-3xl border border-zinc-200 bg-white p-3 shadow-[0_20px_50px_-35px_rgba(39,39,42,0.45)] md:grid-cols-[1fr_180px_200px]">
              <label className="flex h-11 min-w-0 items-center gap-3 rounded-2xl bg-zinc-50 px-3 text-zinc-500">
                <Search size={16} />
                <input
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Search products, categories, fitment"
                  className="h-full min-w-0 flex-1 bg-transparent text-sm font-medium text-zinc-950 outline-none"
                />
              </label>
              <CustomDropdown
                value={category}
                onChange={setCategory}
                options={categories.map((item) => ({ value: item, label: item }))}
              />
              <CustomDropdown
                value={sortBy}
                onChange={setSortBy}
                options={[
                  { value: 'default', label: 'Follow Sort Order' },
                  { value: 'date-newest', label: 'Date Created (Newest)' },
                  { value: 'date-oldest', label: 'Date Created (Oldest)' },
                  { value: 'alpha-asc', label: 'Alphabetical (A - Z)' },
                  { value: 'alpha-desc', label: 'Alphabetical (Z - A)' },
                  { value: 'price-desc', label: 'Price (High to Low)' },
                  { value: 'price-asc', label: 'Price (Low to High)' },
                ]}
              />
            </section>

            <MobileProductCards
              products={filteredProducts}
              onEdit={openEditor}
              isDragEnabled={isDragEnabled}
              draggingIndex={draggingIndex}
              dragOverIndex={dragOverIndex}
              onDragStart={handleDragStart}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
            />

            <section className="hidden overflow-hidden rounded-3xl border border-zinc-200 bg-white shadow-[0_20px_50px_-35px_rgba(39,39,42,0.45)] md:block">
              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] text-left">
              <thead className="border-b border-zinc-200 bg-zinc-50 text-[10px] font-bold uppercase tracking-[0.22em] text-zinc-500">
                <tr>
                  <th className="w-10 px-4 py-3"></th>
                  <th className="px-4 py-3">Item</th>
                  <th className="px-4 py-3">Category</th>
                  <th className="px-4 py-3">Price</th>
                  <th className="px-4 py-3">Sort</th>
                  <th className="px-4 py-3">Images</th>
                  <th className="px-4 py-3">Status</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {filteredProducts.map((product, index) => (
                  <tr
                    key={product.id}
                    draggable={isDragEnabled}
                    onDragStart={(e) => handleDragStart(e, index)}
                    onDragOver={(e) => handleDragOver(e, index)}
                    onDragLeave={handleDragLeave}
                    onDrop={(e) => handleDrop(e, index)}
                    className={`transition hover:bg-zinc-50/80 ${
                      draggingIndex === index ? 'opacity-40 bg-zinc-100' : ''
                    } ${
                      dragOverIndex === index ? 'bg-steer-red/5 border-y border-dashed border-steer-red/40' : ''
                    }`}
                  >
                    <td
                      className="w-10 px-4 py-3 text-center"
                      title={
                        isDragEnabled
                          ? 'Drag to reorder'
                          : 'Search or Category filter is active. Clear filters to enable drag-and-drop reordering.'
                      }
                    >
                      <GripVertical
                        size={16}
                        className={`transition shrink-0 ${
                          isDragEnabled
                            ? 'text-zinc-400 cursor-grab active:cursor-grabbing hover:text-zinc-600'
                            : 'text-zinc-200 cursor-not-allowed opacity-30'
                        }`}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={product.image}
                          alt=""
                          className="h-14 w-14 rounded-2xl border border-zinc-100 object-cover"
                        />
                        <div className="min-w-0">
                          <div className="flex min-w-0 items-center gap-2">
                            <div className="truncate text-sm font-semibold text-zinc-950">{product.name}</div>
                            {product.isActive !== false && product.hotSelling && (
                              <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-steer-red/10 px-2 py-0.5 text-[10px] font-bold text-steer-red">
                                <Flame size={10} />
                                Hot
                              </span>
                            )}
                          </div>
                          <div className="mt-1 truncate text-xs text-zinc-500">{product.fitment}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="text-sm font-medium text-zinc-700">{getProductCategories(product).join(', ')}</div>
                      {product.tags.length > 0 && (
                        <div className="mt-1 flex max-w-[260px] flex-wrap gap-1">
                          {product.tags.slice(0, 3).map((tag) => (
                            <span key={tag} className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-500">
                              {tag}
                            </span>
                          ))}
                          {product.tags.length > 3 && (
                            <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-semibold text-zinc-500">
                              +{product.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-sm font-bold text-steer-red">
                      RM {product.price.toLocaleString()}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold tabular-nums text-zinc-700">
                      {product.sortOrder ?? (Number(product.id) || 999)}
                    </td>
                    <td className="px-4 py-3 text-sm font-semibold tabular-nums text-zinc-700">
                      {product.images.length}
                    </td>
                    <td className="px-4 py-3">
                      {product.isActive === false ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs font-bold text-zinc-500">
                          <Archive size={12} />
                          Archived
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-700">
                          <Check size={12} />
                          Active
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <ProductActionButtons product={product} onEdit={() => openEditor(product)} />
                    </td>
                  </tr>
                ))}
              </tbody>
                </table>
              </div>

            </section>

            {filteredProducts.length === 0 && (
              <div className="rounded-3xl border border-zinc-200 bg-white px-6 py-16 text-center shadow-[0_20px_50px_-35px_rgba(39,39,42,0.45)]">
                <p className="text-sm font-semibold text-zinc-700">No products match this view.</p>
                <p className="mt-2 text-sm text-zinc-500">Adjust the search or add a new product.</p>
              </div>
            )}
          </>
        ) : (
          <TaxonomyManager
            categories={categories.filter((item) => item !== 'All')}
            tags={availableTags}
            tagOrderByCategory={taxonomy.tagOrderByCategory}
            categoryImages={taxonomy.categoryImages}
            products={localProducts}
            onSetCategory={handleSetCategory}
            onSetTags={handleSetTags}
          />
        )}
      </div>

      {editorOpen && (
        <ProductEditor
          key={editorProduct?.id || 'new-product'}
          product={editorProduct}
          categories={categories.filter((item) => item !== 'All')}
          availableTags={availableTags}
          onClose={() => setEditorOpen(false)}
        />
      )}
      {updatingSort && (
        <div className="fixed bottom-4 right-4 z-[99] flex items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white shadow-xl border border-zinc-800">
          <Loader2 size={12} className="animate-spin text-steer-red" />
          Updating sort order...
        </div>
      )}
    </main>
  );
}
