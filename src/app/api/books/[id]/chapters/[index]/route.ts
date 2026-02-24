import { getApiUserId } from '@/lib/apiTokenAuth';
import { adminDb } from '@/lib/firebase-admin';
import { Book } from '@/models/content';
import { chapterToMarkdownByIndex } from '@/utils/bookToMarkdown';
import { markdownToHtml } from '@/utils/markdownToHtml';
import { NextRequest, NextResponse } from 'next/server';

/**
 * PUT /api/books/[id]/chapters/[index]
 * Update a chapter. Body: { title?, content } (content as markdown).
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; index: string }> }
) {
  try {
    const userId = await getApiUserId(request);
    const { id, index } = await params;

    const chapterIndex = parseInt(index, 10);
    if (isNaN(chapterIndex) || chapterIndex < 1) {
      return NextResponse.json({ error: 'Invalid chapter index (must be >= 1)' }, { status: 400 });
    }

    const body = await request.json();
    const title = typeof body?.title === 'string' ? body.title.trim() : undefined;
    const contentMd = typeof body?.content === 'string' ? body.content : undefined;

    if (!title && contentMd === undefined) {
      return NextResponse.json(
        { error: 'At least one of title or content is required' },
        {
          status: 400,
        }
      );
    }

    const bookRef = adminDb.collection('users').doc(userId).collection('books').doc(id);
    const bookDoc = await bookRef.get();

    if (!bookDoc.exists) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const data = bookDoc.data();
    const chapters = data?.chapters ?? [];
    if (!Array.isArray(chapters) || chapterIndex > chapters.length) {
      return NextResponse.json(
        { error: `Chapter ${chapterIndex} not found (book has ${chapters.length} chapters)` },
        { status: 404 }
      );
    }

    const chapter = chapters[chapterIndex - 1];
    const updates: { title?: string; content?: string } = {};
    if (title !== undefined) updates.title = title;
    if (contentMd !== undefined) {
      updates.content = await markdownToHtml(contentMd);
    }

    chapters[chapterIndex - 1] = { ...chapter, ...updates };
    await bookRef.update({ chapters });

    return NextResponse.json({ ok: true, index: chapterIndex });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error updating chapter:', error);
    return NextResponse.json({ error: 'Failed to update chapter' }, { status: 500 });
  }
}

/**
 * GET /api/books/[id]/chapters/[index]
 * Export a single chapter as markdown (1-based index).
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; index: string }> }
) {
  try {
    const userId = await getApiUserId(request);
    const { id, index } = await params;

    const chapterIndex = parseInt(index, 10);
    if (isNaN(chapterIndex) || chapterIndex < 1) {
      return NextResponse.json({ error: 'Invalid chapter index (must be >= 1)' }, { status: 400 });
    }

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
      storyElements: data.storyElements,
    };

    const markdown = chapterToMarkdownByIndex(book, chapterIndex);
    if (!markdown) {
      return NextResponse.json(
        { error: `Chapter ${chapterIndex} not found (book has ${book.chapters.length} chapters)` },
        { status: 404 }
      );
    }

    return new NextResponse(markdown, {
      headers: {
        'Content-Type': 'text/markdown; charset=utf-8',
      },
    });
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error exporting chapter:', error);
    return NextResponse.json({ error: 'Failed to export chapter' }, { status: 500 });
  }
}
