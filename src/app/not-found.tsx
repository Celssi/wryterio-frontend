import type { Metadata } from 'next';

import { NotFoundContent } from './NotFoundContent';

export const metadata: Metadata = {
  title: 'Page not found | Wryterio',
  robots: { index: false, follow: false },
};

export default function NotFound() {
  return (
    <>
      <title>Page not found | Wryterio</title>
      <NotFoundContent />
    </>
  );
}
