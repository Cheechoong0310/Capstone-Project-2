import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { getCatalogProducts } from '../../lib/catalog';
import { resolveCanonicalHref } from '../../lib/routes';

export const metadata: Metadata = {
  title: 'F Series Steering Wheel Fitment Guide',
  description:
    'F Series BMW steering wheel fitment guide covering supported chassis groups, product catalog pricing, installation fees, and paddle shift activation rules.',
  keywords:
    'BMW F series steering wheel fitment, M3 style steering fitment, M5 M6 steering fitment, paddle shift activation BMW, F series steering wheel price',
  alternates: {
    canonical: 'https://steermaster.my/guide',
  },
  openGraph: {
    title: 'F Series Steering Wheel Fitment Guide',
    description:
      'F Series BMW steering wheel fitment guide covering supported chassis groups, product catalog pricing, installation fees, and paddle shift activation rules.',
    url: 'https://steermaster.my/guide',
    type: 'website',
    locale: 'en_MY',
    siteName: 'Steermaster',
  },
};

const groupA = [
  'BMW 1 Series: 2012-2023 (F20, F21, F52, F40)',
  'BMW 2 Series: 2016-2019 (F22, F23, F44, F45, F46)',
  'BMW 3 Series: 2013-2019 (F30, F31, F34, F35)',
  'BMW 3 Series GT: 2013-2020 (F34)',
  'BMW 4 Series: 2014-2020 (F32, F33, F36)',
  'BMW X1: 2016-2022 (F48, F49)',
  'BMW X2: 2018-2019 (F39)',
  'BMW X3: 2011-2016 (F25)',
  'BMW X4: 2014-2016 (F26)',
  'BMW X5: 2014-2018 (F15)',
  'BMW X6: 2014-2018 (F16)',
  'BMW M Series: M2 (2016-2020, F87), M3 (2014-2018, F80), M4 (2014-2019, F82, F83)',
];

const groupB = [
  'BMW 5 Series: 2011-2017 (F07, F10, F11, F18)',
  'BMW 5 Series GT: 2010-2017 (F07)',
  'BMW 6 Series: 2011-2016 (F06, F12, F13)',
  'BMW 7 Series: 2009-2014 (F01, F02, F03, F04)',
  'BMW M Series: M5 (2010-2016, F90), M6 (2013-2015, F12M, F13M)',
];

const groupC = [
  'BMW 1 Series: 2008-2011 (E81, E82, E87, E88)',
  'BMW 3 Series: 2005-2012 (E90, E91, E92, E93)',
  'BMW X1: 2012-2015 (E84)',
  'BMW X5: 2008-2013 (E70)',
  'BMW X6: 2008-2013 (E71)',
];

const products = [
  {
    name: 'M3/M5 Full Leather Steering',
    finish: 'Full Leather',
    price: 'RM649',
    href: '/product/19',
  },
  {
    name: 'M3/M5 Full Leather Steering [Black]',
    finish: 'Full Leather Black',
    price: 'RM699',
    href: '/product/20',
  },
  {
    name: 'M3/M5 Full Leather Flat Bottom Steering [Silver]',
    finish: 'Full Leather, Flat Bottom, Silver',
    price: 'RM799',
    href: '/product/17',
  },
  {
    name: 'M3/M5 Full Leather Flat Bottom Steering [Black]',
    finish: 'Full Leather, Flat Bottom, Black',
    price: 'RM799',
    href: '/product/18',
  },
  {
    name: 'M3/M5 Carbon Fibre [Silver] (Variant A)',
    finish: 'Carbon Fibre, Silver',
    price: 'RM1299',
    href: '/product/15',
  },
  {
    name: 'M3/M5 Carbon Fibre [Silver] (Variant B)',
    finish: 'Carbon Fibre',
    price: 'RM1349',
    href: '/product/16',
  },
];

const servicePricing = [
  ['Standard installation', 'RM100', 'Applicable to all models'],
  ['Paddle shift activation: coding only', 'RM50', 'For models that support direct activation'],
  ['Paddle shift activation: wiring and coding', 'RM250', 'For models that require physical wiring'],
];

