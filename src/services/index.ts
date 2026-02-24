/**
 * Services Index
 *
 * This file re-exports all services to provide a single import point.
 * Only exporting service instances, not the classes themselves.
 */

// Service instances (these are used throughout the app)
export { bookService } from './bookService';
export * from './toastService';
export * from './dialogService';
export { bookOperationsService } from './bookOperationsService';
export { firestoreService } from './firestoreService';
export * from './errorService';
export * from './apiTokenService';
export * from './subscriptionService';
export * from './loggingService';
// Export firebase auth for use across the app
export { auth, db } from './firebase';

// Types that are needed by consumers
export type { ToastType, TranslationFunction } from './toastService';
export type { BookStoreState } from './firestoreService';
export { LogLevel, LogCategory } from './loggingService';
export type { LogEntry, UserActivityReport } from './loggingService';

export * as exportService from './exportService';
export * as importService from './importService';
