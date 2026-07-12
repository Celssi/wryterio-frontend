import { SOCIAL_IMAGE } from '@/lib/brandAssets';
import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Pricing | Wryterio',
  description:
    'Choose the perfect plan for your writing journey. Start with our free plan or upgrade to premium for unlimited books and chapters.',
  openGraph: {
    title: 'Pricing | Wryterio',
    description:
      'Choose the perfect plan for your writing journey. Start with our free plan or upgrade to premium for unlimited books and chapters.',
    images: [SOCIAL_IMAGE],
  },
  twitter: {
    title: 'Pricing | Wryterio',
    description:
      'Choose the perfect plan for your writing journey. Start with our free plan or upgrade to premium for unlimited books and chapters.',
    images: [SOCIAL_IMAGE],
  },
};

export default function PricingLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
