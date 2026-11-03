'use client';

import { AnalyticsProvider } from '@/components/analytics';
import { AlertProvider } from '@/components/ui/feedback';
import { ColorThemeProvider } from '@/components/ui/providers/ColorMode';
import { LanguageProvider } from '@/components/ui/providers/LanguageProvider';
import { StoreProvider } from '@/components/ui/providers/StoreProvider';
import { TranslationProvider } from '@/components/ui/providers/TranslationProvider';
import { AuthProvider } from '@/contexts/AuthContext';
import { WithChildren } from '@/models';
import { system } from '@/theme/system';
import { ChakraProvider } from '@chakra-ui/react';
import { domAnimation, LazyMotion, MotionConfig } from 'framer-motion';
import { ThemeProvider as NextThemeProvider } from 'next-themes';
import React from 'react';

/**
 * Main application provider component
 * Wraps the application with all necessary providers:
 * - Next-themes for theme management
 * - ColorThemeProvider for shared resolved theme tokens (useColorMode / useThemeValues)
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
    <NextThemeProvider attribute="class" defaultTheme="system" enableSystem storageKey="theme">
      <ColorThemeProvider>
        <ChakraProvider value={system}>
          <MotionConfig reducedMotion="user">
            <LazyMotion features={domAnimation}>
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
            </LazyMotion>
          </MotionConfig>
        </ChakraProvider>
      </ColorThemeProvider>
    </NextThemeProvider>
  );
}
