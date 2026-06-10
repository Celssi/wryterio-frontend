'use client';

import { getCookieConsentStatus } from '@/utils';
import { useSyncExternalStore } from 'react';

function subscribe(onStoreChange: () => void) {
  window.addEventListener('storage', onStoreChange);
  return () => window.removeEventListener('storage', onStoreChange);
}

function getConsentSnapshot() {
  return getCookieConsentStatus() === 'accepted';
}

function getServerConsentSnapshot() {
  return false;
}

export function useCookieConsentAccepted(): boolean {
  return useSyncExternalStore(subscribe, getConsentSnapshot, getServerConsentSnapshot);
}
