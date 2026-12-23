import { Book } from '@/models/content';
import { requireAuth } from '@/utils/apiAuth';
import { BooklerFormat, exportBookWithBookler } from '@/utils/booklerExport';
import { applyRateLimit, exportRateLimiter } from '@/utils/rateLimiter';
import { NextRequest, NextResponse } from 'next/server';

const SUPPORTED_FORMATS: BooklerFormat[] = ['docx', 'pdf', 'epub'];

interface ExportRequestBody {
  book: Book;
}

function isBooklerFormat(value: string): value is BooklerFormat {
  return SUPPORTED_FORMATS.includes(value as BooklerFormat);
}

export async function POST(request: NextRequest, context: { params: Promise<{ format: string }> }) {
  const { format } = await context.params;

  try {
    const rateLimitResponse = applyRateLimit(request, exportRateLimiter);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const authResponse = await requireAuth(request);
    if (authResponse) {
      return authResponse;
    }

    if (!isBooklerFormat(format)) {
      return NextResponse.json({ error: 'Unsupported export format' }, { status: 400 });
    }

    const body: ExportRequestBody = await request.json();
    if (!body.book?.title || !Array.isArray(body.book.chapters)) {
      return NextResponse.json({ error: 'Invalid book data' }, { status: 400 });
    }

    const { buffer, fileName, contentType } = await exportBookWithBookler(body.book, format);

    const arrayBuffer = buffer.buffer.slice(
      buffer.byteOffset,
      buffer.byteOffset + buffer.byteLength
    ) as ArrayBuffer;

    return new NextResponse(arrayBuffer, {
      headers: {
        'Content-Type': contentType,
        'Content-Disposition': `attachment; filename="${fileName}"`,
      },
    });
  } catch (error) {
    console.error(`Error exporting to ${format}:`, error);
    const message =
      error instanceof Error && error.message.trim()
        ? error.message.trim()
        : 'Failed to export book';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
