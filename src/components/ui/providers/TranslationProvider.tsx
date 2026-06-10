'use client';

import { useLocalization } from '@/hooks';
import React, { createContext, useCallback, useMemo } from 'react';

const TranslationContext = createContext<{
  translate: (key: string, fallback?: string) => string;
  currentLocale: string;
} | null>(null);

export const TranslationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { t, currentLocale } = useLocalization();

  const translate = useCallback(
    (key: string, fallback = '') => {
      try {
        return t(key);
      } catch {
        return fallback || key;
      }
    },
    [t]
  );

  const value = useMemo(() => ({ translate, currentLocale }), [translate, currentLocale]);

  return <TranslationContext.Provider value={value}>{children}</TranslationContext.Provider>;
};
