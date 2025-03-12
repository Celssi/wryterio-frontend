import { WithChildren } from '@/models/common';
import { Provider } from '@/components';
import './globals.css';
import ClientLayout from './ClientLayout';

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
        <Provider>
          <ClientLayout>
            {children}
          </ClientLayout>
        </Provider>
      </body>
    </html>
  );
}
