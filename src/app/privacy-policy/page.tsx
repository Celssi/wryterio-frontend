import type { Metadata } from 'next';

import { ClientPrivacyPolicyPage } from './ClientPrivacyPolicyPage';

export const metadata: Metadata = {
  title: 'Privacy Policy | Wryterio',
  description: 'Read how Wryterio collects, uses, and protects your personal data.',
};

export default function PrivacyPolicyPage() {
  return <ClientPrivacyPolicyPage />;
}
