import { FullPageLoading } from '@/components/ui/feedback';
import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ClientLoginPage } from './ClientLoginPage';

export const metadata: Metadata = {
  title: 'Login | Wryterio',
  description: 'Sign in to Wryterio to access your writing projects.',
};

export default function LoginPage() {
  return (
    <Suspense fallback={<FullPageLoading />}>
      <ClientLoginPage />
    </Suspense>
  );
}
