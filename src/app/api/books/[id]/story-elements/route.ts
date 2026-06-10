import { getApiUserId } from '@/lib/apiTokenAuth';
import { adminDb } from '@/lib/firebase-admin';
import { StoryElement } from '@/models/content';
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const VALID_TYPES = ['character', 'place', 'item'] as const;

function mapToResponse(el: StoryElement) {
  return { id: el.id, name: el.name, bio: el.description, type: el.type };
}

/**
 * GET /api/books/[id]/story-elements
 * List all story elements (characters, places, items).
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
    const storyElements: StoryElement[] = data?.storyElements ?? [];

    return NextResponse.json(storyElements.map(mapToResponse));
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error listing story elements:', error);
    return NextResponse.json({ error: 'Failed to list story elements' }, { status: 500 });
  }
}

/**
 * POST /api/books/[id]/story-elements
 * Add a story element. Body: { name, description, type } where type ∈ {character, place, item}.
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const [userId, { id }] = await Promise.all([getApiUserId(request), params]);

    const body = await request.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : '';
    const description = typeof body?.description === 'string' ? body.description : '';
    const type = body?.type;

    if (!name) {
      return NextResponse.json({ error: 'Name is required' }, { status: 400 });
    }
    if (!VALID_TYPES.includes(type)) {
      return NextResponse.json(
        { error: 'Type must be one of: character, place, item' },
        { status: 400 }
      );
    }

    const bookRef = adminDb.collection('users').doc(userId).collection('books').doc(id);
    const bookDoc = await bookRef.get();

    if (!bookDoc.exists) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const data = bookDoc.data();
    const storyElements: StoryElement[] = Array.isArray(data?.storyElements)
      ? [...data.storyElements]
      : [];

    const newElement: StoryElement = {
      id: uuidv4(),
      name,
      description: description || '',
      type,
    };
    storyElements.push(newElement);

    await bookRef.update({ storyElements });

    return NextResponse.json({ ok: true, ...mapToResponse(newElement) });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error adding story element:', error);
    return NextResponse.json({ error: 'Failed to add story element' }, { status: 500 });
  }
}
