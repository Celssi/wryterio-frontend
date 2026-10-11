/**
 * Utilities for managing cookie consent and preferences
 */

export type ConsentStatus = 'pending' | 'accepted' | 'rejected';

/**
 * Get the current cookie consent status from localStorage
 */
export function getCookieConsentStatus(): ConsentStatus {
  if (typeof window === 'undefined') return 'pending';

  const consentValue = localStorage.getItem('cookie-consent');
  if (consentValue === 'accepted') return 'accepted';
  if (consentValue === 'rejected') return 'rejected';
  return 'pending';
}

/**
 * Set the cookie consent status in localStorage
 */
export function setCookieConsentStatus(status: 'accepted' | 'rejected'): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('cookie-consent', status);
}

/** Dispatched on `window` to open the cookie consent UI from any client component */
export const OPEN_COOKIE_SETTINGS_EVENT = 'wryterio:open-cookie-settings';

/**
 * Open the cookie settings dialog by resetting status to pending
 */
export function openCookieSettings(): void {
  if (typeof window === 'undefined') return;
  // Don't fully remove consent - just set it to pending to reshow dialog
  localStorage.setItem('cookie-consent-reopened', 'true');
  localStorage.setItem('consent-shown', 'true');
}

/**
 * Ask the mounted CookieConsent to show the banner (same effect as the former footer control).
 */
export function dispatchOpenCookieSettings(): void {
  if (typeof window === 'undefined') return;
  openCookieSettings();
  window.dispatchEvent(new CustomEvent(OPEN_COOKIE_SETTINGS_EVENT));
}

/**
 * Mark that the user has seen the consent banner
 */
export function markConsentShown(): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem('consent-shown', 'true');
}

/**
 * Remove the navigation flags from localStorage
 */
export function clearConsentNavigationFlags(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem('consent-shown');
  localStorage.removeItem('cookie-consent-reopened');
}

export function isCookieConsentBannerVisible(): boolean {
  if (typeof window === 'undefined') return false;
  if (localStorage.getItem('cookie-consent-reopened') === 'true') return true;
  return getCookieConsentStatus() === 'pending';
}

export function subscribeCookieConsentBanner(onStoreChange: () => void): () => void {
  window.addEventListener('storage', onStoreChange);
  window.addEventListener(OPEN_COOKIE_SETTINGS_EVENT, onStoreChange);
  return () => {
    window.removeEventListener('storage', onStoreChange);
    window.removeEventListener(OPEN_COOKIE_SETTINGS_EVENT, onStoreChange);
  };
}
