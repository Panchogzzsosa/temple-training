const cacheName = 'temple-shell-v10';
const shell = ['./', './index.html', './style.css', './icon.png', './temple.webmanifest',
  './src/app.mjs', './src/program.mjs', './src/profile.mjs', './src/store.mjs', './src/wellness.mjs',
  './src/photos.mjs', './src/nutrition.mjs', './src/training.mjs', './src/routine.mjs'];

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache => cache.addAll(shell)));
});
self.addEventListener('activate', event => {
  event.waitUntil(caches.keys().then(keys => Promise.all(
    keys.filter(key => key.startsWith('temple-shell-') && key !== cacheName).map(key => caches.delete(key))
  )).then(() => self.clients.claim()));
});
self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  url.hash = '';
  if (request.method !== 'GET' || !shell.some(path => new URL(path, self.registration.scope).href === url.href)) return;
  event.respondWith(caches.open(cacheName).then(cache => cache.match(url.href)).then(response => response || fetch(request)));
});
