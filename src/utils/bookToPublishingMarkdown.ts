import type { Book, BookLanguage } from '@/models/content';

import { chapterToMarkdown } from './bookToMarkdown';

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
    md += `_By ${book.author}_\n\n`;
  }

  md += `### Language\n\n${lang}\n\n`;
  md += '---\n\n';

  book.chapters.forEach(chapter => {
    md += chapterToMarkdown(chapter);
  });

  return md.trim();
}
