'use client';

import { ConsentBanner } from '@/components';
import {
  clearConsentNavigationFlags,
  getCookieConsentStatus,
  markConsentShown,
  OPEN_COOKIE_SETTINGS_EVENT,
  openCookieSettings,
  setCookieConsentStatus,
} from '@/utils/cookieUtils';
import React, { useEffect, useRef, useState } from 'react';

function onPolicyLinkClick() {
  if (getCookieConsentStatus() === 'pending') {
    markConsentShown();
  }
}

interface CookieConsentProps {
  onAccept: () => void;
  onReject: () => void;
}

function getInitialVisible(): boolean {
  if (typeof window === 'undefined') return false;
  const reopened = localStorage.getItem('cookie-consent-reopened') === 'true';
  if (reopened) {
    localStorage.removeItem('cookie-consent-reopened');
    return true;
  }
  return getCookieConsentStatus() === 'pending';
}

export default function CookieConsent({ onAccept, onReject }: CookieConsentProps) {
  const [visible, setVisible] = useState(getInitialVisible);
  const onAcceptRef = useRef(onAccept);
  const onRejectRef = useRef(onReject);

  onAcceptRef.current = onAccept;
  onRejectRef.current = onReject;

  const openSettingsRef = useRef(() => {
    openCookieSettings();
    setVisible(true);
  });

  openSettingsRef.current = () => {
    openCookieSettings();
    setVisible(true);
  };

  useEffect(() => {
    const handleOpenSettings = () => openSettingsRef.current();
    window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
    return () => window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, handleOpenSettings);
  }, []);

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

  useEffect(() => {
    const status = getCookieConsentStatus();
    if (status === 'accepted') {
      onAcceptRef.current();
    } else if (status === 'rejected') {
      onRejectRef.current();
    }
  }, []);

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

  if (!visible) return null;

  return (
    <ConsentBanner
      onAcceptAction={handleAccept}
      onRejectAction={handleReject}
      onPolicyLinkClickAction={onPolicyLinkClick}
    />
  );
}
