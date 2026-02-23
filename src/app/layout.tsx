import { Provider } from '@/components';
import { WithChildren } from '@/models';

import ClientLayout from './ClientLayout';
import './globals.css';
import { metadata } from './metadata';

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
export { metadata };

export default function RootLayout({ children }: WithChildren) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        {/* Script to prevent theme flickering - suppressHydrationWarning to avoid hydration mismatch */}
        <script
          dangerouslySetInnerHTML={{ __html: themeDetectionScript }}
          suppressHydrationWarning
        />
        {/* Script to set language attribute dynamically */}
        <script
          dangerouslySetInnerHTML={{ __html: languageAttributeScript }}
          suppressHydrationWarning
        />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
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
