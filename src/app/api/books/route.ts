import { getApiUserId } from '@/lib/apiTokenAuth';
import { adminDb } from '@/lib/firebase-admin';
import { NextRequest, NextResponse } from 'next/server';

/**
 * GET /api/books
 * List all books for the authenticated user.
 * Query param: q - optional search filter by title
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function GET(request: NextRequest) {
  try {
    const userId = await getApiUserId(request);
    const searchQuery = request.nextUrl.searchParams.get('q')?.trim().toLowerCase();

    const booksRef = adminDb.collection('users').doc(userId).collection('books');
    const snapshot = await booksRef.get();

    const books = snapshot.docs
      .map(doc => {
        const data = doc.data();
        if (!data.id || !data.title || !Array.isArray(data.chapters)) return null;
        return {
          id: data.id,
          name: data.title,
          chapterCount: data.chapters?.length ?? 0,
        };
      })
      .filter(Boolean) as { id: string; name: string; chapterCount: number }[];

    let filtered = books;
    if (searchQuery) {
      filtered = books.filter(b => b.name.toLowerCase().includes(searchQuery));
    }

    return NextResponse.json(filtered);
  } catch (error: any) {
    if (error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error listing books:', error);
    return NextResponse.json({ error: 'Failed to list books' }, { status: 500 });
  }
}
