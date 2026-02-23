import { Book, Chapter } from '@/models/content';
import { saveAs } from 'file-saver';

import { auth } from './firebase';

/**
 * Formats content to ensure proper HTML structure
 *
 * @param content The raw content
 * @returns Formatted HTML content
 */
const formatContent = (content: string): string => {
  if (!content) return '';

  // Ensure paragraph tags exist
  let formatted = content;
  if (!formatted.includes('<p>')) {
    formatted = '<p>' + formatted.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>') + '</p>';
  }

  return formatted;
};

/**
 * Converts book content to HTML format
 *
 * @param book The book to convert to HTML
 * @returns HTML string representation of the book
 */
const bookToHtml = (book: Book): string => {
  let html = `
    <html>
    <head>
      <style>
        body { font-family: 'Times New Roman', serif; }
        h1, h2, h3, h4, h5, h6 { font-family: Arial, sans-serif; }
        p { margin-bottom: 10px; }
      </style>
    </head>
    <body>
      <h1 style="text-align: center; margin-top: 100px;">${book.title}</h1>
  `;

  // Add author if available
  if (book.author) {
    html += `<p style="text-align: center; font-style: italic;">By ${book.author}</p>`;
  }

  // Add chapters
  book.chapters.forEach(chapter => {
    html += chapterToHtml(chapter);
  });

  html += `
    </body>
    </html>
  `;

  return html;
};

/**
 * Converts a chapter to HTML, including any subchapters
 *
 * @param chapter The chapter to convert
 * @param level The heading level (increases for subchapters)
 * @returns HTML string representation of the chapter
 */
const chapterToHtml = (chapter: Chapter, level: number = 2): string => {
  let html = `<h${level} style="margin-top: 20px;">${chapter.title}</h${level}>`;

  // Add chapter description if available
  if (chapter.description) {
    html += `<p style="font-style: italic; color: #666;">${chapter.description}</p>`;
  }

  // Add chapter content
  html += `<div>${formatContent(chapter.content)}</div>`;

  // Add subchapters if any
  if (chapter.subchapters && chapter.subchapters.length > 0) {
    chapter.subchapters.forEach(subchapter => {
      html += chapterToHtml(subchapter, level + 1);
    });
  }

  return html;
};

/**
 * Export book to DOCX format
 *
 * @param book The book to export
 */
export const exportToDocx = async (book: Book): Promise<void> => {
  try {
    // Get the current user's auth token
    const user = auth.currentUser;
    if (!user) {
      throw new Error('User must be logged in to export');
    }
    const token = await user.getIdToken();

    // Call the server-side API route to generate DOCX (avoids Node.js dependencies in browser)
    const response = await fetch('/api/export/docx', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(book),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.error || 'Failed to export DOCX');
    }

    // Get the file blob from the response
    const blob = await response.blob();
    const fileName = `${book.title.replace(/\s+/g, '_')}.docx`;

    // Save the file
    saveAs(blob, fileName);
  } catch (error) {
    console.error('Error exporting to DOCX:', error);
    throw error;
  }
};

/**
 * Convert HTML content to markdown-formatted text
 *
 * @param html HTML content to convert
 * @returns Markdown-formatted text with preserved paragraph breaks
 */
const htmlToPlainText = (html: string): string => {
  if (!html) return '';

  let text = html;

  // Convert paragraph tags to double newlines for proper markdown paragraph separation
  text = text.replace(/<\/p>\s*<p>/gi, '\n\n');
  text = text.replace(/<p[^>]*>/gi, '');
  text = text.replace(/<\/p>/gi, '\n\n');

  // Convert line breaks to single newlines
  text = text.replace(/<br\s*\/?>/gi, '\n');

  // Convert strong/bold tags to markdown bold
  text = text.replace(/<strong[^>]*>(.*?)<\/strong>/gi, '**$1**');
  text = text.replace(/<b[^>]*>(.*?)<\/b>/gi, '**$1**');

  // Convert em/italic tags to markdown italic
  text = text.replace(/<em[^>]*>(.*?)<\/em>/gi, '*$1*');
  text = text.replace(/<i[^>]*>(.*?)<\/i>/gi, '*$1*');

  // Convert unordered lists
  text = text.replace(/<ul[^>]*>/gi, '\n');
  text = text.replace(/<\/ul>/gi, '\n');
  text = text.replace(/<li[^>]*>/gi, '- ');
  text = text.replace(/<\/li>/gi, '\n');

  // Convert ordered lists
  text = text.replace(/<ol[^>]*>/gi, '\n');
  text = text.replace(/<\/ol>/gi, '\n');

  // Convert blockquotes
  text = text.replace(/<blockquote[^>]*>/gi, '\n> ');
  text = text.replace(/<\/blockquote>/gi, '\n');

  // Remove any remaining HTML tags
  text = text.replace(/<[^>]+>/g, '');

  // Decode HTML entities
  const tempEl = document.createElement('div');
  tempEl.innerHTML = text;
  text = tempEl.textContent || tempEl.innerText || '';

  // Clean up excessive newlines (more than 2 consecutive)
  text = text.replace(/\n{3,}/g, '\n\n');

  // Trim whitespace from start and end
  text = text.trim();

  return text;
};

/**
 * Converts a chapter to Markdown, including any subchapters
 *
 * @param chapter The chapter to convert
 * @param level The heading level (increases for subchapters)
 * @returns Markdown string representation of the chapter
 */
const chapterToMarkdown = (chapter: Chapter, level: number = 2): string => {
  // Create heading with appropriate number of # symbols
  let markdown = `${'#'.repeat(level)} ${chapter.title}\n\n`;

  // Add chapter description if available
  if (chapter.description) {
    markdown += `*${chapter.description}*\n\n`;
  }

  // Add chapter content - convert HTML to plain text if needed
  const content = chapter.content || '';
  if (content.includes('<')) {
    // If content contains HTML tags, convert to plain text
    markdown += `${htmlToPlainText(content)}\n\n`;
  } else {
    // Otherwise use content as is
    markdown += `${content}\n\n`;
  }

  // Add subchapters if any
  if (chapter.subchapters && chapter.subchapters.length > 0) {
    chapter.subchapters.forEach(subchapter => {
      markdown += chapterToMarkdown(subchapter, level + 1);
    });
  }

  return markdown;
};

/**
 * Export book to Markdown format
 *
 * @param book The book to export
 */
export const exportToMarkdown = async (book: Book): Promise<void> => {
  try {
    let markdown = `# ${book.title}\n\n`;

    // Add author if available
    if (book.author) {
      markdown += `*By ${book.author}*\n\n`;
    }

    // Add description if available
    if (book.description) {
      markdown += `${book.description}\n\n`;
    }

    // Add a separator
    markdown += `---\n\n`;

    // Add chapters
    book.chapters.forEach(chapter => {
      markdown += chapterToMarkdown(chapter);
    });

    // Create a Blob from the markdown text
    const blob = new Blob([markdown], { type: 'text/markdown;charset=utf-8' });

    // Save the file
    saveAs(blob, `${book.title.replace(/\s+/g, '_')}.md`);
  } catch (error) {
    console.error('Error exporting to Markdown:', error);
    throw error;
  }
};

// Create a named constant for the export object
const exportServiceObject = {
  exportToDocx,
  exportToMarkdown,
};

export default exportServiceObject;
