import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, RefreshCw, FileText, CheckCircle2, AlertTriangle, ShieldCheck, HelpCircle } from 'lucide-react';

export const metadata: Metadata = {
  title: 'Return and Refund Policy | Steermaster Malaysia',
  description: 'Understand the return, refund, and warranty policy for custom BMW carbon fiber and Nappa leather steering wheels at Steermaster Malaysia.',
  keywords: 'return policy, refund policy, Steermaster warranty, custom steering wheel return, BMW accessories return',
  alternates: {
    canonical: 'https://steermaster.my/return-policy',
  },
  openGraph: {
    title: 'Return and Refund Policy | Steermaster Malaysia',
    description: 'Understand the return, refund, and warranty policy for custom BMW carbon fiber and Nappa leather steering wheels at Steermaster Malaysia.',
    url: 'https://steermaster.my/return-policy',
    type: 'website',
    locale: 'en_MY',
    siteName: 'Steermaster',
  },
};

const policySections = [
  {
    icon: RefreshCw,
    title: 'Returns Policy',
    items: [
      'We accept returns for defective products only. If your product arrives with a manufacturing defect, cosmetic defect out of the box, or incorrect custom options, you are eligible for a return and replacement/refund.',
      'We do not accept returns or refunds for non-defective products or change-of-mind purchases.',
      'All return requests for defective items must be made within 14 days of receiving your order.'
    ]
  },
  {
    icon: FileText,
    title: 'Exchanges Policy',
    items: [
      'Yes, we accept exchanges! If you ordered the wrong version or need a different fitment configuration, you can request an exchange.',
      'To be eligible for an exchange, the product must be in brand new, completely uninstalled condition, and in its original packaging.',
      'Exchange requests must be submitted within 14 days of delivery. The customer is responsible for shipping costs for non-defective exchanges.'
    ]
  },
  {
    icon: CheckCircle2,
    title: 'Order Cancellations',
    items: [
      'Cancellations or modifications to custom configurations (e.g., stitching color, leather choice) are accepted free of charge within 24 hours of order placement.',
      'After 24 hours, custom fabrication begins, and cancellations will incur a 30% materials and restocking fee.',
      'Contact us immediately via WhatsApp with your order number to request cancellations or updates.'
    ]
  },
  {
    icon: ShieldCheck,
    title: 'Warranty & Fitment Guarantee',
    items: [
      'All our steering wheels include a 1-Year Warranty covering carbon fiber yellowing/peeling, clear coat cracks, and stitching defects.',
      'If installed at our workshop, we provide a Lifetime Fitment Guarantee to ensure all heating, vibrating, and button controls work.',
      'Warranty is voided if the product is damaged due to neglect, collision, or improper self-installation.'
    ]
  }
];

export default function ReturnPolicyPage() {
  return (
    <div className="min-h-screen bg-white dark:bg-steer-darker pt-28 pb-24 transition-colors duration-300">
      <div className="max-w-4xl mx-auto px-4 sm:px-6">
        
        {/* Navigation Breadcrumb */}
        <Link
          id="back-to-home-link"
          href="/"
          className="inline-flex items-center gap-2 text-black/50 dark:text-white/50 hover:text-steer-red dark:hover:text-steer-red transition-colors text-sm font-medium mb-8 md:mb-10 group"
        >
          <ArrowLeft size={16} className="transform group-hover:-translate-x-1 transition-transform" />
          Back to home
        </Link>

        {/* Hero Header */}
        <header className="mb-12">
          <div className="flex items-center gap-2 mb-4">
            <div className="w-5 h-px bg-steer-red" />
            <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-steer-red">
              Steermaster Policy
            </span>
          </div>

          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight text-black dark:text-white leading-tight mb-6">
            Return & Refund Policy
          </h1>

          <p className="text-lg leading-8 text-black/65 dark:text-white/60">
            At Steermaster, we build customized automotive hardware designed to match your specific vehicle. 
            Because our steering wheels are bespoke creations, we balance customer satisfaction with the realities of custom fabrication. 
            Please review our terms regarding cancellations, refunds, and warranties below.
          </p>
        </header>

        {/* Main Content Grid */}
        <main className="space-y-12">
          
          {/* Policy cards */}
          <section className="grid gap-6 md:grid-cols-2">
            {policySections.map((section, idx) => {
              const Icon = section.icon;
              return (
                <article 
                  key={idx}
                  className="rounded-3xl border border-black/8 dark:border-white/8 bg-white dark:bg-[#0B0B0B] p-6 hover:shadow-lg dark:hover:shadow-white/[0.02] transition-all duration-300"
                >
                  <div className="w-10 h-10 rounded-xl bg-steer-red/10 text-steer-red flex items-center justify-center mb-5">
                    <Icon size={18} />
                  </div>
                  <h2 className="text-lg font-semibold text-black dark:text-white mb-4">
                    {section.title}
                  </h2>
                  <ul className="space-y-3">
                    {section.items.map((item, itemIdx) => (
                      <li key={itemIdx} className="text-sm leading-relaxed text-black/65 dark:text-white/55 flex gap-2.5 items-start">
                        <span className="mt-1.5 w-1.5 h-1.5 rounded-full bg-steer-red shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </article>
              );
            })}
          </section>

          {/* Quick Notice Card */}
          <section className="rounded-[2rem] bg-amber-500/10 border border-amber-500/25 p-6 sm:p-8 flex flex-col sm:flex-row gap-5 items-start">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <AlertTriangle size={20} />
            </div>
            <div>
              <h3 className="text-base font-semibold text-black dark:text-white mb-2">Important Notice on DIY Installation</h3>
              <p className="text-sm leading-relaxed text-black/70 dark:text-white/60">
                Steering wheel replacements require careful handling of safety electronics, heating elements, and SRS airbags. 
                If you choose to perform the installation yourself or use an unauthorized third-party shop, we cannot cover warranty issues arising from wiring faults, fitment slips, or airbag warning lights. We highly recommend booking fitment with us in Kuala Lumpur or Johor Bahru.
              </p>
            </div>
          </section>

          {/* Contact / Support Section */}
          <section className="rounded-[2rem] bg-[#111111] text-white p-8 md:p-10 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 mb-3">
                <HelpCircle size={16} className="text-steer-red" />
                <span className="text-[10px] font-bold tracking-[0.35em] uppercase text-steer-red">
                  Questions?
                </span>
              </div>
              <h2 className="text-2xl md:text-3xl font-semibold tracking-tight leading-tight mb-4">
                Need to process a claim or cancellation?
              </h2>
              <p className="text-white/70 text-sm leading-relaxed">
                Contact our customer support team with your order reference. Our team responds to all inquiries within 24 hours (Monday - Saturday).
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                id="whatsapp-support-btn"
                href="https://wa.me/601133231963"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center rounded-full bg-steer-red px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-steer-red-hover text-center"
              >
                Contact Support via WhatsApp
              </a>
              <Link
                id="browse-products-btn"
                href="/collections"
                className="inline-flex items-center justify-center rounded-full border border-white/20 hover:border-steer-red hover:text-steer-red px-6 py-3 text-sm font-semibold text-white transition-colors text-center"
              >
                Browse Collections
              </Link>
            </div>
          </section>

        </main>
      </div>
    </div>
  );
}
