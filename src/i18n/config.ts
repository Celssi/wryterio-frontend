import { getRequestConfig } from 'next-intl/server';

// Load messages for the requested locale
async function loadMessages(locale: string) {
  // Load all translation files for the requested locale and merge them
  const [app, common, nav, languages, home, about, editor, account, pricing, changelog, guide] =
    await Promise.all([
      import(`../locales/${locale}/app.json`).then(module => module.default).catch(() => ({})),
      import(`../locales/${locale}/common.json`).then(module => module.default).catch(() => ({})),
      import(`../locales/${locale}/nav.json`).then(module => module.default).catch(() => ({})),
      import(`../locales/${locale}/languages.json`)
        .then(module => module.default)
        .catch(() => ({})),
      import(`../locales/${locale}/home.json`).then(module => module.default).catch(() => ({})),
      import(`../locales/${locale}/about.json`).then(module => module.default).catch(() => ({})),
      import(`../locales/${locale}/editor.json`).then(module => module.default).catch(() => ({})),
      import(`../locales/${locale}/account.json`).then(module => module.default).catch(() => ({})),
      import(`../locales/${locale}/pricing.json`).then(module => module.default).catch(() => ({})),
      import(`../locales/${locale}/changelog.json`)
        .then(module => module.default)
        .catch(() => ({})),
      import(`../locales/${locale}/guide.json`).then(module => module.default).catch(() => ({})),
    ]);

  // Merge all translation files
  return {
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
}

export default getRequestConfig(async ({ locale: requestLocale }) => {
  const locale = requestLocale || 'en';

  return {
    messages: await loadMessages(locale),
    locale,
  };
});
