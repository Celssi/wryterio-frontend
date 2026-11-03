import { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Wryterio - A Writing App for Authors',
  description:
    'Wryterio is a modern writing app that helps authors organize and write books with multiple chapters. Use powerful organizational tools to structure your novels, stories, and non-fiction works.',
  keywords: [
    'writing app',
    'author tools',
    'novel writing',
    'book writing',
    'chapter organization',
    'writing software',
    'manuscript editor',
  ],
  manifest: '/manifest.webmanifest',
  metadataBase: new URL('https://wryterio.com'),
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Wryterio',
  },
  icons: {
    icon: [
      { url: '/favicon.ico', sizes: '48x48' },
      { url: '/icons/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/apple-touch-icon.png', sizes: '180x180', type: 'image/png' }],
  },
  openGraph: {
    type: 'website',
    url: 'https://wryterio.com/',
    title: 'Wryterio - A Writing App for Authors',
    description:
      'Empower your writing process with Wryterio, a modern app that helps authors organize and write books with multiple chapters.',
    siteName: 'Wryterio',
    locale: 'en_US',
    images: [{ url: '/icons/og.png', width: 1200, height: 630, alt: 'Wryterio' }],
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Wryterio - A Writing App for Authors',
    description:
      'Empower your writing process with Wryterio, a modern app that helps authors organize and write books with multiple chapters.',
    images: [{ url: '/icons/og.png', alt: 'Wryterio' }],
  },
  alternates: {
    canonical: 'https://wryterio.com',
    languages: {
      'en-US': 'https://wryterio.com',
      'fi-FI': 'https://wryterio.com',
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-image-preview': 'large',
      'max-video-preview': -1,
      'max-snippet': -1,
    },
  },
};
