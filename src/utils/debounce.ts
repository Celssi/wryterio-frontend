/**
 * Creates a debounced function that delays invoking func until after wait milliseconds
 * have elapsed since the last time the debounced function was invoked.
 */
function _debounce<Args extends unknown[], R>(
  func: (...args: Args) => R,
  wait: number
): (...args: Args) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Args) {
    const later = () => {
      timeout = null;
      func(...args);
    };

    if (timeout) {
      clearTimeout(timeout);
    }
    timeout = setTimeout(later, wait);
  };
}

/**
 * Creates a debounced function that returns a promise resolving to the result of func.
 * The promise resolves after the debounce delay.
 * If called again before the delay expires, the previous promise is rejected with a cancellation error.
 */
export function debounceAsync<Args extends unknown[], R>(
  func: (...args: Args) => Promise<R>,
  wait: number
): (...args: Args) => Promise<R> {
  let timeout: NodeJS.Timeout | null = null;
  let pendingResolve: ((value: R) => void) | null = null;
  let pendingReject: ((error: unknown) => void) | null = null;
  let currentArgs: Args | null = null;

  return function executedFunction(...args: Args): Promise<R> {
    return new Promise((resolve, reject) => {
      // Cancel previous pending promise
      if (pendingReject) {
        pendingReject(new Error('Debounced call cancelled'));
      }

      // Store the new resolve/reject handlers
      pendingResolve = resolve;
      pendingReject = reject;
      currentArgs = args;

      // Clear existing timeout
      if (timeout) {
        clearTimeout(timeout);
      }

      // Set new timeout
      timeout = setTimeout(async () => {
        timeout = null;

        // Only execute if this is still the latest call
        if (pendingResolve && pendingReject && currentArgs === args) {
          try {
            const result = await func(...args);
            if (pendingResolve) {
              pendingResolve(result);
            }
          } catch (error) {
            if (pendingReject) {
              pendingReject(error);
            }
          } finally {
            // Clear handlers only if this was the latest call
            if (currentArgs === args) {
              pendingResolve = null;
              pendingReject = null;
              currentArgs = null;
            }
          }
        }
      }, wait);
    });
  };
}
