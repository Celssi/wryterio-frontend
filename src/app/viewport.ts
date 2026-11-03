import { Viewport } from 'next';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#0F5F6E' },
    { media: '(prefers-color-scheme: dark)', color: '#0E1A1D' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};
