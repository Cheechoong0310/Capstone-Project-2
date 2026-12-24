import type { Metadata } from 'next';
import { Suspense } from 'react';
import CollectionsClient from './CollectionsClient';
import CollectionsFallback from './CollectionsFallback';
import CollectionJsonLd from '../../components/seo/CollectionJsonLd';
import { COLLECTIONS_HUB_COPY } from '../../content/collections';
import { getCatalogProducts, getCatalogTaxonomy } from '../../lib/catalog';
import { fitTitle } from '../../lib/seoTitle';

const siteUrl = 'https://steermaster.my';

export const metadata: Metadata = {
  // No trailing ` | Steermaster` — layout.tsx applies `template: '%s | Steermaster'`,
  // and pages that repeated it were rendering the brand twice in the SERP.
  title: fitTitle(COLLECTIONS_HUB_COPY.title),
  description: COLLECTIONS_HUB_COPY.description,
  keywords:
    'BMW steering wheel collection Malaysia, BMW digital meter, crystal gear knob BMW, CS steering BMW, carbon fibre steering wheel',
  alternates: {
    canonical: `${siteUrl}/collections`,
  },
  openGraph: {
    title: COLLECTIONS_HUB_COPY.title,
    description: COLLECTIONS_HUB_COPY.description,
    url: `${siteUrl}/collections`,
    type: 'website',
    locale: 'en_MY',
    siteName: 'Steermaster',
  },
};

export default async function CollectionsPage() {
  const products = await getCatalogProducts();
  const taxonomy = await getCatalogTaxonomy(products);

  const copy = { body: [] as string[] };

  return (
    <>
      <CollectionJsonLd
        products={products}
        name={COLLECTIONS_HUB_COPY.heading}
        description={COLLECTIONS_HUB_COPY.intro}
        url={`${siteUrl}/collections`}
      />
      <Suspense fallback={<CollectionsFallback products={products} copy={copy} />}>
        <CollectionsClient
          products={products}
          categoryOrder={taxonomy.categories}
          tagOrder={taxonomy.tags}
          tagOrderByCategory={taxonomy.tagOrderByCategory}
          copy={copy}
        />
      </Suspense>
    </>
  );
}
