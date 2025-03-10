'use client';

import React from 'react';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { ThemeProvider } from 'next-themes';
import { AlertProvider } from './alert';

export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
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
    </ThemeProvider>
  );
}
