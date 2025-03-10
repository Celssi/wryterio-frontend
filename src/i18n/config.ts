import { getRequestConfig } from 'next-intl/server';

// Load messages for the requested locale
async function loadMessages(locale: string) {
  return (await import(`../locales/${locale}/common.json`)).default;
}

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale) {
    locale = 'en';
  }

  return {
    messages: await loadMessages(locale),
  };
});
