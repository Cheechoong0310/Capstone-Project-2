'use client';

import { useState } from 'react';
import { ChevronDown } from 'lucide-react';

interface FAQItem {
  question: string;
  answer: string;
}

const faqs: FAQItem[] = [
  {
    question: "Where can I install a BMW steering wheel in Malaysia?",
    answer: "Steermaster Malaysia provides professional BMW steering wheel installation in Kuala Lumpur and Johor Bahru, with free delivery nationwide. We specialize in custom carbon fiber and Nappa leather steering wheels for BMW F30, F80, G20, G80, M3, and M5 models with factory airbag compatibility. Installation typically takes 2-3 hours with expert fitment guaranteed."
  },
  {
    question: "How much does it cost to change a BMW steering wheel in Malaysia?",
    answer: "BMW custom steering wheel prices in Malaysia range from RM2,500 for full leather models to RM5,500 for carbon fiber variants. Pricing includes professional installation, factory airbag retention, and lifetime warranty on fitment. Full leather steering wheels start at RM649 (converted), flat bottom models at RM799, and premium carbon fiber options at RM1,299-1,349."
  },
  {
    question: "Are Steermaster steering wheels compatible with BMW airbags?",
    answer: "Yes, all Steermaster steering wheels are factory airbag compatible. Every wheel uses identical factory connector wiring to ensure your factory safety systems remain fully functional. We maintain strict BMW fitment standards for F30, F80, G20, G80, M3, and M5 platforms with plug-and-play installation."
  },
  {
    question: "What BMW models fit Steermaster custom steering wheels?",
    answer: "Steermaster steering wheels fit BMW F30, F80, G20, G80, F82, and G82 chassis codes. This includes BMW 3 Series (F30/G20), M3 (F80/G80), M4 (F82/G82), 4 Series, and M5 models. Each product listing specifies exact fitment compatibility. Contact us with your BMW model year and chassis code to confirm compatibility."
  },
  {
    question: "How long does BMW steering wheel installation take in Malaysia?",
    answer: "Professional BMW steering wheel installation at Steermaster takes 2-3 hours. This includes safe removal of your factory wheel, airbag transfer with factory connectors, proper torque specifications, and system testing. We install in Kuala Lumpur and Johor Bahru, and deliver to customers throughout Malaysia."
  },
  {
    question: "What materials are used in Steermaster BMW steering wheels?",
    answer: "Steermaster uses hand-stitched full-grain Nappa leather over lightweight aluminum cores for leather models. Carbon fiber variants feature dry-carbon forged spokes with 2×2 twill weave and UV-stable clear coat. All steering wheels include UV-resistant stitching sewn under tension, perforated side panels for ventilation, and motorsport-grade materials built for Malaysian climate conditions."
  },
  {
    question: "Can I customize my BMW steering wheel in Malaysia?",
    answer: "Yes, Steermaster offers full customization for BMW steering wheels including leather color selection (black, brown, red), stitching patterns (M-Sport tri-color or black), carbon fiber trim options, flat bottom or round profiles, and custom accent colors. All customizations maintain factory airbag compatibility and BMW safety standards."
  },
  {
    question: "Do you ship BMW steering wheels nationwide in Malaysia?",
    answer: "Yes, Steermaster ships custom BMW steering wheels nationwide across Malaysia including Kuala Lumpur, Selangor, Penang, Johor, Melaka, Perak, and all states. Delivery is free. Professional installation is available in Kuala Lumpur and Johor Bahru, or we can recommend trusted BMW specialists in your area for local fitment."
  },
  {
    question: "What is the warranty on Steermaster BMW steering wheels?",
    answer: "All Steermaster steering wheels include lifetime warranty on fitment and craftsmanship. This covers stitching integrity, leather lifting, carbon fiber delamination, and structural defects. The warranty is valid for the original purchaser with normal use. Factory airbag functionality is guaranteed with proper installation."
  },
  {
    question: "How do I order a custom BMW steering wheel from Steermaster?",
    answer: "Order through our website or contact us via WhatsApp for custom BMW steering wheels. Provide your BMW model, year, and chassis code (F30/F80/G20/G80). Choose your design (full leather, flat bottom, or carbon fiber), customize colors and materials, and schedule installation in Kuala Lumpur or Johor Bahru, or request free nationwide delivery. Installation takes 2-3 hours."
  }
];

export default function FAQSection() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  // Structured Data for FAQPage
  const faqStructuredData = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": faqs.map(faq => ({
      "@type": "Question",
      "name": faq.question,
      "acceptedAnswer": {
        "@type": "Answer",
        "text": faq.answer
      }
    }))
  };

  return (
    <section className="py-16 md:py-24 px-4 bg-gradient-to-b from-white to-gray-50 dark:from-steer-darker dark:to-steer-dark">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(faqStructuredData) }}
      />
      
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12 md:mb-16">
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-3 md:mb-4 text-steer-dark dark:text-white">
            Frequently Asked Questions
          </h2>
          <p className="text-base md:text-lg text-gray-600 dark:text-gray-400 px-4">
            Everything you need to know about BMW steering wheel installation in Malaysia
          </p>
        </div>

        <div className="space-y-3 md:space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="bg-white dark:bg-steer-dark rounded-lg shadow-md overflow-hidden border border-gray-200 dark:border-gray-800 transition-all hover:shadow-lg"
            >
              <button
                onClick={() => toggleFAQ(index)}
                className="w-full px-4 md:px-6 py-4 md:py-5 text-left flex justify-between items-center gap-3 md:gap-4 group"
                aria-expanded={openIndex === index}
              >
                <h3 className="text-base md:text-lg font-semibold text-steer-dark dark:text-white group-hover:text-steer-red dark:group-hover:text-steer-red transition-colors pr-2">
                  {faq.question}
                </h3>
                <ChevronDown
                  className={`w-5 h-5 text-gray-500 transition-transform flex-shrink-0 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                />
              </button>
              
              <div
                className={`px-4 md:px-6 overflow-hidden transition-all duration-300 ${
                  openIndex === index ? 'max-h-96 pb-4 md:pb-5' : 'max-h-0'
                }`}
              >
                <p className="text-sm md:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 md:mt-12 text-center px-4">
          <p className="text-sm md:text-base text-gray-600 dark:text-gray-400 mb-4">
            Still have questions about BMW steering wheel customization?
          </p>
          <a
            href="https://wa.me/601133231963"
            className="inline-flex items-center gap-2 px-5 md:px-6 py-3 bg-steer-red text-white rounded-lg font-semibold hover:bg-red-700 transition-colors text-sm md:text-base"
          >
            Contact us on WhatsApp
          </a>
        </div>
      </div>
    </section>
  );
}
