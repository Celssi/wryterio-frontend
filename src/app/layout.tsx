import { Provider } from '@/components';
import { WithChildren } from '@/models/common';
import type { Metadata, Viewport } from 'next';

import './globals.css';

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
  manifest: '/manifest.json',
  metadataBase: new URL('https://www.wryterio.com'),
  appleWebApp: {
    capable: true,
    statusBarStyle: 'default',
    title: 'Wryterio',
  },
  icons: {
    icon: [
      { url: '/icons/icon-192x192.png', sizes: '192x192', type: 'image/png' },
      { url: '/icons/icon-512x512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: [{ url: '/icons/icon-192x192.png' }],
  },
  openGraph: {
    type: 'website',
    url: 'https://www.wryterio.com/',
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
    images: [{ url: '/icons/og.png', width: 1200, height: 630, alt: 'Wryterio' }],
  },
  alternates: {
    canonical: 'https://www.wryterio.com',
    languages: {
      'en-US': 'https://www.wryterio.com',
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

export const viewport: Viewport = {
  themeColor: '#4FD1C5',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

// Script for early theme detection to prevent flickering
const themeDetectionScript = `
  (function() {
    try {
      // Try to get the theme from localStorage
      let theme = localStorage.getItem('theme');
      const systemDarkMode = window.matchMedia('(prefers-color-scheme: dark)').matches;
      
      // If theme is not set, use system preference
      if (!theme) {
        theme = systemDarkMode ? 'dark' : 'light';
      }
      
      // Apply the theme class to html element
      if (theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    } catch (e) {
      // Fail silently - this is just for early theme application
    }
  })();
`;

export default function RootLayout({ children }: WithChildren) {
  return (
    <html suppressHydrationWarning>
      <head>
        <title>Wryterio - A Writing App for Authors</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"></meta>

        {/* Script to prevent theme flickering - suppressHydrationWarning to avoid hydration mismatch */}
        <script
          dangerouslySetInnerHTML={{ __html: themeDetectionScript }}
          suppressHydrationWarning
        />
        <meta name="application-name" content="Wryterio" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="format-detection" content="telephone=no" />
        <meta name="mobile-web-app-capable" content="yes" />
      </head>
      <body>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
