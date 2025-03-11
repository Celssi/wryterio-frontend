'use client';

import { observer } from 'mobx-react-lite';
import { NextIntlClientProvider } from 'next-intl';
import React, { useEffect, useState } from 'react';

import { WithChildren } from '@/models/common';
import { useStores } from '@/stores';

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

  // Dynamic import of locale file
  const [messages, setMessages] = useState<TranslationMessages | null>(null);

  useEffect(() => {
    async function loadMessages() {
      try {
        const locale = languageStore.currentLocale;
        const messages = (await import(`@/locales/${locale}/common.json`)).default;
        setMessages(messages);
      } catch (error) {
        console.error('Failed to load messages:', error);
        // Fallback to English
        const messages = (await import('@/locales/en/common.json')).default;
        setMessages(messages);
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
