'use client';

import { WithChildren } from '@/models';
import { useStores } from '@/stores';
import { observer } from 'mobx-react-lite';
import { NextIntlClientProvider } from 'next-intl';
import React, { useEffect, useState } from 'react';

// Define a recursive type for translation messages
type NestedMessages = {
  [key: string]: string | NestedMessages;
};

// Define a type for the root level messages object
type TranslationMessages = {
  [key: string]: NestedMessages;
};

// Language provider component that dynamically loads translations
export const LanguageProvider = observer(({ children }: WithChildren) => {
  const { languageStore } = useStores();

  // Initialize language from browser/localStorage on client-side only
  useEffect(() => {
    languageStore.initialize();
  }, [languageStore]);

  // Dynamic import of locale files
  const [messages, setMessages] = useState<TranslationMessages | null>(null);

  useEffect(() => {
    async function loadMessages() {
      try {
        const locale = languageStore.currentLocale;

        // Load all translation files for the requested locale and merge them
        const [
          app,
          common,
          nav,
          languages,
          home,
          about,
          editor,
          account,
          pricing,
          changelog,
          guide,
        ] = await Promise.all([
          import(`@/locales/${locale}/app.json`).then(module => module.default).catch(() => ({})),
          import(`@/locales/${locale}/common.json`)
            .then(module => module.default)
            .catch(() => ({})),
          import(`@/locales/${locale}/nav.json`).then(module => module.default).catch(() => ({})),
          import(`@/locales/${locale}/languages.json`)
            .then(module => module.default)
            .catch(() => ({})),
          import(`@/locales/${locale}/home.json`).then(module => module.default).catch(() => ({})),
          import(`@/locales/${locale}/about.json`).then(module => module.default).catch(() => ({})),
          import(`@/locales/${locale}/editor.json`)
            .then(module => module.default)
            .catch(() => ({})),
          import(`@/locales/${locale}/account.json`)
            .then(module => module.default)
            .catch(() => ({})),
          import(`@/locales/${locale}/pricing.json`)
            .then(module => module.default)
            .catch(() => ({})),
          import(`@/locales/${locale}/changelog.json`)
            .then(module => module.default)
            .catch(() => ({})),
          import(`@/locales/${locale}/guide.json`).then(module => module.default).catch(() => ({})),
        ]);

        // Merge all translation files
        const mergedMessages = {
          ...app,
          ...common,
          ...nav,
          ...languages,
          ...home,
          ...about,
          ...editor,
          ...account,
          ...pricing,
          ...changelog,
          ...guide,
        };

        setMessages(mergedMessages);
      } catch (error) {
        console.error('Failed to load messages:', error);
        // Fallback to English with the same loading pattern
        try {
          const [
            app,
            common,
            nav,
            languages,
            home,
            about,
            editor,
            account,
            pricing,
            changelog,
            guide,
          ] = await Promise.all([
            import('@/locales/en/app.json').then(module => module.default).catch(() => ({})),
            import('@/locales/en/common.json').then(module => module.default).catch(() => ({})),
            import('@/locales/en/nav.json').then(module => module.default).catch(() => ({})),
            import('@/locales/en/languages.json').then(module => module.default).catch(() => ({})),
            import('@/locales/en/home.json').then(module => module.default).catch(() => ({})),
            import('@/locales/en/about.json').then(module => module.default).catch(() => ({})),
            import('@/locales/en/editor.json').then(module => module.default).catch(() => ({})),
            import('@/locales/en/account.json').then(module => module.default).catch(() => ({})),
            import('@/locales/en/pricing.json').then(module => module.default).catch(() => ({})),
            import('@/locales/en/changelog.json').then(module => module.default).catch(() => ({})),
            import('@/locales/en/guide.json').then(module => module.default).catch(() => ({})),
          ]);

          // Merge all translation files
          const mergedMessages = {
            ...app,
            ...common,
            ...nav,
            ...languages,
            ...home,
            ...about,
            ...editor,
            ...account,
            ...pricing,
            ...changelog,
            ...guide,
          };

          setMessages(mergedMessages);
        } catch (fallbackError) {
          console.error('Failed to load fallback messages:', fallbackError);
          setMessages({}); // Last resort - empty messages object
        }
      }
    }

    loadMessages();
  }, [languageStore.currentLocale]);

  // If messages aren't loaded yet, show a loading indicator or nothing
  if (!messages) {
    return null; // Or a loading spinner
  }

  return (
    <NextIntlClientProvider locale={languageStore.currentLocale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
});
