// Service worker do Bora Treinar: deixa o app instalável, abre rápido e recebe as notificações do chefão.
const CACHE = 'bora-v11';
const BASE = ['./', 'index.html', 'js/app.js', 'js/jogo.js', 'js/chefoes.js', 'js/firebase-config.js', 'js/conteudo.js', 'js/bio.js', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/badge-96.png'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).then(() => self.skipWaiting())); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
// Rede primeiro (para pegar sempre a versão nova); sem internet, usa a cópia guardada.
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(k => k.put(e.request, c)); return r; })
    .catch(() => caches.match(e.request).then(r => r || caches.match('index.html'))));
});
self.addEventListener('push', e => {
  let d = {}; try { d = e.data.json(); } catch (_) { d = { titulo: 'Bora Treinar', texto: e.data ? e.data.text() : '' }; }
  e.waitUntil(self.registration.showNotification(d.titulo || 'Bora Treinar', {
    body: d.texto || '', icon: 'icons/icon-192.png', badge: 'icons/badge-96.png', tag: d.tag || 'chefao', renotify: true,
    vibrate: [90, 40, 60], data: { url: d.url || './#registrar' }
  }));
});
self.addEventListener('notificationclick', e => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || './', self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(cs => {
    for (const c of cs) if (c.url.startsWith(self.registration.scope)) { c.navigate(url); return c.focus(); }
    return self.clients.openWindow(url);
  }));
});
