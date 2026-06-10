import { getApiUserId } from '@/lib/apiTokenAuth';
import { isMeaningfulContent, validateContentSize } from '@/lib/apiValidation';
import { adminDb } from '@/lib/firebase-admin';
import { Chapter } from '@/models/content';
import { markdownToHtml } from '@/utils/markdownToHtml';
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

export const maxDuration = 60;

/**
 * POST /api/books/[id]/chapters
 * Add a new chapter.
 * Body: { title, content?, description?, targetWordCount? } — `content` is markdown; all fields except `title` are optional.
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const [userId, { id }] = await Promise.all([getApiUserId(request), params]);

    const body = await request.json();
    const title = typeof body?.title === 'string' ? body.title.trim() : '';
    const contentMd = typeof body?.content === 'string' ? body.content : '';
    const description = typeof body?.description === 'string' ? body.description.trim() : undefined;
    const targetWordCount =
      typeof body?.targetWordCount === 'string' ? body.targetWordCount.trim() : undefined;

    if (!isMeaningfulContent(title)) {
      return NextResponse.json(
        { error: 'Title is required and must not be a placeholder (e.g. "null")' },
        { status: 400 }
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
    const chapters: Chapter[] = Array.isArray(data?.chapters) ? [...data.chapters] : [];

    const htmlContent = isMeaningfulContent(contentMd) ? await markdownToHtml(contentMd!) : '';
    const newChapter: Chapter = {
      id: uuidv4(),
      title,
      content: htmlContent,
      ...(isMeaningfulContent(description) && { description: description! }),
      ...(isMeaningfulContent(targetWordCount) && { targetWordCount: targetWordCount! }),
    };
    chapters.push(newChapter);

    await bookRef.update({ chapters });

    return NextResponse.json({
      ok: true,
      index: chapters.length,
      id: newChapter.id,
      title: newChapter.title,
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error adding chapter:', error);
    return NextResponse.json({ error: 'Failed to add chapter' }, { status: 500 });
  }
}

/**
 * GET /api/books/[id]/chapters
 * List chapters with index and title (top-level chapters, 1-based index).
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function GET(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const [userId, { id }] = await Promise.all([getApiUserId(request), params]);

    const bookRef = adminDb.collection('users').doc(userId).collection('books').doc(id);
    const bookDoc = await bookRef.get();

    if (!bookDoc.exists) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const data = bookDoc.data();
    const chapters: Chapter[] = data?.chapters ?? [];

    if (!Array.isArray(chapters) || chapters.length === 0) {
      return NextResponse.json([]);
    }

    const list = chapters.map((ch, i) => ({
      index: i + 1,
      id: ch.id,
      title: ch.title || `Chapter ${i + 1}`,
      description: ch.description ?? null,
      targetWordCount: ch.targetWordCount ?? null,
    }));

    return NextResponse.json(list);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error listing chapters:', error);
    return NextResponse.json({ error: 'Failed to list chapters' }, { status: 500 });
  }
}
