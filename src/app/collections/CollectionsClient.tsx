"use client";

import { useMemo, useState, useEffect } from 'react';
import { getProductCategories, hasProductCategory } from '../../lib/productCategories';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { AnimatePresence } from 'motion/react';
import type { Product } from '../../types';
import ProductCard from '../../components/ProductCard';
import CustomDropdown from '../../components/CustomDropdown';
import { preloadProductImages } from '../../lib/imagePreloader';
import { getCollectionCategoryPath, getCollectionProductPath } from '../../lib/routes';
import { applyStoredOrder } from '../../lib/taxonomyOrder';

const sortOptions = [
  { value: 'manual', label: 'Recommended' },
  { value: 'price-asc', label: 'Price: Low to High' },
  { value: 'price-desc', label: 'Price: High to Low' },
  { value: 'latest', label: 'Latest to Oldest' },
];

const collectionFilterStorageKey = 'steermaster.collectionFilters';

type CollectionFilterPreference = {
  category: string;
  tags: string[];
  sort: string;
};

function slugifyFilter(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

function findBySlug(values: string[], slug?: string) {
  if (!slug) return undefined;
  return values.find((value) => slugifyFilter(value) === slug);
}

function isValidSort(value: string) {
  return sortOptions.some((option) => option.value === value);
}

function buildCollectionUrl(category: string, tags: string[], sort: string) {
  const basePath =
    category === 'All'
      ? '/collections'
      : getCollectionCategoryPath(category);
  const params = new URLSearchParams();

  if (tags.length > 0) {
    params.set('tags', tags.map(slugifyFilter).join(','));
  }

  if (sort !== 'manual') {
    params.set('sort', sort);
  }

  return `${basePath}${params.toString() ? `?${params.toString()}` : ''}`;
}

function saveCollectionPreference(category: string, tags: string[], sort: string) {
  if (typeof window === 'undefined') return;

  window.sessionStorage.setItem(
    collectionFilterStorageKey,
    JSON.stringify({ category, tags, sort }),
  );
}

function readCollectionPreference() {
  if (typeof window === 'undefined') return null;

  try {
    const raw = window.sessionStorage.getItem(collectionFilterStorageKey);
    if (!raw) return null;
    return JSON.parse(raw) as CollectionFilterPreference;
  } catch {
    return null;
  }
}

export default function CollectionsClient({
  products,
  initialCategory = 'All',
  categoryOrder = [],
  tagOrder = [],
  tagOrderByCategory = {},
  copy,
}: {
  products: Product[];
  initialCategory?: string;
  categoryOrder?: string[];
  tagOrder?: string[];
  tagOrderByCategory?: Record<string, string[]>;
  /** Supporting copy rendered below the product grid. */
  copy: { body: string[] };
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [categoryFilter, setCategoryFilter] = useState(initialCategory);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState(() => searchParams.get('sort') || 'manual');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('search') || '');
  const [isFilterVisible, setIsFilterVisible] = useState(true);

  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      const scrollY = window.scrollY;

      // Only show the filter when the user is at the top of the page (matching the navbar threshold)
      if (scrollY <= 50) {
        setIsFilterVisible(true);
      } else {
        setIsFilterVisible(false);
      }
      ticking = false;
    };

    const onScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(handleScroll);
        ticking = true;
      }
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const categories = useMemo(() => {
    const derived = Array.from(new Set(products.flatMap(getProductCategories)))
      .filter((category) => category !== 'Uncategorized');
    return ['All', ...applyStoredOrder(derived, categoryOrder)];
  }, [products, categoryOrder]);

  const allTags = useMemo(() => {
    return Array.from(new Set(products.flatMap((product) => product.tags)));
  }, [products]);

  // Tags that are actually valid for a given category — i.e. used by at least one
  // product in it. Used to drop stale tags so a category never returns zero results.
  const tagsForCategory = useMemo(() => {
    return (cat: string) => {
      if (cat === 'All') return allTags;
      return Array.from(
        new Set(
          products
            .filter((product) => hasProductCategory(product, cat))
            .flatMap((product) => product.tags),
        ),
      );
    };
  }, [products, allTags]);

  const tags = useMemo(() => {
    const filteredProducts = categoryFilter === 'All'
      ? products
      : products.filter((p) => hasProductCategory(p, categoryFilter));

    const existing = Array.from(new Set(filteredProducts.flatMap((product) => product.tags)));
    const order = categoryFilter === 'All' ? tagOrder : (tagOrderByCategory[categoryFilter] || []);
    return applyStoredOrder(existing, order);
  }, [products, categoryFilter, tagOrder, tagOrderByCategory]);

  useEffect(() => {
    const hasUrlFilters =
      initialCategory !== 'All' ||
      searchParams.has('tags') ||
      searchParams.has('sort');
    const nextTags = searchParams.get('tags')?.split(',').filter(Boolean) || [];
    const nextSort = searchParams.get('sort') || 'manual';

    if (hasUrlFilters) {
      const validTags = tagsForCategory(initialCategory);
      const resolvedTags = (nextTags
        .map((tagSlug) => findBySlug(allTags, tagSlug))
        .filter(Boolean) as string[])
        .filter((tag) => validTags.includes(tag))
        .slice(0, 1);
      const resolvedSort = isValidSort(nextSort) ? nextSort : 'manual';

      setCategoryFilter(initialCategory);
      setSelectedTags(resolvedTags);
      setSortBy(resolvedSort);
      saveCollectionPreference(initialCategory, resolvedTags, resolvedSort);
      return;
    }

    const preference = readCollectionPreference();
    if (!preference || pathname !== '/collections') {
      setCategoryFilter(initialCategory);
      setSelectedTags([]);
      setSortBy('manual');
      return;
    }

    const restoredCategory = categories.includes(preference.category) ? preference.category : 'All';
    const restoredValidTags = tagsForCategory(restoredCategory);
    const restoredTags = preference.tags
      .filter((tag) => restoredValidTags.includes(tag))
      .slice(0, 1);
    const restoredSort = isValidSort(preference.sort) ? preference.sort : 'manual';

    setCategoryFilter(restoredCategory);
    setSelectedTags(restoredTags);
    setSortBy(restoredSort);

    const restoredUrl = buildCollectionUrl(restoredCategory, restoredTags, restoredSort);
    if (restoredUrl !== '/collections') {
      router.replace(restoredUrl, { scroll: false });
    }
  }, [categories, initialCategory, pathname, router, searchParams, allTags, tagsForCategory]);

  const updateCollectionUrl = (nextCategory: string, nextTags = selectedTags, nextSort = sortBy) => {
    saveCollectionPreference(nextCategory, nextTags, nextSort);
    router.push(buildCollectionUrl(nextCategory, nextTags, nextSort), { scroll: false });
  };

  // Sync searchQuery when URL search param changes (e.g. navigating from SearchBar)
  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
  }, [searchParams]);

  const visibleProducts = useMemo(() => {
    const lower = searchQuery.trim().toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory = categoryFilter === 'All' || hasProductCategory(product, categoryFilter);
      const matchesTags =
        selectedTags.length === 0 || product.tags.includes(selectedTags[0]);
      const matchesSearch =
        !lower ||
        product.name.toLowerCase().includes(lower) ||
        getProductCategories(product).some((name) => name.toLowerCase().includes(lower)) ||
        product.fitment.toLowerCase().includes(lower) ||
        product.tags.some((t) => t.toLowerCase().includes(lower));
      return matchesCategory && matchesTags && matchesSearch;
    });

    return [...filtered].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      if (sortBy === 'latest') {
        const aTime = a.createdAt ? new Date(a.createdAt).getTime() : Number(a.id) || 0;
        const bTime = b.createdAt ? new Date(b.createdAt).getTime() : Number(b.id) || 0;
        return bTime - aTime;
      }

      return (a.sortOrder ?? 999) - (b.sortOrder ?? 999);
    });
  }, [categoryFilter, products, searchQuery, selectedTags, sortBy]);

  const updateCategory = (category: string) => {
    setCategoryFilter(category);
    
    // Clear tags that are invalid in the new category
    const categoryProducts = category === 'All'
      ? products
      : products.filter((p) => hasProductCategory(p, category));
    const validTags = new Set(categoryProducts.flatMap((p) => p.tags));
    const nextTags = selectedTags.filter((tag) => validTags.has(tag));
    
    updateCollectionUrl(category, nextTags);
  };

  const updateSort = (sort: string) => {
    setSortBy(sort);
    updateCollectionUrl(categoryFilter, selectedTags, sort);
  };

  const clearTags = () => {
    setSelectedTags([]);
    updateCollectionUrl(categoryFilter, [], sortBy);
  };

  const toggleTag = (tag: string) => {
    const nextTags = selectedTags.includes(tag) ? [] : [tag];
    setSelectedTags(nextTags);
    updateCollectionUrl(categoryFilter, nextTags, sortBy);
  };

  return (
    <div className="min-h-screen bg-white dark:bg-steer-darker pt-28 pb-24">
      <div className="max-w-7xl mx-auto px-6">
        {searchQuery && (
          <header className="mb-6">
            <div className="flex items-center gap-2">
              <span className="text-[13px] text-black/50 dark:text-white/50">
                Results for
              </span>
              <span className="text-[13px] font-semibold text-black dark:text-white">
                "{searchQuery}"
              </span>
              <button
                onClick={() => {
                  setSearchQuery('');
                  router.replace('/collections', { scroll: false });
                }}
                className="ml-1 text-[11px] text-black/35 hover:text-steer-red dark:text-white/35 dark:hover:text-steer-red transition-colors"
              >
                ✕ Clear
              </button>
            </div>
          </header>
        )}

        <div className={`sticky top-24 z-20 -mx-6 px-6 py-4 bg-white/85 dark:bg-steer-darker/85 backdrop-blur-xl border-y border-black/5 dark:border-white/5 mb-10 transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isFilterVisible
            ? 'translate-y-0 opacity-100'
            : '-translate-y-12 opacity-0 pointer-events-none'
        }`}>
          {/* Category Filter */}
          <div className="mb-3 flex items-center gap-4">
            <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.24em] text-black/35 dark:text-white/30 w-16">
              Category
            </span>
            <div className="relative flex-1 overflow-hidden">
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pr-8">
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => updateCategory(category)}
                    className={`px-4 py-2 rounded-full text-[12px] font-medium transition-all duration-300 whitespace-nowrap ${
                      categoryFilter === category
                        ? 'bg-steer-red text-white shadow-sm shadow-steer-red/20'
                        : 'bg-black/5 dark:bg-white/5 text-black/60 dark:text-white/60 hover:text-steer-red dark:hover:text-steer-red'
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
              <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-r from-transparent to-white dark:to-steer-darker pointer-events-none" />
            </div>
          </div>

          {/* Tag Filter */}
          <div className="mb-3 flex items-center gap-4">
            <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.24em] text-black/35 dark:text-white/30 w-16">
              Tag
            </span>
            <div className="relative flex-1 overflow-hidden">
              <div className="flex gap-2 overflow-x-auto scrollbar-hide pr-8">
                <button
                  onClick={clearTags}
                  className={`px-4 py-2 rounded-full text-[12px] font-medium transition-all duration-300 whitespace-nowrap ${
                    selectedTags.length === 0
                      ? 'bg-steer-red text-white shadow-sm shadow-steer-red/20'
                      : 'bg-black/5 dark:bg-white/5 text-black/60 dark:text-white/60 hover:text-steer-red dark:hover:text-steer-red'
                  }`}
                >
                  All
                </button>
                {tags.map((tag) => (
                  <button
                    key={tag}
                    onClick={() => toggleTag(tag)}
                    className={`px-4 py-2 rounded-full text-[12px] font-medium transition-all duration-300 whitespace-nowrap ${
                      selectedTags.includes(tag)
                        ? 'bg-steer-red text-white shadow-sm shadow-steer-red/20'
                        : 'bg-black/5 dark:bg-white/5 text-black/60 dark:text-white/60 hover:text-steer-red dark:hover:text-steer-red'
                    }`}
                  >
                    {tag}
                  </button>
                ))}
              </div>
              <div className="absolute right-0 top-0 bottom-0 w-8 bg-gradient-to-r from-transparent to-white dark:to-steer-darker pointer-events-none" />
            </div>
          </div>

          {/* Sort */}
          <div className="flex items-center gap-4">
            <span className="shrink-0 text-[10px] font-bold uppercase tracking-[0.24em] text-black/35 dark:text-white/30 w-16">
              Sort
            </span>
            <CustomDropdown
              value={sortBy}
              onChange={updateSort}
              options={sortOptions}
              className="w-48"
              buttonClassName="h-9 rounded-full border-black/10 px-4 text-[12px] font-medium text-black/65 dark:border-white/10 dark:bg-white/5 dark:text-white/70"
              menuClassName="right-auto w-56"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <AnimatePresence mode="popLayout">
            {visibleProducts.map((product, index) => (
              <ProductCard
                key={product.id}
                product={product}
                index={index}
                href={getCollectionProductPath(product)}
                onPreload={() => preloadProductImages(product)}
              />
            ))}
          </AnimatePresence>
        </div>

      </div>
    </div>
  );
}
