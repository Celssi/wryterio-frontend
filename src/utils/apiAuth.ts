import { adminAuth } from '@/lib/firebase-admin';
import { NextRequest, NextResponse } from 'next/server';

/**
 * Verifies Firebase authentication token from request headers
 * @param request - Next.js request object
 * @returns The authenticated user ID, or null if authentication fails
 */
const SESSION_COOKIE = 'wryterio-firebase-session';

export async function verifyAuth(request: NextRequest): Promise<string | null> {
  try {
    const authHeader = request.headers.get('authorization');
    if (authHeader?.startsWith('Bearer ')) {
      try {
        const decodedToken = await adminAuth.verifyIdToken(authHeader.substring(7));
        return decodedToken.uid;
      } catch (authError) {
        console.error('Token verification failed:', authError);
        return null;
      }
    }

    const sessionCookie = request.cookies.get(SESSION_COOKIE)?.value;
    if (!sessionCookie) {
      return null;
    }
    try {
      const decoded = await adminAuth.verifySessionCookie(sessionCookie, true);
      return decoded.uid;
    } catch {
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
