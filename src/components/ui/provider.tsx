'use client';

import React from 'react';
import { ChakraProvider, defaultSystem } from '@chakra-ui/react';
import { Toaster } from './toaster';
import { ThemeProvider } from 'next-themes';
import { ColorModeProvider } from './color-mode';

export function Provider({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
      storageKey="theme"
    >
      <ColorModeProvider>
        <ChakraProvider value={defaultSystem}>
          {children}
          <Toaster />
        </ChakraProvider>
      </ColorModeProvider>
    </ThemeProvider>
  );
}
