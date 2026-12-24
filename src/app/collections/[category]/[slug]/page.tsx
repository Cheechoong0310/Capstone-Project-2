import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ProductClient from '../../../product/[id]/ProductClient';
import { getCatalogProducts } from '../../../../lib/catalog';
import { stripRichTextFormatting } from '../../../../lib/richText';
import {
  findProductInCategory,
  getCollectionProductPath,
  slugifySegment,
} from '../../../../lib/routes';
import { fitDescription, fitTitle } from '../../../../lib/seoTitle';

const siteUrl = 'https://steermaster.my';

export async function generateStaticParams() {
  const products = await getCatalogProducts();

  return products.map((product) => ({
    category: slugifySegment(product.category),
    slug: product.slug,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}): Promise<Metadata> {
  const { category: categorySlug, slug } = await params;
  const products = await getCatalogProducts();
  const product = findProductInCategory(products, categorySlug, slug);

  if (!product) {
    return {
      title: 'Product Not Found',
      description: 'The requested product could not be found.',
    };
  }

  const priceInRM = product.price;
  const plainDescription = stripRichTextFormatting(product.description);

  const isSteeringWheel = /steering/i.test(product.category);
  const fitmentKnown = !/model check/i.test(product.fitment);
  const price = `RM${priceInRM.toLocaleString()}`;

  // Longer answer block for Open Graph / social cards, where length is free.
  // The airbag line is steering-wheel only: it previously appeared on digital
  // meters and gear knobs too, where it made no sense.
  const aiDescription = [
    `The ${product.name} is a ${product.category.toLowerCase()} upgrade${fitmentKnown ? ` for ${product.fitment}` : ''}, priced at ${price}.`,
    product.features.length ? `It features ${product.features.slice(0, 3).join(', ')}.` : '',
    isSteeringWheel ? 'Your original airbag is retained.' : '',
    'Free delivery, with fitting available in Kuala Lumpur and Johor Bahru.',
    product.tagline || '',
  ].filter(Boolean).join(' ');

  // Meta description: whole sentences only, within 155 characters. The old one
  // sliced the answer block at 157 characters and appended "…", so every
  // product snippet ended mid-word.
  const metaDescription = fitDescription([
    `${product.name}${fitmentKnown ? ` for ${product.fitment}` : ''}, ${price}.`,
    product.features.length ? `${product.features.slice(0, 2).join(', ')}.` : '',
    isSteeringWheel ? 'Original airbag retained.' : '',
    'Free delivery; fitting in KL & Johor Bahru.',
  ]);

  const keywordSet = [
    product.name,
    `${product.name} Malaysia`,
    `${product.category.toLowerCase()} steering wheel Malaysia`,
    `carbon steering wheel BMW`,
    `carbon fiber steering wheel Malaysia`,
    `BMW ${product.category.toLowerCase()} upgrade`,
    `BMW aftermarket steering wheel Malaysia`,
    product.fitment,
    `BMW ${product.fitment} steering wheel`,
    ...product.tags,
    `custom BMW parts Malaysia`,
    `Steermaster Malaysia`,
  ].join(', ');

  return {
    // Name + price, with the brand only if it still fits in ~60 characters.
    // Long product names drop the brand rather than getting cut off.
    title: fitTitle(`${product.name} — ${price}`, product.name),
    description: metaDescription,
    keywords: keywordSet,
    alternates: {
      canonical: `${siteUrl}${getCollectionProductPath(product)}`,
    },
    openGraph: {
      title: `${product.name} | RM${priceInRM.toLocaleString()} — Steermaster Malaysia`,
      description: aiDescription,
      url: `${siteUrl}${getCollectionProductPath(product)}`,
      images: [
        {
          url: product.image,
          width: 1200,
          height: 630,
          alt: `${product.name} - BMW Custom Steering Wheel Malaysia`,
        },
      ],
      type: 'website',
      locale: 'en_MY',
    },
    twitter: {
      card: 'summary_large_image',
      title: `${product.name} | RM${priceInRM.toLocaleString()} — Steermaster`,
      description: aiDescription,
      images: [product.image],
    },
  };
}

export default async function CollectionProductPage({
  params,
}: {
  params: Promise<{ category: string; slug: string }>;
}) {
  const { category: categorySlug, slug } = await params;
  const products = await getCatalogProducts();
  const product = findProductInCategory(products, categorySlug, slug);

  if (!product) {
    notFound();
  }

  return <ProductClient id={product.id} products={products} />;
}
