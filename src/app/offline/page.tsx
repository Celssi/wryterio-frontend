import type { Metadata } from 'next';

import { OfflineContent } from './OfflineContent';

export const metadata: Metadata = {
  title: 'Offline | Wryterio',
  robots: { index: false, follow: false },
};

export default function OfflinePage() {
  return <OfflineContent />;
}
