if (!self.define) {
  let e,
    a = {};
  const s = (s, n) => (
    (s = new URL(s + '.js', n).href),
    a[s] ||
      new Promise(a => {
        if ('document' in self) {
          const e = document.createElement('script');
          ((e.src = s), (e.onload = a), document.head.appendChild(e));
        } else ((e = s), importScripts(s), a());
      }).then(() => {
        let e = a[s];
        if (!e) throw new Error(`Module ${s} didn’t register its module`);
        return e;
      })
  );
  self.define = (n, i) => {
    const t = e || ('document' in self ? document.currentScript.src : '') || location.href;
    if (a[t]) return;
    let c = {};
    const r = e => s(e, t),
      o = { module: { uri: t }, exports: c, require: r };
    a[t] = Promise.all(n.map(e => o[e] || r(e))).then(e => (i(...e), c));
  };
}
define(['./workbox-4754cb34'], function (e) {
  'use strict';
  (importScripts(),
    self.skipWaiting(),
    e.clientsClaim(),
    e.precacheAndRoute(
      [
        {
          url: '/_next/static/T1PhmDZIVW0go9zs7du_u/_buildManifest.js',
          revision: 'f291606f74a11dfd8abb58ec9b7f6d41',
        },
        {
          url: '/_next/static/T1PhmDZIVW0go9zs7du_u/_ssgManifest.js',
          revision: 'b6652df95db52feb4daf4eca35380933',
        },
        { url: '/_next/static/chunks/1387.d4681625c991f6e4.js', revision: 'd4681625c991f6e4' },
        { url: '/_next/static/chunks/2415.f3b49b79a45bf63f.js', revision: 'f3b49b79a45bf63f' },
        { url: '/_next/static/chunks/3157.28c7d9e2ddac428e.js', revision: '28c7d9e2ddac428e' },
        { url: '/_next/static/chunks/3249.481b23583049d916.js', revision: '481b23583049d916' },
        { url: '/_next/static/chunks/3415.47159b3b0066556a.js', revision: '47159b3b0066556a' },
        { url: '/_next/static/chunks/3447-d98c8cdad896184c.js', revision: 'd98c8cdad896184c' },
        { url: '/_next/static/chunks/3455.2f4dd5508328abaf.js', revision: '2f4dd5508328abaf' },
        { url: '/_next/static/chunks/3627.3d68b056da6f5688.js', revision: '3d68b056da6f5688' },
        { url: '/_next/static/chunks/3794-e2e541e45e5f80a8.js', revision: 'e2e541e45e5f80a8' },
        { url: '/_next/static/chunks/441.f625f9b38a9725e8.js', revision: 'f625f9b38a9725e8' },
        { url: '/_next/static/chunks/4bd1b696-e5d7c65570c947b7.js', revision: 'e5d7c65570c947b7' },
        { url: '/_next/static/chunks/53c0104b-0bce1f4286c129bf.js', revision: '0bce1f4286c129bf' },
        { url: '/_next/static/chunks/54a60aa6-d772867910201c76.js', revision: 'd772867910201c76' },
        { url: '/_next/static/chunks/5838.24349f68d890773f.js', revision: '24349f68d890773f' },
        { url: '/_next/static/chunks/5960.1bbe942a3e092231.js', revision: '1bbe942a3e092231' },
        { url: '/_next/static/chunks/5b86099a-9b9a67327de915cf.js', revision: '9b9a67327de915cf' },
        { url: '/_next/static/chunks/6003-c2e80735c9203da1.js', revision: 'c2e80735c9203da1' },
        { url: '/_next/static/chunks/6468630d-f60974f29228498b.js', revision: 'f60974f29228498b' },
        { url: '/_next/static/chunks/70e0d97a-a33eca6bb5ec94ef.js', revision: 'a33eca6bb5ec94ef' },
        { url: '/_next/static/chunks/7572.2d64986535ead59d.js', revision: '2d64986535ead59d' },
        { url: '/_next/static/chunks/7755.9a9f1767dc50d493.js', revision: '9a9f1767dc50d493' },
        { url: '/_next/static/chunks/8147.d72ba81a104063db.js', revision: 'd72ba81a104063db' },
        { url: '/_next/static/chunks/829.836d2e722fbad985.js', revision: '836d2e722fbad985' },
        { url: '/_next/static/chunks/8617.4ec4790cc7f0e96b.js', revision: '4ec4790cc7f0e96b' },
        { url: '/_next/static/chunks/9037.38ade59b0bbeb17c.js', revision: '38ade59b0bbeb17c' },
        { url: '/_next/static/chunks/9334.62265caf47fc97d0.js', revision: '62265caf47fc97d0' },
        { url: '/_next/static/chunks/9521.1a56f716e55a6145.js', revision: '1a56f716e55a6145' },
        { url: '/_next/static/chunks/9944-c5b606e19a1d119c.js', revision: 'c5b606e19a1d119c' },
        {
          url: '/_next/static/chunks/app/_global-error/page-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/_not-found/page-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/api-token/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/auth/logout/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/auth/patreon/callback/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/auth/patreon/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/auth/status/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/books/%5Bid%5D/chapters/%5Bindex%5D/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/books/%5Bid%5D/chapters/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/books/%5Bid%5D/characters/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/books/%5Bid%5D/cover/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/books/%5Bid%5D/export/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/books/%5Bid%5D/plot-timeline/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/books/%5Bid%5D/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/books/%5Bid%5D/story-elements/%5BelementId%5D/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/books/%5Bid%5D/story-elements/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/books/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/export/docx/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/api/users/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/blog/%5Bslug%5D/page-9f87588fb6c1f85f.js',
          revision: '9f87588fb6c1f85f',
        },
        {
          url: '/_next/static/chunks/app/blog/layout-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/blog/page-bf266b2814400961.js',
          revision: 'bf266b2814400961',
        },
        {
          url: '/_next/static/chunks/app/changelog/layout-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/changelog/page-1477edbc989c7a08.js',
          revision: '1477edbc989c7a08',
        },
        {
          url: '/_next/static/chunks/app/cookie-policy/page-209f7918e17860b4.js',
          revision: '209f7918e17860b4',
        },
        {
          url: '/_next/static/chunks/app/editor/layout-bc8fa405f0b86c04.js',
          revision: 'bc8fa405f0b86c04',
        },
        {
          url: '/_next/static/chunks/app/editor/page-8f531dfc5d42eee1.js',
          revision: '8f531dfc5d42eee1',
        },
        { url: '/_next/static/chunks/app/error-d2fd2556559713fe.js', revision: 'd2fd2556559713fe' },
        {
          url: '/_next/static/chunks/app/home/page-45aee9a1b8f4a04b.js',
          revision: '45aee9a1b8f4a04b',
        },
        {
          url: '/_next/static/chunks/app/layout-a27e6ab46d04c866.js',
          revision: 'a27e6ab46d04c866',
        },
        {
          url: '/_next/static/chunks/app/login/page-b83828f2a1e14c05.js',
          revision: 'b83828f2a1e14c05',
        },
        {
          url: '/_next/static/chunks/app/not-found-92171949f57d4183.js',
          revision: '92171949f57d4183',
        },
        { url: '/_next/static/chunks/app/page-feccb9cb08e21a47.js', revision: 'feccb9cb08e21a47' },
        {
          url: '/_next/static/chunks/app/pricing/layout-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/pricing/page-0a0e188b141e0e42.js',
          revision: '0a0e188b141e0e42',
        },
        {
          url: '/_next/static/chunks/app/privacy-policy/page-43d13f2b62fb5f46.js',
          revision: '43d13f2b62fb5f46',
        },
        {
          url: '/_next/static/chunks/app/profile/page-423e0eb2512c045d.js',
          revision: '423e0eb2512c045d',
        },
        {
          url: '/_next/static/chunks/app/register/page-06c43ed8f3241fec.js',
          revision: '06c43ed8f3241fec',
        },
        {
          url: '/_next/static/chunks/app/robots.txt/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/app/sitemap.xml/route-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        { url: '/_next/static/chunks/e58627ac-ac8d6fa2a111e1da.js', revision: 'ac8d6fa2a111e1da' },
        { url: '/_next/static/chunks/ee560e2c-a45c2a8fc3c19280.js', revision: 'a45c2a8fc3c19280' },
        { url: '/_next/static/chunks/fc2f6fa8-98a1bded38336b3e.js', revision: '98a1bded38336b3e' },
        { url: '/_next/static/chunks/framework-0675a4b5b92df616.js', revision: '0675a4b5b92df616' },
        { url: '/_next/static/chunks/main-a252070dfa72c2e4.js', revision: 'a252070dfa72c2e4' },
        { url: '/_next/static/chunks/main-app-04038bca9fb26721.js', revision: '04038bca9fb26721' },
        {
          url: '/_next/static/chunks/next/dist/client/components/builtin/app-error-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/next/dist/client/components/builtin/forbidden-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/next/dist/client/components/builtin/global-error-9155c27de5aa8e9e.js',
          revision: '9155c27de5aa8e9e',
        },
        {
          url: '/_next/static/chunks/next/dist/client/components/builtin/unauthorized-ef7584ad4a1a9eee.js',
          revision: 'ef7584ad4a1a9eee',
        },
        {
          url: '/_next/static/chunks/polyfills-42372ed130431b0a.js',
          revision: '846118c33b2c0e922d7b3a7676f81f6f',
        },
        { url: '/_next/static/chunks/webpack-7db723a3ad4df594.js', revision: '7db723a3ad4df594' },
        { url: '/_next/static/css/8482ae2d5e132c91.css', revision: '8482ae2d5e132c91' },
        { url: '/background.mov', revision: '0085ae5f02949ed43148329037a6649f' },
        { url: '/danger.mp3', revision: '81b86a27692d30a36083796f18940443' },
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
        { url: '/logo.png', revision: '674c85763572341c14572f0a15938acb' },
        { url: '/manifest.json', revision: '89594ed65bc60ad202abe6a037147375' },
        { url: '/pomodoro.mp3', revision: 'e28e4d4e442dd43da804c228ee211859' },
        { url: '/register-sw.js', revision: 'ad89ea07d6833fc3cc72dab9bda99425' },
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
            cacheWillUpdate: async ({ request: e, response: a, event: s, state: n }) =>
              a && 'opaqueredirect' === a.type
                ? new Response(a.body, { status: 200, statusText: 'OK', headers: a.headers })
                : a,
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
        const a = e.pathname;
        return !a.startsWith('/api/auth/') && !!a.startsWith('/api/');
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
