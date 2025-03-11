if (!self.define) {
  let e,
    s = {};
  const n = (n, i) => (
    (n = new URL(n + '.js', i).href),
    s[n] ||
      new Promise(s => {
        if ('document' in self) {
          const e = document.createElement('script');
          (e.src = n), (e.onload = s), document.head.appendChild(e);
        } else (e = n), importScripts(n), s();
      }).then(() => {
        let e = s[n];
        if (!e) throw new Error(`Module ${n} didn’t register its module`);
        return e;
      })
  );
  self.define = (i, t) => {
    const a = e || ('document' in self ? document.currentScript.src : '') || location.href;
    if (s[a]) return;
    let c = {};
    const o = e => n(e, a),
      r = { module: { uri: a }, exports: c, require: o };
    s[a] = Promise.all(i.map(e => r[e] || o(e))).then(e => (t(...e), c));
  };
}
define(['./workbox-4754cb34'], function (e) {
  'use strict';
  importScripts(),
    self.skipWaiting(),
    e.clientsClaim(),
    e.precacheAndRoute(
      [
        { url: '/_next/app-build-manifest.json', revision: '8022b40f8f568cabc19da8bbf64b49ff' },
        {
          url: '/_next/static/Ll5K-DPiwZHw-uCoCYPLb/_buildManifest.js',
          revision: 'cb1e540948d2e30e7b94d54e7cf1d84f',
        },
        {
          url: '/_next/static/Ll5K-DPiwZHw-uCoCYPLb/_ssgManifest.js',
          revision: 'b6652df95db52feb4daf4eca35380933',
        },
        { url: '/_next/static/chunks/112-e6f75e28f8c46200.js', revision: 'Ll5K-DPiwZHw-uCoCYPLb' },
        { url: '/_next/static/chunks/165-365b3e0a4a61da8b.js', revision: 'Ll5K-DPiwZHw-uCoCYPLb' },
        {
          url: '/_next/static/chunks/4bd1b696-fb31344eb6fa1c23.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        { url: '/_next/static/chunks/512-561b239174b9451f.js', revision: 'Ll5K-DPiwZHw-uCoCYPLb' },
        { url: '/_next/static/chunks/561-b7e3a0b1504f2bf8.js', revision: 'Ll5K-DPiwZHw-uCoCYPLb' },
        { url: '/_next/static/chunks/662-bbac3bc2b10068b9.js', revision: 'Ll5K-DPiwZHw-uCoCYPLb' },
        { url: '/_next/static/chunks/684-eeab7477dc84b928.js', revision: 'Ll5K-DPiwZHw-uCoCYPLb' },
        { url: '/_next/static/chunks/86-7c6fdd0b620bad55.js', revision: 'Ll5K-DPiwZHw-uCoCYPLb' },
        {
          url: '/_next/static/chunks/app/_not-found/page-670cc8c508096570.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        {
          url: '/_next/static/chunks/app/about/page-88bb9c991093d47d.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        {
          url: '/_next/static/chunks/app/editor/page-19b2de699d295619.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        {
          url: '/_next/static/chunks/app/layout-4941dcc882db239d.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        {
          url: '/_next/static/chunks/app/page-ea2b0157170a8d0a.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        {
          url: '/_next/static/chunks/framework-859199dea06580b0.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        {
          url: '/_next/static/chunks/main-app-d3f94044dffeed18.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        { url: '/_next/static/chunks/main-c46b3f8c73a7c101.js', revision: 'Ll5K-DPiwZHw-uCoCYPLb' },
        {
          url: '/_next/static/chunks/pages/_app-da15c11dea942c36.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        {
          url: '/_next/static/chunks/pages/_error-cc3f077a18ea1793.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        {
          url: '/_next/static/chunks/polyfills-42372ed130431b0a.js',
          revision: '846118c33b2c0e922d7b3a7676f81f6f',
        },
        {
          url: '/_next/static/chunks/webpack-9edee2920554d0a5.js',
          revision: 'Ll5K-DPiwZHw-uCoCYPLb',
        },
        { url: '/_next/static/css/02d1a24acd0993f9.css', revision: '02d1a24acd0993f9' },
        { url: '/background.mp4', revision: '978c80a09a2638ccd920f0d32486ca36' },
        { url: '/file.svg', revision: 'd09f95206c3fa0bb9bd9fefabfd0ea71' },
        { url: '/globe.svg', revision: '2aaafa6a49b6563925fe440891e32717' },
        { url: '/icons/icon-192x192.png', revision: 'd41d8cd98f00b204e9800998ecf8427e' },
        { url: '/icons/icon-512x512.png', revision: 'd41d8cd98f00b204e9800998ecf8427e' },
        { url: '/manifest.json', revision: 'df54952912d010966e1cd43ff3964c68' },
        { url: '/next.svg', revision: '8e061864f388b47f33a1c3780831193e' },
        { url: '/register-sw.js', revision: '71281fd581793571b3e40a300cb5730a' },
        { url: '/vercel.svg', revision: 'c0af2f507b369b085b35ef4bbe3bcf1e' },
        { url: '/window.svg', revision: 'a2760511c65806022ad20adf74370ff3' },
      ],
      { ignoreURLParametersMatching: [] }
    ),
    e.cleanupOutdatedCaches(),
    e.registerRoute(
      '/',
      new e.NetworkFirst({
        cacheName: 'start-url',
        plugins: [
          {
            cacheWillUpdate: async ({ request: e, response: s, event: n, state: i }) =>
              s && 'opaqueredirect' === s.type
                ? new Response(s.body, { status: 200, statusText: 'OK', headers: s.headers })
                : s,
          },
        ],
      }),
      'GET'
    ),
    e.registerRoute(
      /^https:\/\/fonts\.(?:gstatic)\.com\/.*/i,
      new e.CacheFirst({
        cacheName: 'google-fonts-webfonts',
        plugins: [new e.ExpirationPlugin({ maxEntries: 4, maxAgeSeconds: 31536e3 })],
      }),
      'GET'
    ),
    e.registerRoute(
      /^https:\/\/fonts\.(?:googleapis)\.com\/.*/i,
      new e.StaleWhileRevalidate({
        cacheName: 'google-fonts-stylesheets',
        plugins: [new e.ExpirationPlugin({ maxEntries: 4, maxAgeSeconds: 604800 })],
      }),
      'GET'
    ),
    e.registerRoute(
      /\.(?:eot|otf|ttc|ttf|woff|woff2|font.css)$/i,
      new e.StaleWhileRevalidate({
        cacheName: 'static-font-assets',
        plugins: [new e.ExpirationPlugin({ maxEntries: 4, maxAgeSeconds: 604800 })],
      }),
      'GET'
    ),
    e.registerRoute(
      /\.(?:jpg|jpeg|gif|png|svg|ico|webp)$/i,
      new e.StaleWhileRevalidate({
        cacheName: 'static-image-assets',
        plugins: [new e.ExpirationPlugin({ maxEntries: 64, maxAgeSeconds: 86400 })],
      }),
      'GET'
    ),
    e.registerRoute(
      /\/_next\/image\?url=.+$/i,
      new e.StaleWhileRevalidate({
        cacheName: 'next-image',
        plugins: [new e.ExpirationPlugin({ maxEntries: 64, maxAgeSeconds: 86400 })],
      }),
      'GET'
    ),
    e.registerRoute(
      /\.(?:mp3|wav|ogg)$/i,
      new e.CacheFirst({
        cacheName: 'static-audio-assets',
        plugins: [
          new e.RangeRequestsPlugin(),
          new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 }),
        ],
      }),
      'GET'
    ),
    e.registerRoute(
      /\.(?:mp4)$/i,
      new e.CacheFirst({
        cacheName: 'static-video-assets',
        plugins: [
          new e.RangeRequestsPlugin(),
          new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 }),
        ],
      }),
      'GET'
    ),
    e.registerRoute(
      /\.(?:js)$/i,
      new e.StaleWhileRevalidate({
        cacheName: 'static-js-assets',
        plugins: [new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 })],
      }),
      'GET'
    ),
    e.registerRoute(
      /\.(?:css|less)$/i,
      new e.StaleWhileRevalidate({
        cacheName: 'static-style-assets',
        plugins: [new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 })],
      }),
      'GET'
    ),
    e.registerRoute(
      /\/_next\/data\/.+\/.+\.json$/i,
      new e.StaleWhileRevalidate({
        cacheName: 'next-data',
        plugins: [new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 })],
      }),
      'GET'
    ),
    e.registerRoute(
      /\.(?:json|xml|csv)$/i,
      new e.NetworkFirst({
        cacheName: 'static-data-assets',
        plugins: [new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 })],
      }),
      'GET'
    ),
    e.registerRoute(
      ({ url: e }) => {
        if (!(self.origin === e.origin)) return !1;
        const s = e.pathname;
        return !s.startsWith('/api/auth/') && !!s.startsWith('/api/');
      },
      new e.NetworkFirst({
        cacheName: 'apis',
        networkTimeoutSeconds: 10,
        plugins: [new e.ExpirationPlugin({ maxEntries: 16, maxAgeSeconds: 86400 })],
      }),
      'GET'
    ),
    e.registerRoute(
      ({ url: e }) => {
        if (!(self.origin === e.origin)) return !1;
        return !e.pathname.startsWith('/api/');
      },
      new e.NetworkFirst({
        cacheName: 'others',
        networkTimeoutSeconds: 10,
        plugins: [new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 86400 })],
      }),
      'GET'
    ),
    e.registerRoute(
      ({ url: e }) => !(self.origin === e.origin),
      new e.NetworkFirst({
        cacheName: 'cross-origin',
        networkTimeoutSeconds: 10,
        plugins: [new e.ExpirationPlugin({ maxEntries: 32, maxAgeSeconds: 3600 })],
      }),
      'GET'
    );
});
