const MEDIA_PREFIX = '/api/media/';

export function storageBucketName(): string {
  return process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || '';
}

export function mediaUrlForStoragePath(storagePath: string): string {
  return `${MEDIA_PREFIX}${storagePath.replace(/^\/+/, '')}`;
}

export function storagePathFromMediaUrl(src: string): string | null {
  try {
    const url = src.startsWith('http') ? new URL(src) : new URL(src, 'https://wryterio.local');
    if (!url.pathname.startsWith(MEDIA_PREFIX)) return null;
    const storagePath = decodeURIComponent(url.pathname.slice(MEDIA_PREFIX.length));
    return isOwnUserStoragePath(storagePath) ? storagePath : null;
  } catch {
    return null;
  }
}

export function isOwnUserStoragePath(storagePath: string): boolean {
  return /^users\/[A-Za-z0-9_-]+\/books\/[A-Za-z0-9_-]+\//.test(storagePath);
}

/** Map a stored cover or chapter image URL to a GCS object path in this app's bucket. */
export function ownStoragePathFromUrl(src: string): string | null {
  const fromMedia = storagePathFromMediaUrl(src);
  if (fromMedia) return fromMedia;

  const bucket = storageBucketName();
  if (!bucket) return null;
  try {
    const url = new URL(src);
    if (url.protocol !== 'https:') return null;
    if (url.hostname === 'storage.googleapis.com' && url.pathname.startsWith(`/${bucket}/users/`)) {
      const storagePath = decodeURIComponent(url.pathname.slice(bucket.length + 2));
      return isOwnUserStoragePath(storagePath) ? storagePath : null;
    }
    if (
      url.hostname === 'firebasestorage.googleapis.com' &&
      url.pathname.startsWith(`/v0/b/${bucket}/o/`)
    ) {
      const encoded = url.pathname.slice(`/v0/b/${bucket}/o/`.length);
      const storagePath = decodeURIComponent(encoded);
      return isOwnUserStoragePath(storagePath) ? storagePath : null;
    }
    return null;
  } catch {
    return null;
  }
}

export function isOwnStorageImage(src: string): boolean {
  return ownStoragePathFromUrl(src) !== null;
}
