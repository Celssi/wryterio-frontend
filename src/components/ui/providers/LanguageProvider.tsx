'use client';

import { loadMessages } from '@/i18n/loadMessages';
import { WithChildren } from '@/models';
import { useStores } from '@/stores';
import { observer } from 'mobx-react-lite';
import { NextIntlClientProvider } from 'next-intl';
import React, { useEffect, useState } from 'react';

type NestedMessages = {
  [key: string]: string | NestedMessages;
};

type TranslationMessages = {
  [key: string]: NestedMessages;
};

export const LanguageProvider = observer(({ children }: WithChildren) => {
  const { languageStore } = useStores();

  useEffect(() => {
    languageStore.initialize();
  }, [languageStore]);

  const [messages, setMessages] = useState<TranslationMessages | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      try {
        const mergedMessages = await loadMessages(languageStore.currentLocale);
        if (!cancelled) {
          setMessages(mergedMessages);
        }
      } catch (error) {
        console.error('Failed to load messages:', error);
        try {
          const fallback = await loadMessages('en');
          if (!cancelled) {
            setMessages(fallback);
          }
        } catch (fallbackError) {
          console.error('Failed to load fallback messages:', fallbackError);
          if (!cancelled) {
            setMessages({});
          }
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [languageStore.currentLocale]);

  if (!messages) {
    return null;
  }

  return (
    <NextIntlClientProvider locale={languageStore.currentLocale} messages={messages}>
      {children}
    </NextIntlClientProvider>
  );
});
