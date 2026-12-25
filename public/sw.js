// Offline support for the whole arcade. The build (sw-precache.ts) replaces the two values below:
// VERSION becomes a hash of the published files, so every deploy starts a fresh cache.
const VERSION = 'dev';
const PRECACHE = [];

// GitHub Pages serves every project from the same origin, so other sites' caches show up here too.
const CACHE_PREFIX = 'crowd-runner-';
const CACHE_NAME = CACHE_PREFIX + VERSION;

// No skipWaiting(): an open tab keeps the cached files of its own version until it is closed.
self.addEventListener('install', (event) => {
  // 'no-cache' asks the server again: GitHub Pages lets the browser reuse a page for 10 minutes, and an old
  // page next to the new files would ask, offline, for bundles that are not in this cache.
  const files = ['./', ...PRECACHE].map((url) => new Request(url, { cache: 'no-cache' }));
  event.waitUntil(caches.open(CACHE_NAME).then((cache) => cache.addAll(files)));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(
        keys.filter((key) => key.startsWith(CACHE_PREFIX) && key !== CACHE_NAME).map((key) => caches.delete(key)),
      ))
      .then(() => self.clients.claim()),
  );
});

/** Browsers ask for media in ranges, but the cache only stores whole files: cut the slice here. */
async function sliceResponse(response, range) {
  const match = /^bytes=(\d*)-(\d*)$/.exec(range);
  if (!match || (!match[1] && !match[2])) return response;
  const body = await response.arrayBuffer();
  const size = body.byteLength;
  const start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
  const end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
  if (start > end) {
    return new Response(null, { status: 416, headers: { 'Content-Range': `bytes */${size}` } });
  }
  return new Response(body.slice(start, end + 1), {
    status: 206,
    headers: {
      'Content-Type': response.headers.get('Content-Type') || 'application/octet-stream',
      'Content-Length': String(end - start + 1),
      'Content-Range': `bytes ${start}-${end}/${size}`,
      'Accept-Ranges': 'bytes',
    },
  });
}

/** Network first, so a new deploy is picked up at once; the cached page is only for offline. */
async function pageResponse(request) {
  try {
    return await fetch(request);
  } catch (error) {
    const cached = await caches.match('./', { cacheName: CACHE_NAME });
    if (cached) return cached;
    throw error;
  }
}

/** Cache first. A ranged request downloads the whole file once, so it can be replayed offline. */
async function assetResponse(request) {
  const range = request.headers.get('range');
  const cache = await caches.open(CACHE_NAME);
  let response = await cache.match(request.url);
  if (!response) {
    response = await fetch(range ? request.url : request);
    if (response.status === 200 && response.type === 'basic') await cache.put(request.url, response.clone());
  }
  return range && response.status === 200 ? sliceResponse(response, range) : response;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET' || !request.url.startsWith(self.location.origin)) return;
  if (request.mode === 'navigate') event.respondWith(pageResponse(request));
  // Published files never carry a query; the multiplayer relay polls the same origin with one.
  else if (!request.url.includes('?')) event.respondWith(assetResponse(request));
});
