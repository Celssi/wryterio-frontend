import { getBlogPosts } from '@/utils/blog';
import type { Metadata } from 'next';

import { ClientBlogPage } from './ClientBlogPage';

export const metadata: Metadata = {
  title: 'Blog | Wryterio',
  description: 'Writing tips, productivity advice, and updates from Wryterio.',
};

// Mark as server component
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return <ClientBlogPage initialPosts={posts} />;
}
