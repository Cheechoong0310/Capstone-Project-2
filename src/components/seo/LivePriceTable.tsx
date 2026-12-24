import { hasProductCategory } from '../../lib/productCategories';
import Link from 'next/link';
import { getCatalogProducts } from '../../lib/catalog';
import { getCollectionProductPath } from '../../lib/routes';

/**
 * Prices read from the live Supabase catalogue at render time.
 *
 * The blog articles previously hardcoded their own price tables, and every one
 * of them had drifted badly — quoting RM2,500-5,500 for steering wheels that
 * actually sell for RM599-1,899. Wrong prices in an article aimed at buyers is a
 * commercial problem before it is an SEO one, and a hand-maintained copy of a
 * live catalogue will always drift again. So this reads the catalogue instead.
 */
export default async function LivePriceTable({
  category,
  caption,
  limit = 20,
}: {
  /** Category name as stored in the CMS, e.g. "Steering Wheel". */
  category: string;
  caption?: string;
  limit?: number;
}) {
  const products = await getCatalogProducts();
  const all = products
    .filter((product) => hasProductCategory(product, category))
    .sort((a, b) => a.price - b.price);

  if (all.length === 0) return null;

  const rows = all.slice(0, limit);
  // Range must come from the FULL set, not the truncated rows — computing it
  // from `rows` reported the range as RM599-1,299 when the catalogue actually
  // tops out at RM1,899, i.e. the caption understated the range it summarised.
  const low = all[0].price;
  const high = all[all.length - 1].price;
  const hidden = all.length - rows.length;

  return (
    <figure className="my-10">
      <div className="overflow-x-auto rounded-2xl border border-black/8 dark:border-white/8">
        <table className="w-full border-collapse text-left text-sm">
          <caption className="sr-only">
            {caption || `Current ${category} prices at Steermaster Malaysia`}
          </caption>
          <thead>
            <tr className="bg-[#FAFAFA] dark:bg-[#0B0B0B]">
              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-black/45 dark:text-white/40">
                Model
              </th>
              <th className="px-4 py-3 text-[10px] font-bold uppercase tracking-widest text-black/45 dark:text-white/40">
                Fitment
              </th>
              <th className="px-4 py-3 text-right text-[10px] font-bold uppercase tracking-widest text-black/45 dark:text-white/40">
                Price
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((product) => (
              <tr
                key={product.id}
                className="border-t border-black/6 dark:border-white/6 align-top"
              >
                <td className="px-4 py-3">
                  <Link
                    href={getCollectionProductPath(product)}
                    className="font-medium text-black/80 hover:text-steer-red dark:text-white/75 dark:hover:text-steer-red transition-colors"
                  >
                    {product.name}
                  </Link>
                </td>
                <td className="px-4 py-3 text-black/55 dark:text-white/50">{product.fitment}</td>
                <td className="px-4 py-3 text-right font-semibold tabular-nums text-steer-red whitespace-nowrap">
                  RM {product.price.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <figcaption className="mt-3 text-[13px] text-black/45 dark:text-white/40">
        {caption ||
          `Live ${category.toLowerCase()} pricing, RM${low.toLocaleString()}–RM${high.toLocaleString()} across ${all.length} models` +
            (hidden > 0 ? ` (${rows.length} shown)` : '') +
            '. Product only; installation is quoted separately.'}
      </figcaption>
    </figure>
  );
}
