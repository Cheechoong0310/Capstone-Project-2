"use client";

import { useEffect, useRef, useState, useCallback } from 'react';
import { getProductCategories } from '../lib/productCategories';
import { useRouter } from 'next/navigation';
import { AnimatePresence, motion } from 'motion/react';
import { Search, X, Flame, Tag, Layers, ArrowRight, ArrowUpRight } from 'lucide-react';
import Image from 'next/image';
import type { Product } from '../types';
import { getCollectionCategoryPath, getCollectionProductPath } from '../lib/routes';

interface SearchBarProps {
  products: Product[];
  mobileModal?: boolean;
  onClose?: () => void;
}

function highlight(text: string, query: string) {
  if (!query.trim()) return <>{text}</>;
  const idx = text.toLowerCase().indexOf(query.toLowerCase());
  if (idx === -1) return <>{text}</>;
  return (
    <>
      {text.slice(0, idx)}
      <mark className="bg-steer-red/15 text-steer-red rounded px-0.5 not-italic font-semibold">
        {text.slice(idx, idx + query.length)}
      </mark>
      {text.slice(idx + query.length)}
    </>
  );
}

export default function SearchBar({ products, mobileModal = false, onClose }: SearchBarProps) {
  const [open, setOpen] = useState(mobileModal);
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  // Auto-focus when used inside mobile modal
  useEffect(() => {
    if (mobileModal) {
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [mobileModal]);

  // ── Derived data ────────────────────────────────────────────────────────────
  const hotProducts = products.filter((p) => p.hotSelling).slice(0, 4);
  const popularTags = Array.from(
    new Set(products.flatMap((p) => p.tags)),
  ).slice(0, 8);
  const categories = Array.from(new Set(products.flatMap(getProductCategories)))
    .filter((c) => c !== 'Uncategorized')
    .sort();

  const searchResults = useCallback(
    (q: string) => {
      if (!q.trim()) return { products: [], categories: [], tags: [] };
      const lower = q.toLowerCase();

      const matchedProducts = products
        .filter(
          (p) =>
            p.name.toLowerCase().includes(lower) ||
            getProductCategories(p).some((name) => name.toLowerCase().includes(lower)) ||
            p.fitment.toLowerCase().includes(lower) ||
            p.tags.some((t) => t.toLowerCase().includes(lower)),
        )
        .slice(0, 5);

      const matchedCategories = categories.filter((c) =>
        c.toLowerCase().includes(lower),
      );

      const matchedTags = popularTags.filter((t) =>
        t.toLowerCase().includes(lower),
      );

      return { products: matchedProducts, categories: matchedCategories, tags: matchedTags };
    },
    [categories, popularTags, products],
  );

  const results = searchResults(query);
  const hasResults =
    results.products.length > 0 ||
    results.categories.length > 0 ||
    results.tags.length > 0;
  const isEmpty = !query.trim();

  // ── Keyboard / outside click handling ───────────────────────────────────────
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const handleClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handleClick);
    return () => document.removeEventListener('mousedown', handleClick);
  }, [open]);

  const close = () => {
    setOpen(false);
    setQuery('');
    onClose?.();
  };

  const goToProduct = (product: Product) => {
    close();
    window.dispatchEvent(new CustomEvent('steermaster-show-loader'));
    router.push(getCollectionProductPath(product));
  };

  const goToCategory = (category: string) => {
    close();
    window.dispatchEvent(new CustomEvent('steermaster-show-loader'));
    router.push(getCollectionCategoryPath(category));
  };

  const goToTag = (tag: string) => {
    close();
    window.dispatchEvent(new CustomEvent('steermaster-show-loader'));
    const slug = tag.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
    router.push(`/collections?tags=${slug}`);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    close();
    window.dispatchEvent(new CustomEvent('steermaster-show-loader'));
    router.push(`/collections?search=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div ref={containerRef} className={`relative ${mobileModal ? 'w-full flex flex-col flex-1 min-h-0' : ''}`}>
      {/* Input row — pill + optional close button (mobile modal) */}
      <div className={`flex items-center gap-3 ${mobileModal ? 'w-full' : ''}`}>
        <form
          onSubmit={handleSubmit}
          className={`flex items-center gap-2 h-10 bg-black/6 dark:bg-white/8 rounded-full px-4 ${mobileModal ? 'flex-1' : 'w-[220px]'}`}
        >
          <Search size={14} className="shrink-0 text-black/40 dark:text-white/40" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setOpen(true)}
            placeholder="Search products…"
            className="flex-1 bg-transparent text-[13px] text-black dark:text-white placeholder:text-black/35 dark:placeholder:text-white/35 outline-none min-w-0"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              className="shrink-0 text-black/30 hover:text-black/60 dark:text-white/30 dark:hover:text-white/60 transition-colors"
            >
              <X size={13} />
            </button>
          )}
        </form>
        {mobileModal && onClose && (
          <button
            type="button"
            onClick={onClose}
            className="shrink-0 text-black/50 dark:text-white/50 hover:text-black dark:hover:text-white transition-colors"
            aria-label="Close search"
          >
            <X size={22} />
          </button>
        )}
      </div>

      {/* ── Mobile modal: inline full-page results ── */}
      {mobileModal && (
        <div className="flex-1 overflow-y-auto overscroll-contain">
          <PanelContent
            isEmpty={isEmpty}
            hasResults={hasResults}
            query={query}
            hotProducts={hotProducts}
            popularTags={popularTags}
            categories={categories}
            results={results}
            goToProduct={goToProduct}
            goToCategory={goToCategory}
            goToTag={goToTag}
            handleSubmit={handleSubmit}
            highlight={highlight}
          />
        </div>
      )}

      {/* ── Desktop: absolute dropdown panel ── */}
      {!mobileModal && (
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className="absolute right-0 top-[calc(100%+12px)] w-[340px] max-h-[80vh] overflow-y-auto rounded-2xl shadow-2xl shadow-black/15 dark:shadow-black/40 border border-black/8 dark:border-white/8 bg-white dark:bg-[#0f0f0f] z-50 overscroll-contain"
          >
            <PanelContent
              isEmpty={isEmpty}
              hasResults={hasResults}
              query={query}
              hotProducts={hotProducts}
              popularTags={popularTags}
              categories={categories}
              results={results}
              goToProduct={goToProduct}
              goToCategory={goToCategory}
              goToTag={goToTag}
              handleSubmit={handleSubmit}
              highlight={highlight}
            />
          </motion.div>
        )}
      </AnimatePresence>
      )}
    </div>
  );
}

// ── Shared panel content ─────────────────────────────────────────────────────
function PanelContent({
  isEmpty, hasResults, query,
  hotProducts, popularTags, categories, results,
  goToProduct, goToCategory, goToTag, handleSubmit, highlight,
}: {
  isEmpty: boolean;
  hasResults: boolean;
  query: string;
  hotProducts: Product[];
  popularTags: string[];
  categories: string[];
  results: { products: Product[]; categories: string[]; tags: string[] };
  goToProduct: (p: Product) => void;
  goToCategory: (c: string) => void;
  goToTag: (t: string) => void;
  handleSubmit: (e: React.FormEvent) => void;
  highlight: (text: string, query: string) => React.ReactNode;
}) {
  return (
    <>
      {/* Empty state */}
      {isEmpty && (
        <div className="p-4">
          {hotProducts.length > 0 && (
            <section className="mb-4">
              <div className="flex items-center gap-1.5 mb-3">
                <Flame size={11} className="text-steer-red" />
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-steer-red">Hot Selling</span>
              </div>
              <div className="flex flex-col gap-1">
                {hotProducts.map((p) => (
                  <button key={p.id} onClick={() => goToProduct(p)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-black/4 dark:hover:bg-white/5 transition-colors text-left group">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#F5F5F5] dark:bg-[#1a1a1a] shrink-0 relative">
                      {p.image ? (
                        <Image src={p.image} alt={p.name} fill sizes="48px" className="object-cover" />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-semibold text-black dark:text-white truncate">{p.name}</div>
                      <div className="text-[10px] text-black/40 dark:text-white/40">{p.category}</div>
                    </div>
                    <ArrowUpRight size={13} className="shrink-0 text-black/20 group-hover:text-steer-red transition-colors" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {popularTags.length > 0 && (
            <section className="mb-4">
              <div className="flex items-center gap-1.5 mb-3">
                <Tag size={11} className="text-black/40 dark:text-white/40" />
                <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/35 dark:text-white/30">Popular Tags</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {popularTags.map((tag) => (
                  <button key={tag} onClick={() => goToTag(tag)}
                    className="px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/7 text-[11px] font-medium text-black/60 dark:text-white/60 hover:bg-steer-red/10 hover:text-steer-red transition-colors">
                    {tag}
                  </button>
                ))}
              </div>
            </section>
          )}

          <section>
            <div className="flex items-center gap-1.5 mb-3">
              <Layers size={11} className="text-black/40 dark:text-white/40" />
              <span className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/35 dark:text-white/30">Categories</span>
            </div>
            <div className="flex flex-col gap-0.5">
              {categories.map((cat) => (
                <button key={cat} onClick={() => goToCategory(cat)}
                  className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-black/4 dark:hover:bg-white/5 transition-colors group text-left">
                  <span className="text-[12px] text-black/65 dark:text-white/65 group-hover:text-steer-red transition-colors">{cat}</span>
                  <ArrowRight size={11} className="text-black/20 group-hover:text-steer-red transition-colors" />
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {/* Search results */}
      {!isEmpty && hasResults && (
        <div className="p-4">
          {results.products.length > 0 && (
            <section className="mb-4">
              <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/35 dark:text-white/30 mb-3">Products</div>
              <div className="flex flex-col gap-1">
                {results.products.map((p) => (
                  <button key={p.id} onClick={() => goToProduct(p)}
                    className="flex items-center gap-3 p-2 rounded-xl hover:bg-black/4 dark:hover:bg-white/5 transition-colors text-left group">
                    <div className="w-10 h-10 rounded-lg overflow-hidden bg-[#F5F5F5] dark:bg-[#1a1a1a] shrink-0 relative">
                      {p.image ? (
                        <Image src={p.image} alt={p.name} fill sizes="48px" className="object-cover" />
                      ) : null}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] font-semibold text-black dark:text-white truncate">{highlight(p.name, query)}</div>
                      <div className="text-[10px] text-black/40 dark:text-white/40">{highlight(p.category, query)} · RM {p.price.toLocaleString()}</div>
                    </div>
                    <ArrowUpRight size={13} className="shrink-0 text-black/20 group-hover:text-steer-red transition-colors" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.categories.length > 0 && (
            <section className="mb-3">
              <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/35 dark:text-white/30 mb-2">Categories</div>
              <div className="flex flex-col gap-0.5">
                {results.categories.map((cat) => (
                  <button key={cat} onClick={() => goToCategory(cat)}
                    className="flex items-center justify-between px-2 py-1.5 rounded-lg hover:bg-black/4 dark:hover:bg-white/5 transition-colors group text-left">
                    <span className="text-[12px] text-black/65 dark:text-white/65 group-hover:text-steer-red transition-colors">{highlight(cat, query)}</span>
                    <ArrowRight size={11} className="text-black/20 group-hover:text-steer-red transition-colors" />
                  </button>
                ))}
              </div>
            </section>
          )}

          {results.tags.length > 0 && (
            <section>
              <div className="text-[10px] font-bold uppercase tracking-[0.22em] text-black/35 dark:text-white/30 mb-2">Tags</div>
              <div className="flex flex-wrap gap-1.5">
                {results.tags.map((tag) => (
                  <button key={tag} onClick={() => goToTag(tag)}
                    className="px-3 py-1.5 rounded-full bg-black/5 dark:bg-white/7 text-[11px] font-medium text-black/60 dark:text-white/60 hover:bg-steer-red/10 hover:text-steer-red transition-colors">
                    {highlight(tag, query)}
                  </button>
                ))}
              </div>
            </section>
          )}

          <div className="border-t border-black/5 dark:border-white/5 mt-4 pt-3">
            <button onClick={handleSubmit as any}
              className="w-full flex items-center justify-center gap-1.5 text-[11px] font-semibold text-steer-red hover:opacity-70 transition-opacity">
              View all results for "{query}" <ArrowRight size={11} />
            </button>
          </div>
        </div>
      )}

      {/* No results */}
      {!isEmpty && !hasResults && (
        <div className="p-8 text-center">
          <Search size={28} className="mx-auto mb-3 text-black/15 dark:text-white/15" />
          <div className="text-[13px] font-medium text-black/40 dark:text-white/40">No results for "{query}"</div>
          <div className="text-[11px] text-black/25 dark:text-white/25 mt-1">Try a different keyword or browse categories</div>
        </div>
      )}
    </>
  );
}
