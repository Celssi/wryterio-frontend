import { Provider } from '@/components';
import { APPLE_SPLASH_SCREENS } from '@/lib/brandAssets';
import { WithChildren } from '@/models';
import { Literata, Nunito_Sans } from 'next/font/google';
import Script from 'next/script';

import ClientLayout from './ClientLayout';
import './globals.css';
import { metadata } from './metadata';
import { viewport } from './viewport';

const uiFont = Nunito_Sans({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-ui',
  display: 'swap',
});
const manuscriptFont = Literata({
  subsets: ['latin', 'latin-ext'],
  variable: '--font-manuscript',
  display: 'swap',
});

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
    <html
      lang="en"
      suppressHydrationWarning
      className={`${uiFont.variable} ${manuscriptFont.variable}`}
    >
      <head>
        <Script id="language-attribute" strategy="beforeInteractive">
          {languageAttributeScript}
        </Script>
        {APPLE_SPLASH_SCREENS.map(({ href, media }) => (
          <link key={href} rel="apple-touch-startup-image" media={media} href={href} />
        ))}
      </head>
      <body>
        <Provider>
          <ClientLayout>{children}</ClientLayout>
        </Provider>
      </body>
    </html>
  );
}
