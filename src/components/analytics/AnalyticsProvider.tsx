'use client';

import GoogleAnalytics from '@/components/analytics/GoogleAnalytics';
import { getCookieConsentStatus } from '@/components/CookieConsent';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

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

  return <>{analyticsEnabled && <GoogleAnalytics gaId={gaId} />}</>;
}

export default AnalyticsProvider;
