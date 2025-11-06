import { Book } from '@/models/content';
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

  return formatted;
};

/**
 * Converts a chapter to HTML, including any subchapters
 */
const chapterToHtml = (chapter: { title: string; content: string; subchapters?: any[] }, level: number = 2): string => {
  let html = `<h${level} style="margin-top: 20px;">${chapter.title}</h${level}>`;
  html += `<div>${formatContent(chapter.content)}</div>`;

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

  if (book.author) {
    html += `<p style="text-align: center; font-style: italic;">By ${book.author}</p>`;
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
    const book: Book = await request.json();

    const htmlContent = bookToHtml(book);

    const options = {
      title: book.title,
      author: book.author || 'Wryterio User',
      fileName: `${book.title.replace(/\s+/g, '_')}.docx`,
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

