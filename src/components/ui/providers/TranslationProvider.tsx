'use client';

import { useLocalization } from '@/hooks';
import React, { createContext } from 'react';

// Context to provide translation functionality
const TranslationContext = createContext<{
  translate: (key: string, fallback?: string) => string;
  currentLocale: string;
} | null>(null);

// Provider component
export const TranslationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t, currentLocale } = useLocalization();

  const translate = (key: string, fallback = '') => {
    try {
      // Attempt to get the translation
      return t(key);
    } catch {
      return fallback || key;
    }
  };

  return (
    <TranslationContext.Provider value={{ translate, currentLocale }}>
      {children}
    </TranslationContext.Provider>
  );
};
