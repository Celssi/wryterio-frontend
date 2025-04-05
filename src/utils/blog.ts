'use server';

import { BlogMeta, BlogPost } from '@/types/blog';
import { promises as fs } from 'fs';
import matter from 'gray-matter';
import path from 'path';

// Calculate word count and reading time
const calculateReadingMetrics = (content: string) => {
  // Count words - split by whitespace and filter out empty strings
  const words = content.split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  
  // Calculate reading time (average reading speed: 200-250 words per minute)
  const readingTimeMinutes = Math.ceil(wordCount / 250);
  const readingTime = readingTimeMinutes === 1 
    ? '1 min read' 
    : `${readingTimeMinutes} min read`;
  
  return { wordCount, readingTime };
};

// This is a server-side only utility
const getBlogPosts = async (): Promise<BlogMeta[]> => {
  const postsDirectory = path.join(process.cwd(), 'content/blog');

  try {
    const fileNames = await fs.readdir(postsDirectory);
    const posts = await Promise.all(
      fileNames
        .filter(fileName => fileName.endsWith('.md'))
        .map(async fileName => {
          const slug = fileName.replace(/\.md$/, '');
          const fullPath = path.join(postsDirectory, fileName);
          const fileContents = await fs.readFile(fullPath, 'utf8');
          const { data, content } = matter(fileContents);
          
          // Calculate reading metrics for the post
          const { wordCount, readingTime } = calculateReadingMetrics(content);

          return {
            slug,
            ...(data as Omit<BlogMeta, 'slug'>),
            wordCount,
            readingTime,
          };
        })
    );

    return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
  } catch (error) {
    console.error('Error reading blog posts:', error);
    return [];
  }
};

const getBlogPost = async (slug: string): Promise<BlogPost | null> => {
  try {
    const postsDirectory = path.join(process.cwd(), 'content/blog');
    const fullPath = path.join(postsDirectory, `${slug}.md`);
    const fileContents = await fs.readFile(fullPath, 'utf8');
    const { data, content } = matter(fileContents);
    
    // Calculate reading metrics for the post
    const { wordCount, readingTime } = calculateReadingMetrics(content);

    return {
      slug,
      content,
      ...(data as Omit<BlogPost, 'slug' | 'content'>),
      wordCount,
      readingTime,
    };
  } catch (error) {
    console.error(`Error reading blog post ${slug}:`, error);
    return null;
  }
};

export { getBlogPosts, getBlogPost };
