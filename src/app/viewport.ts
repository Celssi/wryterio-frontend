import { Viewport } from 'next';

export const viewport: Viewport = {
  themeColor: [
    { media: '(prefers-color-scheme: light)', color: '#FBF6EC' },
    { media: '(prefers-color-scheme: dark)', color: '#0E1A1D' },
  ],
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};
