'use client';

import { useEffect, useState } from 'react';
import { GoogleAnalytics as ThirdPartyGA } from '@next/third-parties/google';
import { getCookieConsentStatus } from '@/components/CookieConsent';

interface GoogleAnalyticsProps {
  gaId: string;
}

export function GoogleAnalytics({ gaId }: GoogleAnalyticsProps) {
  const [consentGiven, setConsentGiven] = useState(false);

  // Check for consent status
  useEffect(() => {
    const consentStatus = getCookieConsentStatus();
    const hasConsent = consentStatus === 'accepted';
    setConsentGiven(hasConsent);
  }, []);

  if (!consentGiven) {
    return null;
  }

  return <ThirdPartyGA gaId={gaId} />;
}

export default GoogleAnalytics; 