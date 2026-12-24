import type { Metadata } from 'next';
import Link from 'next/link';
import { comparePages } from '../../content/geo';
import ContentPageHero from '../../components/seo/ContentPageHero';

export const metadata: Metadata = {
  title: 'BMW Steering Wheel Comparison Guides',
  description:
    'Compare BMW steering wheel materials, shapes, and fitment using verified Steermaster data on pricing, weight, installation time, and compatibility.',
  keywords:
    'BMW steering wheel comparison, carbon fiber vs leather steering wheel, flat bottom vs round BMW wheel, F30 vs G20 compatibility',
  alternates: {
    canonical: 'https://steermaster.my/compare',
  },
  openGraph: {
    title: 'BMW Steering Wheel Comparison Guides',
    description:
      'Compare BMW steering wheel materials, shapes, and fitment using verified Steermaster data on pricing, weight, installation time, and compatibility.',
    url: 'https://steermaster.my/compare',
    type: 'website',
    locale: 'en_MY',
    siteName: 'Steermaster',
  },
};

export default function CompareIndexPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-steer-darker pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <ContentPageHero
          eyebrow="Compare BMW Steering Wheel Options"
          title="Comparison pages built for clear answers."
          intro="These guides compare BMW steering wheel materials, shapes, and fitment paths using verified Steermaster pricing, weight, compatibility, and installation details."
          backHref="/"
          backLabel="Back to home"
        />

        <section className="mb-12 rounded-[2rem] border border-black/8 dark:border-white/8 bg-[#F7F7F7] dark:bg-[#0A0A0A] p-6 md:p-8">
          <p className="text-base md:text-lg leading-8 text-black/70 dark:text-white/65">
            If you are deciding between carbon fiber and leather, flat bottom and round,
            or F30 and G20 compatibility, start with the page that matches your main
            buying question. Each comparison focuses on extractable facts rather than
            general marketing copy.
          </p>
        </section>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {comparePages.map((page) => (
            <Link
              key={page.slug}
              href={`/compare/${page.slug}`}
              className="rounded-3xl border border-black/8 dark:border-white/8 bg-white dark:bg-[#0B0B0B] p-6 transition-colors hover:border-steer-red"
            >
              <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-steer-red mb-3">
                Comparison Guide
              </div>
              <h2 className="text-2xl font-semibold text-black dark:text-white mb-3">
                {page.title}
              </h2>
              <p className="text-sm leading-7 text-black/65 dark:text-white/55">
                {page.description}
              </p>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
