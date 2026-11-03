import enAccount from '@/locales/en/account.json';
import enApp from '@/locales/en/app.json';
import enCommon from '@/locales/en/common.json';
import enEditor from '@/locales/en/editor.json';
import enHome from '@/locales/en/home.json';
import enLanguages from '@/locales/en/languages.json';
import enNav from '@/locales/en/nav.json';
import enPricing from '@/locales/en/pricing.json';
import fiAccount from '@/locales/fi/account.json';
import fiApp from '@/locales/fi/app.json';
import fiCommon from '@/locales/fi/common.json';
import fiEditor from '@/locales/fi/editor.json';
import fiHome from '@/locales/fi/home.json';
import fiLanguages from '@/locales/fi/languages.json';
import fiNav from '@/locales/fi/nav.json';
import fiPricing from '@/locales/fi/pricing.json';

import { getPolicyMessages } from './policyMessages';

const localeMessages = {
  en: {
    app: enApp,
    common: enCommon,
    nav: enNav,
    languages: enLanguages,
    home: enHome,
    editor: enEditor,
    account: enAccount,
    pricing: enPricing,
  },
  fi: {
    app: fiApp,
    common: fiCommon,
    nav: fiNav,
    languages: fiLanguages,
    home: fiHome,
    editor: fiEditor,
    account: fiAccount,
    pricing: fiPricing,
  },
} as const;

export async function loadMessages(locale: string) {
  const files = localeMessages[locale as keyof typeof localeMessages] ?? localeMessages.en;
  const policy = getPolicyMessages(locale);

  return {
    ...files.app,
    ...files.common,
    ...files.nav,
    ...files.languages,
    ...files.home,
    ...files.editor,
    ...files.account,
    ...files.pricing,
    ...policy,
  };
}
