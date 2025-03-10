/** @type {import("next").NextConfig} */
import withPWA from 'next-pwa';
import { NextConfig } from 'next';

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

export default withPWA(pwaConfig)(nextConfig);
