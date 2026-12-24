import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, ShieldCheck, Wrench, MapPin, Award } from 'lucide-react';

export const metadata: Metadata = {
  title: 'About Steermaster | BMW Steering Wheel Specialist Malaysia',
  description:
    'Learn more about Steermaster, a Malaysia-based BMW steering wheel specialist offering custom carbon fiber and Nappa leather steering wheels with factory airbag compatibility and professional installation.',
  keywords:
    'about Steermaster, BMW steering wheel specialist Malaysia, custom steering wheel installation Malaysia, carbon fiber steering wheel Malaysia, Nappa leather BMW steering wheel',
  alternates: {
    canonical: 'https://steermaster.my/about',
  },
  openGraph: {
    title: 'About Steermaster | BMW Steering Wheel Specialist Malaysia',
    description:
      'Learn more about Steermaster, a Malaysia-based BMW steering wheel specialist offering custom carbon fiber and Nappa leather steering wheels with factory airbag compatibility and professional installation.',
    url: 'https://steermaster.my/about',
    type: 'website',
    locale: 'en_MY',
    siteName: 'Steermaster',
  },
};

const highlights = [
  {
    icon: ShieldCheck,
    title: 'Factory safety focus',
    body: 'Every installation is positioned around factory airbag compatibility, correct fitment, and system integrity.',
  },
  {
    icon: Wrench,
    title: 'Specialized installation',
    body: 'Steermaster focuses on BMW steering wheel upgrades rather than general accessory fitting.',
  },
  {
    icon: MapPin,
    title: 'Malaysia coverage',
    body: 'Installation in Kuala Lumpur and Johor Bahru, with free delivery nationwide.',
  },
  {
    icon: Award,
    title: 'Premium materials',
    body: 'Product options center on carbon fiber, Nappa leather, and motorsport-inspired trim details.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-steer-darker pt-28 pb-24">
      <div className="max-w-6xl mx-auto px-4 sm:px-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-black/50 dark:text-white/50 hover:text-steer-red transition-colors text-sm font-medium mb-8 md:mb-10"
        >
          <ArrowLeft size={16} />
          Back to home
        </Link>

        <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <section>
            <div className="flex items-center gap-2 mb-4">
              <div className="w-5 h-px bg-steer-red" />
              <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-steer-red">
                About Steermaster
              </span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-semibold tracking-tight text-black dark:text-white leading-tight mb-6">
              BMW steering wheel upgrades, built around fitment and finish.
            </h1>

            <p className="text-lg md:text-xl leading-8 text-black/65 dark:text-white/60 max-w-3xl mb-6">
              Steermaster is a Malaysia-based BMW steering wheel specialist focused on
              custom carbon fiber and Nappa leather steering wheels for F30, F80, G20,
              G80, F82, G82, M3, and M5 applications. The goal is straightforward:
              deliver a steering wheel upgrade that feels premium, installs cleanly, and
              preserves factory airbag compatibility.
            </p>

            <p className="text-base md:text-lg leading-8 text-black/60 dark:text-white/55 max-w-3xl">
              Alongside custom wheel fabrication, the service includes professional
              installation, fitment checks, and support for customers who want a
              motorsport-inspired interior upgrade without turning the process into a
              guesswork project.
            </p>
          </section>

          <aside className="rounded-[2rem] border border-black/8 dark:border-white/8 bg-[#F6F6F6] dark:bg-[#090909] p-6 md:p-8">
            <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-black/40 dark:text-white/40 mb-4">
              Core Facts
            </div>
            <div className="space-y-4">
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-black/55 dark:text-white/50 mb-1">
                  Installation Time
                </div>
                <p className="text-base text-black dark:text-white">2-3 hours</p>
              </div>
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-black/55 dark:text-white/50 mb-1">
                  Materials
                </div>
                <p className="text-base text-black dark:text-white">
                  Carbon fiber and Nappa leather
                </p>
              </div>
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-black/55 dark:text-white/50 mb-1">
                  Compatibility
                </div>
                <p className="text-base text-black dark:text-white">
                  7+ BMW chassis codes with factory airbag retention
                </p>
              </div>
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-black/55 dark:text-white/50 mb-1">
                  Coverage
                </div>
                <p className="text-base text-black dark:text-white">
                  Kuala Lumpur &amp; Johor Bahru
                </p>
              </div>
              <div>
                <div className="text-sm font-semibold uppercase tracking-[0.18em] text-black/55 dark:text-white/50 mb-1">
                  Warranty
                </div>
                <p className="text-base text-black dark:text-white">
                  Lifetime fitment and craftsmanship coverage
                </p>
              </div>
            </div>
          </aside>
        </div>

        <section className="mt-16 md:mt-20 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {highlights.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.title}
                className="rounded-3xl border border-black/8 dark:border-white/8 bg-white dark:bg-[#0B0B0B] p-6"
              >
                <div className="w-11 h-11 rounded-2xl bg-steer-red/10 text-steer-red flex items-center justify-center mb-5">
                  <Icon size={20} />
                </div>
                <h2 className="text-xl font-semibold text-black dark:text-white mb-3">
                  {item.title}
                </h2>
                <p className="text-sm leading-7 text-black/65 dark:text-white/55">
                  {item.body}
                </p>
              </div>
            );
          })}
        </section>

        <section className="mt-16 md:mt-20 rounded-[2rem] bg-[#111111] text-white p-8 md:p-10 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
          <div>
            <div className="text-[10px] font-bold tracking-[0.35em] uppercase text-steer-red mb-4">
              How Steermaster Approaches The Work
            </div>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight leading-tight mb-4">
              A steering wheel upgrade should feel engineered, not improvised.
            </h2>
            <p className="text-white/70 text-base md:text-lg leading-8">
              That means choosing materials with a clear purpose, matching wheel design
              to BMW chassis compatibility, and finishing the installation with the same
              attention given to the visual upgrade itself.
            </p>
          </div>

          <div className="grid gap-3 text-sm text-white/75">
            <div className="rounded-2xl border border-white/10 p-4">
              Carbon fiber options focus on lower weight, sharper visual contrast, and a
              motorsport-forward look.
            </div>
            <div className="rounded-2xl border border-white/10 p-4">
              Full leather options prioritize classic BMW interior feel with upgraded
              stitching, contour, and grip.
            </div>
            <div className="rounded-2xl border border-white/10 p-4">
              Professional installation helps preserve factory safety systems while keeping
              fitment clean and consistent.
            </div>
          </div>
        </section>

        <section className="mt-16 md:mt-20 flex flex-wrap gap-4">
          <Link
            href="/guide"
            className="inline-flex items-center justify-center rounded-full bg-steer-red px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-steer-red-hover"
          >
            Read the installation guide
          </Link>
          <Link
            href="/compare"
            className="inline-flex items-center justify-center rounded-full border border-black/10 dark:border-white/10 px-6 py-3 text-sm font-medium text-black dark:text-white transition-colors hover:border-steer-red hover:text-steer-red"
          >
            Compare steering wheel options
          </Link>
          <Link
            href="/collections"
            className="inline-flex items-center justify-center rounded-full border border-black/10 dark:border-white/10 px-6 py-3 text-sm font-medium text-black dark:text-white transition-colors hover:border-steer-red hover:text-steer-red"
          >
            Browse steering wheels
          </Link>
        </section>
      </div>
    </div>
  );
}
