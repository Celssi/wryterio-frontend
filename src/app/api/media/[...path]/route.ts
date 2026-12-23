import { isOwnUserStoragePath } from '@/lib/ownStorage';
import { verifyAuth } from '@/utils/apiAuth';
import { getStorage } from 'firebase-admin/storage';
import { NextRequest, NextResponse } from 'next/server';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ path: string[] }> }
) {
  const userId = await verifyAuth(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { path } = await params;
  const storagePath = path.map(segment => decodeURIComponent(segment)).join('/');
  if (!isOwnUserStoragePath(storagePath) || !storagePath.startsWith(`users/${userId}/`)) {
    return NextResponse.json({ error: 'Not found' }, { status: 404 });
  }

  try {
    const bucket = getStorage().bucket(process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET);
    const file = bucket.file(storagePath);
    const [exists] = await file.exists();
    if (!exists) {
      return NextResponse.json({ error: 'Not found' }, { status: 404 });
    }
    const [metadata] = await file.getMetadata();
    const [buffer] = await file.download();
    return new NextResponse(new Uint8Array(buffer), {
      headers: {
        'Content-Type': String(metadata.contentType || 'application/octet-stream'),
        'Cache-Control': 'private, max-age=3600',
      },
    });
  } catch (error) {
    console.error('Media download failed:', error);
    return NextResponse.json({ error: 'Failed to load media' }, { status: 500 });
  }
}
