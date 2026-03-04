import { getBlogPost, getBlogPosts } from '@/utils/blog';
import { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { ClientBlogPostPage } from './ClientBlogPostPage';

// Next.js 15 expects params as a Promise
export default async function BlogPostPage(props: { params: Promise<{ slug: string }> }) {
  const params = await props.params;
  const post = await getBlogPost(params.slug);

  if (!post) {
    notFound();
  }

  return <ClientBlogPostPage post={post} />;
}

// Define the metadata generator with the correct Promise type
export async function generateMetadata(props: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const params = await props.params;
  const post = await getBlogPost(params.slug);

  if (!post) {
    return {
      title: 'Post Not Found | Wryterio.com',
      description: 'The requested blog post could not be found.',
    };
  }

  // Enhanced description with reading time
  const enhancedDescription = `${post.description} (${post.wordCount.toLocaleString()} words, ${post.readingTime})`;

  return {
    title: `${post.title} | ${post.readingTime} | Wryterio.com`,
    description: enhancedDescription,
    openGraph: {
      title: `${post.title} | ${post.readingTime} | Wryterio.com`,
      description: enhancedDescription,
      images: [
        {
          url: '/icons/icon-512x512.png',
          alt: 'Wryterio',
          width: 512,
          height: 512,
        },
      ],
    },
    twitter: {
      title: `${post.title} | ${post.readingTime} | Wryterio.com`,
      description: enhancedDescription,
      images: [
        {
          url: '/icons/icon-512x512.png',
          alt: 'Wryterio',
          width: 512,
          height: 512,
        },
      ],
    },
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
