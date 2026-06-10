'use client';

import { useCookieConsentAccepted } from '@/lib/useCookieConsent';
import { GoogleAnalytics as ThirdPartyGA } from '@next/third-parties/google';

interface GoogleAnalyticsProps {
  gaId: string;
}

export function GoogleAnalytics({ gaId }: GoogleAnalyticsProps) {
  const consentGiven = useCookieConsentAccepted();

  if (!consentGiven) {
    return null;
  }

  return <ThirdPartyGA gaId={gaId} />;
}
