import Link from 'next/link';
import type { RelatedLinkItem } from '../../content/geo';
import { getCatalogProducts } from '../../lib/catalog';
import { resolveCanonicalHref } from '../../lib/routes';

export default async function RelatedLinksSection({
  title = 'Related next steps',
  items,
}: {
  title?: string;
  items: RelatedLinkItem[];
}) {
  // The editorial content in `content/geo.ts` links to products by legacy
  // `/product/<id>` paths. Those now redirect, so resolve them to the canonical
  // `/collections/...` URL and let the internal link land on the indexable page.
  const products = await getCatalogProducts();
  const resolvedItems = items
    .map((item) => ({ ...item, href: resolveCanonicalHref(item.href, products) }))
    // An href still on /product/ has no catalog match — the product was removed.
    // Drop it rather than link a hub page into a 404.
    .filter((item) => !item.href.startsWith('/product/'));

  if (resolvedItems.length === 0) return null;

  return (
    <section className="mt-16 md:mt-20">
      <div className="flex items-center gap-2 mb-4">
        <div className="w-5 h-px bg-steer-red" />
        <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-steer-red">
          {title}
        </span>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {resolvedItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="rounded-3xl border border-black/8 dark:border-white/8 bg-white dark:bg-[#0B0B0B] p-6 transition-colors hover:border-steer-red"
          >
            <h3 className="text-lg font-semibold text-black dark:text-white mb-2">
              {item.title}
            </h3>
            <p className="text-sm leading-7 text-black/65 dark:text-white/55">
              {item.description}
            </p>
          </Link>
        ))}
      </div>
    </section>
  );
}
