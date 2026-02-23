'use client';

import { ConsentBanner } from '@/components';
import {
  clearConsentNavigationFlags,
  getCookieConsentStatus,
  markConsentShown,
  openCookieSettings,
  setCookieConsentStatus,
} from '@/utils/cookieUtils';
import React, { forwardRef, useCallback, useEffect, useImperativeHandle, useState } from 'react';

export interface CookieConsentRef {
  openSettings: () => void;
}

interface CookieConsentProps {
  onAccept: () => void;
  onReject: () => void;
}

const CookieConsent = forwardRef<CookieConsentRef, CookieConsentProps>((props, ref) => {
  const { onAccept, onReject } = props;
  const [visible, setVisible] = useState(false);

  // Callback to reopen the cookie settings dialog
  const handleOpenSettings = useCallback(() => {
    openCookieSettings();
    setVisible(true);
  }, []);

  // Expose the openSettings method to parent components
  useImperativeHandle(ref, () => ({
    openSettings: handleOpenSettings,
  }));

  // Handle back/forward browser navigation
  useEffect(() => {
    const handlePopState = () => {
      const status = getCookieConsentStatus();
      if (status === 'pending') {
        const isOnPolicyPage =
          window.location.pathname === '/privacy-policy' ||
          window.location.pathname === '/cookie-policy';

        if (!isOnPolicyPage) {
          setVisible(true);
        }
      }
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Initialize consent dialog based on stored preferences
  useEffect(() => {
    // Check if consent already given
    const status = getCookieConsentStatus();
    const reopened = localStorage.getItem('cookie-consent-reopened') === 'true';

    // If the settings were manually reopened, show the dialog
    if (reopened) {
      setVisible(true);
      localStorage.removeItem('cookie-consent-reopened');
      return;
    }

    if (status === 'pending') {
      // Show the consent dialog if needed
      setVisible(true);
    } else if (status === 'accepted') {
      onAccept();
    } else if (status === 'rejected') {
      onReject();
    }
  }, [onAccept, onReject]);

  const handleAccept = () => {
    setCookieConsentStatus('accepted');
    clearConsentNavigationFlags();
    onAccept();
    setVisible(false);
  };

  const handleReject = () => {
    setCookieConsentStatus('rejected');
    clearConsentNavigationFlags();
    onReject();
    setVisible(false);
  };

  const handlePolicyLinkClick = () => {
    if (getCookieConsentStatus() === 'pending') {
      markConsentShown();
    }
  };

  if (!visible) return null;

  return (
    <ConsentBanner
      onAcceptAction={handleAccept}
      onRejectAction={handleReject}
      onPolicyLinkClickAction={handlePolicyLinkClick}
    />
  );
});

CookieConsent.displayName = 'CookieConsent';

export default CookieConsent;
