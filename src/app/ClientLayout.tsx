'use client';

import { CookieConsentRef } from '@/components/cookies';
import { Footer } from '@/components/layout';
import { PricingDialogManager } from '@/components/ui/feedback';
import { Navbar } from '@/components/ui/navigation/Navbar';
import { WithChildren } from '@/models/common';
import dynamic from 'next/dynamic';
import { useCallback, useRef } from 'react';

// Dynamically import CookieConsent to avoid SSR issues with localStorage
const CookieConsent = dynamic(() => import('@/components/cookies/CookieConsent'), { ssr: false });

export default function ClientLayout({ children }: WithChildren) {
  const cookieConsentRef = useRef<CookieConsentRef>(null);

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
