import { createAndStoreApiToken } from '@/lib/apiTokenAuth';
import { verifyAuth } from '@/utils/apiAuth';
import { NextRequest, NextResponse } from 'next/server';

/**
 * POST /api/api-token
 * Generate a new Wryterio API token.
 * Requires Firebase auth (user must be logged in via the app).
 * Returns the raw token ONCE - user must copy it.
 */
export async function POST(request: NextRequest) {
  try {
    // Use Firebase auth - this is called from the profile page when user is logged in
    const userId = await verifyAuth(request);
    if (!userId) {
      return NextResponse.json({ error: 'Unauthorized - Please log in' }, { status: 401 });
    }

    const token = await createAndStoreApiToken(userId);
    return NextResponse.json({ token });
  } catch (error) {
    console.error('Error generating API token:', error);
    return NextResponse.json({ error: 'Failed to generate token' }, { status: 500 });
  }
}
