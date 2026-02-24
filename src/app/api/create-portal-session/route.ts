import { adminDb } from '@/lib/firebase-admin';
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

// Validation schema for portal session request
const portalSessionSchema = z.object({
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
    const result = portalSessionSchema.safeParse(body);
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

    // Get the customer ID from Firestore
    const userRef = adminDb.collection('users').doc(userId);
    const userDoc = await userRef.get();

    if (!userDoc.exists) {
      return NextResponse.json({ error: 'User not found' }, { status: 404 });
    }

    const customerId = userDoc.data()?.customerId;

    if (!customerId) {
      return NextResponse.json({ error: 'Customer ID not found' }, { status: 404 });
    }

    // Create a portal session
    const baseUrl =
      req.headers.get('origin') || process.env.NEXT_PUBLIC_APP_URL || 'https://wryterio.com';
    const session = await stripe.billingPortal.sessions.create({
      customer: customerId,
      return_url: `${baseUrl}/profile`,
    });

    return NextResponse.json({ url: session.url });
  } catch (error) {
    console.error('Error creating portal session:', error);
    const message = error instanceof Error ? error.message : 'Unknown error';
    return NextResponse.json(
      { error: 'Failed to create portal session', details: message },
      { status: 500 }
    );
  }
}
