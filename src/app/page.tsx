import type { Metadata } from 'next';

import { ClientHomePage } from './ClientHomePage';

export const metadata: Metadata = {
  title: 'Wryterio - A Writing App for Authors',
  description:
    'Wryterio is a modern writing app that helps authors organize and write books with multiple chapters.',
};

export default function Home() {
  return <ClientHomePage />;
}
