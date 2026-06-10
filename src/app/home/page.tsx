import type { Metadata } from 'next';

import { ClientHomePage } from '../ClientHomePage';

export const metadata: Metadata = {
  title: 'Home | Wryterio',
  description: 'Welcome to Wryterio — a modern writing app for authors.',
};

export default function HomePage() {
  return <ClientHomePage />;
}
