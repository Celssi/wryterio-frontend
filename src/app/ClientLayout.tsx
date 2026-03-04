'use client';

import { CookieConsentRef } from '@/components/cookies';
import { Footer } from '@/components/layout';
import { Navbar } from '@/components/ui';
import { useApplicationTracking } from '@/hooks';
import { WithChildren } from '@/models';
import { LogCategory } from '@/services';
import { trackFunction, usePageNavigationTracking } from '@/utils/tracking';
import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import { useCallback, useEffect, useRef, useState } from 'react';

// Dynamically import CookieConsent to avoid SSR issues with localStorage
const CookieConsent = dynamic(() => import('@/components/cookies/CookieConsent'), { ssr: false });

// Lazily load PricingDialogManager to reduce initial JS on all routes (including blog)
const PricingDialogManager = dynamic(
  () => import('@/components/ui').then(mod => mod.PricingDialogManager),
  {
    ssr: false,
  }
);

export default function ClientLayout({ children }: WithChildren) {
  const cookieConsentRef = useRef<CookieConsentRef>(null);
  const pathname = usePathname();
  const [isChangingRoute, setIsChangingRoute] = useState(false);

  // Use the application tracking hook
  useApplicationTracking();

  // Use the new hook for tracking page navigation automatically
  usePageNavigationTracking();

  // Handle route changes to add smooth transitions
  useEffect(() => {
    // When path changes, briefly set the changing route state
    setIsChangingRoute(true);

    // Small timeout to allow transition to complete
    const timer = setTimeout(() => {
      setIsChangingRoute(false);
    }, 100);

    return () => clearTimeout(timer);
  }, [pathname]);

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
      <main
        className={`flex-grow flex flex-col mt-16 ${isChangingRoute ? 'page-transition-enter' : 'page-transition-enter-active'}`}
      >
        {children}
      </main>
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
