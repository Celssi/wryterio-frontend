'use client';

import { CookieConsentRef } from '@/components/cookies';
import { Footer } from '@/components/layout';
import { Navbar, PricingDialogManager } from '@/components/ui';
import { WithChildren } from '@/models';
import { LogCategory, loggingService } from '@/services';
import { APP_VERSION } from '@/utils/version';
import { usePageNavigationTracking, trackFunction } from '@/utils/tracking';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef } from 'react';

// Dynamically import CookieConsent to avoid SSR issues with localStorage
const CookieConsent = dynamic(() => import('@/components/cookies/CookieConsent'), { ssr: false });

export default function ClientLayout({ children }: WithChildren) {
  const cookieConsentRef = useRef<CookieConsentRef>(null);

  // Initialize the logging service
  useEffect(() => {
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

  // Use the new hook for tracking page navigation automatically
  usePageNavigationTracking();

  // Use tracked functions for cookie related callbacks
  const handleOpenCookieSettings = trackFunction(
    () => {
      cookieConsentRef.current?.openSettings();
    },
    'cookie_settings_open',
    LogCategory.USER_ACTION
  );

  const handleAcceptCookies = useCallback(() => {
    // Dispatch a custom event to notify other components about consent change
    if (typeof window !== 'undefined') {
      const event = new StorageEvent('storage', {
        key: 'cookie-consent',
        newValue: 'accepted',
        storageArea: localStorage,
      });
      window.dispatchEvent(event);
    }
  }, []);

  const handleRejectCookies = useCallback(() => {
    // Dispatch a custom event to notify other components about consent change
    if (typeof window !== 'undefined') {
      const event = new StorageEvent('storage', {
        key: 'cookie-consent',
        newValue: 'rejected',
        storageArea: localStorage,
      });
      window.dispatchEvent(event);
    }
  }, []);

  return (
    <div className="flex flex-col min-h-screen">
      <Navbar />
      <main className="flex-grow flex flex-col mt-16">{children}</main>
      <Footer onOpenCookieSettings={handleOpenCookieSettings} />
      <CookieConsent
        ref={cookieConsentRef}
        onAccept={handleAcceptCookies}
        onReject={handleRejectCookies}
      />
      <PricingDialogManager />
    </div>
  );
}
