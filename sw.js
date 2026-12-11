// Remain offline support: cache the app shell, then cache Bible books as they are read.
const CACHE = 'remain-v65';
const SHELL = ['./', 'index.html', 'css/app.css', 'js/app.js', 'js/bible.js', 'js/heroes.js', 'js/nudges.js', 'js/motifs.js', 'js/gamearts.js', 'js/hunt.js', 'js/huntbooks.js', 'js/huntbooks2.js', 'js/huntinfo.js', 'js/wheel.js', 'js/music.js', 'js/map.js', 'js/questions.js', 'js/questions2.js', 'js/questions3.js', 'js/questions3b.js', 'js/questions3c.js', 'js/questions3d.js', 'js/cloud.js', 'js/journey.js','js/ridge.js', 'js/journey-man.js', 'js/journey-msgs.js', 'img/mountain.jpg', 'data/plan.json', 'data/roots.json', 'data/principles.json', 'data/library.json', 'data/lib-images.json', 'manifest.webmanifest', 'icons/icon-192.png', 'img/signin.jpg', 'img/logo-r.png'];
self.addEventListener('install', (e) => { e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting())); });
self.addEventListener('activate', (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (url.origin === location.origin) {
    e.respondWith(caches.match(e.request).then((hit) => {
      const net = fetch(e.request, url.pathname.includes('/bible/') ? {} : { cache: 'no-cache' }).then((res) => { if (res.ok) { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); } return res; }).catch(() => hit);
      return url.pathname.includes('/bible/') || url.pathname.includes('/img/') ? (hit || net) : (net || hit);
    }));
  } else if (url.hostname.includes('fonts.g') || url.pathname.startsWith('/firebasejs/')) {
    e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(e.request, copy)); return res; })));
  }
});

// Phone notifications: reminders and invites sent by the Remain scheduler through Firebase Cloud Messaging.
self.addEventListener('push', (e) => {
  let p = {}; try { p = e.data ? e.data.json() : {}; } catch (err) { p = { data: { title: 'Remain', body: e.data ? e.data.text() : '' } }; }
  const d = p.data || {}, n = p.notification || {};
  const title = n.title || d.title || 'Remain';
  e.waitUntil(self.registration.showNotification(title, { body: n.body || d.body || '', icon: 'icons/icon-192.png', badge: 'icons/icon-192.png', tag: d.tag || undefined, data: { url: d.url || './#home' } }));
});
self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL((e.notification.data && e.notification.data.url) || './#home', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    for (const c of list) { if (c.url.startsWith(self.registration.scope)) { c.navigate(url); return c.focus(); } }
    return self.clients.openWindow(url);
  }));
});
