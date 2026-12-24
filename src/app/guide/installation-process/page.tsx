import type { Metadata } from 'next';
import Link from 'next/link';
import { CheckCircle, Wrench } from 'lucide-react';
import ContentPageHero from '../../../components/seo/ContentPageHero';
import DefinitionBlock from '../../../components/seo/DefinitionBlock';
import FAQList from '../../../components/seo/FAQList';
import RelatedLinksSection from '../../../components/seo/RelatedLinksSection';
import {
  installationIncluded,
  installationOptionalNotes,
  installationSteps,
} from '../../../content/geo';

export const metadata: Metadata = {
  title: 'BMW Steering Wheel Installation Process',
  description:
    'See the verified BMW steering wheel installation process used by Steermaster, including timing, factory airbag compatibility, and what is included in the service.',
  keywords:
    'BMW steering wheel installation process, factory airbag steering wheel installation, custom steering wheel installation Malaysia',
  alternates: {
    canonical: 'https://steermaster.my/guide/installation-process',
  },
  openGraph: {
    title: 'BMW Steering Wheel Installation Process',
    description:
      'See the verified BMW steering wheel installation process used by Steermaster, including timing, factory airbag compatibility, and what is included in the service.',
    url: 'https://steermaster.my/guide/installation-process',
    type: 'website',
    locale: 'en_MY',
    siteName: 'Steermaster',
  },
};

export default function InstallationProcessPage() {
  const howToStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'HowTo',
    url: 'https://steermaster.my/guide/installation-process',
    name: 'BMW steering wheel installation process',
    description:
      'A 2-3 hour professional BMW steering wheel installation process with factory airbag compatibility and system checks.',
    totalTime: 'PT3H',
    step: installationSteps.map((step, index) => ({
      '@type': 'HowToStep',
      position: index + 1,
      name: step.name,
      text: step.description,
    })),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(howToStructuredData) }}
      />

      <div className="min-h-screen bg-white dark:bg-steer-darker pt-28 pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <ContentPageHero
            eyebrow="Installation Process"
            title="What happens during a BMW steering wheel installation."
            intro="This page narrows the process down to the verified installation steps, timing expectations, and included service elements already published by Steermaster."
            backHref="/guide"
            backLabel="Back to guide"
          />

          <DefinitionBlock>
            BMW steering wheel installation is presented by Steermaster as a 2-3 hour
            professional service that covers factory wheel removal, factory-compatible airbag
            transfer, custom wheel fitment, and post-installation system checks. The
            goal is to change the steering wheel without compromising airbag
            compatibility or fitment quality.
          </DefinitionBlock>

          <section className="mb-12">
            <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-white mb-6">
              Step-by-step installation flow
            </h2>

            <div className="space-y-6">
              {installationSteps.map((step, index) => (
                <div key={step.name} className="flex gap-4">
                  <div className="flex-shrink-0 w-10 h-10 rounded-full bg-steer-red text-white flex items-center justify-center font-semibold">
                    {index + 1}
                  </div>
                  <div className="flex-1 rounded-3xl border border-black/8 dark:border-white/8 bg-[#F7F7F7] dark:bg-[#0A0A0A] p-5 md:p-6">
                    <div className="flex items-center gap-3 mb-3">
                      <Wrench size={18} className="text-steer-red" />
                      <span className="text-xs font-bold tracking-[0.25em] uppercase text-black/45 dark:text-white/45">
                        {step.minutes}
                      </span>
                    </div>
                    <h3 className="text-xl font-semibold text-black dark:text-white mb-2">
                      {step.name}
                    </h3>
                    <p className="text-base leading-8 text-black/65 dark:text-white/60">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="mb-12 grid gap-6 lg:grid-cols-2">
            <div className="rounded-[2rem] border border-black/8 dark:border-white/8 bg-white dark:bg-[#0B0B0B] p-6 md:p-8">
              <h2 className="text-2xl font-semibold text-black dark:text-white mb-5">
                What is included
              </h2>
              <div className="space-y-4">
                {installationIncluded.map((item) => (
                  <div key={item} className="flex items-start gap-3">
                    <CheckCircle className="text-green-600 flex-shrink-0 mt-1" size={18} />
                    <p className="text-sm md:text-base leading-7 text-black/65 dark:text-white/60">
                      {item}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-[2rem] border border-black/8 dark:border-white/8 bg-[#F7F7F7] dark:bg-[#0A0A0A] p-6 md:p-8">
              <h2 className="text-2xl font-semibold text-black dark:text-white mb-5">
                Optional or separate items
              </h2>
              <div className="space-y-4">
                {installationOptionalNotes.map((item) => (
                  <p
                    key={item}
                    className="text-sm md:text-base leading-7 text-black/65 dark:text-white/60"
                  >
                    {item}
                  </p>
                ))}
              </div>
            </div>
          </section>

          <FAQList
            items={[
              {
                question: 'How long does the installation take?',
                answer:
                  'Steermaster publishes the service as a 2-3 hour professional installation process.',
              },
              {
                question: 'Does the process keep the factory airbag?',
                answer:
                  'Yes. The published process is built around factory airbag compatibility and post-installation checks.',
              },
            ]}
          />

          <RelatedLinksSection
            items={[
              {
                title: 'Read the main guide',
                description: 'Return to the broader BMW steering wheel upgrade guide.',
                href: '/guide',
              },
              {
                title: 'Compare materials',
                description: 'See carbon fiber and leather side by side.',
                href: '/compare/carbon-fiber-vs-leather',
              },
              {
                title: 'Browse products',
                description: 'View the current steering wheel lineup.',
                href: '/collections',
              },
            ]}
          />

          <div className="mt-10">
            <Link
              href="/guide"
              className="inline-flex items-center rounded-full border border-black/10 dark:border-white/10 px-5 py-3 text-sm font-medium text-black dark:text-white transition-colors hover:border-steer-red hover:text-steer-red"
            >
              Back to the full guide
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
