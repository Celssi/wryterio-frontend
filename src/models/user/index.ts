/**
 * User and Subscription Models
 *
 * This file contains models related to user subscription status.
 */

/**
 * Represents a user's subscription information
 */
export interface UserSubscription {
  userId: string;
  subscriptionId?: string;
  customerId?: string;
  status: SubscriptionStatus;
  currentPeriodEnd?: number; // Unix timestamp
  cancelAtPeriodEnd?: boolean;
  createdAt: number; // Unix timestamp
  updatedAt: number; // Unix timestamp
  /** Patreon is linked in this browser. */
  patreonConnected?: boolean;
  /** Stored Patreon credentials stopped working; the user should reconnect. */
  needsReconnect?: boolean;
}

/**
 * Possible subscription statuses
 */
export enum SubscriptionStatus {
  FREE = 'free',
  ACTIVE = 'premium',
  CANCELED = 'canceled',
  PAST_DUE = 'past_due',
  UNPAID = 'unpaid',
}
