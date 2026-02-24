import { getApiUserId } from '@/lib/apiTokenAuth';
import { adminDb } from '@/lib/firebase-admin';
import { Chapter } from '@/models/content';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/books/[id]/chapters
 * List chapters with index and title (top-level chapters, 1-based index).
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
    const chapters: Chapter[] = data?.chapters ?? [];

    if (!Array.isArray(chapters) || chapters.length === 0) {
      return NextResponse.json([]);
    }

    const list = chapters.map((ch, i) => ({
      index: i + 1,
      id: ch.id,
      title: ch.title || `Chapter ${i + 1}`,
    }));

    return NextResponse.json(list);
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error listing chapters:', error);
    return NextResponse.json({ error: 'Failed to list chapters' }, { status: 500 });
  }
}
