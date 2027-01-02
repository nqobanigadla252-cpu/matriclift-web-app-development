/* MatricLift service worker — static asset caching + offline shell.
   API calls and auth are never cached (private learner data). */
const VERSION = 'matriclift-v2'
const STATIC_CACHE = `${VERSION}-static`
const PAGE_CACHE = `${VERSION}-pages`
const OFFLINE_CACHE = 'matriclift-offline'
const PRECACHE = ['/', '/manifest.webmanifest', '/icon.svg', '/icon-192.png', '/icon-512.png']

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(STATIC_CACHE).then((cache) => cache.addAll(PRECACHE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((key) => !key.startsWith(VERSION)).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin) return
  // Material files saved for offline: serve from the offline cache if present.
  if (url.pathname.startsWith('/api/materials/')) {
    event.respondWith(
      caches.open(OFFLINE_CACHE).then(async (cache) => (await cache.match(request, { ignoreSearch: true })) || fetch(request)),
    )
    return
  }
  // Never touch API/auth/data — always live network.
  if (url.pathname.startsWith('/api/')) return

  // Static build assets + icons: cache-first (immutable content hashes).
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/icon') || url.pathname === '/manifest.webmanifest' || url.pathname === '/sw.js') {
    event.respondWith(
      caches.match(request).then((hit) => hit || fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy))
        }
        return response
      })),
    )
    return
  }

  // Page navigations: network-first, fall back to the cached shell when offline.
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(PAGE_CACHE).then((cache) => cache.put(request, copy))
        }
        return response
      }).catch(() => caches.match(request).then((hit) => hit || caches.match('/'))),
    )
    return
  }

  // Other same-origin assets: stale-while-revalidate.
  event.respondWith(
    caches.match(request).then((hit) => {
      const live = fetch(request).then((response) => {
        if (response.ok) {
          const copy = response.clone()
          caches.open(STATIC_CACHE).then((cache) => cache.put(request, copy))
        }
        return response
      }).catch(() => hit)
      return hit || live
    }),
  )
})
