import './globals.css';
import SmoothScrollProvider from '../components/SmoothScrollProvider';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import WhatsAppButton from '../components/WhatsAppButton';
import PreloaderSkeleton from '../components/PreloaderSkeleton';
import PageTransitionLoader from '../components/PageTransitionLoader';
import { Inter } from 'next/font/google';
import { getCatalogProducts, getCatalogTaxonomy } from '../lib/catalog';

const inter = Inter({ subsets: ['latin'] });
const siteUrl = 'https://steermaster.my';

export const metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'Steermaster | BMW Custom Steering Wheel',
    template: '%s | Steermaster'
  },
  description: 'Premium BMW steering wheel installation in Malaysia. Custom carbon fiber & Nappa leather steering wheels for BMW F30, F80, G20, G80, M3, M5.',
  applicationName: 'Steermaster',
  authors: [{ name: 'Steermaster' }],
  generator: 'Next.js',
  keywords: ['BMW steering wheel Malaysia', 'custom steering wheel Malaysia', 'BMW F30 steering wheel', 'carbon fiber steering wheel', 'steering wheel installation Malaysia', 'BMW accessories Malaysia'],
  icons: {
    apple: [{ url: '/apple-touch-icon.png', type: 'image/png', sizes: '180x180' }],
  },
  creator: 'Steermaster',
  publisher: 'Steermaster',
  formatDetection: {
    email: false,
    address: false,
    telephone: false,
  },
  verification: {
    google: [
      'nDNa_mHr-TBLMoILX5J7Cl602DDct2G_sYa6l3dkU-Q',
      'oYoBb_hEIRegjhUkSFsWdQzJZmWKr3xbN_SPLpr96ik'
    ],
  },
  openGraph: {
    type: 'website',
    locale: 'en_MY',
    url: siteUrl,
    siteName: 'Steermaster',
    images: [
      {
        url: '/steermaster-logo.png',
        width: 3092,
        height: 2012,
        alt: 'Steermaster',
      },
    ],
  },
  twitter: {
    card: 'summary_large_image',
  },
};

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const products = await getCatalogProducts();
  const { categories } = await getCatalogTaxonomy(products);

  // Structured Data for Organization and LocalBusiness
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Organization",
        "@id": `${siteUrl}/#organization`,
        "name": "Steermaster",
        "url": siteUrl,
        "logo": {
          "@type": "ImageObject",
          "url": `${siteUrl}/steermaster-logo.png`
        },
        "description": "Premium BMW steering wheel installation and customization service in Malaysia. Expert fitment of carbon fiber and Nappa leather steering wheels for BMW F30, F80, G20, G80, M3, and M5 models.",
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "9, Jalan Indah 14/12, Taman Bukit Indah",
          "addressLocality": "Johor Bahru",
          "addressRegion": "Johor",
          "postalCode": "81200",
          "addressCountry": "MY"
        },
        "sameAs": [
          "https://www.instagram.com/steermaster.my/",
          "https://www.tiktok.com/@steermaster"
        ]
      },
      {
        "@type": "LocalBusiness",
        "@id": `${siteUrl}/#localbusiness`,
        "name": "Steermaster",
        "image": `${siteUrl}/steermaster-logo.png`,
        "telephone": "+601133231963",
        "priceRange": "RM649 - RM2399",
        // Verified Google Business reviews (Place ID ChIJuX-o2vcP2zERdK5Ci6uwxHA),
        // mirroring ReviewsSection.tsx. These are reviews of the BUSINESS, so they
        // belong here and NOT on individual Product nodes — attaching business
        // reviews to a product is misrepresentation under Google's review-snippet
        // policy and risks a structured-data manual action.
        "aggregateRating": {
          "@type": "AggregateRating",
          "ratingValue": "5.0",
          // 28 as listed on the Google Business Profile. The hardcoded 7 in
          // ReviewsSection.tsx was stale — a review count that disagrees with the
          // linked profile is the kind of mismatch Google discards the whole
          // rating for.
          "reviewCount": 28,
          "bestRating": "5",
          "worstRating": "1"
        },
        // Real NAP from the Google Business Profile
        // (Place ID ChIJuX-o2vcP2zERdK5Ci6uwxHA). The site previously carried no
        // street address and geo-coded the business to central Kuala Lumpur,
        // which matched neither the profile nor the workshop — local ranking
        // depends on the name/address/phone matching the profile exactly.
        "address": {
          "@type": "PostalAddress",
          "streetAddress": "9, Jalan Indah 14/12, Taman Bukit Indah",
          "addressLocality": "Johor Bahru",
          "addressRegion": "Johor",
          "postalCode": "81200",
          "addressCountry": "MY"
        },
        "hasMap": "https://maps.app.goo.gl/JeVhiPZZfVi9gREWA",
        "geo": {
          "@type": "GeoCoordinates",
          "latitude": 1.4739311,
          "longitude": 103.6576527
        },
        "url": siteUrl,
        "areaServed": [
          {
            "@type": "City",
            "name": "Johor Bahru"
          },
          {
            "@type": "State",
            "name": "Johor"
          },
          {
            "@type": "City",
            "name": "Kuala Lumpur"
          },
          {
            "@type": "State",
            "name": "Selangor"
          },
          {
            "@type": "Country",
            "name": "Malaysia"
          }
        ],
        "openingHoursSpecification": [
          {
            "@type": "OpeningHoursSpecification",
            "dayOfWeek": ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
            "opens": "09:00",
            "closes": "18:00"
          }
        ],
        "hasOfferCatalog": {
          "@type": "OfferCatalog",
          "name": "BMW Steering Wheel Services",
          "itemListElement": [
            {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": "BMW Steering Wheel Installation",
                "description": "Professional installation of custom steering wheels for BMW models including F30, F80, G20, G80, M3, M5"
              }
            },
            {
              "@type": "Offer",
              "itemOffered": {
                "@type": "Service",
                "name": "Custom Steering Wheel Fabrication",
                "description": "Custom carbon fiber and Nappa leather steering wheel manufacturing with factory airbag compatibility"
              }
            }
          ]
        }
      },
      {
        "@type": "WebSite",
        "@id": `${siteUrl}/#website`,
        "url": siteUrl,
        "name": "Steermaster",
        "description": "Premium BMW steering wheel installation in Malaysia",
        "publisher": {
          "@id": `${siteUrl}/#organization`
        },
        "potentialAction": {
          "@type": "SearchAction",
          "target": `${siteUrl}/collections?search={search_term_string}`,
          "query-input": "required name=search_term_string"
        }
      }
    ]
  };

  return (
    <html lang="en" className={inter.className} data-scroll-behavior="smooth">
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(structuredData) }}
        />
      </head>
      <body className="bg-white dark:bg-steer-darker min-h-screen text-black dark:text-white font-sans selection:bg-steer-red selection:text-white transition-colors duration-300">
        <PreloaderSkeleton />
        <PageTransitionLoader />
        <SmoothScrollProvider>
          <Navbar products={products} categories={categories} />
          {children}
          <Footer />
          <WhatsAppButton categories={categories} />
        </SmoothScrollProvider>
      </body>
    </html>
  );
}
