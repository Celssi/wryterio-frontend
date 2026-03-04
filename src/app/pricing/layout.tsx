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
    images: [{ url: '/icons/icon-512x512.png', alt: 'Wryterio' }],
  },
  twitter: {
    title: 'Pricing | Wryterio',
    description:
      'Choose the perfect plan for your writing journey. Start with our free plan or upgrade to premium for unlimited books and chapters.',
    images: [{ url: '/icons/icon-512x512.png', alt: 'Wryterio' }],
  },
};

export default function PricingLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