const technicalRules = [
  'Listed product prices exclude installation and paddle shift activation costs.',
  'All models generally need wiring and coding to enable paddle shifts unless they fall under the direct-coding exceptions below.',
  'E Series models cannot activate paddle shift.',
  'BMW X3 models cannot enable paddle shift activation.',
  'BMW 7 Series (2009-2013) with 6AT cannot enable paddle shift. 8AT is required.',
  'BMW 328 models with factory cruise control and factory paddle shift do not require new wiring or coding.',
  'Only M5, 5 Series, X5, and X6 models can activate paddle shift directly via coding only.',
  'X5 and X3 models may include vibration or heating functions depending on the vehicle spec.',
];

function FitmentList({ items }: { items: string[] }) {
  return (
    <ul className="space-y-3 text-base leading-8 text-black/65 dark:text-white/60 list-disc pl-5">
      {items.map((item) => (
        <li key={item}>{item}</li>
      ))}
    </ul>
  );
}

export default async function GuidePage() {
  // The catalog table above is authored with legacy `/product/<id>` hrefs, which
  // now redirect. Resolve them so this hub page links straight at the canonical
  // product URLs it is meant to be passing authority to.
  const catalogProducts = await getCatalogProducts();
  const catalogItems = products.map((product) => {
    const href = resolveCanonicalHref(product.href, catalogProducts);

    // An href that still points at /product/ has no matching catalog entry — the
    // product was removed. Render it as plain text rather than a link into a 404.
    return { ...product, href, isLive: !href.startsWith('/product/') };
  });

  const guideStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'F Series Steering Wheel Fitment Guide',
    description:
      'Fitment, product catalog, and service pricing guide for M3 style and M5/M6 style BMW steering wheels.',
    author: {
      '@type': 'Organization',
      name: 'Steermaster',
    },
    publisher: {
      '@type': 'Organization',
      name: 'Steermaster',
      logo: {
        '@type': 'ImageObject',
        url: 'https://steermaster.my/steermaster-logo.png',
      },
    },
    datePublished: '2026-06-08',
    dateModified: '2026-06-08',
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(guideStructuredData) }}
      />

      <div className="min-h-screen bg-white dark:bg-steer-darker pt-28 pb-24">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-black/50 dark:text-white/50 hover:text-steer-red transition-colors text-sm font-medium mb-8 md:mb-10"
          >
            <ArrowLeft size={16} />
            Back to home
          </Link>

          <article className="space-y-12">
            <header>
              <div className="flex items-center gap-2 mb-4">
                <div className="w-5 h-px bg-steer-red" />
                <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-steer-red">
                  F Series Guide
                </span>
              </div>
              <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-black dark:text-white leading-tight mb-5">
                F Series steering wheel fitment and pricing guide.
              </h1>
              <p className="text-lg md:text-xl leading-8 text-black/65 dark:text-white/60 max-w-4xl">
                This guide follows the fitment, product, and service rules from the
                supplied F Series document. It covers M3 style fitment, M5/M6 style
                fitment, E Series compatibility notes, catalog pricing, installation
                fees, and paddle shift activation rules.
              </p>
            </header>

            <section className="rounded-[2rem] border border-black/8 dark:border-white/8 bg-[#F7F7F7] dark:bg-[#0A0A0A] p-6 md:p-8">
              <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-steer-red mb-4">
                Direct answer
              </div>
              <p className="text-base md:text-lg leading-8 text-black/75 dark:text-white/70">
                BMW F Series steering wheel fitment in this guide is split into three
                groups: Group A for M3 style fitment, Group B for M5/M6 style fitment,
                and Group C for E Series compatibility that may require verification.
                Product prices in this guide exclude installation and paddle shift
                activation costs.
              </p>
            </section>

            <section>
              <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-white mb-5">
                Group A: M3 style fitment
              </h2>
              <FitmentList items={groupA} />
            </section>

            <section>
              <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-white mb-5">
                Group B: M5 / M6 style fitment
              </h2>
              <FitmentList items={groupB} />
            </section>

            <section>
              <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-white mb-5">
                Group C: E Series compatibility
              </h2>
              <FitmentList items={groupC} />
              <p className="text-base leading-8 text-black/65 dark:text-white/60 mt-4">
                Exception: E60 models can be installed, but pricing is different and
                should be verified with customer support first.
              </p>
            </section>

            <section>
              <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-white mb-5">
                Product catalog
              </h2>
              <p className="text-base leading-8 text-black/65 dark:text-white/60 mb-6">
                The prices below come from the supplied F Series document and exclude
                installation and paddle shift activation costs.
              </p>

              <div className="grid gap-4 md:grid-cols-2">
                {catalogItems.map((product) => {
                  const cardClassName =
                    'rounded-3xl border border-black/8 dark:border-white/8 bg-white dark:bg-[#0B0B0B] p-6 transition-colors';
                  const body = (
                    <>
                      <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-steer-red mb-3">
                        Catalog item
                      </div>
                      <h3 className="text-xl font-semibold text-black dark:text-white mb-2">
                        {product.name}
                      </h3>
                      <p className="text-sm leading-7 text-black/65 dark:text-white/55 mb-2">
                        Finish: {product.finish}
                      </p>
                      <p className="text-base font-semibold text-black dark:text-white">
                        {product.price}
                      </p>
                    </>
                  );

                  return product.isLive ? (
                    <Link
                      key={product.name}
                      href={product.href}
                      className={`${cardClassName} hover:border-steer-red`}
                    >
                      {body}
                    </Link>
                  ) : (
                    <div key={product.name} className={cardClassName}>
                      {body}
                    </div>
                  );
                })}
              </div>
            </section>

            <section>
              <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-white mb-5">
                Service pricing
              </h2>

              <div className="overflow-x-auto">
                <div className="overflow-hidden shadow ring-1 ring-black/5 dark:ring-white/10 rounded-2xl">
                  <table className="min-w-full divide-y divide-gray-300 dark:divide-gray-700">
                    <thead className="bg-gray-100 dark:bg-gray-800">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 dark:text-white sm:pl-6">
                          Service
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 dark:text-white">
                          Price
                        </th>
                        <th className="px-4 py-3 text-left text-xs font-semibold text-gray-900 dark:text-white">
                          Notes
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700 bg-white dark:bg-gray-900">
                      {servicePricing.map(([service, price, notes], index) => (
                        <tr key={service} className={index % 2 === 1 ? 'bg-gray-50 dark:bg-gray-800/40' : ''}>
                          <td className="px-4 py-4 text-sm font-semibold text-gray-900 dark:text-white sm:pl-6">
                            {service}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-700 dark:text-gray-300">
                            {price}
                          </td>
                          <td className="px-4 py-4 text-sm text-gray-700 dark:text-gray-300">
                            {notes}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </section>

            <section>
              <h2 className="text-3xl font-semibold tracking-tight text-black dark:text-white mb-5">
                Technical rules and paddle shift activation
              </h2>
              <FitmentList items={technicalRules} />
            </section>

            <section className="rounded-[2rem] bg-steer-red/10 dark:bg-steer-red/20 p-6 md:p-8">
              <h2 className="text-2xl md:text-3xl font-semibold text-black dark:text-white mb-3">
                Next steps
              </h2>
              <p className="text-base leading-8 text-black/65 dark:text-white/60 mb-5">
                Use this fitment guide to confirm your steering wheel group first, then
                review the product catalog and service pricing before ordering.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/collections"
                  className="inline-flex items-center rounded-full bg-steer-red px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-steer-red-hover"
                >
                  View collection
                </Link>
                <Link
                  href="/guide/installation-process"
                  className="inline-flex items-center rounded-full border border-black/10 dark:border-white/10 px-5 py-3 text-sm font-medium text-black dark:text-white transition-colors hover:border-steer-red hover:text-steer-red"
                >
                  View installation process
                </Link>
              </div>
            </section>
          </article>
        </div>
      </div>
    </>
  );
}
