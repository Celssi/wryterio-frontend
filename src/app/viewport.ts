import { Viewport } from 'next';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0F766E' },
    { media: '(prefers-color-scheme: dark)', color: '#042F2E' },
  ],
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1,
};
