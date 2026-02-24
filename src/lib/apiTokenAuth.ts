import { adminDb } from '@/lib/firebase-admin';
import { createHash } from 'crypto';
import { NextRequest, NextResponse } from 'next/server';
import { v4 as uuidv4 } from 'uuid';

const API_TOKEN_PREFIX = 'wrt_';

/**
 * Hash a token for storage/lookup
 */
function hashToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}

/**
 * Generate a new API token
 */
export function generateApiToken(): string {
  return `${API_TOKEN_PREFIX}${uuidv4().replace(/-/g, '')}`;
}

/**
 * Store a new API token and return the raw token (to show user once).
 * Replaces any existing token for this user (single token per user).
 */
export async function createAndStoreApiToken(userId: string): Promise<string> {
  // Delete any existing tokens for this user (single token per user)
  const existingSnapshot = await adminDb
    .collection('apiTokens')
    .where('userId', '==', userId)
    .get();

  if (!existingSnapshot.empty) {
    const batch = adminDb.batch();
    existingSnapshot.docs.forEach((doc) => batch.delete(doc.ref));
    await batch.commit();
  }

  const token = generateApiToken();
  const tokenHash = hashToken(token);
  const docRef = adminDb.collection('apiTokens').doc(tokenHash);
  await docRef.set({
    userId,
    createdAt: new Date().toISOString(),
  });
  return token;
}

/**
 * Verify API token and return userId if valid
 */
export async function verifyApiToken(token: string): Promise<string | null> {
  if (!token || !token.startsWith(API_TOKEN_PREFIX)) {
    return null;
  }
  const tokenHash = hashToken(token);
  const docRef = adminDb.collection('apiTokens').doc(tokenHash);
  const doc = await docRef.get();
  if (!doc.exists) {
    return null;
  }
  return doc.data()?.userId ?? null;
}

/**
 * Verify Bearer token - supports both Firebase ID token and Wryterio API token
 */
export async function verifyBearerToken(request: NextRequest): Promise<string | null> {
  const authHeader = request.headers.get('authorization');
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return null;
  }
  const token = authHeader.substring(7).trim();
  if (!token) return null;

  // Firebase ID tokens are JWTs (three base64 parts separated by dots)
  if (token.includes('.') && token.split('.').length === 3) {
    try {
      const { adminAuth } = await import('@/lib/firebase-admin');
      const decoded = await adminAuth.verifyIdToken(token);
      return decoded.uid;
    } catch {
      return null;
    }
  }

  // Wryterio API token (wrt_xxx format)
  return verifyApiToken(token);
}

/**
 * Require API auth - returns NextResponse with error if unauthorized
 */
export async function requireApiAuth(request: NextRequest): Promise<NextResponse | null> {
  const userId = await verifyBearerToken(request);
  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }
  return null;
}

/**
 * Get authenticated user ID from request (throws if not authenticated)
 */
export async function getApiUserId(request: NextRequest): Promise<string> {
  const userId = await verifyBearerToken(request);
  if (!userId) {
    throw new Error('Unauthorized');
  }
  return userId;
}
