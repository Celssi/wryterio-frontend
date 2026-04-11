import { Book, Chapter } from '@/models/content';
import matter from 'gray-matter';
import { marked } from 'marked';
import { v4 as uuidv4 } from 'uuid';

interface MarkdownSection {
  level: number;
  title: string;
  content: string;
}

const parseMarkdownSections = (markdown: string): MarkdownSection[] => {
  const lines = markdown.split('\n');
  const sections: MarkdownSection[] = [];
  let currentSection: MarkdownSection | null = null;

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);

    if (headingMatch) {
      if (currentSection) {
        sections.push(currentSection);
      }

      const level = headingMatch[1].length;
      const title = headingMatch[2].trim();
      currentSection = {
        level,
        title,
        content: '',
      };
    } else if (currentSection) {
      currentSection.content += line + '\n';
    }
  }

  if (currentSection) {
    sections.push(currentSection);
  }

  return sections;
};

/**
 * Each markdown heading starts a new top-level chapter (flat list, document order).
 */
const sectionsToChapters = async (sections: MarkdownSection[]): Promise<Chapter[]> => {
  const chapters: Chapter[] = [];

  for (const section of sections) {
    const htmlContent = await marked(section.content.trim());
    chapters.push({
      id: uuidv4(),
      title: section.title,
      content: htmlContent,
    });
  }

  return chapters;
};

export const importFromMarkdown = async (fileContent: string, fileName: string): Promise<Book> => {
  try {
    const { data: frontMatter, content } = matter(fileContent);

    const title = frontMatter.title || fileName.replace(/\.md$/, '').replace(/\.markdown$/, '');

    const author = frontMatter.author || '-';

    const sections = parseMarkdownSections(content);

    const chapters = await sectionsToChapters(sections);

    const book: Book = {
      id: uuidv4(),
      title,
      chapters,
      author,
      ...(frontMatter.description && { description: frontMatter.description }),
    };

    return book;
  } catch (error) {
    console.error('Error importing markdown:', error);
    throw new Error('Failed to import markdown file. Please ensure it is a valid markdown file.');
  }
};

export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

const importServiceObject = {
  importFromMarkdown,
  readFileAsText,
};

export default importServiceObject;
