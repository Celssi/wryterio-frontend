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
    t,
    currentLocale: languageStore.currentLocale,
    supportedLocales: languageStore.allLocales,
    changeLocale: (locale: SupportedLocale) => {
      languageStore.setLocale(locale);
    },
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
