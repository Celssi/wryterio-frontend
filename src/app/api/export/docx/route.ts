import { Book } from '@/models/content';
import htmlToDocx from '@turbodocx/html-to-docx';
import { NextRequest, NextResponse } from 'next/server';
import { bookToHtml } from '@/services/exportService';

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

