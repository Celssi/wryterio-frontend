import { Provider } from '@/components/ui/provider';
import type { Metadata, Viewport } from 'next';
import './globals.css';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Wryterio - A Writing App for Authors',
  description:
    'A modern writing app that helps authors organize and write books with multiple chapters.',
  manifest: '/manifest.json',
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
    title: 'Wryterio',
    description: 'A Writing App for Authors',
    siteName: 'Wryterio',
  },
};

export const viewport: Viewport = {
  themeColor: '#4FD1C5',
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <title>Wryterio - A Writing App for Authors</title>
        <meta name="viewport" content="width=device-width, initial-scale=1.0"></meta>

        {/* Script to prevent theme flickering - suppressHydrationWarning to avoid hydration mismatch */}
        <script
          dangerouslySetInnerHTML={{
            __html: `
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
            `,
          }}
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
