/**
 * Creates a debounced function that delays invoking func until after wait milliseconds
 * have elapsed since the last time the debounced function was invoked.
 */
export function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;

  return function executedFunction(...args: Parameters<T>) {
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
export function debounceAsync<T extends (...args: any[]) => Promise<any>>(
  func: T,
  wait: number
): (...args: Parameters<T>) => Promise<Awaited<ReturnType<T>>> {
  let timeout: NodeJS.Timeout | null = null;
  let pendingResolve: ((value: Awaited<ReturnType<T>>) => void) | null = null;
  let pendingReject: ((error: any) => void) | null = null;
  let currentArgs: Parameters<T> | null = null;

  return function executedFunction(...args: Parameters<T>): Promise<Awaited<ReturnType<T>>> {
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
