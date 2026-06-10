'use client';

import { GoogleAnalytics } from '@/components/analytics';
import { useCookieConsentAccepted } from '@/lib/useCookieConsent';
import { usePathname } from 'next/navigation';

interface AnalyticsProviderProps {
  gaId: string;
}

export function AnalyticsProvider({ gaId }: AnalyticsProviderProps) {
  const analyticsEnabled = useCookieConsentAccepted();
  const pathname = usePathname();

  if (!analyticsEnabled) {
    return null;
  }

  return <GoogleAnalytics key={pathname} gaId={gaId} />;
}
