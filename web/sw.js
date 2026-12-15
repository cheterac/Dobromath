self.addEventListener('install', (e) =>
  e.waitUntil(
    caches
      .open(name)
      .then((c) => c.addAll(files))
      .then(() => self.skipWaiting()),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys
            .filter((k) => k.startsWith('dobromath-') && k !== name)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
)
self.addEventListener('fetch', (e) => {
  if (
    e.request.method !== 'GET' ||
    new URL(e.request.url).origin !== location.origin
  )
    return
  const path =
    e.request.mode === 'navigate'
      ? new URL('index.html', self.registration.scope).href
      : e.request
  e.respondWith(
    caches
      .open(name)
      .then(async (c) => (await c.match(path)) || fetch(e.request)),
  )
})
