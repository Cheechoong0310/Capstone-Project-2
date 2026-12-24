import Link from 'next/link';
import type { Product } from '../../types';
import type { CollectionCopy } from '../../content/collections';
import { getCollectionProductPath } from '../../lib/routes';

/**
 * Server-rendered fallback for the collections list.
 *
 * `CollectionsClient` uses `useSearchParams()`, which de-opts the Suspense
 * subtree to client rendering during static generation — Next emits THIS
 * fallback into the prerendered HTML. Rendering real <a href> links here gives
 * Googlebot a crawlable path to every collection item from the /collections hub
 * (the client grid replaces it on hydration).
 *
 * The supporting copy is duplicated in `CollectionsClient` on purpose: the
 * fallback covers the raw-HTML crawl, the client covers the JavaScript render
 * pass. Both need to carry it.
 */
export default function CollectionsFallback({
  products,
  copy,
}: {
  products: Product[];
  copy: Pick<CollectionCopy, 'body'>;
}) {
  return (
    <div className="max-w-7xl mx-auto px-6 py-24">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <Link
            key={product.id}
            href={getCollectionProductPath(product)}
            className="flex flex-col p-6 rounded-3xl bg-[#FAFAFA] dark:bg-[#080808] border border-transparent hover:border-steer-red/20 transition-colors"
          >
            <h2 className="text-base font-semibold tracking-tight text-black dark:text-white leading-tight">
              {product.name}
            </h2>
            <span className="text-[10px] font-medium text-black/40 dark:text-white/40 mt-1 uppercase tracking-widest">
              {product.category} · {product.fitment}
            </span>
            <span className="text-lg font-bold text-steer-red mt-3">
              RM {product.price.toLocaleString()}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
