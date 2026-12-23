import { Book, Chapter } from '@/models/content';
import { sanitizeHtml } from '@/utils/htmlSanitizer';
import matter from 'gray-matter';
import { marked } from 'marked';
import { v4 as uuidv4 } from 'uuid';

interface MarkdownSection {
  level: number;
  title: string;
  content: string;
}

interface ParsedBookMetadata {
  title?: string;
  author?: string;
  lang?: 'fi' | 'en';
  dedication?: string;
  content: string;
}

const AUTHOR_LINE_PATTERN = /^(?:\*|_)By\s+(.+?)(?:\*|_)\s*$/i;

/**
 * Supports Wryterio-style markdown:
 *   # Book title
 *   _By Author Name_
 *   ---
 *   ## Chapter one
 */
export function extractBookMetadataFromMarkdown(content: string): ParsedBookMetadata {
  let remaining = content.trim();
  let title: string | undefined;
  let author: string | undefined;
  let lang: 'fi' | 'en' | undefined;
  let dedication: string | undefined;

  const lines = remaining.split('\n');
  let lineIndex = 0;

  const h1Match = lines[lineIndex]?.match(/^#\s+(.+)$/);
  if (h1Match) {
    title = h1Match[1].trim();
    lineIndex += 1;

    while (lineIndex < lines.length && lines[lineIndex].trim() === '') {
      lineIndex += 1;
    }

    const authorMatch = lines[lineIndex]?.match(AUTHOR_LINE_PATTERN);
    if (authorMatch) {
      author = authorMatch[1].trim();
      lineIndex += 1;
    }

    while (lineIndex < lines.length) {
      while (lineIndex < lines.length && lines[lineIndex].trim() === '') {
        lineIndex += 1;
      }

      const line = lines[lineIndex]?.trim();
      if (!line) {
        break;
      }

      if (line === '---') {
        lineIndex += 1;
        break;
      }

      if (line === '### Language') {
        lineIndex += 1;
        while (lineIndex < lines.length && lines[lineIndex].trim() === '') {
          lineIndex += 1;
        }
        const langLine = lines[lineIndex]?.trim();
        if (langLine === 'fi' || langLine === 'en') {
          lang = langLine;
        }
        lineIndex += 1;
        continue;
      }

      if (line === '### Dedication') {
        lineIndex += 1;
        const dedicationLines: string[] = [];
        while (lineIndex < lines.length) {
          const dedicationLine = lines[lineIndex];
          const trimmed = dedicationLine.trim();
          if (
            trimmed === '---' ||
            trimmed.startsWith('### ') ||
            trimmed.startsWith('## ') ||
            trimmed.startsWith('# ')
          ) {
            break;
          }
          dedicationLines.push(dedicationLine);
          lineIndex += 1;
        }
        dedication = dedicationLines.join('\n').trim() || undefined;
        continue;
      }

      break;
    }

    while (lineIndex < lines.length && lines[lineIndex].trim() === '') {
      lineIndex += 1;
    }

    if (lines[lineIndex]?.trim() === '---') {
      lineIndex += 1;
    }

    remaining = lines.slice(lineIndex).join('\n').trim();
  }

  return { title, author, lang, dedication, content: remaining };
}

function detectChapterHeadingLevel(markdown: string): number {
  const levels = markdown
    .split('\n')
    .map(line => line.match(/^(#{1,6})\s+.+$/))
    .filter((match): match is RegExpMatchArray => Boolean(match))
    .map(match => match[1].length);

  if (levels.length === 0) {
    return 1;
  }

  return Math.min(...levels);
}

const parseMarkdownSections = (
  markdown: string,
  chapterHeadingLevel: number
): MarkdownSection[] => {
  const lines = markdown.split('\n');
  const sections: MarkdownSection[] = [];
  let currentSection: MarkdownSection | null = null;

  for (const line of lines) {
    const headingMatch = line.match(/^(#{1,6})\s+(.+)$/);

    if (headingMatch) {
      const level = headingMatch[1].length;

      if (level !== chapterHeadingLevel) {
        if (currentSection) {
          currentSection.content += line + '\n';
        }
        continue;
      }

      if (currentSection) {
        sections.push(currentSection);
      }

      currentSection = {
        level,
        title: headingMatch[2].trim(),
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
 * Each markdown heading at the chapter level starts a new chapter (flat list, document order).
 */
const sectionsToChapters = async (sections: MarkdownSection[]): Promise<Chapter[]> => {
  const chapterResults = await Promise.all(
    sections.map(async section => {
      const htmlContent = sanitizeHtml(await marked(section.content.trim()));
      return {
        id: uuidv4(),
        title: section.title,
        content: htmlContent,
      };
    })
  );

  return chapterResults;
};

export const importFromMarkdown = async (fileContent: string, fileName: string): Promise<Book> => {
  try {
    const { data: frontMatter, content } = matter(fileContent);
    const extracted = extractBookMetadataFromMarkdown(content);

    const fallbackTitle = fileName
      .replace(/\.md$/, '')
      .replace(/\.markdown$/, '')
      .replace(/_/g, ' ');
    const title = frontMatter.title || extracted.title || fallbackTitle;
    const author = frontMatter.author || extracted.author || '-';

    const chapterHeadingLevel = detectChapterHeadingLevel(extracted.content);
    const sections = parseMarkdownSections(extracted.content, chapterHeadingLevel);
    const chapters = await sectionsToChapters(sections);

    const book: Book = {
      id: uuidv4(),
      title,
      chapters,
      author,
      ...(frontMatter.description && { description: frontMatter.description }),
      ...(extracted.lang && { lang: extracted.lang }),
      ...(extracted.dedication && { dedication: extracted.dedication }),
    };

    return book;
  } catch (error) {
    console.error('Error importing markdown:', error);
    throw new Error('Failed to import markdown file. Please ensure it is a valid markdown file.', {
      cause: error,
    });
  }
};

export const readFileAsText = (file: File): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('load', () => resolve(reader.result as string));
    reader.addEventListener('error', () => reject(new Error('Failed to read file')));
    reader.readAsText(file);
  });
};
