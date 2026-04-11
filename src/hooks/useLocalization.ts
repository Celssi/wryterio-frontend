'use client';

import { SupportedLocale, useStores } from '@/stores';
import { useTranslations } from 'next-intl';

/**
 * Custom hook for localization functionality
 * Combines next-intl translations with our language store
 */
export function useLocalization() {
  const t = useTranslations();
  const { languageStore } = useStores();

  return {
    t,
    currentLocale: languageStore.currentLocale,
    supportedLocales: languageStore.allLocales,
    changeLocale: (locale: SupportedLocale) => {
      languageStore.setLocale(locale);
    },
    flags: {
      en: '🇬🇧',
      fi: '🇫🇮',
    } as Record<SupportedLocale, string>,
  };
}
