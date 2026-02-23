import { makeAutoObservable } from 'mobx';

export type SupportedLocale =
  | 'en'
  | 'fi'
  | 'de'
  | 'fr'
  | 'es'
  | 'sv'
  | 'no'
  | 'et'
  | 'it'
  | 'pl'
  | 'ru'
  | 'uk'
  | 'da'
  | 'pt';

export class LanguageStore {
  currentLocale: SupportedLocale = 'en';
  isInitialized = false;

  constructor() {
    makeAutoObservable(this);
  }

  setLocale(locale: SupportedLocale) {
    this.currentLocale = locale;

    // Save to localStorage
    if (typeof window !== 'undefined') {
      localStorage.setItem('locale', locale);
    }
  }

  // Initialize based on browser language or localStorage
  initialize() {
    if (this.isInitialized || typeof window === 'undefined') return;

    // Try to get from localStorage first
    const savedLocale = localStorage.getItem('locale') as SupportedLocale | null;

    if (savedLocale && this.isSupportedLocale(savedLocale)) {
      this.currentLocale = savedLocale;
    } else {
      // Detect from browser
      const browserLocale = navigator.language.split('-')[0] as SupportedLocale;
      if (this.isSupportedLocale(browserLocale)) {
        this.currentLocale = browserLocale;
      }
    }

    this.isInitialized = true;
  }

  isSupportedLocale(locale: string): locale is SupportedLocale {
    return [
      'en',
      'fi',
      'de',
      'fr',
      'es',
      'sv',
      'no',
      'et',
      'it',
      'pl',
      'ru',
      'uk',
      'da',
      'pt',
    ].includes(locale);
  }

  get allLocales(): SupportedLocale[] {
    return ['en', 'fi', 'de', 'fr', 'es', 'sv', 'no', 'et', 'it', 'pl', 'ru', 'uk', 'da', 'pt'];
  }
}
