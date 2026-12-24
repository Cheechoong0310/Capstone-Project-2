import { getProductCategories } from '../../../../lib/productCategories';
import { notFound, permanentRedirect } from 'next/navigation';
import { getCatalogProducts } from '../../../../lib/catalog';
import { getCollectionCategoryPath, slugifySegment } from '../../../../lib/routes';

/**
 * Legacy route — `/collections/<category>` is the canonical listing URL. This
 * duplicate address now 308s rather than serving the same page a second time.
 */
export default async function LegacyCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categorySlug } = await params;
  const products = await getCatalogProducts();
  const category = Array.from(new Set(products.flatMap(getProductCategories)))
    .find((item) => slugifySegment(item) === categorySlug);

  if (!category) notFound();

  permanentRedirect(getCollectionCategoryPath(category));
}
