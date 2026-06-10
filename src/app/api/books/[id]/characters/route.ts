import { getApiUserId } from '@/lib/apiTokenAuth';
import { adminDb } from '@/lib/firebase-admin';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/books/[id]/characters
 * Get story elements (characters, places, items) for a book.
 * Returns all story elements - ChatDM can filter by type.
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
    const storyElements = data?.storyElements ?? [];

    const characters = storyElements.map(
      (el: { id: string; name: string; description: string; type: string }) => ({
        id: el.id,
        name: el.name,
        bio: el.description,
        type: el.type,
      })
    );

    return NextResponse.json(characters);
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error fetching characters:', error);
    return NextResponse.json({ error: 'Failed to fetch characters' }, { status: 500 });
  }
}
