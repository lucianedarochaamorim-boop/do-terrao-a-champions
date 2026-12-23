'use strict';
const CACHE = 'terrao-pwa-v1.13-1';
const BASE = self.registration.scope;
const SHELL = ['index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'privacidade.html'].map(p => new URL(p, BASE).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(url => new Request(url, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('terrao-pwa-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(BASE)) return;
  if (req.mode === 'navigate') {
    event.respondWith(fetch(req).then(async response => {
      const path = new URL(req.url).pathname;
      if (response.ok && (path === new URL(BASE).pathname || path === new URL('index.html', BASE).pathname)) {
        const cache = await caches.open(CACHE);
        await cache.put(SHELL[0], response.clone());
      }
      return response;
    }).catch(async () => {
      const path = new URL(req.url).pathname;
      const target = path === new URL(BASE).pathname ? SHELL[0] : req;
      return (await caches.match(target)) || Response.error();
    }));
  } else if (SHELL.includes(req.url)) {
    event.respondWith(caches.match(req).then(cached => cached || fetch(req)));
  }
});
