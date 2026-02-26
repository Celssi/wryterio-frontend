import { Book, Chapter } from '@/models/content';
import TurndownService from 'turndown';

const turndown = new TurndownService({ headingStyle: 'atx' });

/**
 * Convert HTML content to markdown
 */
export function htmlContentToMarkdown(html: string): string {
  if (!html) return '';
  return turndown.turndown(html).trim();
}

/**
 * Convert a chapter (and its subchapters) to markdown
 */
export function chapterToMarkdown(chapter: Chapter, level: number = 2): string {
  const headingPrefix = '#'.repeat(level);
  let md = `${headingPrefix} ${chapter.title}\n\n`;

  if (chapter.description) {
    md += `*${chapter.description}*\n\n`;
  }
  if (chapter.targetWordCount) {
    md += `Target: ${chapter.targetWordCount} words\n\n`;
  }
  if (chapter.content) {
    const contentMd = turndown.turndown(chapter.content);
    md += contentMd.trim() + '\n\n';
  }

  if (chapter.subchapters && chapter.subchapters.length > 0) {
    chapter.subchapters.forEach(sub => {
      md += chapterToMarkdown(sub, level + 1);
    });
  }

  return md;
}

/**
 * Convert a Book to markdown format
 */
export function bookToMarkdown(book: Book): string {
  let md = `# ${book.title}\n\n`;

  if (book.author) {
    md += `*By ${book.author}*\n\n`;
  }
  if (book.description) {
    md += `### Description\n${book.description}\n\n`;
  }
  if (book.targetWordCount) {
    md += `### Target word count\n${book.targetWordCount}\n\n`;
  }
  if (book.bookPlan) {
    md += `### Book plan\n${book.bookPlan}\n\n`;
  }
  if (book.notes && book.notes.length > 0) {
    md += `### Notes\n`;
    book.notes.forEach(n => {
      md += `- ${(n.content || '').replace(/\n/g, ' ').trim()}\n`;
    });
    md += '\n';
  }
  if (book.storyElements && book.storyElements.length > 0) {
    md += `### Story elements\n`;
    book.storyElements.forEach(el => {
      md += `**${el.type}: ${el.name}**\n${el.description || ''}\n\n`;
    });
  }
  if (book.plotTimeline && book.plotTimeline.length > 0) {
    md += `### Plot timeline\n`;
    book.plotTimeline.forEach(p => {
      const actLabel =
        typeof p.act === 'string' ? p.act : p.act === 0 ? 'Custom' : `Act ${p.act}`;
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

/**
 * Get markdown for a single chapter by 1-based index (top-level chapters only)
 */
export function chapterToMarkdownByIndex(book: Book, chapterIndex: number): string | null {
  if (!book.chapters || chapterIndex < 1 || chapterIndex > book.chapters.length) {
    return null;
  }
  const chapter = book.chapters[chapterIndex - 1];
  return chapterToMarkdown(chapter);
}
