/// <reference types="@sveltejs/kit" />
/// <reference no-default-lib="true"/>
/// <reference lib="esnext" />
/// <reference lib="webworker" />

import { build, files, version } from '$service-worker';

const sw = self as unknown as ServiceWorkerGlobalScope;
const CACHE = `anuvrtti-${version}`;
// Not versioned: what a reader saved must survive the next deploy, and this
// site deploys on every push. (It was versioned once; activate merges those.)
const OFFLINE_CACHE = 'anuvrtti-offline';
const isOfflineCache = (k: string) => k === OFFLINE_CACHE || k.startsWith('anuvrtti-offline-');

// Precached on install: the app shell only. `files` is everything under
// /static — 8,000+ files once the per-sūtra commentary is counted — and
// eagerly downloading all of it the moment anyone opens the site is exactly
// the storage-wasting behaviour this file must NOT have. Everything else is
// cached lazily, as it's actually requested, by the fetch handler below.
const ASSETS = [...build];

/*
  The curated "read on a flight" bundle: what a reader needs offline, not
  the whole reference library. Kāśikā, Vāsu, Bālabodhini, the per-sūtra
  commentary tree — megabytes of deep-reference material most sessions never
  open — stay lazy, picked up opportunistically only for pages actually
  visited. This list is deliberately short.
*/
const CORE_PATTERNS = [
  /^\/data\/readings\.json$/,
  /^\/data\/usage\.json$/,
  /^\/data\/quiz-cells\.json$/,
  /^\/data\/vocabulary\.json$/,
  /^\/data\/jargon\.json$/,
  /^\/data\/dhatu-map\.json$/,
  /^\/data\/tin-forms\.json$/,
  /^\/data\/stats\.json$/,
  /^\/wasm\//,
  /^\/manifest\.json$/,
  /^\/icon-/,
];
const CORE_ASSETS = [...build, ...files.filter((f) => CORE_PATTERNS.some((p) => p.test(f)))];

sw.addEventListener('install', (event) => {
  async function addFilesToCache() {
    const cache = await caches.open(CACHE);
    await cache.addAll(ASSETS);
    // Without this, a new deploy sits "waiting" until every open tab on the
    // old worker is closed — not reloaded, closed. A reload re-requests the
    // same old-controlled page, so a reader can refresh all day and still
    // run yesterday's JS. Activate the new worker as soon as it's installed;
    // the next load picks up the new code instead of the one that shipped
    // whatever this deploy just fixed.
    await sw.skipWaiting();
  }
  event.waitUntil(addFilesToCache());
});

sw.addEventListener('activate', (event) => {
  async function deleteOldCaches() {
    for (const key of await caches.keys()) {
      // Only a PREVIOUS version's runtime cache is dropped. The offline copy
      // a reader asked for survives a deploy: stale until they refresh it,
      // but whole — the saved pages and the app code they were served with.
      if (key !== CACHE && !isOfflineCache(key)) await caches.delete(key);
      // a versioned offline cache from before: fold it into the one cache
      else if (key !== OFFLINE_CACHE && isOfflineCache(key)) {
        const from = await caches.open(key);
        const to = await caches.open(OFFLINE_CACHE);
        for (const req of await from.keys()) {
          if (await to.match(req)) continue;
          const res = await from.match(req);
          if (res) await to.put(req, res);
        }
        await caches.delete(key);
      }
    }
    // Take control of tabs already open, the other half of skipWaiting above
    // — without it an already-open tab keeps talking to the OLD worker
    // (which is still alive until its last client drops) even after this
    // one has activated.
    await sw.clients.claim();
  }
  event.waitUntil(deleteOldCaches());
});

/*
  The offline button, from the settings page. Two messages:

    CACHE_CORE    fetch + store CORE_ASSETS, reporting progress as it goes.
    CLEAR_OFFLINE drop the whole bundle — the "stop wasting my storage,
                  I've landed" control.

  Kept in a cache separate from the general runtime cache so "remove offline
  copy" reclaims exactly what it downloaded and nothing the lazy path had
  already cached for other reasons.
*/
/*
  The offline controls. Three messages:

    CACHE_CORE    fetch + store CORE_ASSETS and the reader's page, reporting
                  progress as it goes (Settings, and "save offline" on a
                  graded-reader chapter: the chapters share one data file).
    CACHE_URLS    the same, plus a whole text's own files ({urls, tag}); what
                  the core bundle already holds is not fetched twice.
    UNCACHE_URLS  drop one text's own files ({urls, tag}); the core stays.
    CLEAR_OFFLINE drop the whole bundle — the "stop wasting my storage,
                  I've landed" control.

  Kept in a cache separate from the general runtime cache so "remove offline
  copy" reclaims exactly what it downloaded and nothing the lazy path had
  already cached for other reasons.

  A page needs its HTML and, for a navigation inside the app, its
  `__data.json` (the root layout has a server load); both are stored under
  the bare path and matched ignoring the query, as are the data files, which
  the app requests with a ?v= build stamp.
*/
// The pages every save carries. `/` is where the installed app opens
// (manifest start_url): without it the app would not start offline at all,
// however much else was saved. The list of texts leads to the saved ones.
const SHELL_PAGES = [
  '/', '/__data.json',
  '/reader', '/reader/__data.json',
  '/texts', '/texts/__data.json', '/data/texts/index.json',
];

