import { adminAuth, adminDb } from '@/lib/firebase-admin';
import { SubscriptionStatus } from '@/models';
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

// Initialize Stripe with the secret key
const stripe = new Stripe(process.env.NEXT_PUBLIC_STRIPE_SECRET_KEY as string, {
  apiVersion: '2025-10-29.clover',
});

export async function POST(req: NextRequest) {
  try {
    const { action, userId } = await req.json();

    switch (action) {
      case 'cancelSubscription':
        return await handleCancelSubscription(userId);
      case 'deleteUser':
        return await handleDeleteUser(userId);
      default:
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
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
    await handleCancelSubscription(userId);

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
