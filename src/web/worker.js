// Keeps the game ready to play without a connection. Pages come from the network when there is one, so a new version is never held back.
const NAME = 'lamplighter-/*version*/', FONTS = 'lamplighter-fonts';
const LETTERS = [/*letters*/];
const KEEP = ['/', '/play', '/signin.html', '/manifest.webmanifest', '/logo.svg', '/img/icon-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(NAME).then(c => c.addAll(KEEP.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting())));
// The letters too, on the very first visit. Without them the game still works, in a plainer font.
const letters = async () => { const c = await caches.open(FONTS); for (const u of LETTERS) { if (await c.match(u, { ignoreVary: true })) continue; const css = await fetch(u); if (!css.ok) continue; const files = [...(await css.clone().text()).matchAll(/url\((https:\/\/fonts\.gstatic\.com\/[^)]+)\)/g)].map(m => m[1]); await Promise.all(files.map(async f => { const r = await fetch(f); if (r.ok) await c.put(f, r); })); await c.put(u, css); } };
self.addEventListener('activate', e => e.waitUntil(letters().catch(() => {})));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k.startsWith('lamplighter-') && k !== NAME && k !== FONTS).map(k => caches.delete(k)))).then(() => self.clients.claim())));
// Guardrail: the cache never grows past a fixed budget of entries, and oversized responses are never stored.
const MAXENTRIES = 80, MAXBYTES = 2_000_000;
const keep = (cache, req, res) => { const len = +(res.headers.get('content-length') || 0); if (res.ok && (!len || len <= MAXBYTES)) { const copy = res.clone(); caches.open(cache).then(async c => { await c.put(req, copy); const keys = await c.keys(); for (let i = 0; i < keys.length - MAXENTRIES; i++) await c.delete(keys[i]); }).catch(() => {}); } return res; };
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  if (u.host === 'fonts.googleapis.com' || u.host === 'fonts.gstatic.com') { e.respondWith(caches.match(r, { cacheName: FONTS, ignoreVary: true }).then(hit => hit || fetch(r).then(res => keep(FONTS, r, res)))); return; }
  if (u.origin !== location.origin) return;
  if (r.mode === 'navigate') { e.respondWith(fetch(r).then(res => u.search ? res : keep(NAME, u.pathname, res)).catch(() => caches.match(u.pathname, { ignoreSearch: true }).then(hit => hit || caches.match('/')))); return; }
  e.respondWith(caches.match(r, { cacheName: NAME }).then(hit => hit || fetch(r, { cache: 'no-cache' }).then(res => keep(NAME, r, res))));
});
