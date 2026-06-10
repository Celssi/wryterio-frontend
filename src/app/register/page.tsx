import { FullPageLoading } from '@/components/ui/feedback';
import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ClientRegisterPage } from './ClientRegisterPage';

export const metadata: Metadata = {
  title: 'Register | Wryterio',
  description: 'Create a Wryterio account to start writing your book.',
};

export default function RegisterPage() {
  return (
    <Suspense fallback={<FullPageLoading />}>
      <ClientRegisterPage />
    </Suspense>
  );
}
