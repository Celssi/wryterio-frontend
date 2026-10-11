'use client';

import {
  getCookieConsentStatus,
  isCookieConsentBannerVisible,
  subscribeCookieConsentBanner,
} from '@/utils';
import { useSyncExternalStore } from 'react';

function subscribeAccepted(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange);
  return () => window.removeEventListener('storage', onStoreChange);
}

function getConsentSnapshot() {
  return getCookieConsentStatus() === 'accepted';
}

function getServerConsentSnapshot() {
  return false;
}

function getBannerSnapshot() {
  return isCookieConsentBannerVisible();
}

export function useCookieConsentAccepted(): boolean {
  return useSyncExternalStore(subscribeAccepted, getConsentSnapshot, getServerConsentSnapshot);
}

export function useCookieConsentBannerVisible(): boolean {
  return useSyncExternalStore(
    subscribeCookieConsentBanner,
    getBannerSnapshot,
    getServerConsentSnapshot
  );
}
