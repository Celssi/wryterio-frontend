/** @type {import("next").NextConfig} */
import withBundleAnalyzer from '@next/bundle-analyzer';
import { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';
import withPWA from 'next-pwa';

const withNextIntl = createNextIntlPlugin('./src/i18n/config.ts');

// Enable bundle analyzer in ANALYZE mode
const analyzeBundles = withBundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

const pwaConfig = {
  dest: 'public',
  register: true,
  skipWaiting: true,
  disable: process.env.NODE_ENV === 'development',
};

const nextConfig: NextConfig = {
  experimental: {
    optimizePackageImports: ['@chakra-ui/react'],
    turbo: {},
  },
  output: 'standalone' as const,
};

export default analyzeBundles(withNextIntl(withPWA(pwaConfig)(nextConfig)));
