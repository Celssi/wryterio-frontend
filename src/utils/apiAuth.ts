import { adminAuth } from '@/lib/firebase-admin';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Verifies Firebase authentication token from request headers
 * @param request - Next.js request object
 * @returns The authenticated user ID, or null if authentication fails
 */
export async function verifyAuth(request: NextRequest): Promise<string | null> {
  try {
    const authHeader = request.headers.get('authorization');

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return null;
    }

    const token = authHeader.substring(7); // Remove 'Bearer ' prefix

    try {
      const decodedToken = await adminAuth.verifyIdToken(token);
      return decodedToken.uid;
    } catch (authError) {
      console.error('Token verification failed:', authError);
      return null;
    }
  } catch (error) {
    console.error('Error verifying authentication:', error);
    return null;
  }
}

/**
 * Middleware to require authentication for API routes
 * @param request - Next.js request object
 * @returns NextResponse with error if unauthorized, or null if authorized
 */
export async function requireAuth(request: NextRequest): Promise<NextResponse | null> {
  const authenticatedUserId = await verifyAuth(request);

  if (!authenticatedUserId) {
    return NextResponse.json({ error: 'Unauthorized - Authentication required' }, { status: 401 });
  }

  return null;
}

/**
 * Verifies that the userId in the request matches the authenticated user
 * @param request - Next.js request object
 * @param userId - The userId from the request body
 * @returns NextResponse with error if forbidden, or null if authorized
 */
export async function verifyUserAccess(
  request: NextRequest,
  userId: string
): Promise<NextResponse | null> {
  const authenticatedUserId = await verifyAuth(request);

  if (!authenticatedUserId) {
    return NextResponse.json({ error: 'Unauthorized - Authentication required' }, { status: 401 });
  }

  if (userId !== authenticatedUserId) {
    return NextResponse.json(
      { error: 'Forbidden - You can only access your own data' },
      { status: 403 }
    );
  }

  return null;
}

/**
 * Gets the authenticated user ID from the request
 * @param request - Next.js request object
 * @returns The authenticated user ID
 * @throws Error if user is not authenticated
 */
export async function getAuthenticatedUserId(request: NextRequest): Promise<string> {
  const userId = await verifyAuth(request);

  if (!userId) {
    throw new Error('User not authenticated');
  }

  return userId;
}
