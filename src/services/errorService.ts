import { loggingService } from './loggingService';
import { toastService } from './toastService';

/**
 * Error categories for better error handling
 */
export enum ErrorCategory {
  AUTHENTICATION = 'authentication',
  DATABASE = 'database',
  NETWORK = 'network',
  VALIDATION = 'validation',
}

/**
 * Error details interface
 */
export interface ErrorDetails {
  message: string;
  category: ErrorCategory;
  originalError?: unknown;
  code?: string;
  context?: Record<string, unknown>;
}

/**
 * Error code from Firebase or other services
 */
interface ErrorWithCode {
  code?: string;
  message?: string;
}

// Map Firebase auth error codes to user-friendly messages and categories
const FIREBASE_AUTH_ERROR_MAP: Record<string, { message: string; category: ErrorCategory }> = {
  'auth/user-not-found': {
    message: 'Invalid email or password. Please try again.',
    category: ErrorCategory.AUTHENTICATION,
  },
  'auth/wrong-password': {
    message: 'Invalid email or password. Please try again.',
    category: ErrorCategory.AUTHENTICATION,
  },
  'auth/email-already-in-use': {
    message: 'This email is already in use. Please use a different email or sign in.',
    category: ErrorCategory.AUTHENTICATION,
  },
  'auth/weak-password': {
    message: 'Password is too weak. Please use a stronger password.',
    category: ErrorCategory.VALIDATION,
  },
  'auth/invalid-email': {
    message: 'The email address is not valid.',
    category: ErrorCategory.VALIDATION,
  },
  'auth/network-request-failed': {
    message: 'Network error. Please check your connection and try again.',
    category: ErrorCategory.NETWORK,
  },
  'auth/too-many-requests': {
    message: 'Too many unsuccessful attempts. Please try again later.',
    category: ErrorCategory.AUTHENTICATION,
  },
};

/**
 * Service for centralized error handling
 */
export class ErrorService {
  // Track last shown toast to avoid rapid duplicates
  private lastToast: {
    message: string;
    category: ErrorCategory;
    timestamp: number;
  } | null = null;

  /**
   * Handle an error with appropriate actions based on category
   */
  handleError(details: ErrorDetails): void {
    this.logError(details);

    if (this.shouldShowToast(details)) {
      this.showErrorToast(details);
    }
  }

  /**
   * Format Firebase auth errors to user-friendly messages
   */
  formatAuthError(error: ErrorWithCode | unknown): ErrorDetails {
    const errorWithCode = error as ErrorWithCode;
    const code = errorWithCode?.code || 'unknown';

    // Default values
    let message = 'Authentication failed. Please try again.';
    let category = ErrorCategory.AUTHENTICATION;

    // Check if we have a mapped error for this code
    const mappedError = FIREBASE_AUTH_ERROR_MAP[code];
    if (mappedError) {
      message = mappedError.message;
      category = mappedError.category;
    }

    return {
      message,
      category,
      originalError: error,
      code,
    };
  }

  /**
   * Format Firestore database errors
   */
  formatDatabaseError(error: ErrorWithCode | unknown, operation: string): ErrorDetails {
    const errorWithCode = error as ErrorWithCode;
    return {
      message: `Failed to ${operation}. Please try again.`,
      category: ErrorCategory.DATABASE,
      originalError: error,
      code: errorWithCode?.code,
      context: { operation },
    };
  }

  /**
   * Determine if an error should show a toast notification
   */
  private shouldShowToast(details: ErrorDetails): boolean {
    // Don't show toasts for validation errors if they're handled in the UI
    return details.category !== ErrorCategory.VALIDATION;
  }

  /**
   * Show an error toast notification
   */
  private showErrorToast(details: ErrorDetails): void {
    const now = Date.now();

    // Avoid showing duplicate toasts with the same message & category
    // within a short time window (e.g. 2 seconds)
    if (
      this.lastToast &&
      this.lastToast.message === details.message &&
      this.lastToast.category === details.category &&
      now - this.lastToast.timestamp < 2000
    ) {
      return;
    }

    this.lastToast = {
      message: details.message,
      category: details.category,
      timestamp: now,
    };

    toastService.error('Error', details.message);
  }

  /**
   * Log an error to the console with relevant details
   */
  private logError(details: ErrorDetails): void {
    loggingService.error(`[${details.category.toUpperCase()}] ${details.message}`, {
      errorCategory: details.category,
      errorCode: details.code,
      originalError: details.originalError,
      ...details.context,
    });
  }
}

// Create a singleton instance
export const errorService = new ErrorService();
