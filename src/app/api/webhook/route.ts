import { adminDb } from '@/lib/firebase-admin';
import { SubscriptionStatus } from '@/models';
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

// Extend Stripe.Subscription to include properties that exist in the API but may not be in TypeScript types
interface SubscriptionWithPeriod extends Stripe.Subscription {
  current_period_end?: number;
  current_period_start?: number;
}

// Initialize Stripe with the secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2026-01-28.clover',
});

// This is your Stripe webhook secret for testing your endpoint locally
const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

export async function POST(req: NextRequest) {
  if (!webhookSecret) {
    console.error('Stripe webhook secret not configured');
    return NextResponse.json({ error: 'Webhook secret not configured' }, { status: 500 });
  }

  try {
    const body = await req.text();
    const signature = req.headers.get('stripe-signature') as string;

    let event: Stripe.Event;

    try {
      event = stripe.webhooks.constructEvent(body, signature, webhookSecret as string);
    } catch (err) {
      console.error(`Webhook signature verification failed: ${err}`);
      return NextResponse.json({ error: 'Webhook signature verification failed' }, { status: 400 });
    }

    // Handle the event
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object as Stripe.Checkout.Session;
        await handleCheckoutSessionCompleted(session);
        break;
      }
      case 'customer.subscription.updated': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionUpdated(subscription);
        break;
      }
      case 'customer.subscription.deleted': {
        const subscription = event.data.object as Stripe.Subscription;
        await handleSubscriptionDeleted(subscription);
        break;
      }
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }

    return NextResponse.json({ received: true });
  } catch (error) {
    console.error('Error handling webhook:', error);
    return NextResponse.json({ error: 'Webhook handler failed' }, { status: 500 });
  }
}

/**
 * Handle checkout.session.completed event
 */
async function handleCheckoutSessionCompleted(session: Stripe.Checkout.Session) {
  const userId = session.metadata?.userId;
  const customerId = session.customer as string;
  const subscriptionId = session.subscription as string;

  if (!userId) {
    console.error('No userId found in session metadata');
    return;
  }

  try {
    // Get subscription details from Stripe
    const subscription = (await stripe.subscriptions.retrieve(
      subscriptionId
    )) as SubscriptionWithPeriod;

    // Create update data with only defined values
    const updateData: Record<string, string | number | boolean | null> = {
      subscriptionStatus: SubscriptionStatus.ACTIVE,
      subscriptionUpdatedAt: Date.now(),
      isPremium: true,
    };

    // Only add fields that are defined
    if (customerId) {
      updateData.customerId = customerId;
    }

    if (subscriptionId) {
      updateData.subscriptionId = subscriptionId;
    }

    if (subscription.current_period_end) {
      updateData.subscriptionCurrentPeriodEnd = subscription.current_period_end;
    }

    if (subscription.cancel_at_period_end !== undefined) {
      updateData.subscriptionCancelAtPeriodEnd = subscription.cancel_at_period_end;
    }

    // Update user subscription in Firestore
    const userRef = adminDb.collection('users').doc(userId);
    await userRef.set(updateData, { merge: true });
  } catch (error) {
    console.error('Error updating subscription after checkout:', error);
  }
}

async function getUserId(subscription: Stripe.Subscription): Promise<string | undefined> {
  try {
    // Find the user by customer ID
    const customerId = subscription.customer as string;

    // Query for users where customerId equals the subscription customer ID
    const querySnapshot = await adminDb
      .collection('users')
      .where('customerId', '==', customerId)
      .limit(1)
      .get();

    if (querySnapshot.empty) {
      console.error('No user found with customer ID:', customerId);
      return undefined;
    }

    // Return the first matching user's ID
    return querySnapshot.docs[0].id;
  } catch (error) {
    console.error('Error finding user by customer ID:', error);
    return undefined;
  }
}

/**
 * Handle customer.subscription.updated event
 */
async function handleSubscriptionUpdated(subscription: Stripe.Subscription) {
  try {
    const userId = await getUserId(subscription);
    if (!userId) {
      console.error('No user found with customer ID:', subscription.customer);
      return;
    }

    // Cast to extended type to access period properties
    const subWithPeriod = subscription as SubscriptionWithPeriod;

    // Determine subscription status and premium flag
    let status = SubscriptionStatus.ACTIVE;
    let isPremium = true;

    if (subscription.status === 'active') {
      status = SubscriptionStatus.ACTIVE;
      isPremium = true;
    } else if (subscription.status === 'canceled') {
      status = SubscriptionStatus.CANCELED;
      isPremium = false;
    } else if (subscription.status === 'past_due') {
      status = SubscriptionStatus.PAST_DUE;
      isPremium = false;
    } else if (subscription.status === 'unpaid') {
      status = SubscriptionStatus.UNPAID;
      isPremium = false;
    }

    // Create update data with only defined values
    const updateData: Record<string, string | number | boolean | null> = {
      subscriptionStatus: status,
      subscriptionUpdatedAt: Date.now(),
      isPremium,
    };

    // Only add fields that are defined
    if (subscription.id) {
      updateData.subscriptionId = subscription.id;
    }

    if (subWithPeriod.current_period_end) {
      updateData.subscriptionCurrentPeriodEnd = subWithPeriod.current_period_end;
    }

    if (subWithPeriod.cancel_at_period_end !== undefined) {
      updateData.subscriptionCancelAtPeriodEnd = subWithPeriod.cancel_at_period_end;
    }

    // Update user subscription in Firestore
    const userRef = adminDb.collection('users').doc(userId);
    await userRef.set(updateData, { merge: true });
  } catch (error) {
    console.error('Error updating subscription:', error);
  }
}

/**
 * Handle customer.subscription.deleted event
 */
async function handleSubscriptionDeleted(subscription: Stripe.Subscription) {
  try {
    const userId = await getUserId(subscription);

    if (!userId) {
      console.error('No user found with customer ID:', subscription.customer);
      return;
    }

    // Create update data with only defined values
    const updateData: Record<string, string | number | boolean | null> = {
      subscriptionStatus: SubscriptionStatus.FREE,
      subscriptionUpdatedAt: Date.now(),
      isPremium: false,
    };

    // Include these fields with explicit null/false values
    updateData.subscriptionCancelAtPeriodEnd = false;
    updateData.subscriptionCurrentPeriodEnd = null;

    // Update user subscription in Firestore
    const userRef = adminDb.collection('users').doc(userId);
    await userRef.set(updateData, { merge: true });
  } catch (error) {
    console.error('Error handling subscription deletion:', error);
  }
}
