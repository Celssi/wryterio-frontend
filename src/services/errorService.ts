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
  shouldReport?: boolean;
  context?: Record<string, unknown>;
}

/**
 * Error code from Firebase or other services
 */
interface ErrorWithCode {
  code?: string;
  message?: string;
}

/**
 * Service for centralized error handling
 */
export class ErrorService {
  /**
   * Handle an error with appropriate actions based on category
   */
  handleError(details: ErrorDetails): void {
    // Log the error
    this.logError(details);

    // Show user feedback if appropriate
    if (this.shouldShowToast(details)) {
      this.showErrorToast(details);
    }

    // Report error to monitoring service if needed
    if (details.shouldReport) {
      this.reportError(details);
    }
  }

  /**
   * Format Firebase auth errors to user-friendly messages
   */
  formatAuthError(error: ErrorWithCode | unknown): ErrorDetails {
    const errorWithCode = error as ErrorWithCode;
    const code = errorWithCode?.code || 'unknown';
    let message = 'Authentication failed. Please try again.';
    let category = ErrorCategory.AUTHENTICATION;

    // Map common Firebase auth error codes to user-friendly messages
    switch (code) {
      case 'auth/user-not-found':
      case 'auth/wrong-password':
        message = 'Invalid email or password. Please try again.';
        break;
      case 'auth/email-already-in-use':
        message = 'This email is already in use. Please use a different email or sign in.';
        break;
      case 'auth/weak-password':
        message = 'Password is too weak. Please use a stronger password.';
        category = ErrorCategory.VALIDATION;
        break;
      case 'auth/invalid-email':
        message = 'The email address is not valid.';
        category = ErrorCategory.VALIDATION;
        break;
      case 'auth/network-request-failed':
        message = 'Network error. Please check your connection and try again.';
        category = ErrorCategory.NETWORK;
        break;
      case 'auth/too-many-requests':
        message = 'Too many unsuccessful attempts. Please try again later.';
        break;
      default:
        // Keep default message for unknown codes
        break;
    }

    return {
      message,
      category,
      originalError: error,
      code,
      shouldReport: category !== ErrorCategory.VALIDATION,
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
      shouldReport: true,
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
    toastService.error('Error', details.message);
  }

  /**
   * Log an error to the console with relevant details
   */
  private logError(details: ErrorDetails): void {
    console.error(
      `[${details.category.toUpperCase()}] ${details.message}`,
      details.originalError || '',
      details.context || ''
    );
  }

  /**
   * Report an error to error monitoring service
   * This is a placeholder for integration with services like Sentry
   */
  private reportError(details: ErrorDetails): void {
    // In the future, integrate with error reporting service like Sentry
    // Example: Sentry.captureException(details.originalError, {
    //   extra: { category: details.category, ...details.context }
    // });

    // For now, just log that we would report this
    console.log('Would report error to monitoring service:', details);
  }
}

// Create a singleton instance
export const errorService = new ErrorService();
