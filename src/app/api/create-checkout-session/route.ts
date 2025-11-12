import { adminDb } from '@/lib/firebase-admin';
import { SubscriptionStatus } from '@/models';
import { NextRequest, NextResponse } from 'next/server';
import Stripe from 'stripe';
import { z } from 'zod';

// Initialize Stripe with the secret key
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY as string, {
  apiVersion: '2025-10-29.clover',
});

// Validation schema for checkout session request
const checkoutSessionSchema = z.object({
  userId: z.string().min(1, 'User ID is required'),
});

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    // Validate request body
    const result = checkoutSessionSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: result.error.format() },
        { status: 400 }
      );
    }

    const { userId } = result.data;

    // Check if user already has a customer ID
    const userRef = adminDb.collection('users').doc(userId);
    const userDoc = await userRef.get();
    let customerId = userDoc.exists ? userDoc.data()?.customerId : null;

    // If no customer ID exists, create a new customer
    if (!customerId) {
      const customer = await stripe.customers.create({
        metadata: {
          userId,
        },
      });
      customerId = customer.id;

      // Create update data with only defined values
      const updateData: Record<string, string | number | boolean | null> = {
        subscriptionStatus: SubscriptionStatus.FREE,
        subscriptionUpdatedAt: Date.now(),
      };

      // Only add the customer ID if it's defined
      if (customerId) {
        updateData.customerId = customerId;
      }

      // Save the customer ID directly to the user document
      await userRef.set(updateData, { merge: true });
    }

    // Create a checkout session
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
      payment_method_types: ['card'],
      line_items: [
        {
          price: process.env.STRIPE_PRICE_ID,
          quantity: 1,
        },
      ],
      mode: 'subscription',
      allow_promotion_codes: true,
      automatic_tax: {
        enabled: true,
      },
      success_url: `${req.headers.get('origin')}/profile?checkout=success`,
      cancel_url: `${req.headers.get('origin')}/profile?checkout=canceled`,
      metadata: {
        userId,
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Error creating checkout session:', error);

    // More detailed error logging
    if (error instanceof Stripe.errors.StripeError) {
      console.error('Stripe-specific error:', {
        type: error.type,
        code: error.code,
        message: error.message,
      });
    }

    // Check if environment variables are set
    if (!process.env.STRIPE_SECRET_KEY) {
      console.error('Missing Stripe secret key environment variable');
    }

    if (!process.env.STRIPE_PRICE_ID) {
      console.error('Missing Stripe price ID environment variable');
    }

    return NextResponse.json({ error: 'Failed to create checkout session' }, { status: 500 });
  }
}
