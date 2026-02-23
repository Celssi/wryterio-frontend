import { NextRequest, NextResponse } from 'next/server';

/**
 * Simple in-memory rate limiter
 * Note: For production, consider using Redis or a dedicated rate limiting service
 */
class RateLimiter {
  private requests: Map<string, number[]> = new Map();
  public readonly maxRequests: number;
  private readonly windowMs: number;

  constructor(maxRequests: number = 10, windowMs: number = 60000) {
    this.maxRequests = maxRequests;
    this.windowMs = windowMs;
  }

  /**
   * Check if a request should be rate limited
   * @param identifier - Unique identifier (IP address, user ID, etc.)
   * @returns true if request should be allowed, false if rate limited
   */
  isAllowed(identifier: string): boolean {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];

    // Remove requests outside the time window
    const validRequests = requests.filter(timestamp => now - timestamp < this.windowMs);

    if (validRequests.length >= this.maxRequests) {
      return false;
    }

    // Add current request
    validRequests.push(now);
    this.requests.set(identifier, validRequests);

    // Clean up old entries periodically (every 1000 requests)
    if (this.requests.size > 1000) {
      this.cleanup(now);
    }

    return true;
  }

  /**
   * Clean up old entries to prevent memory leaks
   */
  private cleanup(now: number): void {
    for (const [key, timestamps] of this.requests.entries()) {
      const validTimestamps = timestamps.filter(ts => now - ts < this.windowMs);
      if (validTimestamps.length === 0) {
        this.requests.delete(key);
      } else {
        this.requests.set(key, validTimestamps);
      }
    }
  }

  /**
   * Get remaining requests for an identifier
   */
  getRemaining(identifier: string): number {
    const now = Date.now();
    const requests = this.requests.get(identifier) || [];
    const validRequests = requests.filter(timestamp => now - timestamp < this.windowMs);
    return Math.max(0, this.maxRequests - validRequests.length);
  }
}

// Create rate limiters for different endpoints
export const apiRateLimiter = new RateLimiter(20, 60000); // 20 requests per minute
export const authRateLimiter = new RateLimiter(5, 60000); // 5 requests per minute for auth endpoints
export const exportRateLimiter = new RateLimiter(10, 60000); // 10 requests per minute for exports

/**
 * Get client identifier from request (IP address or user ID)
 */
export function getClientIdentifier(request: NextRequest, userId?: string): string {
  // Prefer user ID if available (more accurate for authenticated users)
  if (userId) {
    return `user:${userId}`;
  }

  // Fall back to IP address
  const forwarded = request.headers.get('x-forwarded-for');
  const ip = forwarded
    ? forwarded.split(',')[0].trim()
    : request.headers.get('x-real-ip') || 'unknown';

  return `ip:${ip}`;
}

/**
 * Middleware to apply rate limiting
 * @param request - Next.js request object
 * @param limiter - Rate limiter instance
 * @param userId - Optional user ID for user-based rate limiting
 * @returns NextResponse with 429 if rate limited, or null if allowed
 */
export function applyRateLimit(
  request: NextRequest,
  limiter: RateLimiter,
  userId?: string
): NextResponse | null {
  const identifier = getClientIdentifier(request, userId);

  if (!limiter.isAllowed(identifier)) {
    const remaining = limiter.getRemaining(identifier);
    return NextResponse.json(
      {
        error: 'Too many requests',
        message: 'Rate limit exceeded. Please try again later.',
        retryAfter: 60,
      },
      {
        status: 429,
        headers: {
          'Retry-After': '60',
          'X-RateLimit-Limit': limiter.maxRequests.toString(),
          'X-RateLimit-Remaining': remaining.toString(),
        },
      }
    );
  }

  return null;
}
