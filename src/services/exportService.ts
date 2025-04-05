import { Book, Chapter } from '@/models/content';
import htmlToDocx from '@turbodocx/html-to-docx';
import { saveAs } from 'file-saver';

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

  // Add description if available
  if (book.description) {
    html += `<div style="margin: 40px 0;"><p>${book.description}</p></div>`;
  }

  // Page break
  html += `<br style="page-break-before: always">`;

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

  // Add chapter content
  html += `<div>${formatContent(chapter.content)}</div>`;

  // Add subchapters if any
  if (chapter.subchapters && chapter.subchapters.length > 0) {
    chapter.subchapters.forEach(subchapter => {
      html += chapterToHtml(subchapter, level + 1);
    });
  }

  // Add page break after chapter
  html += `<br style="page-break-before: always">`;

  return html;
};

/**
 * Export book to DOCX format
 *
 * @param book The book to export
 */
export const exportToDocx = async (book: Book): Promise<void> => {
  try {
    const htmlContent = bookToHtml(book);

    // Configure document options
    const options = {
      title: book.title,
      author: book.author || 'Wryterio User',
      fileName: `${book.title.replace(/\s+/g, '_')}.docx`,
    };

    // Convert HTML to DOCX
    const buffer = await htmlToDocx(htmlContent, options);

    // Create a Blob from the buffer
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    // Save the file
    saveAs(blob, options.fileName);
  } catch (error) {
    console.error('Error exporting to DOCX:', error);
    throw error;
  }
};

/**
 * Convert HTML content to plain text
 *
 * @param html HTML content to convert
 * @returns Plain text version of HTML content
 */
const htmlToPlainText = (html: string): string => {
  const tempEl = document.createElement('div');
  tempEl.innerHTML = html;
  return tempEl.textContent || tempEl.innerText || '';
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