const isPage = (path: string) => !path.startsWith('/_app/') && !path.startsWith('/data/') && !path.startsWith('/wasm/') && !/\.[a-z0-9]+$/i.test(path);
/** HTML and its data are per request (the root layout reads the session): never taken as held. */
const isPerRequest = (path: string) => isPage(path) || path.endsWith('/__data.json');

// Each file a save stores carries the build that fetched it, and its size.
// A file this build already stored is the same file the server would send
// again, so a save that failed half way resumes where it stopped instead of
// starting over, and a refresh with no deploy between fetches only the pages.
const STAMP = 'x-anuvrtti-build';
const SIZE = 'x-anuvrtti-bytes';
const TRIES = 3;
const pause = (ms: number) => new Promise((r) => setTimeout(r, ms));

/**
 * Fetch one file, trying again on a network error or a server error. 'missing'
 * is a file the server does not have (a 404 will not mend itself); 'down' is
 * a connection that failed every try.
 */
async function fetchFile(url: string): Promise<Response | 'missing' | 'down'> {
  for (let i = 0; i < TRIES; i++) {
    if (i) await pause(1000 * 3 ** (i - 1)); // 1 s, then 3 s
    try {
      const res = await fetch(url, { cache: 'reload' });
      if (res.ok) return res;
      if (res.status < 500) return 'missing';
    } catch { /* the network; try again */ }
  }
  return 'down';
}

/**
 * Fetch each URL and store it — only on success, so a failed refresh never
 * costs the copy already held. A file this build already stored is kept, not
 * fetched again (STAMP, above). Reports progress, then OFFLINE_DONE with the
 * number that failed; the page decides whether that is a failure.
 */
async function cacheAll(urls: string[], tag: string | undefined) {
  const cache = await caches.open(OFFLINE_CACHE);
  // the pages saved before are refreshed too, so that each one's HTML points
  // at this build's code — and the old code can then go
  const pages = (await cache.keys()).map((r) => new URL(r.url).pathname).filter(isPerRequest);
  const all = [...new Set([...urls, ...pages])];
  let done = 0, bytes = 0, failed = 0;
  const gen = generation;
  for (const url of all) {
    if (gen !== generation) { failed += all.length - done; break; }
    try {
      const held = isPerRequest(url) ? undefined : await cache.match(url, { ignoreSearch: true });
      if (held?.headers.get(STAMP) === version) {
        bytes += Number(held.headers.get(SIZE) ?? 0);
      } else {
        const res = await fetchFile(url);
        // with the connection gone the rest would fail too: stop and say so
        // now; what is stored so far stays, and the next save resumes from it
        if (res === 'down') { failed += all.length - done; break; }
        if (res !== 'missing') {
          const body = await res.blob();
          const headers = new Headers(res.headers);
          headers.set(STAMP, version);
          headers.set(SIZE, String(body.size));
          await cache.put(url, new Response(body, { status: res.status, statusText: res.statusText, headers }));
          bytes += body.size;
        } else failed++;
      }
    } catch {
      failed++;
    }
    done++;
    tell({ type: 'OFFLINE_PROGRESS', tag, done, total: all.length, bytes });
  }
  // app code from an older build, now referenced by no saved page
  if (!failed) {
    const current = new Set(build);
    for (const req of await cache.keys()) {
      const path = new URL(req.url).pathname;
      if (path.startsWith('/_app/') && !current.has(path)) await cache.delete(req);
    }
  }
  await cache.delete('/__offline-core-version'); // the marker an earlier save kept; STAMP replaces it
  tell({ type: 'OFFLINE_DONE', tag, done, total: all.length, bytes, failed });
}

/*
  One download at a time, and one per tag. The page gives up on a download
  that falls silent, and a reader who presses "save" again, or reloads, asks
  for the same thing twice: a second download beside the first would fetch
  every file again. So a request for a tag already queued or running joins
  it, and the rest wait their turn — which also means two texts saved at once
  fetch the core they share once. Progress goes to every open window: the
  page that asked may have been reloaded since, and each listens by tag.
*/
const jobs = new Map<string, Promise<void>>();
// "remove" pressed during a download stops it, rather than lose to it
let generation = 0;
let queue: Promise<void> = Promise.resolve();
async function tell(message: object) {
  for (const c of await sw.clients.matchAll({ type: 'window', includeUncontrolled: true })) c.postMessage(message);
}
function enqueue(tag: string | undefined, urls: string[]): Promise<void> {
  const key = tag ?? '';
  const running = jobs.get(key);
  if (running) return running;
  // a page waiting its turn hears a word now and then, or it gives up as stalled
  const waiting = setInterval(() => tell({ type: 'OFFLINE_QUEUED', tag }), 10_000);
  const job = queue.then(() => { clearInterval(waiting); return cacheAll(urls, tag); });
  queue = job.catch(() => undefined);
  jobs.set(key, job);
  job.finally(() => { clearInterval(waiting); jobs.delete(key); }).catch(() => undefined);
  return job;
}

