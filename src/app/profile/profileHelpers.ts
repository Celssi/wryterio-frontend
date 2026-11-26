export function clearLocalStoragePreservingCookieConsent(): void {
  const cookieConsent = localStorage.getItem('cookie-consent');
  localStorage.clear();
  if (cookieConsent) {
    localStorage.setItem('cookie-consent', cookieConsent);
  }
}
