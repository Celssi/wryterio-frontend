'use server';

import { BlogMeta, BlogPost } from '@/types/blog';
import { promises as fs } from 'fs';
import matter from 'gray-matter';
import path from 'path';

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
          const { data } = matter(fileContents);

          return {
            slug,
            ...(data as Omit<BlogMeta, 'slug'>),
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

    return {
      slug,
      content,
      ...(data as Omit<BlogPost, 'slug' | 'content'>),
    };
  } catch (error) {
    console.error(`Error reading blog post ${slug}:`, error);
    return null;
  }
};

export { getBlogPosts, getBlogPost };
