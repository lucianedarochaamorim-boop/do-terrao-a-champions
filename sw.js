'use strict';
const CACHE = 'terrao-pwa-v1.17-1';
const BASE = self.registration.scope;
const SHELL = ['index.html', 'manifest.json', 'icon-192.png', 'icon-512.png', 'privacidade.html', 'estadio-tema.mp3'].map(p => new URL(p, BASE).href);
self.addEventListener('install', event => {
  event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(SHELL.map(url => new Request(url, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k.startsWith('terrao-pwa-') && k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET' || !req.url.startsWith(BASE)) return;
  if (req.url === new URL('estadio-tema.mp3', BASE).href && req.headers.has('range')) {
    event.respondWith((async () => {
      const cached = await caches.match(req.url);
      if (!cached) return fetch(req);
      const bytes = await cached.arrayBuffer();
      const match = /^bytes=(\d*)-(\d*)$/.exec(req.headers.get('range'));
      if (!match || (!match[1] && !match[2])) return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */'+bytes.byteLength}});
      const start = match[1] ? Number(match[1]) : Math.max(0, bytes.byteLength-Number(match[2]));
      const end = match[1] && match[2] ? Math.min(Number(match[2]), bytes.byteLength-1) : bytes.byteLength-1;
      if (start>end || start>=bytes.byteLength) return new Response(null, {status: 416, headers: {'Content-Range': 'bytes */'+bytes.byteLength}});
      return new Response(bytes.slice(start,end+1), {status:206, headers:{'Content-Type':'audio/mpeg','Accept-Ranges':'bytes','Content-Length':String(end-start+1),'Content-Range': 'bytes '+start+'-'+end+'/'+bytes.byteLength}});
    })());
    return;
  }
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
