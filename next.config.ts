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
  // App Router offline fallback for navigations that fail without a network.
  fallbacks: { document: '/offline' },
  // Keep the precache lean: the landing video, iOS splash screens and sounds load on demand.
  publicExcludes: ['!noprecache/**/*', '!background.mov', '!splash/**/*', '!*.mp3', '!brand/**/*'],
  buildExcludes: [/middleware-manifest\.json$/],
};

const nextConfig: NextConfig = {
  // firebase-admin is external by default. Its Firestore and Storage clients are
  // optional, so the production build cannot load them unless they are direct dependencies.
  serverExternalPackages: ['@google-cloud/firestore', '@google-cloud/storage'],
  async rewrites() {
    // Older HTML and installed PWAs still request the previous manifest URL.
    return [{ source: '/manifest.json', destination: '/manifest.webmanifest' }];
  },
  async headers() {
    return [
      {
        source: '/manifest.webmanifest',
        headers: [{ key: 'Content-Type', value: 'application/manifest+json' }],
      },
      {
        source: '/sw.js',
        headers: [
          {
            key: 'Cache-Control',
            value: 'no-cache, no-store, must-revalidate',
          },
          { key: 'Service-Worker-Allowed', value: '/' },
        ],
      },
    ];
  },
  experimental: {
    optimizePackageImports: ['@chakra-ui/react'],
    serverActions: {
      allowedOrigins: ['localhost:3000', 'wryterio.com', 'www.wryterio.com'],
      bodySizeLimit: '8mb',
    },
    proxyClientMaxBodySize: '8mb',
  },
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'storage.googleapis.com',
      },
    ],
  },
  webpack: (config, { isServer }) => {
    // Only apply these fallbacks on the client side
    if (!isServer) {
      config.resolve.fallback = {
        ...config.resolve.fallback,
        child_process: false,
        fs: false,
        net: false,
        tls: false,
        path: false,
        os: false,
        crypto: false,
        stream: false,
        util: false,
        zlib: false,
        buffer: false,
        assert: false,
        http: false,
        https: false,
        url: false,
      };
    }

    config.module.rules.push({
      test: /\.md$/,
      type: 'asset/source',
    });

    return config;
  },
  pageExtensions: ['js', 'jsx', 'ts', 'tsx', 'md', 'mdx'],
  output: 'standalone' as const,
  async redirects() {
    return [
      {
        source: '/:path*',
        has: [
          {
            type: 'host',
            value: 'www.wryterio.com',
          },
        ],
        destination: 'https://wryterio.com/:path*',
        permanent: true,
      },
      // The blog was removed; send old links home permanently.
      { source: '/blog', destination: '/', permanent: true },
      { source: '/blog/:path*', destination: '/', permanent: true },
    ];
  },
};

export default analyzeBundles(withNextIntl(withPWA(pwaConfig)(nextConfig)));
