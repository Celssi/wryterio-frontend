import { getBlogPosts } from '@/utils/blog';

import { ClientBlogPage } from './ClientBlogPage';

// Mark as server component
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour

export default async function BlogPage() {
  const posts = await getBlogPosts();
  return <ClientBlogPage initialPosts={posts} />;
}
