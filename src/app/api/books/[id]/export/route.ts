import { getApiUserId } from '@/lib/apiTokenAuth';
import { adminDb } from '@/lib/firebase-admin';
import { Book } from '@/models/content';
import { bookToMarkdown } from '@/utils/bookToMarkdown';
import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60;

/**
 * GET /api/books/[id]/export
 * Export a book as markdown.
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await getApiUserId(request);
    const { id } = await params;

    const bookRef = adminDb.collection('users').doc(userId).collection('books').doc(id);
    const bookDoc = await bookRef.get();

    if (!bookDoc.exists) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const data = bookDoc.data();
    if (!data || !data.title || !Array.isArray(data.chapters)) {
      return NextResponse.json({ error: 'Invalid book data' }, { status: 500 });
    }

    const book: Book = {
      id: data.id,
      title: data.title,
      chapters: data.chapters,
      author: data.author,
      description: data.description,
      targetWordCount: data.targetWordCount,
      notes: data.notes,
      storyElements: data.storyElements,
      plotTimeline: data.plotTimeline,
      bookPlan: data.bookPlan,
    };

    const markdown = bookToMarkdown(book);
    return new NextResponse(markdown, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
      },
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error exporting book:', error);
    return NextResponse.json({ error: 'Failed to export book' }, { status: 500 });
  }
}
