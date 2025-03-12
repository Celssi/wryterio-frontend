import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Wryterio - Modern Writing App for Authors | Book Writing Software',
  description:
    'Wryterio is a powerful writing app designed for authors to organize, write, and edit books with ease. Create, organize chapters, and track your writing progress in one intuitive platform.',
  keywords: [
    'writing app',
    'author tools',
    'book writing software',
    'novel writing',
    'chapter management',
    'manuscript organizer',
    'writing platform',
  ],
  openGraph: {
    title: 'Wryterio - Modern Writing App for Authors | Book Writing Software',
    description:
      'Streamline your writing process with Wryterio. Organize chapters, track progress, and focus on your creative work with our intuitive writing platform.',
    url: 'https://www.wryterio.com',
    type: 'website',
    images: [{ url: '/icons/og.png', width: 1200, height: 630, alt: 'Wryterio' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wryterio - Modern Writing App for Authors',
    description:
      'Streamline your writing process with Wryterio. Organize chapters, track progress, and focus on your creative work with our intuitive writing platform.',
    images: [{ url: '/icons/og.png', width: 1200, height: 630, alt: 'Wryterio' }],
  },
  alternates: {
    canonical: 'https://www.wryterio.com',
  },
};
