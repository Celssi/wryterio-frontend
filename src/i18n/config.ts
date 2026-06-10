import { getRequestConfig } from 'next-intl/server';

import { loadMessages } from './loadMessages';

export default getRequestConfig(async ({ locale: requestLocale }) => {
  const locale = requestLocale || 'en';

  return {
    messages: await loadMessages(locale),
    locale,
  };
});
