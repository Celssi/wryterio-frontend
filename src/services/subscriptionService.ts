import { SubscriptionStatus, UserSubscription } from '@/models';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { ErrorCategory, errorService } from './errorService';
import { auth, db } from './firebase';

/**
 * Service for handling subscription-related operations
 */
export class SubscriptionService {
  /**
   * Get a user's subscription status
   */
  async getUserSubscription(userId: string): Promise<UserSubscription> {
    try {
      const userRef = doc(db, 'users', userId);
      const userDoc = await getDoc(userRef);

      if (userDoc.exists() && userDoc.data().subscriptionStatus) {
        // Map the user document fields to UserSubscription interface
        const userData = userDoc.data();
        const rawStatus = userData.subscriptionStatus as string;

        // Backwards compatibility: treat both 'active' and 'premium' as ACTIVE
        const normalizedStatus =
          rawStatus === 'active' ? SubscriptionStatus.ACTIVE : (rawStatus as SubscriptionStatus);

        return {
          userId,
          subscriptionId: userData.subscriptionId,
          customerId: userData.customerId,
          status: normalizedStatus,
          currentPeriodEnd: userData.subscriptionCurrentPeriodEnd,
          cancelAtPeriodEnd: userData.subscriptionCancelAtPeriodEnd,
          createdAt: userData.createdAt || Date.now(),
          updatedAt: userData.subscriptionUpdatedAt || Date.now(),
        } as UserSubscription;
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
      const userRef = doc(db, 'users', subscription.userId);

      // Create an object with only defined values to avoid Firestore errors
      const updateData: Record<string, string | number | boolean | null> = {
        subscriptionStatus: subscription.status,
        subscriptionUpdatedAt: Date.now(),
      };

      // Only add fields if they are defined
      if (subscription.subscriptionId !== undefined) {
        updateData.subscriptionId = subscription.subscriptionId;
      }

      if (subscription.customerId !== undefined) {
        updateData.customerId = subscription.customerId;
      }

      if (subscription.currentPeriodEnd !== undefined) {
        updateData.subscriptionCurrentPeriodEnd = subscription.currentPeriodEnd;
      }

      if (subscription.cancelAtPeriodEnd !== undefined) {
        updateData.subscriptionCancelAtPeriodEnd = subscription.cancelAtPeriodEnd;
      }

      await setDoc(userRef, updateData, { merge: true });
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
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        throw new Error('User not authenticated');
      }

      const response = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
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
      const token = await auth.currentUser?.getIdToken();
      if (!token) {
        throw new Error('User not authenticated');
      }

      const response = await fetch('/api/create-portal-session', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ userId }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.details || errorData.error || 'Failed to create portal session');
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

      // Redirect to the Stripe portal for actual cancellation
      // The subscription status will be updated via webhook when Stripe processes the cancellation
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

// Create a singleton instance
export const subscriptionService = new SubscriptionService();
