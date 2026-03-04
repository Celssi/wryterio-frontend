import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Changelog | Wryterio',
  description:
    "Stay up to date with the latest features and improvements in Wryterio. View our changelog to see what's new.",
  openGraph: {
    title: 'Changelog | Wryterio',
    description:
      "Stay up to date with the latest features and improvements in Wryterio. View our changelog to see what's new.",
    images: [{ url: '/icons/icon-512x512.png', alt: 'Wryterio' }],
  },
  twitter: {
    title: 'Changelog | Wryterio',
    description:
      "Stay up to date with the latest features and improvements in Wryterio. View our changelog to see what's new.",
    images: [{ url: '/icons/icon-512x512.png', alt: 'Wryterio' }],
  },
};

export default function ChangelogLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
