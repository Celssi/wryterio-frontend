import { Provider } from '@/components';
import { APPLE_SPLASH_SCREENS } from '@/lib/brandAssets';
import { WithChildren } from '@/models';
import Script from 'next/script';

import ClientLayout from './ClientLayout';
import './globals.css';
import { metadata } from './metadata';
import { viewport } from './viewport';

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

// Script to set the language attribute on the HTML element
const languageAttributeScript = `
  (function() {
    try {
      // Try to get the language from localStorage
      const locale = localStorage.getItem('locale');
      
      // Set the lang attribute on the html element
      if (locale) {
        document.documentElement.lang = locale;
      }
    } catch (e) {
      // Fail silently
    }
  })();
`;

// Export the metadata to be used by Next.js
export { metadata, viewport };

export default function RootLayout({ children }: WithChildren) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <Script id="theme-detection" strategy="beforeInteractive">
          {themeDetectionScript}
        </Script>
        <Script id="language-attribute" strategy="beforeInteractive">
          {languageAttributeScript}
        </Script>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />
        <meta name="apple-mobile-web-app-title" content="Wryterio" />
        <link rel="apple-touch-icon" href="/apple-touch-icon.png" />
        {APPLE_SPLASH_SCREENS.map(({ href, media }) => (
          <link key={href} rel="apple-touch-startup-image" media={media} href={href} />
        ))}
        <title>Wryterio.com | Writing App for Authors</title>
      </head>
      <body>
        <Provider>
          <ClientLayout>{children}</ClientLayout>
        </Provider>
      </body>
    </html>
  );
}
