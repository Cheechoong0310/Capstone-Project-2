import type { Product } from '../types';

/** Category names cannot contain newlines; the existing text column stores one per line. */
export function parseProductCategories(value: string) {
  const categories = Array.from(new Set(value.split(/\r?\n/).map((name) => name.trim().replace(/\s+/g, ' ')).filter(Boolean)));
  return categories.length ? categories : ['Uncategorized'];
}

export function getProductCategories(product: Pick<Product, 'category' | 'categories'>): string[] {
  return product.categories?.length ? product.categories : parseProductCategories(product.category);
}

export function hasProductCategory(product: Pick<Product, 'category' | 'categories'>, category: string) {
  return getProductCategories(product).includes(category);
}
