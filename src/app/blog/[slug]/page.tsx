import { getBlogPost, getBlogPosts } from '@/utils/blog';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ClientBlogPostPage } from './ClientBlogPostPage';

// Export the page component without type constraint
export default async function BlogPostPage({ params }: { params: { slug: string } }) {
  const post = await getBlogPost(params.slug);

  if (!post) {
    notFound();
  }

  return <ClientBlogPostPage post={post} />;
}

// Define the metadata generator with the correct type
export async function generateMetadata({ params }: { params: { slug: string } }): Promise<Metadata> {
  const post = await getBlogPost(params.slug);

  if (!post) {
    return {
      title: 'Post Not Found | Wryterio.com',
      description: 'The requested blog post could not be found.',
    };
  }

  return {
    title: `${post.title} | Wryterio.com`,
    description: post.description,
  };
}

export async function generateStaticParams() {
  const posts = await getBlogPosts();
  return posts.map(post => ({
    slug: post.slug,
  }));
}

// Mark as server component
export const dynamic = 'force-static';
export const revalidate = 3600; // Revalidate every hour
