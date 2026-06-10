import { getApiUserId } from '@/lib/apiTokenAuth';
import { isMeaningfulContent } from '@/lib/apiValidation';
import { adminDb } from '@/lib/firebase-admin';
import { StoryElement } from '@/models/content';
import { NextRequest, NextResponse } from 'next/server';

const VALID_TYPES = ['character', 'place', 'item'] as const;

/**
 * PUT /api/books/[id]/story-elements/[elementId]
 * Update a story element. Body: { name?, description?, type? }.
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; elementId: string }> }
) {
  try {
    const [userId, { id, elementId }] = await Promise.all([getApiUserId(request), params]);

    const body = await request.json();
    const name = typeof body?.name === 'string' ? body.name.trim() : undefined;
    const description = body?.description !== undefined ? String(body.description) : undefined;
    const type = body?.type;

    if (type !== undefined && !VALID_TYPES.includes(type)) {
      return NextResponse.json(
        { error: 'Type must be one of: character, place, item' },
        { status: 400 }
      );
    }

    if (name === undefined && description === undefined && type === undefined) {
      return NextResponse.json(
        { error: 'At least one of name, description, or type is required' },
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
    const storyElements: StoryElement[] = data?.storyElements ?? [];
    const idx = storyElements.findIndex((el: StoryElement) => el.id === elementId);

    if (idx === -1) {
      return NextResponse.json({ error: 'Story element not found' }, { status: 404 });
    }

    const updates: Partial<StoryElement> = {};
    if (isMeaningfulContent(name)) updates.name = name!;
    if (isMeaningfulContent(description)) updates.description = description!;
    if (type !== undefined) updates.type = type;

    if (Object.keys(updates).length === 0) {
      return NextResponse.json(
        {
          error:
            'No valid updates. Rejecting placeholder values (e.g. "null"). Pass real content or omit fields.',
        },
        { status: 400 }
      );
    }

    storyElements[idx] = { ...storyElements[idx], ...updates };
    await bookRef.update({ storyElements });

    return NextResponse.json({ ok: true, id: elementId });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error updating story element:', error);
    return NextResponse.json({ error: 'Failed to update story element' }, { status: 500 });
  }
}

/**
 * DELETE /api/books/[id]/story-elements/[elementId]
 * Remove a story element.
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string; elementId: string }> }
) {
  try {
    const [userId, { id, elementId }] = await Promise.all([getApiUserId(request), params]);

    const bookRef = adminDb.collection('users').doc(userId).collection('books').doc(id);
    const bookDoc = await bookRef.get();

    if (!bookDoc.exists) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const data = bookDoc.data();
    const storyElements: StoryElement[] = (data?.storyElements ?? []).filter(
      (el: StoryElement) => el.id !== elementId
    );

    if (storyElements.length === (data?.storyElements?.length ?? 0)) {
      return NextResponse.json({ error: 'Story element not found' }, { status: 404 });
    }

    await bookRef.update({ storyElements });

    return NextResponse.json({ ok: true, deleted: elementId });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error deleting story element:', error);
    return NextResponse.json({ error: 'Failed to delete story element' }, { status: 500 });
  }
}
