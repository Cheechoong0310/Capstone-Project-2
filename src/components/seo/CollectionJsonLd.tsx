import type { Product } from '../../types';
import { getCollectionCategoryPath, getCollectionProductPath } from '../../lib/routes';

const siteUrl = 'https://steermaster.my';

/**
 * `CollectionPage` + `ItemList` + `BreadcrumbList` for the collection listings.
 *
 * Without an `ItemList`, Google has nothing telling it that a listing page
 * contains discrete products, so it will not surface the individual items (or
 * deep-link straight to them) from the listing. These pages previously carried
 * only the site-wide Organization/LocalBusiness/WebSite graph inherited from the
 * root layout.
 *
 * MUST be rendered from the server component, above the `<Suspense>` boundary —
 * `CollectionsClient` calls `useSearchParams()`, which de-opts its subtree to
 * client rendering, so anything inside it is absent from the prerendered HTML.
 */
export default function CollectionJsonLd({
  products,
  category,
  name,
  description,
  url,
}: {
  products: Product[];
  /** Omitted on the `/collections` hub; set on a category listing. */
  category?: string;
  name: string;
  description: string;
  /** Absolute URL of this listing page. */
  url: string;
}) {
  const itemList = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name,
    description,
    url,
    isPartOf: { '@type': 'WebSite', name: 'Steermaster', url: siteUrl },
    mainEntity: {
      '@type': 'ItemList',
      numberOfItems: products.length,
      itemListOrder: 'https://schema.org/ItemListOrderAscending',
      itemListElement: products.map((product, index) => {
        const productUrl = `${siteUrl}${getCollectionProductPath(product)}`;

        return {
          '@type': 'ListItem',
          position: index + 1,
          url: productUrl,
          item: {
            '@type': 'Product',
            '@id': productUrl,
            name: product.name,
            url: productUrl,
            image: product.image,
            category: product.category,
            brand: { '@type': 'Brand', name: 'Steermaster' },
            offers: {
              '@type': 'Offer',
              url: productUrl,
              price: product.price,
              priceCurrency: 'MYR',
              availability: 'https://schema.org/InStock',
              itemCondition: 'https://schema.org/NewCondition',
            },
          },
        };
      }),
    },
  };

  const breadcrumb = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Collections', item: `${siteUrl}/collections` },
      ...(category
        ? [
            {
              '@type': 'ListItem',
              position: 3,
              name: category,
              item: `${siteUrl}${getCollectionCategoryPath(category)}`,
            },
          ]
        : []),
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(itemList) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumb) }}
      />
    </>
  );
}
