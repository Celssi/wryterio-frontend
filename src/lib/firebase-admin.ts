import { SubscriptionStatus } from '@/models';
import { cert, getApps, initializeApp } from 'firebase-admin/app';
import { getAuth } from 'firebase-admin/auth';
import { getFirestore } from 'firebase-admin/firestore';
import Stripe from 'stripe';

// Initialize Stripe with the secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2026-01-28.clover',
});

// Load Firebase Admin configuration
const firebaseAdminConfig = {
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
  // Replace escaped newlines in the private key
  privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
};

// Initialize Firebase Admin
export function initAdmin() {
  if (getApps().length === 0) {
    initializeApp({
      credential: cert(firebaseAdminConfig),
      storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
    });
  }
  return {
    db: getFirestore(),
    auth: getAuth(),
  };
}

// Export singleton instances
export const { db: adminDb, auth: adminAuth } = initAdmin();

/**
 * Utility function to cancel a user's Stripe subscription
 * Used during account deletion to ensure subscriptions are properly cleaned up
 */
export async function cancelUserSubscription(userId: string): Promise<boolean> {
  try {
    const userRef = adminDb.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      console.error('User not found for subscription cancellation:', userId);
      return false;
    }

    const userData = userDoc.data();
    const subscriptionId = userData?.subscriptionId;

    if (subscriptionId && userData?.subscriptionStatus === SubscriptionStatus.ACTIVE) {
      try {
        // Cancel the subscription immediately
        await stripe.subscriptions.cancel(subscriptionId, {
          invoice_now: false,
          prorate: true,
        });

        // Update the subscription status
        await userRef.set(
          {
            subscriptionStatus: SubscriptionStatus.FREE,
            subscriptionUpdatedAt: Date.now(),
            subscriptionCancelAtPeriodEnd: false,
            subscriptionCurrentPeriodEnd: null,
          },
          { merge: true }
        );

        return true;
      } catch (error) {
        console.error('Error cancelling subscription:', error);
        return false;
      }
    }

    return true; // Return true if no active subscription to cancel
  } catch (error) {
    console.error('Error in cancelUserSubscription:', error);
    return false;
  }
}
