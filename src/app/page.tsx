import Hero from '../components/Hero';
import ScrollLockExperience from '../components/ScrollLockExperience';
import HeritageSection from '../components/HeritageSection';
import SocialProofSection from '../components/SocialProofSection';
import ReviewsSection from '../components/ReviewsSection';
import FitmentShowcase from '../components/FitmentShowcase';
import { getCatalogProducts, getCategoryCards } from '../lib/catalog';

export const metadata = {
  // Was 70 characters and truncated. Brand first: "steermaster" is the top query.
  title: { absolute: 'Steermaster | BMW Steering Wheels & Upgrades Malaysia' },
  // Was 256 characters — Google truncates around 160, so the second half never
  // rendered in the SERP.
  description: 'Custom BMW steering wheels, digital clusters and gear knobs for F30, F80, G20, G80, M3 and M5. Factory airbag compatible, installed in Malaysia.',
  keywords: 'BMW steering wheel Malaysia, custom steering wheel Malaysia, BMW F30 steering wheel, BMW G20 steering wheel, carbon fiber steering wheel Malaysia, BMW M3 steering wheel, BMW M5 steering wheel, steering wheel installation Malaysia, change car steering Malaysia, BMW steering upgrade KL, BMW accessories Malaysia, custom BMW parts Malaysia, alcantara steering wheel, BMW F80 steering, BMW G80 steering, BMW steering wheel replacement',
  openGraph: {
    title: 'Steermaster | Premium BMW Steering Wheel Installation',
    description: 'Expert BMW steering wheel installation in Malaysia. Custom carbon fiber & leather steering wheels for F30, F80, G20, G80, M3, M5. Factory airbag compatible.',
    url: 'https://steermaster.my',
    type: 'website',
    locale: 'en_MY',
    siteName: 'Steermaster',
  },
  alternates: {
    canonical: 'https://steermaster.my',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
};

export default async function HomePage() {
  const products = await getCatalogProducts();
  const categoryCards = await getCategoryCards(products);

  return (
    <>
      <Hero />
      <ScrollLockExperience />
      <HeritageSection />
      <SocialProofSection />
      <ReviewsSection />
      <FitmentShowcase categories={categoryCards} />
    </>
  );
}
