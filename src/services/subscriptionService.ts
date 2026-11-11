import { hasFullAccessEmail } from '@/lib/fullAccessAllowlist';
import { SubscriptionStatus, UserSubscription } from '@/models';
import { auth } from '@/services/firebase';

import { ErrorCategory, errorService } from './errorService';

/**
 * Service for handling subscription-related operations.
 * Free-tier book/chapter caps are client-side; this repo has no firestore.rules.
 */
class SubscriptionService {
  /**
   * Get a user's subscription status
   */
  async getUserSubscription(userId: string): Promise<UserSubscription> {
    try {
      // Allowlisted users get full access without Patreon.
      if (hasFullAccessEmail(auth.currentUser?.email)) {
        return {
          userId,
          status: SubscriptionStatus.ACTIVE,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };
      }

      const response = await fetch('/api/auth/status', {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
      });

      if (!response.ok) {
        throw new Error('Failed to fetch Patreon status');
      }

      const data: { isLoggedIn?: boolean; isPatron?: boolean; needsReconnect?: boolean } =
        await response.json();

      const isPatron = !!data.isPatron;

      const subscription: UserSubscription = {
        userId,
        status: isPatron ? SubscriptionStatus.ACTIVE : SubscriptionStatus.FREE,
        patreonConnected: !!data.isLoggedIn,
        needsReconnect: !!data.needsReconnect,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };

      return subscription;
    } catch (error) {
      const errorDetails = errorService.formatDatabaseError(error, 'get user subscription');
      errorService.handleError(errorDetails);
      // On error, fall back to a free plan
      return {
        userId,
        status: SubscriptionStatus.FREE,
        createdAt: Date.now(),
        updatedAt: Date.now(),
      };
    }
  }

  /**
   * Check if a user can create more books based on subscription status
   */
  async canCreateMoreBooks(userId: string, currentBookCount: number): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);

      if (subscription.status === SubscriptionStatus.ACTIVE) {
        return true; // Premium users can create unlimited books
      }

      // Free users are limited
      return currentBookCount < 1; // Just 1 book for free users
    } catch (error) {
      const errorDetails = {
        message: 'Failed to check book creation limit',
        category: ErrorCategory.DATABASE,
        originalError: error,
      };
      errorService.handleError(errorDetails);
      return false; // Default to not allowing more books if there's an error
    }
  }

  /**
   * Check if a user can create more chapters based on subscription status
   */
  async canCreateMoreChapters(userId: string, currentChapterCount: number): Promise<boolean> {
    try {
      const subscription = await this.getUserSubscription(userId);

      if (subscription.status === SubscriptionStatus.ACTIVE) {
        return true; // Premium users can create unlimited chapters
      }

      // Free users are limited
      return currentChapterCount < 3; // Just 3 chapters for free users
    } catch (error) {
      const errorDetails = {
        message: 'Failed to check chapter creation limit',
        category: ErrorCategory.DATABASE,
        originalError: error,
      };
      errorService.handleError(errorDetails);
      return false; // Default to not allowing more chapters if there's an error
    }
  }
}

// Create a singleton instance
export const subscriptionService = new SubscriptionService();
