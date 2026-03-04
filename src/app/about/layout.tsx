import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'About Wryterio - Our Story and Mission',
  description:
    'Learn about Wryterio, a modern writing application designed for authors who want to focus on what matters most - their words. Discover our mission and future plans.',
  openGraph: {
    title: 'About Wryterio - Our Story and Mission',
    description:
      'Learn about Wryterio, a modern writing application designed for authors who want to focus on what matters most - their words. Discover our mission and future plans.',
    images: [{ url: '/icons/icon-512x512.png', alt: 'Wryterio' }],
  },
  twitter: {
    title: 'About Wryterio - Our Story and Mission',
    description:
      'Learn about Wryterio, a modern writing application designed for authors who want to focus on what matters most - their words. Discover our mission and future plans.',
    images: [{ url: '/icons/icon-512x512.png', alt: 'Wryterio' }],
  },
};

export default function AboutLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
