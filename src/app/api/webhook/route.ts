import { SubscriptionStatus } from '@/models';
import { db } from '@/services/firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';

// Initialize Stripe with the secret key
const stripe = new Stripe(process.env.NEXT_PUBLIC_STRIPE_SECRET_KEY as string, {
  apiVersion: '2025-02-24.acacia',
});

// This is your Stripe webhook secret for testing your endpoint locally
const webhookSecret = process.env.NEXT_PUBLIC_STRIPE_WEBHOOK_SECRET;

export async function POST(req: NextRequest) {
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
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);

    // Update user subscription in Firestore
    const userRef = doc(db, 'users', userId, 'subscription', 'current');
    await setDoc(
      userRef,
      {
        userId,
        customerId,
        subscriptionId,
        status: SubscriptionStatus.ACTIVE,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        updatedAt: Date.now(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error('Error updating subscription after checkout:', error);
  }
}

async function getUserId(subscription: Stripe.Subscription): Promise<string | undefined> {
  // Find the user by customer ID
  const customerId = subscription.customer as string;

  // Query Firestore to find the user with this customer ID
  const usersRef = doc(db, 'users');
  const snapshot = await getDoc(usersRef);

  if (!snapshot.exists()) {
    console.error('No users found');
    return;
  }

  // Find the user with the matching customer ID
  const users = snapshot.data();
  const userId = Object.keys(users).find(key => users[key].subscription?.customerId === customerId);

  if (!userId) {
    console.error('No user found with customer ID:', customerId);
    return;
  }

  return userId;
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

    // Determine subscription status
    let status = SubscriptionStatus.ACTIVE;

    if (subscription.status === 'active') {
      status = SubscriptionStatus.ACTIVE;
    } else if (subscription.status === 'canceled') {
      status = SubscriptionStatus.CANCELED;
    } else if (subscription.status === 'past_due') {
      status = SubscriptionStatus.PAST_DUE;
    } else if (subscription.status === 'unpaid') {
      status = SubscriptionStatus.UNPAID;
    }

    // Update user subscription in Firestore
    const userRef = doc(db, 'users', userId, 'subscription', 'current');
    await setDoc(
      userRef,
      {
        subscriptionId: subscription.id,
        status,
        currentPeriodEnd: subscription.current_period_end,
        cancelAtPeriodEnd: subscription.cancel_at_period_end,
        updatedAt: Date.now(),
      },
      { merge: true }
    );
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

    // Update user subscription in Firestore
    const userRef = doc(db, 'users', userId, 'subscription', 'current');
    await setDoc(
      userRef,
      {
        status: SubscriptionStatus.FREE,
        cancelAtPeriodEnd: false,
        currentPeriodEnd: null,
        updatedAt: Date.now(),
      },
      { merge: true }
    );
  } catch (error) {
    console.error('Error handling subscription deletion:', error);
  }
}
