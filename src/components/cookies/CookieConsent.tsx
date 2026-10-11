'use client';

import { ConsentBanner } from '@/components';
import { useCookieConsentBannerVisible } from '@/lib/useCookieConsent';
import {
  clearConsentNavigationFlags,
  getCookieConsentStatus,
  markConsentShown,
  setCookieConsentStatus,
} from '@/utils/cookieUtils';
import React, { useEffect } from 'react';

function onPolicyLinkClick() {
  if (getCookieConsentStatus() === 'pending') {
    markConsentShown();
  }
}

interface CookieConsentProps {
  onAccept: () => void;
  onReject: () => void;
}

export default function CookieConsent({ onAccept, onReject }: CookieConsentProps) {
  const visible = useCookieConsentBannerVisible();

  useEffect(() => {
    const status = getCookieConsentStatus();
    if (status === 'accepted') {
      onAccept();
    } else if (status === 'rejected') {
      onReject();
    }
  }, [onAccept, onReject]);

  const handleAccept = () => {
    setCookieConsentStatus('accepted');
    clearConsentNavigationFlags();
    onAccept();
  };

  const handleReject = () => {
    setCookieConsentStatus('rejected');
    clearConsentNavigationFlags();
    onReject();
  };

  if (!visible) return null;

  return (
    <ConsentBanner
      onAcceptAction={handleAccept}
      onRejectAction={handleReject}
      onPolicyLinkClickAction={onPolicyLinkClick}
    />
  );
}
