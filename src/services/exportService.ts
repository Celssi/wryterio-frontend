import { Book } from '@/models';

/**
 * Service for exporting books in different formats
 */
export class ExportService {
  /**
   * Export a book as plain text
   *
   * @param book The book to export
   * @returns Text content of the book
   */
  exportAsText(book: Book): string {
    const text = [];
    text.push(`# ${book.title}\n\n`);

    for (const chapter of book.chapters) {
      text.push(`## ${chapter.title}\n\n`);
      text.push(`${chapter.content}\n\n`);
    }

    return text.join('');
  }

  /**
   * Export a book as Markdown
   *
   * @param book The book to export
   * @returns Markdown content of the book
   */
  exportAsMarkdown(book: Book): string {
    return this.exportAsText(book); // Markdown is already used in the text export
  }

  /**
   * Export a book as HTML
   *
   * @param book The book to export
   * @returns HTML content of the book
   */
  exportAsHTML(book: Book): string {
    const html = [];
    html.push('<!DOCTYPE html>');
    html.push('<html>');
    html.push('<head>');
    html.push(`<title>${this.escapeHtml(book.title)}</title>`);
    html.push('<style>');
    html.push(
      'body { font-family: Arial, sans-serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }'
    );
    html.push('h1 { text-align: center; margin-bottom: 40px; }');
    html.push('h2 { margin-top: 30px; margin-bottom: 10px; }');
    html.push('p { margin-bottom: 20px; }');
    html.push('</style>');
    html.push('</head>');
    html.push('<body>');
    html.push(`<h1>${this.escapeHtml(book.title)}</h1>`);

    for (const chapter of book.chapters) {
      html.push(`<h2>${this.escapeHtml(chapter.title)}</h2>`);
      // Split content into paragraphs and wrap each in <p> tags
      const paragraphs = chapter.content.split('\n\n');
      for (const paragraph of paragraphs) {
        if (paragraph.trim()) {
          html.push(`<p>${this.escapeHtml(paragraph)}</p>`);
        }
      }
    }

    html.push('</body>');
    html.push('</html>');

    return html.join('\n');
  }

  /**
   * Download a book in the specified format
   *
   * @param book The book to download
   * @param format The format to download in
   */
  downloadBook(book: Book, format: 'text' | 'markdown' | 'html'): void {
    let content: string;
    let fileExtension: string;
    let mimeType: string;

    switch (format) {
      case 'text':
        content = this.exportAsText(book);
        fileExtension = 'txt';
        mimeType = 'text/plain';
        break;
      case 'markdown':
        content = this.exportAsMarkdown(book);
        fileExtension = 'md';
        mimeType = 'text/markdown';
        break;
      case 'html':
        content = this.exportAsHTML(book);
        fileExtension = 'html';
        mimeType = 'text/html';
        break;
    }

    const fileName = `${book.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.${fileExtension}`;
    const blob = new Blob([content], { type: mimeType });

    // Create a download link and click it
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }

  /**
   * Helper function to escape HTML special characters
   *
   * @param text The text to escape
   * @returns Escaped HTML
   */
  private escapeHtml(text: string): string {
    return text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#039;');
  }
}

// Export a singleton instance
export const exportService = new ExportService();
