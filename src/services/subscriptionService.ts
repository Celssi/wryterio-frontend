import { SubscriptionStatus, UserSubscription } from '@/models';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { ErrorCategory, errorService } from './errorService';
import { db } from './firebase';

/**
 * Service for handling subscription-related operations
 */
export class SubscriptionService {
  /**
   * Get a user's subscription status
   */
  async getUserSubscription(userId: string): Promise<UserSubscription> {
    try {
      const subscriptionRef = doc(db, 'users', userId, 'subscription', 'current');
      const subscriptionDoc = await getDoc(subscriptionRef);

      if (subscriptionDoc.exists()) {
        return subscriptionDoc.data() as UserSubscription;
      } else {
        // Create and return default free subscription if none exists
        const defaultSubscription: UserSubscription = {
          userId,
          status: SubscriptionStatus.FREE,
          createdAt: Date.now(),
          updatedAt: Date.now(),
        };

        await this.saveUserSubscription(defaultSubscription);
        return defaultSubscription;
      }
    } catch (error) {
      const errorDetails = errorService.formatDatabaseError(error, 'get user subscription');
      errorService.handleError(errorDetails);
      throw error;
    }
  }

  /**
   * Save user subscription data to Firestore
   */
  async saveUserSubscription(subscription: UserSubscription): Promise<void> {
    try {
      const subscriptionRef = doc(db, 'users', subscription.userId, 'subscription', 'current');
      await setDoc(subscriptionRef, {
        ...subscription,
        updatedAt: Date.now(),
      });
    } catch (error) {
      const errorDetails = errorService.formatDatabaseError(error, 'save user subscription');
      errorService.handleError(errorDetails);
      throw error;
    }
  }

  /**
   * Create a checkout session for subscription
   */
  async createCheckoutSession(userId: string): Promise<string> {
    try {
      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error('Failed to create checkout session');
      }

      const data = await response.json();
      return data.url;
    } catch (error) {
      const errorDetails = {
        message: 'Failed to create checkout session',
        category: ErrorCategory.NETWORK,
        originalError: error,
      };
      errorService.handleError(errorDetails);
      throw error;
    }
  }

  /**
   * Create a portal session for subscription management
   */
  async createPortalSession(userId: string): Promise<string> {
    try {
      const response = await fetch('/api/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        throw new Error('Failed to create portal session');
      }

      const data = await response.json();
      return data.url;
    } catch (error) {
      const errorDetails = {
        message: 'Failed to create portal session',
        category: ErrorCategory.NETWORK,
        originalError: error,
      };
      errorService.handleError(errorDetails);
      throw error;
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

  /**
   * Cancel a user's subscription
   */
  async cancelSubscription(userId: string): Promise<void> {
    try {
      // Create a portal session to manage/cancel subscription
      const portalUrl = await this.createPortalSession(userId);
      
      // Update local subscription status to FREE
      const subscription = await this.getUserSubscription(userId);
      subscription.status = SubscriptionStatus.FREE;
      
      // Save the updated subscription
      await this.saveUserSubscription(subscription);
      
      // Redirect to the Stripe portal for actual cancellation
      window.location.href = portalUrl;
    } catch (error) {
      const errorDetails = {
        message: 'Failed to cancel subscription',
        category: ErrorCategory.NETWORK,
        originalError: error,
      };
      errorService.handleError(errorDetails);
      throw error;
    }
  }
}
