import { getProductCategories } from '../lib/productCategories';
import { MetadataRoute } from 'next';
import { blogArticles, comparePages } from '../content/geo';
import { getCatalogProducts } from '../lib/catalog';
import { getCollectionCategoryPath, getCollectionProductPath } from '../lib/routes';

/**
 * Rendered per request.
 *
 * `export const revalidate = 3600` did NOT work here: Next classified this route
 * as fully static (`○` in the build output, no `x-nextjs-prerender` header on the
 * response), so the file was frozen at deploy time and `revalidatePath` never
 * reached it. Observed live at `age: 168075` — 46 hours stale — still listing
 * `/collections/head-unit` after that category was renamed, i.e. submitting two
 * 404s to Google in the one file it trusts most.
 *
 * The underlying Supabase fetch is still cached (60s, tagged `catalogCacheTag`),
 * so this costs a cache read per request, not a database round trip.
 */
export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const baseUrl = 'https://steermaster.my';
  const currentDate = new Date();
  const products = await getCatalogProducts();

  const routes: MetadataRoute.Sitemap = [
    {
      url: baseUrl,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 1,
    },
    {
      url: `${baseUrl}/guide`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/about`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/collections`,
      lastModified: currentDate,
      changeFrequency: 'weekly',
      priority: 0.9,
    },
    {
      url: `${baseUrl}/compare`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/guide/installation-process`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: `${baseUrl}/blog`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: `${baseUrl}/return-policy`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.5,
    },
  ];

  comparePages.forEach((page) => {
    routes.push({
      url: `${baseUrl}/compare/${page.slug}`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.75,
    });
  });

  blogArticles.forEach((article) => {
    routes.push({
      url: `${baseUrl}/blog/${article.slug}`,
      lastModified: currentDate,
      changeFrequency: 'monthly',
      priority: 0.7,
    });
  });

  // Per-URL lastmod. Stamping every entry with the build time made the signal
  // worthless — Google discounts a lastmod that is uniform across a whole site.
  // createdAt is the only change timestamp the catalog records today; if an
  // `updated_at` column is added to Supabase, prefer it here.
  products.forEach((product) => {
    const lastModified = product.createdAt ? new Date(product.createdAt) : currentDate;

    routes.push({
      url: `${baseUrl}${getCollectionProductPath(product)}`,
      lastModified: Number.isNaN(lastModified.getTime()) ? currentDate : lastModified,
      changeFrequency: 'monthly',
      priority: 0.8,
    });
  });

  // Category listings were missing entirely even though they are the main hub
  // pages linking to every product.
  Array.from(new Set(products.flatMap(getProductCategories)))
    .sort()
    .forEach((category) => {
      routes.push({
        url: `${baseUrl}${getCollectionCategoryPath(category)}`,
        lastModified: currentDate,
        changeFrequency: 'weekly',
        priority: 0.85,
      });
    });

  return routes;
}
