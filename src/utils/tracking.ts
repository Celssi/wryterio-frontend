import { LogCategory, loggingService } from '@/services';
import { usePathname, useSearchParams } from 'next/navigation';
import { useEffect } from 'react';

/**
 * Hook to automatically track page navigation
 */
export function usePageNavigationTracking() {
  const pathname = usePathname();
  const searchParams = useSearchParams();

  useEffect(() => {
    // Track page view when pathname or search params change
    loggingService.info(
      `Page view: ${pathname}${searchParams.toString() ? `?${searchParams.toString()}` : ''}`,
      LogCategory.NAVIGATION,
      {
        pathname,
        searchParams: Object.fromEntries(searchParams.entries()),
      }
    );
  }, [pathname, searchParams]);
}

/**
 * Wraps a function to track its execution and performance
 * @param fn The function to track
 * @param actionName The name of the action being tracked
 * @param category The log category for the action
 * @param additionalData Additional data to include in the log
 */
export function trackFunction<T extends (...args: any[]) => any>(
  fn: T,
  actionName: string,
  category: LogCategory = LogCategory.USER_ACTION,
  additionalData?: Record<string, any>
): T {
  return ((...args: Parameters<T>) => {
    const startTime = performance.now();

    try {
      const result = fn(...args);

      // Track successful execution
      loggingService.info(`Action completed: ${actionName}`, category, {
        ...additionalData,
        duration: performance.now() - startTime,
        success: true,
      });

      return result;
    } catch (error) {
      // Track failed execution
      loggingService.error(`Action failed: ${actionName}`, category, {
        ...additionalData,
        duration: performance.now() - startTime,
        success: false,
        error: error instanceof Error ? error.message : String(error),
      });

      throw error;
    }
  }) as T;
}
