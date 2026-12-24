import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import ComparisonTable from '../../../components/seo/ComparisonTable';
import ContentPageHero from '../../../components/seo/ContentPageHero';
import DefinitionBlock from '../../../components/seo/DefinitionBlock';
import FAQList from '../../../components/seo/FAQList';
import RelatedLinksSection from '../../../components/seo/RelatedLinksSection';
import ArticleTestimonial from '../../../components/seo/ArticleTestimonial';
import ArticleMedia from '../../../components/seo/ArticleMedia';
import LivePriceTable from '../../../components/seo/LivePriceTable';
import { mediaByIds } from '../../../content/media';
import { blogArticles, getBlogArticle } from '../../../content/geo';

const siteUrl = 'https://steermaster.my';

export function generateStaticParams() {
  return blogArticles.map((article) => ({ slug: article.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = getBlogArticle(slug);

  if (!article) {
    return {
      title: 'Article Not Found',
    };
  }

  return {
    title: article.title,
    description: article.description,
    alternates: {
      canonical: `${siteUrl}/blog/${article.slug}`,
    },
    openGraph: {
      title: article.title,
      description: article.description,
      url: `${siteUrl}/blog/${article.slug}`,
      type: 'article',
      locale: 'en_MY',
      siteName: 'Steermaster',
    },
  };
}

export default async function BlogArticlePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const article = getBlogArticle(slug);

  if (!article) {
    notFound();
  }

  const articleStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.description,
    author: {
      '@type': 'Organization',
      name: 'Steermaster',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Steermaster',
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/steermaster-logo.png`,
      },
    },
    mainEntityOfPage: `${siteUrl}/blog/${article.slug}`,
    url: `${siteUrl}/blog/${article.slug}`,
    // Was a single hardcoded date on every article, so "updated" meant nothing.
    datePublished: article.publishedAt,
    dateModified: article.updatedAt,
  };

  // Only emitted because FAQList renders these same questions visibly below.
  const faqStructuredData = article.faqs.length
    ? {
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        mainEntity: article.faqs.map((faq) => ({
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
      { '@type': 'ListItem', position: 2, name: 'Blog', item: `${siteUrl}/blog` },
      { '@type': 'ListItem', position: 3, name: article.title, item: `${siteUrl}/blog/${article.slug}` },
    ],
  };

  return (
    <>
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

      <div className="min-h-screen bg-white dark:bg-steer-darker pt-28 pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <ContentPageHero
            eyebrow="BMW Steering Wheel Article"
            title={article.title}
            intro={article.intro}
            backHref="/blog"
            backLabel="Back to articles"
          />

          <DefinitionBlock>{article.definition}</DefinitionBlock>

          <div className="space-y-12">
            {article.sections.map((section) => (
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
                {section.table ? <ComparisonTable {...section.table} /> : null}
                {section.livePriceCategory ? (
                  <LivePriceTable category={section.livePriceCategory} />
                ) : null}
                {section.testimonialId ? (
                  <ArticleTestimonial id={section.testimonialId} />
                ) : null}
                {section.mediaIds ? (
                  <ArticleMedia
                    items={mediaByIds(section.mediaIds)}
                    caption={section.mediaCaption}
                  />
                ) : null}
              </section>
            ))}
          </div>

          <div className="mt-12">
            <FAQList items={article.faqs} />
          </div>

          <RelatedLinksSection items={article.relatedLinks} />
        </div>
      </div>
    </>
  );
}
