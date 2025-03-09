import {Provider} from "@/components/ui/provider";
import type {Metadata} from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Wryterio - A Writing App for Authors",
  description: "A modern writing app that helps authors organize and write books with multiple chapters.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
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
      </head>
      <body>
        <Provider>{children}</Provider>
      </body>
    </html>
  );
}
