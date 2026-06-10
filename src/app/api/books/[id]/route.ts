import { getApiUserId } from '@/lib/apiTokenAuth';
import { validateContentSize } from '@/lib/apiValidation';
import { adminDb } from '@/lib/firebase-admin';
import { NextRequest, NextResponse } from 'next/server';

export const maxDuration = 60;

/**
 * GET /api/books/[id]
 * Return book metadata (no full chapters).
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

    return NextResponse.json({
      id: data.id,
      title: data.title,
      author: data.author ?? null,
      description: data.description ?? null,
      chapterCount: data.chapters?.length ?? 0,
      bookPlan: data.bookPlan ?? null,
      coverImageUrl: data.coverImageUrl ?? null,
      plotTimelineCustomActs: data.plotTimelineCustomActs ?? [],
    });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching book:', error);
    return NextResponse.json({ error: 'Failed to fetch book' }, { status: 500 });
  }
}

/**
 * PATCH /api/books/[id]
 * Update book metadata (title, author, description).
 * Body: { title?, author?, description? }
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function PATCH(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const userId = await getApiUserId(request);
    const { id } = await params;

    const bookRef = adminDb.collection('users').doc(userId).collection('books').doc(id);
    const bookDoc = await bookRef.get();

    if (!bookDoc.exists) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const body = await request.json();
    const updates: Record<string, unknown> = {};

    if (body.bookPlan !== undefined) {
      const bookPlanSizeError = validateContentSize(
        typeof body.bookPlan === 'string' ? body.bookPlan : String(body.bookPlan),
        'Book plan'
      );
      if (bookPlanSizeError) {
        return NextResponse.json({ error: bookPlanSizeError }, { status: 413 });
      }
    }

    if (typeof body.title === 'string') {
      updates.title = body.title.trim();
    }
    if (body.author !== undefined) {
      updates.author = body.author === null || body.author === '' ? null : String(body.author);
    }
    if (body.description !== undefined) {
      updates.description =
        body.description === null || body.description === '' ? null : String(body.description);
    }
    if (body.bookPlan !== undefined) {
      updates.bookPlan =
        body.bookPlan === null || body.bookPlan === '' ? null : String(body.bookPlan);
    }
    if (body.coverImageUrl !== undefined) {
      updates.coverImageUrl =
        body.coverImageUrl === null || body.coverImageUrl === ''
          ? null
          : String(body.coverImageUrl);
    }
    if (body.plotTimelineCustomActs !== undefined) {
      updates.plotTimelineCustomActs = Array.isArray(body.plotTimelineCustomActs)
        ? body.plotTimelineCustomActs.filter((a: unknown) => typeof a === 'string')
        : [];
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ error: 'No valid fields to update' }, { status: 400 });
    }

    await bookRef.update(updates);

    return NextResponse.json({ ok: true, updated: Object.keys(updates) });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error updating book:', error);
    return NextResponse.json({ error: 'Failed to update book' }, { status: 500 });
  }
}
