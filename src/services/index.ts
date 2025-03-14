// Create and export subscription service instance
import { SubscriptionService } from './subscriptionService';

/**
 * Services Index
 *
 * This file re-exports all services to provide a single import point.
 * Only exporting service instances, not the classes themselves.
 */

// Service instances (these are used throughout the app)
export { bookService } from './bookService';
export { textService } from './textService';
export { toastService } from './toastService';
export { dialogService } from './dialogService';
export { bookOperationsService } from './bookOperationsService';
export { firestoreService } from './firestoreService';
export { errorService } from './errorService';

export const subscriptionService = new SubscriptionService();

// Types that are needed by consumers
export type { ToastType } from './toastService';
export type { TranslationFunction } from './bookOperationsService';
export type { BookStoreState } from './firestoreService';
