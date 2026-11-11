import { adminAuth, adminDb, initAdmin } from '@/lib/firebase-admin';
import { verifyUserAccess } from '@/utils/apiAuth';
import { apiRateLimiter, applyRateLimit } from '@/utils/rateLimiter';
import type { QueryDocumentSnapshot } from 'firebase-admin/firestore';
import { getStorage } from 'firebase-admin/storage';
import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';

const BATCH_SIZE = 100;
const USER_SUBCOLLECTIONS = ['books', 'state'] as const;

const userIdSchema = z
  .string()
  .min(1, 'User ID is required')
  .max(128, 'User ID is too long')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid user ID format');

const userManagementSchema = z.object({
  action: z.enum(['cancelSubscription', 'deleteUser'], {
    message: 'Action must be either cancelSubscription or deleteUser',
  }),
  userId: userIdSchema,
});

export async function POST(req: NextRequest) {
  try {
    const rateLimitResponse = applyRateLimit(req, apiRateLimiter);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const body = await req.json();

    const result = userManagementSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: result.error.format() },
        { status: 400 }
      );
    }

    const { action, userId } = result.data;

    const authResponse = await verifyUserAccess(req, userId);
    if (authResponse) {
      return authResponse;
    }

    switch (action) {
      case 'cancelSubscription':
        return NextResponse.json({ success: true });
      case 'deleteUser':
        return await handleDeleteUser(userId);
    }
  } catch (error) {
    console.error('Error in user management:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function deleteCollection(
  collectionRef: ReturnType<typeof adminDb.collection>
): Promise<void> {
  const snapshot = await collectionRef.limit(BATCH_SIZE).get();
  if (snapshot.empty) return;

  const batch = adminDb.batch();
  const docs: QueryDocumentSnapshot[] = snapshot.docs;
  for (const docSnap of docs) {
    batch.delete(docSnap.ref);
  }
  await batch.commit();

  if (snapshot.docs.length >= BATCH_SIZE) {
    await deleteCollection(collectionRef);
  }
}

async function deleteUserStorage(userId: string): Promise<void> {
  const bucketName = process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET;
  if (!bucketName) {
    console.warn('Skipping storage delete: NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET is not set');
    return;
  }

  initAdmin();
  const bucket = getStorage().bucket(bucketName);
  await bucket.deleteFiles({ prefix: `users/${userId}/` });
}

async function handleDeleteUser(userId: string) {
  try {
    const userRef = adminDb.collection('users').doc(userId);

    await Promise.all([
      ...USER_SUBCOLLECTIONS.map(subName => deleteCollection(userRef.collection(subName))),
      deleteUserStorage(userId),
    ]);

    await userRef.delete();

    try {
      await adminAuth.deleteUser(userId);
    } catch (authError: unknown) {
      const firebaseError = authError as { code?: string };
      if (firebaseError.code !== 'auth/user-not-found') {
        throw authError;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}
