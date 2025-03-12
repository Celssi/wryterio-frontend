'use client';

import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { ThemeProvider as NextThemeProvider } from 'next-themes';
import React from 'react';

import { AlertProvider, LanguageProvider, StoreProvider, TranslationProvider } from '@/components';
import { WithChildren } from '@/models';
import AnalyticsProvider from '@/components/analytics/AnalyticsProvider';
import { AuthProvider } from '@/contexts/AuthContext';

/**
 * Main application provider component
 * Wraps the application with all necessary providers:
 * - Next-themes for theme management
 * - ChakraUI for UI components
 * - Alert provider for toast notifications
 * - MobX store provider for state management
 * - Language provider for internationalization
 * - Translation provider for easy text translation
 * - Analytics provider for Google Analytics with cookie consent
 * - Auth provider for Firebase authentication
 */
export function Provider({ children }: WithChildren) {
  // Google Analytics measurement ID
  const gaId = 'G-3ML9R2XN5J';

  return (
    <NextThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="theme"
    >
      <ChakraProvider value={defaultSystem}>
        <StoreProvider>
          <LanguageProvider>
            <TranslationProvider>
              <AlertProvider>
                <AuthProvider>
                  {children}
                  <AnalyticsProvider gaId={gaId} />
                </AuthProvider>
              </AlertProvider>
            </TranslationProvider>
          </LanguageProvider>
        </StoreProvider>
      </ChakraProvider>
    </NextThemeProvider>
  );
}
