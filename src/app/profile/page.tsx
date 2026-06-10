import { FullPageLoading } from '@/components/ui/feedback';
import type { Metadata } from 'next';
import { Suspense } from 'react';

import { ClientProfilePage } from './ClientProfilePage';

export const metadata: Metadata = {
  title: 'Profile | Wryterio',
  description: 'Manage your Wryterio account, subscription, and settings.',
};

export default function ProfilePage() {
  return (
    <Suspense fallback={<FullPageLoading />}>
      <ClientProfilePage />
    </Suspense>
  );
}
