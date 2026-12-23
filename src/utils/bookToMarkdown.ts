import type { Book, Chapter } from '@/models/content';

import { createChapterTurndown } from './chapterTurndown';

const turndown = createChapterTurndown();

export function htmlContentToMarkdown(html: string): string {
  if (!html) return '';
  return turndown.turndown(html).trim();
}

export function chapterToMarkdown(chapter: Chapter, level: number = 2): string {
  const headingPrefix = '#'.repeat(level);
  let md = `${headingPrefix} ${chapter.title}\n\n`;

  if (chapter.content) {
    md += htmlContentToMarkdown(chapter.content) + '\n\n';
  }

  return md;
}

export function bookToMarkdown(book: Book): string {
  let md = `# ${book.title}\n\n`;

  if (book.author) {
    md += `_By ${book.author}_\n\n`;
  }
  if (book.lang) {
    md += `### Language\n\n${book.lang}\n\n`;
  }
  if (book.dedication) {
    md += `### Dedication\n\n${book.dedication.trim()}\n\n`;
  }
  if (book.description) {
    md += `### Description\n\n${book.description}\n\n`;
  }
  if (book.targetWordCount) {
    md += `### Target word count\n\n${book.targetWordCount}\n\n`;
  }
  if (book.bookPlan) {
    md += `### Book plan\n\n${book.bookPlan}\n\n`;
  }
  if (book.notes && book.notes.length > 0) {
    md += `### Notes\n\n`;
    book.notes.forEach(n => {
      md += `- ${(n.content || '').replace(/\n/g, ' ').trim()}\n`;
    });
    md += '\n';
  }
  if (book.storyElements && book.storyElements.length > 0) {
    md += `### Story elements\n\n`;
    book.storyElements.forEach(el => {
      md += `**${el.type}: ${el.name}**\n${el.description || ''}\n\n`;
    });
  }
  if (book.plotTimeline && book.plotTimeline.length > 0) {
    md += `### Plot timeline\n\n`;
    book.plotTimeline.forEach(p => {
      const actLabel = typeof p.act === 'string' ? p.act : p.act === 0 ? 'Custom' : `Act ${p.act}`;
      md += `- **${p.name}** (${p.percentageStart}-${p.percentageEnd}%, ${actLabel})\n`;
      if (p.description) md += `  ${p.description}\n`;
      if (p.notes) md += `  Notes: ${p.notes}\n`;
    });
    md += '\n';
  }

  md += '---\n\n';

  book.chapters.forEach(chapter => {
    md += chapterToMarkdown(chapter);
  });

  return md.trim();
}

export function chapterToMarkdownByIndex(book: Book, chapterIndex: number): string | null {
  if (!book.chapters || chapterIndex < 1 || chapterIndex > book.chapters.length) {
    return null;
  }
  const chapter = book.chapters[chapterIndex - 1];
  return chapterToMarkdown(chapter);
}
