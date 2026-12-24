import Link from 'next/link';

export default function HomepageDefinitionSection() {
  return (
    <section className="bg-white dark:bg-[#020202] transition-colors duration-300">
      <div className="max-w-7xl mx-auto px-6 py-16 md:py-20">
        <div className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
          <div className="max-w-3xl">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-5 h-px bg-steer-red" />
              <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-steer-red">
                BMW Steering Wheel Installation Malaysia
              </span>
            </div>

            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-black dark:text-white leading-tight mb-5">
              Clear answers, right up front.
            </h2>

            <p className="text-base md:text-lg leading-8 text-black/70 dark:text-white/65">
              Steermaster provides custom BMW steering wheel fabrication and professional
              installation in Malaysia for F30, F80, G20, G80, F82, G82, M3, and M5
              platforms. We offer carbon fiber and Nappa leather steering wheels with factory
              airbag compatibility, 2-3 hour installation, and fitment in Kuala Lumpur
              and Johor Bahru.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
            <div className="rounded-3xl border border-black/8 dark:border-white/8 bg-[#F7F7F7] dark:bg-[#0D0D0D] p-6">
              <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-black/40 dark:text-white/40 mb-3">
                Supported Models
              </div>
              <p className="text-sm leading-7 text-black/65 dark:text-white/60">
                BMW 3 Series, M3, M4, and M5 fitment across key F-series and G-series
                chassis codes.
              </p>
            </div>

            <div className="rounded-3xl border border-black/8 dark:border-white/8 bg-[#F7F7F7] dark:bg-[#0D0D0D] p-6">
              <div className="text-[10px] font-bold tracking-[0.3em] uppercase text-black/40 dark:text-white/40 mb-3">
                Learn More
              </div>
              <div className="flex flex-wrap gap-3 text-sm">
                <Link
                  href="/guide"
                  className="inline-flex items-center rounded-full bg-black text-white dark:bg-white dark:text-black px-4 py-2 font-medium transition-opacity hover:opacity-80"
                >
                  Installation Guide
                </Link>
                <Link
                  href="/about"
                  className="inline-flex items-center rounded-full border border-black/10 dark:border-white/10 px-4 py-2 font-medium text-black dark:text-white transition-colors hover:border-steer-red hover:text-steer-red"
                >
                  About Steermaster
                </Link>
                <Link
                  href="/compare"
                  className="inline-flex items-center rounded-full border border-black/10 dark:border-white/10 px-4 py-2 font-medium text-black dark:text-white transition-colors hover:border-steer-red hover:text-steer-red"
                >
                  Compare Options
                </Link>
                <Link
                  href="/blog"
                  className="inline-flex items-center rounded-full border border-black/10 dark:border-white/10 px-4 py-2 font-medium text-black dark:text-white transition-colors hover:border-steer-red hover:text-steer-red"
                >
                  Read Articles
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
