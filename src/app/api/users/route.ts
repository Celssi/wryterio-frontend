import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { SubscriptionStatus } from '@/models';
import { verifyUserAccess } from '@/utils/apiAuth';
import { apiRateLimiter, applyRateLimit } from '@/utils/rateLimiter';
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { z } from 'zod';

// Initialize Stripe with the secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2026-01-28.clover',
});

// Enhanced validation schema for user ID
const userIdSchema = z
  .string()
  .min(1, 'User ID is required')
  .max(128, 'User ID is too long')
  .regex(/^[a-zA-Z0-9_-]+$/, 'Invalid user ID format');

// Validation schema for user management request
const userManagementSchema = z.object({
  action: z.enum(['cancelSubscription', 'deleteUser'], {
    message: 'Action must be either cancelSubscription or deleteUser',
  }),
  userId: userIdSchema,
});

export async function POST(req: NextRequest) {
  try {
    // Apply rate limiting
    const rateLimitResponse = applyRateLimit(req, apiRateLimiter);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    const body = await req.json();

    // Validate request body
    const result = userManagementSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: result.error.format() },
        { status: 400 }
      );
    }

    const { action, userId } = result.data;

    // Verify authentication and authorization
    const authResponse = await verifyUserAccess(req, userId);
    if (authResponse) {
      return authResponse;
    }

    switch (action) {
      case 'cancelSubscription':
        return await handleCancelSubscription(userId);
      case 'deleteUser':
        return await handleDeleteUser(userId);
    }
  } catch (error) {
    console.error('Error in user management:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

async function handleCancelSubscription(userId: string) {
  try {
    const userRef = adminDb.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const userData = userDoc.data();
    const subscriptionId = userData?.subscriptionId;

    if (subscriptionId && userData?.subscriptionStatus === SubscriptionStatus.ACTIVE) {
      await stripe.subscriptions.cancel(subscriptionId, {
        invoice_now: false,
        prorate: true,
      });

      await userRef.set(
        {
          subscriptionStatus: SubscriptionStatus.FREE,
          subscriptionUpdatedAt: Date.now(),
          subscriptionCancelAtPeriodEnd: false,
          subscriptionCurrentPeriodEnd: null,
        },
        { merge: true }
      );
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error cancelling subscription:', error);
    return NextResponse.json({ error: 'Failed to cancel subscription' }, { status: 500 });
  }
}

async function handleDeleteUser(userId: string) {
  try {
    // First cancel any active subscription
    const cancelResponse = await handleCancelSubscription(userId);

    // Check if subscription cancellation failed
    if (!cancelResponse.ok) {
      console.error('Failed to cancel subscription during user deletion');
      return cancelResponse;
    }

    // Delete user data from Firestore
    const userRef = adminDb.collection('users').doc(userId);
    await userRef.delete();

    // Try to delete user from Firebase Auth, but don't fail if user doesn't exist
    try {
      await adminAuth.deleteUser(userId);
    } catch (authError: any) {
      // If the error is about user not existing, we can ignore it since the user is already gone
      if (authError.code !== 'auth/user-not-found') {
        throw authError;
      }
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error deleting user:', error);
    return NextResponse.json({ error: 'Failed to delete user' }, { status: 500 });
  }
}
