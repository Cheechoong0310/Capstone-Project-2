import { getProductCategories } from '../../../lib/productCategories';
import { notFound, permanentRedirect } from 'next/navigation';
import { getCatalogProducts } from '../../../lib/catalog';
import { getCollectionCategoryPath, getCollectionProductPath, slugifySegment } from '../../../lib/routes';

/**
 * Legacy route. `/collections/<category>/<slug>` is the canonical product URL and
 * `/collections/<category>` the canonical listing URL. This path used to serve the
 * same content under a second address, which tripled the crawl surface on a site
 * where crawl budget — not access — is the binding constraint. It now 308s instead.
 */
export default async function LegacyProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const products = await getCatalogProducts();

  const product = products.find((item) => item.slug === id || item.id === id);
  if (product) {
    permanentRedirect(getCollectionProductPath(product));
  }

  const category = Array.from(new Set(products.flatMap(getProductCategories)))
    .find((item) => slugifySegment(item) === id);
  if (category) {
    permanentRedirect(getCollectionCategoryPath(category));
  }

  notFound();
}
