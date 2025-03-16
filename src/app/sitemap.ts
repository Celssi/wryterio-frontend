import { MetadataRoute } from 'next';

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    {
      url: 'https://www.wryterio.com',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 1,
    },
    {
      url: 'https://www.wryterio.com/about',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://www.wryterio.com/guide',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://www.wryterio.com/pricing',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://www.wryterio.com/changelog',
      lastModified: new Date(),
      changeFrequency: 'weekly',
      priority: 0.7,
    },
    {
      url: 'https://www.wryterio.com/login',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: 'https://www.wryterio.com/register',
      lastModified: new Date(),
      changeFrequency: 'monthly',
      priority: 0.7,
    },
    {
      url: 'https://www.wryterio.com/privacy-policy',
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: 'https://www.wryterio.com/cookie-policy',
      lastModified: new Date(),
      changeFrequency: 'yearly',
      priority: 0.5,
    },
    {
      url: 'https://www.wryterio.com/blog/making-writing-a-habit',
      lastModified: new Date('2025-03-13'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://www.wryterio.com/blog/writing-good-villains',
      lastModified: new Date('2025-03-14'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://www.wryterio.com/blog/save-the-cat-method',
      lastModified: new Date('2025-03-15'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    {
      url: 'https://www.wryterio.com/blog/pomodoro-method-writing',
      lastModified: new Date('2025-03-19'),
      changeFrequency: 'monthly',
      priority: 0.8,
    },
    // Don't include editor, profile or api in sitemap since they are user interaction pages
  ];
}
