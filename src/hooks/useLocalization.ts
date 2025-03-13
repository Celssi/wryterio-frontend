'use client';

import { useStores } from '@/stores';
import { SupportedLocale } from '@/stores/languageStore';
import { useTranslations } from 'next-intl';

/**
 * Custom hook for localization functionality
 * Combines next-intl translations with our language store
 */
export function useLocalization() {
  const t = useTranslations();
  const { languageStore } = useStores();

  return {
    // Translation function
    t,

    // Current locale
    currentLocale: languageStore.currentLocale,

    // All supported locales
    supportedLocales: languageStore.allLocales,

    // Change locale function
    changeLocale: (locale: SupportedLocale) => {
      languageStore.setLocale(locale);
    },

    // Flag emojis for each language
    flags: {
      en: '🇬🇧',
      fi: '🇫🇮',
      de: '🇩🇪',
      fr: '🇫🇷',
      es: '🇪🇸',
      sv: '🇸🇪',
      no: '🇳🇴',
      et: '🇪🇪',
      it: '🇮🇹',
      pl: '🇵🇱',
      ru: '🇷🇺',
      uk: '🇺🇦',
    } as Record<SupportedLocale, string>,
  };
}
