import { NextResponse } from 'next/server';
import { z } from 'zod';
import { adminDb } from '@/lib/firebase-admin';

/**
 * Type for Firestore update data to avoid undefined values
 */
export type FirestoreUpdateData = Record<string, string | number | boolean | null>;

/**
 * Validates request body against a Zod schema
 *
 * @param body The request body to validate
 * @param schema The Zod schema to validate against
 * @returns Validation result with data or error response
 */
export function validateRequest<T>(
  body: unknown,
  schema: z.ZodSchema<T>
): { success: true; data: T } | { success: false; response: NextResponse } {
  const result = schema.safeParse(body);

  if (!result.success) {
    return {
      success: false,
      response: NextResponse.json(
        { error: 'Invalid request data', details: result.error.format() },
        { status: 400 }
      ),
    };
  }

  return { success: true, data: result.data };
}

/**
 * Creates a standardized error response
 *
 * @param message Error message
 * @param status HTTP status code (default: 500)
 * @param details Optional additional error details
 * @returns NextResponse with error
 */
export function createErrorResponse(
  message: string,
  status: number = 500,
  details?: unknown
): NextResponse {
  console.error(`API Error: ${message}`, details);
  return NextResponse.json(
    { error: message, ...(details && { details }) },
    { status }
  );
}

/**
 * Creates a Firestore update data object, excluding undefined values
 *
 * @param data Object with potential undefined values
 * @returns Object with only defined values
 */
export function createFirestoreUpdateData(
  data: Record<string, unknown>
): FirestoreUpdateData {
  const updateData: FirestoreUpdateData = {};

  for (const [key, value] of Object.entries(data)) {
    if (value !== undefined) {
      updateData[key] = value as string | number | boolean | null;
    }
  }

  return updateData;
}

/**
 * Retrieves a user document from Firestore
 *
 * @param userId The user ID
 * @returns User document data or null if not found
 */
export async function getUserDocument(userId: string) {
  const userDoc = await adminDb.collection('users').doc(userId).get();

  if (!userDoc.exists) {
    return null;
  }

  return userDoc.data();
}

/**
 * Higher-order function to wrap API handlers with error handling
 *
 * @param handler The API handler function
 * @returns Wrapped handler with error handling
 */
export function withErrorHandling<T extends (...args: any[]) => Promise<NextResponse>>(
  handler: T
): T {
  return (async (...args: any[]) => {
    try {
      return await handler(...args);
    } catch (error) {
      return createErrorResponse(
        'An unexpected error occurred',
        500,
        error instanceof Error ? error.message : String(error)
      );
    }
  }) as T;
}
