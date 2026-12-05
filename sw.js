/**
 * ExamResizer Pro - Progressive Web App Service Worker
 * Module: sw.js
 * Architecture: Network-First Caching with Offline Fallback
 */

const CACHE_NAME = 'examresizer-core-v3';
const ASSETS_TO_CACHE = [
  '/',
  '/index.html',
  '/manifest.json',
  '/about.html',
  '/contact.html',
  '/privacy-policy.html',
  '/terms.html',
  '/terms-and-conditions.html',
  '/disclaimer.html',
  '/favicon.png',
  '/favicon-192.png',
  '/apple-touch-icon.png',
  '/og-image.png',
  '/js/app.js',
  '/js/iq-arena.js',
  '/js/resizer.js',
  '/js/pdf-suite.js',
  '/js/pyq-hub.js',
  '/js/job-alerts.js',
  '/js/mock-test.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(ASSETS_TO_CACHE);
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys.map((key) => {
          if (key !== CACHE_NAME) {
            return caches.delete(key);
          }
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const requestUrl = new URL(event.request.url);
  if (event.request.method !== 'GET' || requestUrl.origin !== self.location.origin) return;
  if (requestUrl.pathname === '/data/live_job_alerts.json') {
    event.respondWith(fetch(event.request, { cache: 'no-store' }));
    return;
  }
  const cacheKey = new Request(`${requestUrl.origin}${requestUrl.pathname}`);

  event.respondWith((async () => {
    const cache = await caches.open(CACHE_NAME);
    try {
      const networkResponse = await fetch(event.request);
      if (networkResponse.ok && networkResponse.type === 'basic') {
        try {
          await cache.put(cacheKey, networkResponse.clone());
        } catch (error) {
          console.warn('Could not update the offline cache for', event.request.url, error);
        }
      }
      return networkResponse;
    } catch (error) {
      const cachedResponse = await cache.match(cacheKey);
      if (cachedResponse) return cachedResponse;
      throw error;
    }
  })());
});
