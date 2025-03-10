'use client';

import React, { useEffect } from 'react';
import { NextIntlClientProvider } from 'next-intl';
import { observer } from 'mobx-react-lite';
import { useStores } from '@/stores';
import { WithChildren } from '@/models/common';

// Language provider component that dynamically loads translations
export const LanguageProvider = observer(({ children }: WithChildren) => {
  const { languageStore } = useStores();

  // Initialize language from browser/localStorage on client-side only
  useEffect(() => {
    languageStore.initialize();
  }, [languageStore]);

  // Dynamic import of locale file
  const [messages, setMessages] = React.useState<Record<string, any> | null>(null);

  useEffect(() => {
    async function loadMessages() {
      try {
        const locale = languageStore.currentLocale;
        const messages = await import(`@/locales/${locale}/common.json`);
        setMessages(messages);
      } catch (error) {
        console.error('Failed to load messages:', error);
        // Fallback to English
        const messages = await import('@/locales/en/common.json');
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
