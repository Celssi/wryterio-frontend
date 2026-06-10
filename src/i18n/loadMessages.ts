import enAccount from '@/locales/en/account.json';
import enApp from '@/locales/en/app.json';
import enBlog from '@/locales/en/blog.json';
import enCommon from '@/locales/en/common.json';
import enEditor from '@/locales/en/editor.json';
import enHome from '@/locales/en/home.json';
import enLanguages from '@/locales/en/languages.json';
import enNav from '@/locales/en/nav.json';
import enPricing from '@/locales/en/pricing.json';
import fiAccount from '@/locales/fi/account.json';
import fiApp from '@/locales/fi/app.json';
import fiBlog from '@/locales/fi/blog.json';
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
    blog: enBlog,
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
    blog: fiBlog,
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
    ...files.blog,
    ...policy,
  };
}
