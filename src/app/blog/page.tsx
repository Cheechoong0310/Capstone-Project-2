import type { Metadata } from 'next';
import Link from 'next/link';
import { blogArticles } from '../../content/geo';
import ContentPageHero from '../../components/seo/ContentPageHero';

export const metadata: Metadata = {
  title: 'BMW Steering Wheel Blog',
  description:
    'Educational BMW steering wheel articles covering materials, compatibility, installation, and upgrade decisions using verified Steermaster data.',
  alternates: {
    canonical: 'https://steermaster.my/blog',
  },
  openGraph: {
    title: 'BMW Steering Wheel Blog',
    description:
      'Educational BMW steering wheel articles covering materials, compatibility, installation, and upgrade decisions using verified Steermaster data.',
    url: 'https://steermaster.my/blog',
    type: 'website',
    locale: 'en_MY',
    siteName: 'Steermaster',
  },
};

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-steer-darker pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <ContentPageHero
          eyebrow="BMW Steering Wheel Articles"
          title="Educational content built for searchable answers."
          intro="These articles turn Steermaster product and guide data into answer-first resources around materials, fitment, and upgrade decisions."
          backHref="/"
          backLabel="Back to home"
        />

        <section className="mb-12 rounded-[2rem] border border-black/8 dark:border-white/8 bg-[#F7F7F7] dark:bg-[#0A0A0A] p-6 md:p-8">
          <p className="text-base md:text-lg leading-8 text-black/70 dark:text-white/65">
            Start here if you want a broader explanation than the comparison pages. Each
            article is written around direct search intent and only uses verified facts
            already present in Steermaster product, guide, and machine-readable content.
          </p>
        </section>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {blogArticles.map((article) => (
            <Link
              key={article.slug}
              href={`/blog/${article.slug}`}
              className="rounded-3xl border border-black/8 dark:border-white/8 bg-white dark:bg-[#0B0B0B] p-6 transition-colors hover:border-steer-red"
            >
              <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-steer-red mb-3">
                Article
              </div>
              <h2 className="text-2xl font-semibold text-black dark:text-white mb-3">
                {article.title}
              </h2>
              <p className="text-sm leading-7 text-black/65 dark:text-white/55">
                {article.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
