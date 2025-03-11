import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: [
        '/editor/',
        '/api/',
      ],
    },
    sitemap: 'https://www.wryterio.com/sitemap.xml',
  };
} 