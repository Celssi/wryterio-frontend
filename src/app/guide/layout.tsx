import { Metadata } from 'next';
import { ReactNode } from 'react';

export const metadata: Metadata = {
  title: 'Wryterio User Guide - Learn How to Use Our Writing App',
  description:
    'Get started with Wryterio. Learn how to use our writing app effectively, from managing chapters to utilizing advanced features. A comprehensive guide for authors.',
  openGraph: {
    title: 'Wryterio User Guide - Learn How to Use Our Writing App',
    description:
      'Get started with Wryterio. Learn how to use our writing app effectively, from managing chapters to utilizing advanced features. A comprehensive guide for authors.',
    images: [{ url: '/icons/icon-512x512.png', alt: 'Wryterio' }],
  },
  twitter: {
    title: 'Wryterio User Guide - Learn How to Use Our Writing App',
    description:
      'Get started with Wryterio. Learn how to use our writing app effectively, from managing chapters to utilizing advanced features. A comprehensive guide for authors.',
    images: [{ url: '/icons/icon-512x512.png', alt: 'Wryterio' }],
  },
};

export default function GuideLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
