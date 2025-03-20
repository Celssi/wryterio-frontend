'use client';

import { LogCategory, loggingService } from '@/services';
import { APP_VERSION } from '@/utils/version';
import { useEffect } from 'react';

export const useApplicationTracking = () => {
  useEffect(() => {
    // Initialize the logging service
    loggingService.init({
      enabled: process.env.NODE_ENV !== 'test',
      serverLoggingEnabled: true, // Enable server-side logging
      serverEndpoint: '/api/logs', // Set server endpoint for logs
    });

    loggingService.info(`Application started - v${APP_VERSION}`, LogCategory.SYSTEM, {
      version: APP_VERSION,
      environment: process.env.NODE_ENV,
    });

    // Track session end when the window is closed or page is unloaded
    const handleBeforeUnload = () => {
      loggingService.logSessionEnd();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    // Clean up on component unmount
    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);
      loggingService.logSessionEnd();
    };
  }, []);
};
