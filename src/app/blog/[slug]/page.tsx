import { getBlogPost, getBlogPosts } from '@/utils/blog';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ClientBlogPostPage } from './ClientBlogPostPage';

type BlogPostPageProps = {
  params: {
    slug: string;
  };
  searchParams: { [key: string]: string | string[] | undefined };
}

export async function generateMetadata({ params }: BlogPostPageProps): Promise<Metadata> {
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

export default async function BlogPostPage({ params }: BlogPostPageProps) {
  const post = await getBlogPost(params.slug);

  if (!post) {
    notFound();
  }

  return <ClientBlogPostPage post={post} />;
}
