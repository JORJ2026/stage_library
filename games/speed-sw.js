/* Keeps the files a game has already downloaded, so the next visit starts from this computer instead of the network.
   Produced by Jack Orville Rose Jr

   Nothing here can go stale. The page itself is always checked with the site first, and GitHub stamps every page with the time of the
   last publish. When that stamp changes, everything kept for the game is thrown away and downloaded fresh.
   Kept files are per game, and only the twelve games played most recently are kept. Works offline once a game has been opened. */
const NAME = 'speed ' + new URL(registration.scope).pathname, LIST = 'speed list', STAMP = new URL('__stamp', registration.scope).href, KEEP = 12, BIG = 60e6;
const MEDIA = /\.(mp3|ogg|wav|m4a|mp4|webm)(\?|$)/i, RAW = 'raw.githubusercontent.com';
let ready = null;   // the check of the stamp that is under way: files wait for it
const flying = new Map();   // files on their way, so nothing is downloaded twice

self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

const stampOf = r => r.headers.get('last-modified') || r.headers.get('etag') || '';
async function check(res) {   // the page has just come from the site: is it from the same publish as the kept files?
  const s = stampOf(res); if (!s) { await caches.delete(NAME); return; }
  let c = await caches.open(NAME); const was = await c.match(STAMP);
  if (!was || await was.text() !== s) { await caches.delete(NAME); c = await caches.open(NAME); await c.put(STAMP, new Response(s)); used().catch(() => {}); }
}
async function used() {   // remember which games were played last, and let the oldest go
  const l = await caches.open(LIST), k = new URL('/speed-list', location.origin).href, old = await l.match(k), m = old ? await old.json() : {};
  m[NAME] = Date.now(); const names = Object.keys(m).sort((a, b) => m[b] - m[a]);
  for (const n of names.slice(KEEP)) { delete m[n]; await caches.delete(n); }
  await l.put(k, new Response(JSON.stringify(m)));
}
async function page(r) {
  let done; ready = new Promise(f => done = f);
  try { const res = await fetch(r, { cache: 'no-cache' }); if (res.ok) { await check(res); const c = await caches.open(NAME); c.put(r.url.split('?')[0], res.clone()).catch(() => {}); } return res; }
  catch (e) { const c = await caches.open(NAME), k = await c.match(r.url.split('?')[0]); if (k) return k; throw e; }
  finally { done(); }
}
// A second lock on the same door: some time after the game has started, its kept code is compared with the site, quietly. If one file is
// different although the stamp was the same, nothing that was kept is trusted, and the next visit downloads it all fresh.
const tag = r => (r.headers.get('etag') || '').replace(/^W\//, '');
async function recheck() {
  await new Promise(f => setTimeout(f, 20000)); const c = await caches.open(NAME);
  const code = (await c.keys()).filter(k => k.url.startsWith(location.origin) && k.url !== STAMP && /\.(m?js|css|json|html)(\?|$)/i.test(k.url)).slice(0, 60);
  for (const k of code) {
    const old = await c.match(k), now = await fetch(k.url, { cache: 'no-cache', priority: 'low' }).catch(() => null); if (!now) return;
    const same = now.ok ? !tag(old) || !tag(now) || tag(old) === tag(now) : now.status !== 404; now.body?.cancel().catch(() => {});
    if (!same) { await caches.delete(NAME); return; }
  }
}
const fits = r => r.ok && r.status === 200 && (r.type === 'basic' || r.type === 'cors') && +(r.headers.get('content-length') || 0) < BIG;
async function file(r) {
  if (ready) await ready;
  const c = await caches.open(NAME), k = await c.match(r.url, { ignoreVary: true }); if (k) return k;
  // not kept yet: ask the site, never an older copy the browser may still have
  let p = flying.get(r.url); const mine = !p; if (mine) flying.set(r.url, p = fetch(r, { cache: 'no-cache' }));
  try {
    const res = await p, out = res.clone();
    if (mine && fits(res)) (async () => { if (await c.match(STAMP)) await c.put(r.url, res.clone()); })().catch(() => {}).finally(() => flying.delete(r.url)); else if (mine) flying.delete(r.url);
    return out;
  } catch (e) { flying.delete(r.url); throw e; }
}
self.addEventListener('fetch', e => {
  const r = e.request; if (r.method !== 'GET' || r.headers.has('range')) return;
  const u = new URL(r.url); if (u.origin !== location.origin && u.hostname !== RAW) return;
  if (r.mode === 'navigate') { e.waitUntil(recheck().catch(() => {})); return e.respondWith(page(r)); }
  if (r.cache === 'no-store' || r.cache === 'reload' || r.cache === 'no-cache' || (u.origin !== location.origin && r.mode !== 'cors')) return;
  if (/games\.json$/.test(u.pathname)) return;   // the library's own list is always read fresh
  e.respondWith(file(r));
});
self.addEventListener('message', e => {   // first visit: the page says what it loaded, and it is kept, once the site confirms each file is the newest
  const w = e.data && e.data.keep; if (!Array.isArray(w)) return;
  e.waitUntil((async () => {
    const c = await caches.open(NAME), p = await fetch(registration.scope, { cache: 'no-cache' }).catch(() => null); if (!p || !p.ok) return;
    if (!await c.match(STAMP)) { const s = stampOf(p); if (!s) return; await c.put(STAMP, new Response(s)); await c.put(registration.scope, p.clone()); await used(); }
    for (const x of w) { const u = new URL(x); if (MEDIA.test(x) || (u.origin !== location.origin && u.hostname !== RAW) || /games\.json$/.test(u.pathname) || await c.match(x, { ignoreVary: true })) continue;
      try { const res = await fetch(x, { cache: 'no-cache' }); if (fits(res)) await c.put(x, res); } catch (err) { /* it will be kept next time */ } }
  })());
});
