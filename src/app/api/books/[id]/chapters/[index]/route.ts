import { getApiUserId } from '@/lib/apiTokenAuth';
import { isMeaningfulContent, validateContentSize } from '@/lib/apiValidation';
import { adminDb } from '@/lib/firebase-admin';
import { Book } from '@/models/content';
import { chapterToMarkdownByIndex, htmlContentToMarkdown } from '@/utils/bookToMarkdown';
import { markdownToHtml } from '@/utils/markdownToHtml';
import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60;

/**
 * PUT /api/books/[id]/chapters/[index]
 * Partially update a chapter. Send only the fields you want to change; omitted fields are left unchanged.
 *
 * Body (at least one required; all optional):
 *   - title?: string
 *   - content?: string — chapter body as **markdown**; converted to stored HTML. Omit this field entirely to keep existing body text.
 *   - description?: string — chapter summary / synopsis. Safe to set without sending content.
 *   - targetWordCount?: string
 *
 * Updating metadata only: e.g. `{ "description": "..." }` does not require or clear `content`.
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
    const description = typeof body?.description === 'string' ? body.description.trim() : undefined;
    const targetWordCount =
      typeof body?.targetWordCount === 'string' ? body.targetWordCount.trim() : undefined;

    if (
      !title &&
      contentMd === undefined &&
      description === undefined &&
      targetWordCount === undefined
    ) {
      return NextResponse.json(
        { error: 'At least one of title, content, description, or targetWordCount is required' },
        {
          status: 400,
        }
      );
    }

    const contentSizeError = validateContentSize(contentMd, 'Chapter content');
    if (contentSizeError) {
      return NextResponse.json({ error: contentSizeError }, { status: 413 });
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
    const updates: {
      title?: string;
      content?: string;
      description?: string;
      targetWordCount?: string;
    } = {};
    if (isMeaningfulContent(title)) updates.title = title;
    if (isMeaningfulContent(contentMd)) {
      updates.content = await markdownToHtml(contentMd!);
    }
    if (isMeaningfulContent(description)) updates.description = description;
    if (isMeaningfulContent(targetWordCount)) updates.targetWordCount = targetWordCount;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        {
          error:
            'No valid updates. Rejecting placeholder values (e.g. "null"). Pass real content or omit content when updating only metadata.',
        },
        { status: 400 }
      );
    }

    chapters[chapterIndex - 1] = { ...chapter, ...updates };
    await bookRef.update({ chapters });

    return NextResponse.json({ ok: true, index: chapterIndex });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error updating chapter:', error);
    return NextResponse.json({ error: 'Failed to update chapter' }, { status: 500 });
  }
}

/**
 * GET /api/books/[id]/chapters/[index]
 * Read a single chapter. Default: markdown body. Use `?format=json` for `{ index, id, title, description, targetWordCount, content }` (content as markdown).
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; index: string }> }
) {
  try {
    const userId = await getApiUserId(request);
    const { id, index } = await params;
    const format = request.nextUrl.searchParams.get('format');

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

    if (chapterIndex > book.chapters.length) {
      return NextResponse.json(
        { error: `Chapter ${chapterIndex} not found (book has ${book.chapters.length} chapters)` },
        { status: 404 }
      );
    }

    const chapter = book.chapters[chapterIndex - 1];

    if (format === 'json') {
      const contentMd = chapter.content ? htmlContentToMarkdown(chapter.content) : '';
      return NextResponse.json({
        index: chapterIndex,
        id: chapter.id,
        title: chapter.title || `Chapter ${chapterIndex}`,
        description: chapter.description ?? null,
        targetWordCount: chapter.targetWordCount ?? null,
        content: contentMd,
      });
    }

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
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error exporting chapter:', error);
    return NextResponse.json({ error: 'Failed to export chapter' }, { status: 500 });
  }
}
