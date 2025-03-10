'use client';

import React from 'react';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { ThemeProvider as NextThemeProvider } from 'next-themes';
import { AlertProvider } from './alert';
import { WithChildren } from '@/types';

/**
 * Main application provider component
 * Wraps the application with all necessary providers:
 * - Next-themes for theme management
 * - ChakraUI for UI components
 * - Alert provider for toast notifications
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
        <AlertProvider>
          {children}
        </AlertProvider>
      </ChakraProvider>
    </NextThemeProvider>
  );
}
