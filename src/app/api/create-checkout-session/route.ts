import { adminDb } from '@/lib/firebase-admin';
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

// Validation schema for checkout session request
const checkoutSessionSchema = z.object({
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
    const result = checkoutSessionSchema.safeParse(body);
    if (!result.success) {
      return NextResponse.json(
        { error: 'Invalid request data', details: result.error.format() },
        { status: 400 }
      );
    }

    const { userId } = result.data;

    // Verify authentication and authorization
    const authResponse = await verifyUserAccess(req, userId);
    if (authResponse) {
      return authResponse;
    }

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

      // Create update data with customer ID
      const updateData: Record<string, string | number | boolean | null> = {
        customerId: customerId,
        subscriptionStatus: SubscriptionStatus.FREE,
        subscriptionUpdatedAt: Date.now(),
      };

      // Save the customer ID directly to the user document
      await userRef.set(updateData, { merge: true });
    }

    // Create a checkout session
    const baseUrl =
      req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'https://wryterio.com';
    const session = await stripe.checkout.sessions.create({
      customer: customerId,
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
      customer_update: {
        address: 'auto',
      },
      success_url: `${baseUrl}/profile?checkout=success`,
      cancel_url: `${baseUrl}/profile?checkout=canceled`,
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
