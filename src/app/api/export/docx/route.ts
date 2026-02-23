import { Book } from '@/models/content';
import { requireAuth } from '@/utils/apiAuth';
import { sanitizeFilename, sanitizeHtml, sanitizeText } from '@/utils/htmlSanitizer';
import { applyRateLimit, exportRateLimiter } from '@/utils/rateLimiter';
import htmlToDocx from '@turbodocx/html-to-docx';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Formats content to ensure proper HTML structure
 */
const formatContent = (content: string): string => {
  if (!content) return '';

  let formatted = content;
  if (!formatted.includes('<p>')) {
    formatted = '<p>' + formatted.replace(/\n\n/g, '</p><p>').replace(/\n/g, '<br>') + '</p>';
  }

  // Sanitize the formatted content
  return sanitizeHtml(formatted);
};

/**
 * Converts a chapter to HTML, including any subchapters
 */
const chapterToHtml = (
  chapter: { title: string; content: string; description?: string; subchapters?: any[] },
  level: number = 2
): string => {
  // Sanitize title and content
  const sanitizedTitle = sanitizeText(chapter.title);
  const sanitizedContent = formatContent(chapter.content);

  let html = `<h${level} style="margin-top: 20px;">${sanitizedTitle}</h${level}>`;

  // Add chapter description if available
  if (chapter.description) {
    const sanitizedDescription = sanitizeText(chapter.description);
    html += `<p style="font-style: italic; color: #666;">${sanitizedDescription}</p>`;
  }

  html += `<div>${sanitizedContent}</div>`;

  if (chapter.subchapters && chapter.subchapters.length > 0) {
    chapter.subchapters.forEach(subchapter => {
      html += chapterToHtml(subchapter, level + 1);
    });
  }

  return html;
};

/**
 * Converts book content to HTML format
 */
const bookToHtml = (book: Book): string => {
  // Sanitize book title and author
  const sanitizedTitle = sanitizeText(book.title);
  const sanitizedAuthor = book.author ? sanitizeText(book.author) : '';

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
      <h1 style="text-align: center; margin-top: 100px;">${sanitizedTitle}</h1>
  `;

  if (sanitizedAuthor) {
    html += `<p style="text-align: center; font-style: italic;">By ${sanitizedAuthor}</p>`;
  }

  book.chapters.forEach(chapter => {
    html += chapterToHtml(chapter);
  });

  html += `
    </body>
    </html>
  `;

  return html;
};

export async function POST(request: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitResponse = applyRateLimit(request, exportRateLimiter);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    // Require authentication
    const authResponse = await requireAuth(request);
    if (authResponse) {
      return authResponse;
    }

    const book: Book = await request.json();

    const htmlContent = bookToHtml(book);

    // Sanitize filename
    const sanitizedTitle = sanitizeFilename(book.title || 'document');
    const sanitizedAuthor = book.author ? sanitizeText(book.author) : 'Wryterio User';

    const options = {
      title: sanitizedTitle,
      author: sanitizedAuthor,
      fileName: `${sanitizedTitle}.docx`,
    };

    const buffer = await htmlToDocx(htmlContent, options);

    // Convert Buffer to ArrayBuffer for NextResponse compatibility
    // Create a new ArrayBuffer to avoid SharedArrayBuffer type issues
    const arrayBuffer = new ArrayBuffer(buffer.length);
    const uint8Array = new Uint8Array(arrayBuffer);
    uint8Array.set(buffer);

    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        'Content-Disposition': `attachment; filename="${options.fileName}"`,
      },
    });
  } catch (error) {
    console.error('Error exporting to DOCX:', error);
    return NextResponse.json({ error: 'Failed to export DOCX' }, { status: 500 });
  }
}
