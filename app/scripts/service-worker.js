/* global self, caches, version, files */
const scope = self.registration.scope
const cachePrefix = `oeb-precache:${scope}:`
const cacheName = cachePrefix + version
const entry = new URL('index.html', scope).href
const assetRoot = new URL('assets/', scope).href
const precached = new Set(files.map((file) => new URL(file, scope).href))

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName)
    await cache.addAll([...precached].map((url) => new Request(url, { cache: 'reload' })))
  })())
})

self.addEventListener('message', (event) => {
  if (event.data === 'OEB_ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting())
})

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    // Keep the preceding build available for tabs that still have it open.
    const olderCaches = (await caches.keys()).filter(
      (key) => key.startsWith(cachePrefix) && key !== cacheName,
    )
    await Promise.all(olderCaches.slice(0, -1).map((key) => caches.delete(key)))
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  url.search = ''
  if (request.mode === 'navigate' && (url.href === scope || url.href === entry)) {
    event.respondWith(caches.open(cacheName).then(async (cache) =>
      await cache.match(entry) ?? fetch(request),
    ))
  } else if (precached.has(url.href) || url.href.startsWith(assetRoot)) {
    event.respondWith((async () => {
      const current = await caches.open(cacheName)
      const cached = await current.match(url.href)
      if (cached) return cached
      if (url.href.startsWith(assetRoot)) {
        const older = (await caches.keys()).filter((key) => key.startsWith(cachePrefix) && key !== cacheName)
        for (const key of older.reverse()) {
          const match = await (await caches.open(key)).match(url.href)
          if (match) return match
        }
      }
      return fetch(request)
    })())
  }
})
