/* Treasure Trail offline support.
   Pages are fetched fresh when online (so updates show at once) and kept for offline use.
   Icons, fonts and the pinned Leaflet library are cached after their first use.
   Map tiles, address lookups and posted sales are never cached: they always come live. */
const CACHE = 'treasure-trail-v2';
const SHELL = ['./', './index.html', './contact.html', './post.html', './manage.html', './privacy.html', './site.css', './manifest.webmanifest', './icons/icon-192.png', './icons/icon-512.png', './icons/icon.svg', './icons/pixelpeak-tools.svg'];
const LIBS = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)\//;
self.addEventListener('install', e => e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const r = e.request;
  if (r.method !== 'GET') return;
  const u = new URL(r.url);
  const same = u.origin === location.origin;
  if (r.mode === 'navigate' || (same && /\/([a-z]+\.html)?$/.test(u.pathname))) {
    const page = (u.pathname.match(/([a-z]+\.html)$/) || [])[1];
    const key = page && SHELL.includes('./' + page) ? './' + page : './index.html';
    e.respondWith(fetch(r).then(res => { if (res.ok) { const c = res.clone(); caches.open(CACHE).then(k => k.put(key, c)); } return res; })
      .catch(() => caches.match(key).then(hit => hit || caches.match('./index.html'))));
    return;
  }
  if (same || LIBS.test(r.url)) {
    e.respondWith(caches.match(r).then(hit => hit || fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') { const c = res.clone(); caches.open(CACHE).then(k => k.put(r, c)); }
      return res;
    })));
  }
});
