import { getApiUserId } from '@/lib/apiTokenAuth';
import { adminDb } from '@/lib/firebase-admin';
import { getStorage } from 'firebase-admin/storage';
import { NextRequest, NextResponse } from 'next/server';

const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * POST /api/books/[id]/cover
 * Upload a book cover image.
 * Body: multipart/form-data with "file" field
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function POST(request: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const [userId, { id: bookId }] = await Promise.all([getApiUserId(request), params]);

    const bookRef = adminDb.collection('users').doc(userId).collection('books').doc(bookId);
    const bookDoc = await bookRef.get();

    if (!bookDoc.exists) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const formData = await request.formData();
    const file = formData.get('file') as File | null;

    if (!file || !(file instanceof File)) {
      return NextResponse.json(
        { error: 'No file provided. Use form field "file".' },
        { status: 400 }
      );
    }

    if (!ALLOWED_TYPES.includes(file.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Allowed: JPEG, PNG, WebP.' },
        { status: 400 }
      );
    }

    if (file.size > MAX_SIZE_BYTES) {
      return NextResponse.json({ error: 'File too large. Maximum size is 5 MB.' }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const ext = file.name.split('.').pop()?.toLowerCase() || 'jpg';
    const safeExt = ['jpg', 'jpeg', 'png', 'webp'].includes(ext) ? ext : 'jpg';
    const storagePath = `users/${userId}/books/${bookId}/cover.${safeExt}`;

    const bucket = getStorage().bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);

    // Delete existing cover files before uploading new one
    const coverPrefix = `users/${userId}/books/${bookId}/cover`;
    const [existingFiles] = await bucket.getFiles({ prefix: coverPrefix });
    await Promise.all(existingFiles.map(f => f.delete()));

    const fileRef = bucket.file(storagePath);
    await fileRef.save(buffer, {
      metadata: {
        contentType: file.type,
      },
    });

    await fileRef.makePublic();
    const coverImageUrl = `https://storage.googleapis.com/${bucket.name}/${storagePath}`;

    await bookRef.update({ coverImageUrl });

    return NextResponse.json({ ok: true, coverImageUrl });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error uploading cover:', error);
    return NextResponse.json({ error: 'Failed to upload cover' }, { status: 500 });
  }
}

/**
 * DELETE /api/books/[id]/cover
 * Remove the book cover image.
 * Auth: Bearer token (Wryterio API token or Firebase ID token)
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const [userId, { id: bookId }] = await Promise.all([getApiUserId(request), params]);

    const bookRef = adminDb.collection('users').doc(userId).collection('books').doc(bookId);
    const bucket = getStorage().bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
    const storagePath = `users/${userId}/books/${bookId}/cover`;

    const [bookDoc, [files]] = await Promise.all([
      bookRef.get(),
      bucket.getFiles({ prefix: storagePath }),
    ]);

    if (!bookDoc.exists) {
      return NextResponse.json({ error: 'Book not found' }, { status: 404 });
    }

    const data = bookDoc.data();
    const coverImageUrl = data?.coverImageUrl;

    if (!coverImageUrl) {
      return NextResponse.json({ error: 'No cover to remove' }, { status: 400 });
    }
    await Promise.all(files.map(file => file.delete()));

    await bookRef.update({ coverImageUrl: null });

    return NextResponse.json({ ok: true });
  } catch (error: unknown) {
    if (error instanceof Error && error.message === 'Unauthorized') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    console.error('Error deleting cover:', error);
    return NextResponse.json({ error: 'Failed to delete cover' }, { status: 500 });
  }
}
