import { getProductCategories, hasProductCategory } from '../../../lib/productCategories';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';
import CollectionsClient from '../CollectionsClient';
import CollectionsFallback from '../CollectionsFallback';
import CollectionJsonLd from '../../../components/seo/CollectionJsonLd';
import { getCollectionCopy } from '../../../content/collections';
import { getCatalogProducts, getCatalogTaxonomy } from '../../../lib/catalog';
import { getCollectionCategoryPath, slugifySegment } from '../../../lib/routes';
import { fitTitle } from '../../../lib/seoTitle';

const siteUrl = 'https://steermaster.my';

async function getCategory(categorySlug: string) {
  const products = await getCatalogProducts();
  const categories = Array.from(new Set(products.flatMap(getProductCategories))).sort();
  const category = categories.find((item) => slugifySegment(item) === categorySlug);

  return { products, category };
}

export async function generateStaticParams() {
  const products = await getCatalogProducts();
  const categories = Array.from(new Set(products.flatMap(getProductCategories))).sort();

  return categories.map((category) => ({
    category: slugifySegment(category),
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category: categorySlug } = await params;
  const { products, category } = await getCategory(categorySlug);

  if (!category) {
    return {
      title: 'Collections',
      robots: { index: false, follow: true },
    };
  }

  const categoryProducts = products.filter((product) => hasProductCategory(product, category));
  const copy = getCollectionCopy(category, categoryProducts);
  const url = `${siteUrl}${getCollectionCategoryPath(category)}`;

  return {
    // `${category} Collection` targeted a phrase nobody searches, and the trailing
    // brand was duplicated by layout.tsx's title template.
    title: fitTitle(copy.title),
    description: copy.description,
    alternates: { canonical: url },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url,
      type: 'website',
      locale: 'en_MY',
      siteName: 'Steermaster',
      ...(categoryProducts[0]?.image
        ? { images: [{ url: categoryProducts[0].image, alt: copy.heading }] }
        : {}),
    },
  };
}

export default async function CollectionCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category: categorySlug } = await params;
  const { products, category } = await getCategory(categorySlug);

  if (!category) notFound();

  const categoryProducts = products.filter((product) => hasProductCategory(product, category));
  const taxonomy = await getCatalogTaxonomy(products);
  const copy = getCollectionCopy(category, categoryProducts);

  return (
    <>
      <CollectionJsonLd
        products={categoryProducts}
        category={category}
        name={copy.heading}
        description={copy.intro}
        url={`${siteUrl}${getCollectionCategoryPath(category)}`}
      />
      <Suspense
        fallback={
          <CollectionsFallback products={categoryProducts} copy={copy} />
        }
      >
        <CollectionsClient
          products={products}
          initialCategory={category}
          categoryOrder={taxonomy.categories}
          tagOrder={taxonomy.tags}
          tagOrderByCategory={taxonomy.tagOrderByCategory}
          copy={copy}
        />
      </Suspense>
    </>
  );
}
