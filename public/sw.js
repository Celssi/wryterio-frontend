if (!self.define) {
  let e,
    s = {};
  const c = (c, n) => (
    (c = new URL(c + '.js', n).href),
    s[c] ||
      new Promise(s => {
        if ('document' in self) {
          const e = document.createElement('script');
          ((e.src = c), (e.onload = s), document.head.appendChild(e));
        } else ((e = c), importScripts(c), s());
      }).then(() => {
        let e = s[c];
        if (!e) throw new Error(`Module ${c} didn’t register its module`);
        return e;
      })
  );
  self.define = (n, i) => {
    const t = e || ('document' in self ? document.currentScript.src : '') || location.href;
    if (s[t]) return;
    let a = {};
    const o = e => c(e, t),
      r = { module: { uri: t }, exports: a, require: o };
    s[t] = Promise.all(n.map(e => r[e] || o(e))).then(e => (i(...e), a));
  };
}
define(['./workbox-4754cb34'], function (e) {
  'use strict';
  (importScripts(),
    self.skipWaiting(),
    e.clientsClaim(),
    e.precacheAndRoute(
      [
        { url: '/_next/app-build-manifest.json', revision: '7a406b0bb24898a7726eb1961b960f85' },
        { url: '/_next/static/chunks/192-0302265af0638c3b.js', revision: 'yHcN9fkAwOcDvkTZW9oZk' },
        { url: '/_next/static/chunks/23.fd76fc0b9e986983.js', revision: 'fd76fc0b9e986983' },
        {
          url: '/_next/static/chunks/2e5b0c64-aae81e1a04fc721a.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        { url: '/_next/static/chunks/303.8a6f5b411b75063b.js', revision: '8a6f5b411b75063b' },
        { url: '/_next/static/chunks/415.7fd25e9e4f9944e7.js', revision: '7fd25e9e4f9944e7' },
        { url: '/_next/static/chunks/460-11e2588be4af4aea.js', revision: 'yHcN9fkAwOcDvkTZW9oZk' },
        { url: '/_next/static/chunks/485.6dcae057c1b8df4e.js', revision: '6dcae057c1b8df4e' },
        { url: '/_next/static/chunks/486.cd6334bfb4b77d3e.js', revision: 'cd6334bfb4b77d3e' },
        {
          url: '/_next/static/chunks/4bd1b696-828c6366e677fd2b.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        { url: '/_next/static/chunks/505.854740f00c0297b7.js', revision: '854740f00c0297b7' },
        { url: '/_next/static/chunks/521.e6e4b8ccfbfdff90.js', revision: 'e6e4b8ccfbfdff90' },
        { url: '/_next/static/chunks/6.d52f0ff29f6b5ceb.js', revision: 'd52f0ff29f6b5ceb' },
        { url: '/_next/static/chunks/617.af94ff0ab2ddef7c.js', revision: 'af94ff0ab2ddef7c' },
        { url: '/_next/static/chunks/62.bf74545ce6f28b01.js', revision: 'bf74545ce6f28b01' },
        { url: '/_next/static/chunks/623-ca6af8460e037b6f.js', revision: 'yHcN9fkAwOcDvkTZW9oZk' },
        { url: '/_next/static/chunks/630-a63b32edbebb4ae3.js', revision: 'yHcN9fkAwOcDvkTZW9oZk' },
        {
          url: '/_next/static/chunks/6468630d-411489a37f94bb76.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        { url: '/_next/static/chunks/684-fa2b1c3bbdcc3b98.js', revision: 'yHcN9fkAwOcDvkTZW9oZk' },
        { url: '/_next/static/chunks/734.25084e8ed2c8101b.js', revision: '25084e8ed2c8101b' },
        { url: '/_next/static/chunks/909.bba863df7c1425e6.js', revision: 'bba863df7c1425e6' },
        { url: '/_next/static/chunks/936-8c719a6c42d772ce.js', revision: 'yHcN9fkAwOcDvkTZW9oZk' },
        { url: '/_next/static/chunks/941-43f963990f9d967c.js', revision: 'yHcN9fkAwOcDvkTZW9oZk' },
        {
          url: '/_next/static/chunks/app/_not-found/page-1c7d4c754fdcf682.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/about/page-2dd6e1c4e848dd8e.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/api/create-checkout-session/route-bcae1b8346ec14cb.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/api/create-portal-session/route-1a69c96d83497a64.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/api/webhook/route-f8425b9fa9fc6312.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/cookie-policy/page-a501819d34208885.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/editor/layout-4250dddab9d36e24.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/editor/page-ce1d6cc3e499bac6.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/layout-83884e79c8f386d3.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/login/page-f61613e6318d7e91.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/page-5f5ee789d2f84472.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/pricing/page-d2ec6bcfd365fadc.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/privacy-policy/page-dfec1263b95126f3.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/profile/page-9d9123421a83392e.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/register/page-b14b782a4aed0fa7.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/robots.txt/route-2bf62a57bf2a2fec.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/app/sitemap.xml/route-8ca76dba5cd7de9e.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/bc9e92e6-0f6ea4680cae80e6.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/fc2f6fa8-4eece2d3517ab290.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/framework-66dcb5289ae9d888.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        { url: '/_next/static/chunks/main-0c21244f901809cc.js', revision: 'yHcN9fkAwOcDvkTZW9oZk' },
        {
          url: '/_next/static/chunks/main-app-887b572a0688151d.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/pages/_app-504ee161b4ca9b9a.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/pages/_error-fb8d4d72397b68f5.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        {
          url: '/_next/static/chunks/polyfills-42372ed130431b0a.js',
          revision: '846118c33b2c0e922d7b3a7676f81f6f',
        },
        {
          url: '/_next/static/chunks/webpack-057edf7016c973ea.js',
          revision: 'yHcN9fkAwOcDvkTZW9oZk',
        },
        { url: '/_next/static/css/29112193b39d0361.css', revision: '29112193b39d0361' },
        {
          url: '/_next/static/yHcN9fkAwOcDvkTZW9oZk/_buildManifest.js',
          revision: '613a847fc3749ac70ac7ef181515daaf',
        },
        {
          url: '/_next/static/yHcN9fkAwOcDvkTZW9oZk/_ssgManifest.js',
          revision: 'b6652df95db52feb4daf4eca35380933',
        },
        { url: '/background.mov', revision: '259f36006a03bb42b2f557a24c91f021' },
        { url: '/icons/icon-128x128.png', revision: '7bb2144d9aed525c59eef9e7192257d0' },
        { url: '/icons/icon-144x144.png', revision: '833517393919b50beb7233d623413f6b' },
        { url: '/icons/icon-152x152.png', revision: '0f6ecacecbe78504c16396da18a744ef' },
        { url: '/icons/icon-192x192.png', revision: 'aecb22df6ff6e4ebb4a530d74174c449' },
        { url: '/icons/icon-256x256.png', revision: 'd7e2ed78bfbd27739a38de4a91816fdc' },
        { url: '/icons/icon-384x384.png', revision: 'ad8279a822ce10b6074e845d4db52b10' },
        { url: '/icons/icon-48x48.png', revision: 'c19b8fd495c30d6ef919b9a36d2b86d6' },
        { url: '/icons/icon-512x512.png', revision: 'ed1988af37f300c3568bdb83ce182b49' },
        { url: '/icons/icon-72x72.png', revision: '1c4a8c55fc37ec170494e0cc14f19f95' },
        { url: '/icons/icon-96x96.png', revision: 'd75768688073190165e6595c67070924' },
        { url: '/icons/og.png', revision: 'c78b67a8ff0cc8ca0008d0f991b5b6fd' },
        { url: '/manifest.json', revision: '82d2e7993ed62426619aaa7b759e849c' },
        { url: '/register-sw.js', revision: '7fb87ca61cb7669de08fa3fda8a6e71a' },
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
            cacheWillUpdate: async ({ request: e, response: s, event: c, state: n }) =>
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
    ));
});
