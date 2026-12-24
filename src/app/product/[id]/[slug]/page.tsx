import { notFound, permanentRedirect } from 'next/navigation';
import { getCatalogProducts } from '../../../../lib/catalog';
import { findProductInCategory, getCollectionProductPath } from '../../../../lib/routes';

/**
 * Legacy route — see the note in `../page.tsx`. Redirects to the canonical
 * `/collections/<category>/<slug>` product URL.
 */
export default async function LegacyProductSlugPage({
  params,
}: {
  params: Promise<{ id: string; slug: string }>;
}) {
  const { id, slug } = await params;
  const products = await getCatalogProducts();
  const product = findProductInCategory(products, id, slug);

  if (!product) notFound();

  permanentRedirect(getCollectionProductPath(product));
}
