import { makeAutoObservable } from 'mobx';

export type SupportedLocale = 'en' | 'fi';

export class LanguageStore {
  currentLocale: SupportedLocale = 'en';
  isInitialized = false;

  constructor() {
    makeAutoObservable(this);
  }

  setLocale(locale: SupportedLocale) {
    this.currentLocale = locale;

    if (typeof window !== 'undefined') {
      localStorage.setItem('locale', locale);
    }
  }

  initialize() {
    if (this.isInitialized || typeof window === 'undefined') return;

    const savedLocale = localStorage.getItem('locale') as SupportedLocale | null;

    if (savedLocale && this.isSupportedLocale(savedLocale)) {
      this.currentLocale = savedLocale;
    } else {
      const browserLocale = navigator.language.split('-')[0] as SupportedLocale;
      if (this.isSupportedLocale(browserLocale)) {
        this.currentLocale = browserLocale;
      }
    }

    this.isInitialized = true;
  }

  isSupportedLocale(locale: string): locale is SupportedLocale {
    return locale === 'en' || locale === 'fi';
  }

  get allLocales(): SupportedLocale[] {
    return ['en', 'fi'];
  }
}
