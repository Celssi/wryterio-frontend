// This file is only used if next-pwa fails to register the service worker
// In most cases, next-pwa handles this automatically

if ('serviceWorker' in navigator) {
  window.addEventListener('load', function () {
    navigator.serviceWorker
      .register('/sw.js', { scope: '/' })
      .then(function (registration) {
        console.log('Service Worker registration successful with scope: ', registration.scope);
      })
      .catch(function (err) {
        console.log('Service Worker registration failed: ', err);
      });
  });
}