sw.addEventListener('message', (event) => {
  const data = event.data as { type?: string; urls?: string[]; tag?: string } | undefined;
  const client = event.source as Client | null;

  if (data?.type === 'CACHE_CORE') {
    event.waitUntil(enqueue(data.tag, [...CORE_ASSETS, ...SHELL_PAGES]));
  } else if (data?.type === 'CACHE_URLS') {
    event.waitUntil(enqueue(data.tag, [...(data.urls ?? []), ...CORE_ASSETS, ...SHELL_PAGES]));
  } else if (data?.type === 'UNCACHE_URLS') {
    event.waitUntil(
      (async () => {
        const cache = await caches.open(OFFLINE_CACHE);
        for (const u of data.urls ?? []) await cache.delete(u, { ignoreSearch: true });
        client?.postMessage({ type: 'OFFLINE_UNCACHED', tag: data.tag });
      })()
    );
  } else if (data?.type === 'CLEAR_OFFLINE') {
    event.waitUntil(
      (async () => {
        generation++;
        for (const k of await caches.keys()) if (isOfflineCache(k)) await caches.delete(k);
        client?.postMessage({ type: 'OFFLINE_CLEARED' });
      })()
    );
  }
});

/*
  A page and its data come from the network first, so a reader online sees
  this deploy's text. But "online" is not one state: on a captive portal, a
  plane's Wi-Fi before it is paid for, or a dead uplink, a request neither
  succeeds nor fails — it hangs, and a page that waits on it never opens,
  saved or not. So where a saved copy exists, the network has NET_WAIT_MS to
  begin answering; after that the copy is served, and the request goes on in
  the background to refresh the runtime cache if it ever lands. A portal's
  redirect to its own sign-in page, or a server error, also yields to the
  copy. Where nothing is saved, the page waits on the network as before.
*/
const NET_WAIT_MS = 4000;
// After one request has waited out NET_WAIT_MS, the next ones would each wait
// as long in turn, and a page makes a dozen: for a while the saved copy is
// served at once, and the network only refreshes it behind.
const DISTRUST_MS = 30_000;
let stalledAt = 0;

sw.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;
  const url = new URL(event.request.url);
  // Other origins (the webfonts) are the browser's own business.
  if (url.origin !== self.location.origin) return;

  async function respond() {
    const cache = await caches.open(CACHE);

    // Content data (/data/*.json) is authored and rebuilt frequently, so it must
    // NOT be served cache-first — that pins stale counts/content until the SW
    // version bumps. Use network-first: fetch fresh, fall back to cache offline.
    const isData = url.pathname.startsWith('/data/');

    // Cache-first for immutable ASSETS (app shell, fonts, icons) — but not data.
    if (!isData && ASSETS.includes(url.pathname)) {
      const cachedResponse = await cache.match(event.request);
      if (cachedResponse) return cachedResponse;
    }

    // The copy to fall back on: the saved bundle first (it was fetched
    // deliberately, not just in passing), then the lazy runtime cache.
    const offlineCache = await caches.open(OFFLINE_CACHE);
    const held =
      (await offlineCache.match(event.request)) ??
      (await offlineCache.match(url.pathname, { ignoreSearch: true })) ??
      (await cache.match(event.request)) ??
      (await cache.match(event.request, { ignoreSearch: true }));

    const network = fetch(event.request).then((response) => {
      // Cache successful same-origin responses (refreshes the data copy too, so
      // it's available offline next time).
      if (response.status === 200 && !response.redirected) cache.put(event.request, response.clone());
      return response;
    });
    if (!held) return network;
    event.waitUntil(network.catch(() => undefined));

    if (Date.now() - stalledAt < DISTRUST_MS) return held;
    let timer: ReturnType<typeof setTimeout> | undefined;
    const late = new Promise<'late'>((r) => (timer = setTimeout(() => r('late'), NET_WAIT_MS)));
    const response = await Promise.race([network.catch(() => null), late]);
    clearTimeout(timer);
    if (response === 'late') { stalledAt = Date.now(); return held; }
    if (!response) return held;
    const portal = response.redirected && new URL(response.url).origin !== self.location.origin;
    if (portal || response.status >= 500) return held;
    return response;
  }

  event.respondWith(respond());
});
