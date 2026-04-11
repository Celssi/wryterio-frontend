let currentUserId: string | null = null;

/**
 * Minimal error logging for the console; optional uid suffix for support debugging.
 */
export const loggingService = {
  setUserId(userId: string | null): void {
    currentUserId = userId;
  },

  error(message: string, context?: Record<string, unknown>): void {
    const ts = new Date().toISOString();
    const uid = currentUserId ? ` uid=${currentUserId}` : '';
    console.error(`[${ts}]${uid} ${message}`, context ?? '');
  },
};
