'use client';

import { useState, useCallback, useEffect } from 'react';
import CookieConsent, { getCookieConsentStatus } from '@/components/CookieConsent';
import GoogleAnalytics from '@/components/analytics/GoogleAnalytics';
import { usePathname } from 'next/navigation';

interface AnalyticsProviderProps {
  gaId: string;
}

export function AnalyticsProvider({ gaId }: AnalyticsProviderProps) {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const pathname = usePathname();

  // Initialize analytics based on stored consent and monitor for changes
  useEffect(() => {
    const checkConsentStatus = () => {
      const status = getCookieConsentStatus();
      setAnalyticsEnabled(status === 'accepted');
    };
    
    // Initialize
    checkConsentStatus();
    
    // Set up a storage event listener to detect changes to localStorage
    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === 'cookie-consent') {
        checkConsentStatus();
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    return () => {
      window.removeEventListener('storage', handleStorageChange);
    };
  }, []);

  // Re-check on pathname changes
  useEffect(() => {
    const status = getCookieConsentStatus();
    setAnalyticsEnabled(status === 'accepted');
  }, [pathname]);

  const handleAcceptCookies = useCallback(() => {
    setAnalyticsEnabled(true);
  }, []);

  const handleRejectCookies = useCallback(() => {
    setAnalyticsEnabled(false);
  }, []);

  return (
    <>
      {analyticsEnabled && <GoogleAnalytics gaId={gaId} />}
      <CookieConsent onAccept={handleAcceptCookies} onReject={handleRejectCookies} />
    </>
  );
}

export default AnalyticsProvider; 