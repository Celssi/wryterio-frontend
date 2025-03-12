'use client';

import { WithChildren } from '@/models/common';
import dynamic from 'next/dynamic';
import { useRef } from 'react';
import { CookieConsentRef } from '@/components/CookieConsent';
import { Footer } from '@/components/layout';

// Dynamically import CookieConsent to avoid SSR issues with localStorage
const CookieConsent = dynamic(() => import('@/components/CookieConsent'), { ssr: false });

export default function ClientLayout({ children }: WithChildren) {
  const cookieConsentRef = useRef<CookieConsentRef>(null);

  const handleOpenCookieSettings = () => {
    cookieConsentRef.current?.openSettings();
  };

  return (
    <div className="flex flex-col min-h-screen">
      <main className="flex-grow flex flex-col">
        {children}
      </main>
      <Footer onOpenCookieSettings={handleOpenCookieSettings} />
      <CookieConsent 
        ref={cookieConsentRef}
        onAccept={() => {
          // Handle cookie acceptance
          console.log('Cookies accepted');
        }}
        onReject={() => {
          // Handle cookie rejection
          console.log('Cookies rejected');
        }}
      />
    </div>
  );
} 