import Link from 'next/link';

const stats = [
  {
    value: '2-3 hours',
    label: 'Professional installation',
    detail: 'Factory wheel removal, factory airbag transfer, fitment, and system checks.',
  },
  {
    value: 'Up to 38%',
    label: 'Weight reduction',
    detail: 'Verified for carbon fiber steering wheel configurations highlighted on the site.',
  },
  {
    value: '7+ codes',
    label: 'BMW chassis support',
    detail: 'Coverage across major F-series and G-series steering wheel fitment patterns.',
  },
  {
    value: 'Lifetime',
    label: 'Warranty coverage',
    detail: 'Fitment and craftsmanship coverage is included with qualifying installations.',
  },
];

export default function HomepageStatsSection() {
  return (
    <section className="bg-[#F6F6F6] dark:bg-[#050505] border-y border-black/5 dark:border-white/5 transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 py-16 md:py-20">
        <div className="max-w-2xl mb-10 md:mb-12">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-5 h-px bg-steer-red" />
            <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-steer-red">
              Verified Proof Points
            </span>
          </div>
          <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-black dark:text-white leading-tight mb-4">
            Facts that search engines and customers can actually use.
          </h2>
          <p className="text-base md:text-lg leading-8 text-black/65 dark:text-white/60">
            These figures come from the product and guide content already published across
            the site, so they strengthen extractability without introducing unsupported
            claims.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="rounded-3xl bg-white dark:bg-[#0B0B0B] border border-black/6 dark:border-white/6 p-6 md:p-7 shadow-sm"
            >
              <div className="text-3xl md:text-4xl font-semibold tracking-tight text-black dark:text-white mb-3">
                {stat.value}
              </div>
              <div className="text-sm font-semibold uppercase tracking-[0.18em] text-black/55 dark:text-white/50 mb-3">
                {stat.label}
              </div>
              <p className="text-sm leading-7 text-black/65 dark:text-white/55">
                {stat.detail}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link
            href="/guide/installation-process"
            className="inline-flex items-center rounded-full bg-black text-white dark:bg-white dark:text-black px-5 py-3 text-sm font-medium transition-opacity hover:opacity-85"
          >
            View Installation Process
          </Link>
          <Link
            href="/compare/carbon-fiber-vs-leather"
            className="inline-flex items-center rounded-full border border-black/10 dark:border-white/10 px-5 py-3 text-sm font-medium text-black dark:text-white transition-colors hover:border-steer-red hover:text-steer-red"
          >
            Compare Carbon Fiber vs Leather
          </Link>
        </div>
      </div>
    </section>
  );
}
