import { getProductCategories } from './productCategories';
import type { Product } from '../types';

export function slugifySegment(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, ' and ')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export function getProductCategoryPath(category: string) {
  return `/product/${slugifySegment(category)}`;
}

export function getProductPath(product: Pick<Product, 'category' | 'slug'>) {
  return `${getProductCategoryPath(product.category)}/${product.slug}`;
}

export function getCollectionCategoryPath(category: string) {
  return `/collections/${slugifySegment(category)}`;
}

export function getCollectionProductPath(product: Pick<Product, 'category' | 'slug'>) {
  return `${getCollectionCategoryPath(product.category)}/${product.slug}`;
}

type ResolvableProduct = Pick<Product, 'id' | 'slug' | 'category' | 'categories'>;

/**
 * Product slugs only need to be unique inside a category because the canonical
 * URL contains both segments. Matching both prevents an identically named
 * product in another category from being selected first and producing a 404.
 */
export function findProductInCategory<T extends ResolvableProduct>(
  products: T[],
  categoryIdentifier: string,
  productIdentifier: string,
): T | undefined {
  return products.find(
    (item) =>
      getProductCategories(item).some((category) => slugifySegment(category) === categoryIdentifier) &&
      (item.slug === productIdentifier || item.id === productIdentifier),
  );
}

/**
 * Maps a legacy internal href onto its canonical `/collections/...` equivalent so
 * internal links point straight at the indexable URL instead of hopping a redirect.
 * Handles `/product/<id|slug>`, `/product/<category>`, `/product/<category>/<slug>`
 * and `/collections/category/<category>`. Unknown hrefs are returned untouched.
 */
export function resolveCanonicalHref(href: string, products: ResolvableProduct[]) {
  if (!href.startsWith('/product/') && !href.startsWith('/collections/category/')) {
    return href;
  }

  const [pathname] = href.split(/[?#]/);
  const segments = pathname.split('/').filter(Boolean);
  const identifier = segments[segments.length - 1];

  if (!identifier) return href;

  if (segments[0] === 'product' && segments.length >= 3) {
    const categoryIdentifier = segments[segments.length - 2];
    const categoryProduct = findProductInCategory(products, categoryIdentifier, identifier);
    if (categoryProduct) return getCollectionProductPath(categoryProduct);
  }

  const product = products.find((item) => item.slug === identifier || item.id === identifier);
  if (product) return getCollectionProductPath(product);

  const category = products
    .flatMap(getProductCategories)
    .find((item) => slugifySegment(item) === identifier);
  if (category) return getCollectionCategoryPath(category);

  return href;
}
