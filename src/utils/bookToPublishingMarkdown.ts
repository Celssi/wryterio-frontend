import { Book, BookLanguage, Chapter } from '@/models/content';
import { createChapterTurndown } from '@/utils/chapterTurndown';

const turndown = createChapterTurndown();

function chapterToMarkdown(chapter: Chapter): string {
  let md = `## ${chapter.title}\n\n`;

  if (chapter.content) {
    const contentMd = turndown.turndown(chapter.content);
    md += contentMd.trim() + '\n\n';
  }

  return md;
}

export function getBookExportLanguage(book: Book, fallback: BookLanguage = 'fi'): BookLanguage {
  return book.lang === 'fi' || book.lang === 'en' ? book.lang : fallback;
}

/**
 * Converts a book to markdown suitable for Bookler publishing exports.
 * Includes title, author, language, and chapter content.
 */
export function bookToPublishingMarkdown(book: Book, fallbackLang: BookLanguage = 'fi'): string {
  const lang = getBookExportLanguage(book, fallbackLang);
  let md = `# ${book.title}\n\n`;

  if (book.author) {
    md += `*By ${book.author}*\n\n`;
  }

  md += `### Language\n${lang}\n\n`;
  md += '---\n\n';

  book.chapters.forEach(chapter => {
    md += chapterToMarkdown(chapter);
  });

  return md.trim();
}
