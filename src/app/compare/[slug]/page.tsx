import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ContentPageHero from '../../../components/seo/ContentPageHero';
import ComparisonTable from '../../../components/seo/ComparisonTable';
import DefinitionBlock from '../../../components/seo/DefinitionBlock';
import FAQList from '../../../components/seo/FAQList';
import RelatedLinksSection from '../../../components/seo/RelatedLinksSection';
import { comparePages, getComparePage } from '../../../content/geo';

const siteUrl = 'https://steermaster.my';

export function generateStaticParams() {
  return comparePages.map((page) => ({ slug: page.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getComparePage(slug);

  if (!page) {
    return {
      title: 'Comparison Not Found',
    };
  }

  return {
    title: page.title,
    description: page.description,
    alternates: {
      canonical: `${siteUrl}/compare/${page.slug}`,
    },
    openGraph: {
      title: page.title,
      description: page.description,
      url: `${siteUrl}/compare/${page.slug}`,
      type: 'article',
      locale: 'en_MY',
      siteName: 'Steermaster',
    },
  };
}

export default async function CompareDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const page = getComparePage(slug);

  if (!page) {
    notFound();
  }

  // Compare pages carried only the site-wide Organization/LocalBusiness/WebSite
  // graph from the root layout — no schema of their own, despite being editorial
  // content with a real FAQ block rendered on the page.
  const articleStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: page.title,
    description: page.description,
    author: { '@type': 'Organization', name: 'Steermaster' },
    publisher: {
      '@type': 'Organization',
      name: 'Steermaster',
      logo: { '@type': 'ImageObject', url: `${siteUrl}/steermaster-logo.png` },
    },
    mainEntityOfPage: `${siteUrl}/compare/${page.slug}`,
    url: `${siteUrl}/compare/${page.slug}`,
  };

  // Only emitted because FAQList renders these same questions visibly on the page.
  const faqStructuredData = page.faqs.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: page.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: { '@type': 'Answer', text: faq.answer },
        })),
      }
    : null;

  const breadcrumbStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl },
      { '@type': 'ListItem', position: 2, name: 'Compare', item: `${siteUrl}/compare` },
      { '@type': 'ListItem', position: 3, name: page.title, item: `${siteUrl}/compare/${page.slug}` },
    ],
  };

  return (
    <div className="min-h-screen bg-white dark:bg-steer-darker pt-28 pb-24">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(articleStructuredData) }}
      />
      {faqStructuredData ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
        />
      ) : null}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbStructuredData) }}
      />
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <ContentPageHero
          eyebrow="BMW Steering Wheel Comparison"
          title={page.title}
          intro={page.intro}
          backHref="/compare"
          backLabel="Back to compare guides"
        />

        <DefinitionBlock>{page.definition}</DefinitionBlock>

        <ComparisonTable {...page.table} />

        <div className="space-y-12">
          {page.sections.map((section) => (
            <section key={section.title}>
              <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-white mb-5">
                {section.title}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p
                  key={paragraph}
                  className="text-base md:text-lg leading-8 text-black/65 dark:text-white/60 mb-4"
                >
                  {paragraph}
                </p>
              ))}
              {section.bullets ? (
                <ul className="space-y-3 text-base md:text-lg leading-8 text-black/65 dark:text-white/60 list-disc pl-5">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <div className="mt-12">
          <FAQList items={page.faqs} />
        </div>

        <RelatedLinksSection items={page.relatedLinks} />
      </div>
    </div>
  );
}
