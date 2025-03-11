'use client';

import React from 'react';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { ThemeProvider as NextThemeProvider } from 'next-themes';
import { WithChildren } from '@/models';
import { AlertProvider, LanguageProvider, StoreProvider, TranslationProvider } from '@/components';

/**
 * Main application provider component
 * Wraps the application with all necessary providers:
 * - Next-themes for theme management
 * - ChakraUI for UI components
 * - Alert provider for toast notifications
 * - MobX store provider for state management
 * - Language provider for internationalization
 * - Translation provider for easy text translation
 */
export function Provider({ children }: WithChildren) {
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
              <AlertProvider>{children}</AlertProvider>
            </TranslationProvider>
          </LanguageProvider>
        </StoreProvider>
      </ChakraProvider>
    </NextThemeProvider>
  );
}
