'use client';

import { CookieConsentRef } from '@/components/CookieConsent';
import { Footer } from '@/components/layout';
import { PricingDialogManager } from '@/components/ui/feedback';
import { WithChildren } from '@/models/common';
import dynamic from 'next/dynamic';
import { useCallback, useEffect, useRef, useState } from 'react';

// Dynamically import CookieConsent to avoid SSR issues with localStorage
const CookieConsent = dynamic(() => import('@/components/CookieConsent'), { ssr: false });
// Dynamically import SplashScreen
const SplashScreen = dynamic(() => import('@/components/SplashScreen'), { ssr: false });

export default function ClientLayout({ children }: WithChildren) {
  const cookieConsentRef = useRef<CookieConsentRef>(null);
  const [showSplashScreen, setShowSplashScreen] = useState(false);

  // Check if this is a PWA launch
  useEffect(() => {
    // Only show splash screen in standalone mode (PWA) or when launched from homescreen
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                         (window.navigator as any).standalone === true;
    
    setShowSplashScreen(isStandalone);
  }, []);

  const handleOpenCookieSettings = () => {
    cookieConsentRef.current?.openSettings();
  };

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
      {showSplashScreen && <SplashScreen />}
      <main className="flex-grow flex flex-col">{children}</main>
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
