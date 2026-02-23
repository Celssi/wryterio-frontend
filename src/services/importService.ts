import { Book, Chapter } from '@/models/content';
import matter from 'gray-matter';
import { marked } from 'marked';
import { v4 as uuidv4 } from 'uuid';

/**
 * Interface for parsed markdown section
 */
interface MarkdownSection {
  level: number;
  title: string;
  content: string;
}

/**
 * Parse markdown content into sections based on headings
 *
 * @param markdown The markdown content to parse
 * @returns Array of sections with their heading level, title, and content
 */
const parseMarkdownSections = (markdown: string): MarkdownSection[] => {
  const lines = markdown.split('\n');
  const sections: MarkdownSection[] = [];
  let currentSection: MarkdownSection | null = null;

  for (const line of lines) {
    // Check if line is a heading
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);

    if (headingMatch) {
      // Save previous section if exists
      if (currentSection) {
        sections.push(currentSection);
      }

      // Start new section
      const level = headingMatch[1].length;
      const title = headingMatch[2].trim();
      currentSection = {
        level,
        title,
        content: '',
      };
    } else if (currentSection) {
      // Add line to current section content
      currentSection.content += line + '\n';
    }
  }

  // Add the last section
  if (currentSection) {
    sections.push(currentSection);
  }

  return sections;
};

/**
 * Convert markdown sections to chapter hierarchy
 *
 * @param sections Array of markdown sections
 * @returns Array of top-level chapters with nested subchapters
 */
const sectionsToChapters = async (sections: MarkdownSection[]): Promise<Chapter[]> => {
  const chapters: Chapter[] = [];
  const chapterStack: { chapter: Chapter; level: number }[] = [];

  for (const section of sections) {
    // Convert markdown content to HTML
    const htmlContent = await marked(section.content.trim());

    const chapter: Chapter = {
      id: uuidv4(),
      title: section.title,
      content: htmlContent,
      subchapters: [],
    };

    if (section.level === 2) {
      // Level 2 headings (##) are top-level chapters
      chapters.push(chapter);
      chapterStack.length = 0;
      chapterStack.push({ chapter, level: 2 });
    } else if (section.level > 2) {
      // Higher level headings are subchapters
      // Find the appropriate parent based on heading level
      while (
        chapterStack.length > 0 &&
        chapterStack[chapterStack.length - 1].level >= section.level
      ) {
        chapterStack.pop();
      }

      if (chapterStack.length > 0) {
        const parent = chapterStack[chapterStack.length - 1].chapter;
        chapter.parentId = parent.id;
        if (!parent.subchapters) {
          parent.subchapters = [];
        }
        parent.subchapters.push(chapter);
        chapterStack.push({ chapter, level: section.level });
      } else {
        // If no parent found, make it a top-level chapter
        chapters.push(chapter);
        chapterStack.push({ chapter, level: section.level });
      }
    }
  }

  return chapters;
};

/**
 * Import a book from a Markdown file
 *
 * @param fileContent The content of the markdown file
 * @param fileName The name of the file (used as fallback for title)
 * @returns A Book object ready to be saved
 */
export const importFromMarkdown = async (fileContent: string, fileName: string): Promise<Book> => {
  try {
    // Parse front-matter and content
    const { data: frontMatter, content } = matter(fileContent);

    // Extract book metadata from front-matter or use defaults
    // Use filename (without .md or .markdown extension) as title if not provided in front-matter
    const title = frontMatter.title || fileName.replace(/\.md$/, '').replace(/\.markdown$/, '');

    // Use "-" for author if not provided in front-matter
    const author = frontMatter.author || '-';

    // Parse markdown content into sections
    const sections = parseMarkdownSections(content);

    // Convert sections to chapters
    const chapters = await sectionsToChapters(sections);

    // Create and return the book object
    // Only include description if it exists to avoid undefined values in Firestore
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

/**
 * Read a file as text
 *
 * @param file The file to read
 * @returns Promise resolving to the file content as text
 */
export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(new Error('Failed to read file'));
    reader.readAsText(file);
  });
};

// Create a named constant for the import object
const importServiceObject = {
  importFromMarkdown,
  readFileAsText,
};

export default importServiceObject;
