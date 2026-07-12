import { SOCIAL_IMAGE } from '@/lib/brandAssets';
import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Blog | Wryterio',
  description:
    'Explore articles and guides about writing, productivity, and using Wryterio to enhance your writing journey.',
  openGraph: {
    title: 'Blog | Wryterio',
    description:
      'Explore articles and guides about writing, productivity, and using Wryterio to enhance your writing journey.',
    images: [SOCIAL_IMAGE],
  },
  twitter: {
    title: 'Blog | Wryterio',
    description:
      'Explore articles and guides about writing, productivity, and using Wryterio to enhance your writing journey.',
    images: [SOCIAL_IMAGE],
  },
};

export default function BlogLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
