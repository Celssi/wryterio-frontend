import type { Metadata } from 'next';

import { ClientCookiePolicyPage } from './ClientCookiePolicyPage';

export const metadata: Metadata = {
  title: 'Cookie Policy | Wryterio',
  description: 'Learn how Wryterio uses cookies and how you can manage your preferences.',
};

export default function CookiePolicyPage() {
  return <ClientCookiePolicyPage />;
}
