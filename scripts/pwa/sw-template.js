// @ts-check

/**
 * GitMastery's service worker: makes the installed game start and play without a connection.
 *
 * This is a template. `npm run build` runs scripts/build-service-worker.mjs after `next build`,
 * which inlines ./sw-runtime.js in place of the import below, fills the three `@inject` values for
 * this build and writes the result to out/sw.js as a classic script. Nothing else is rewritten, so
 * the code here is the code the browser runs.
 *
 * What it does with each request (classifyRequest in sw-runtime.js decides which is which):
 *
 * - Navigations: network first, so an online player always gets the latest deploy. If the network
 *   fails, or says nothing for NETWORK_TIMEOUT_MS (train Wi-Fi), the precached copy of that page is
 *   served; a path the site does not have gets the precached 404 page.
 * - RSC payloads (`?_rsc=…`): the same, falling back to the precached `.txt` with the query string
 *   ignored. That is what keeps <Link> navigation working offline instead of degrading to full loads.
 * - Byte ranges of a page (Next's <Link> prefetch reads a page's first bytes for its build id): the
 *   same again, falling back to a slice of the precached page.
 * - `/_next/static/*`: cache first. Those files are content-hashed and never change under one name.
 * - Everything else on this origin: stale-while-revalidate.
 * - Other origins and non-GET requests are not touched at all (see classifyRequest for why).
 *
 * Updates: a new deploy produces a new CACHE_VERSION, so the browser sees a changed sw.js, installs
 * it next to the running one and lets it wait. The page shows "update available"; its reload button
 * posts SKIP_WAITING, the new worker activates, deletes the old caches and takes over, and the page
 * reloads once on `controllerchange` (src/lib/pwa/serviceWorkerClient.ts).
 */

import {
    NETWORK_TIMEOUT_MS,
    cacheName,
    classifyRequest,
    isCacheableResponse,
    isOwnCache,
    notFoundResponse,
    pageKeyFor,
    partialResponse,
    withTimeout,
    withoutRedirect,
} from "./sw-runtime.js";

/** Content hash of everything precached; it changes whenever any precached file does. */
const CACHE_VERSION = /* @inject CACHE_VERSION */ "development";
/** The deployment's basePath, already normalised (`""` or `/<repo>`). */
const BASE_PATH = /* @inject BASE_PATH */ "";
/** Every URL fetched on install. Generated from out/ by scripts/pwa/precache.js. */
/** @type {readonly string[]} */
const PRECACHE_URLS = /* @inject PRECACHE_URLS */ [];

const CACHE_NAME = cacheName(BASE_PATH, CACHE_VERSION);
const PRECACHED = new Set(PRECACHE_URLS);
const STATIC_PREFIX = `${BASE_PATH}/_next/static/`;
const NOT_FOUND_PAGE = `${BASE_PATH}/404.html`;

/**
 * The slice of ServiceWorkerGlobalScope this worker uses.
 *
 * The app's tsconfig compiles against the DOM library, and the "webworker" library cannot be added
 * next to it (the two declare the same globals differently). So instead of an unchecked file, the
 * worker states exactly what it relies on, and everything else stays type-checked.
 *
 * @typedef {object} ExtendableEventLike
 * @property {(promise: Promise<unknown>) => void} waitUntil
 *
 * @typedef {ExtendableEventLike & {
 *     readonly request: Request;
 *     readonly preloadResponse: Promise<Response | undefined>;
 *     respondWith(response: Promise<Response>): void;
 * }} FetchEventLike
 *
 * @typedef {ExtendableEventLike & { readonly data: unknown }} MessageEventLike
 *
 * @typedef {object} WorkerScope
 * @property {{ readonly href: string; readonly origin: string }} location
 * @property {{ readonly navigationPreload?: { enable(): Promise<void> } }} registration
 * @property {{ claim(): Promise<void> }} clients
 * @property {() => Promise<void>} skipWaiting
 * @property {((type: "install" | "activate", listener: (event: ExtendableEventLike) => void) => void) &
 *     ((type: "fetch", listener: (event: FetchEventLike) => void) => void) &
 *     ((type: "message", listener: (event: MessageEventLike) => void) => void)} addEventListener
 */

const sw = /** @type {WorkerScope} */ (/** @type {unknown} */ (self));

/** @param {string} path */
const absolute = path => new URL(path, sw.location.href).href;

// ── Install: download the whole game ──────────────────────────────────────────────────────────
// All or nothing: if one file fails, install fails and the browser tries again on a later visit.
// A worker that activated with half a cache would promise "offline" and then break on the train.
// It does not skipWaiting on its own: an update waits until the player chooses to reload.
sw.addEventListener("install", event => {
    event.waitUntil(precache());
});

async function precache() {
    const cache = await caches.open(CACHE_NAME);
    const previous = await previousCaches();
    await Promise.all(PRECACHE_URLS.map(url => precacheOne(cache, previous, url)));
}

/** Caches left by earlier versions of this deployment; still intact until the new one activates. */
async function previousCaches() {
    const names = await caches.keys();
    return Promise.all(
        names.filter(name => name !== CACHE_NAME && isOwnCache(name, BASE_PATH)).map(name => caches.open(name)),
    );
}

/**
 * @param {Cache} cache
 * @param {readonly Cache[]} previous
 * @param {string} url
 */
async function precacheOne(cache, previous, url) {
    const key = absolute(url);
    // A retried install of the same version keeps what it already has.
    if (await cache.match(key)) return;

    const immutable = url.startsWith(STATIC_PREFIX);
    if (immutable) {
        // A content-hashed file from the last version is byte-identical: copy it instead of
        // downloading it again. Most deploys change a handful of chunks, not the whole game.
        for (const old of previous) {
            const hit = await old.match(key);
            if (hit) return cache.put(key, hit);
        }
    }

    // Pages and payloads keep their URL across deploys, so they must bypass the HTTP cache: a page
    // from the previous deploy would point at chunks this version does not have.
    const response = await fetch(
        new Request(key, { cache: immutable ? "default" : "reload", credentials: "same-origin" }),
    );
    if (!isCacheableResponse(response)) {
        throw new Error(`Precaching ${url} failed with HTTP ${response.status}`);
    }
    await cache.put(key, withoutRedirect(response));
}

// ── Activate: take over and clean up ──────────────────────────────────────────────────────────
sw.addEventListener("activate", event => {
    event.waitUntil(activate());
});

async function activate() {
    const names = await caches.keys();
    await Promise.all(
        names.filter(name => name !== CACHE_NAME && isOwnCache(name, BASE_PATH)).map(name => caches.delete(name)),
    );
    // Lets the page request start while the worker boots, so network-first costs no extra latency.
    if (sw.registration.navigationPreload) {
        await sw.registration.navigationPreload.enable();
    }
    // Control the pages that are already open, so the very first visit is offline-ready without a
    // reload. On an update this happens only after the player asked for it (SKIP_WAITING).
    await sw.clients.claim();
}

// ── Messages from the page ────────────────────────────────────────────────────────────────────
sw.addEventListener("message", event => {
    const { data } = event;
    if (typeof data === "object" && data !== null && "type" in data && data.type === "SKIP_WAITING") {
        event.waitUntil(sw.skipWaiting());
    }
});

// ── Fetch ─────────────────────────────────────────────────────────────────────────────────────
sw.addEventListener("fetch", event => {
    const { request } = event;
    const kind = classifyRequest(request, { origin: sw.location.origin, basePath: BASE_PATH, precached: PRECACHED });

    switch (kind) {
        case "navigate":
            event.respondWith(navigate(event));
            return;
        case "rsc":
            event.respondWith(rscPayload(request));
            return;
        case "static":
            event.respondWith(cacheFirst(event));
            return;
        case "page-range":
            event.respondWith(pageRange(request));
            return;
        case "range":
            event.respondWith(byteRange(request));
            return;
        case "asset":
            event.respondWith(staleWhileRevalidate(event));
            return;
        case "none":
            // Not ours: no respondWith, so the browser fetches it as if there were no worker.
            return;
    }
});

/**
 * The network's answer when it arrives within NETWORK_TIMEOUT_MS, otherwise the precached one from
 * `fallback`. With no precached answer either, the network's own answer or error stands after all.
 *
 * @param {Promise<Response>} network
 * @param {() => Promise<Response | undefined>} fallback
 * @returns {Promise<Response>}
 */
async function networkFirst(network, fallback) {
    try {
        const response = await withTimeout(network, NETWORK_TIMEOUT_MS);
        // A 404 from the host is the real answer for an unknown path. A 5xx is the host having a bad
        // minute, and the precached copy is the better answer to that.
        if (response.status < 500) return response;
    } catch {
        // Offline, or no answer in time: the precached copy.
    }
    return (await fallback()) ?? network;
}

/** @param {FetchEventLike} event */
function navigate(event) {
    return networkFirst(pageFromNetwork(event), () => precachedPage(new URL(event.request.url).pathname));
}

/**
 * The navigation's network answer: the preloaded response when navigation preload is on, otherwise a
 * fetch. The preload promise is always awaited, so the browser never cancels it with a warning.
 *
 * @param {FetchEventLike} event
 * @returns {Promise<Response>}
 */
async function pageFromNetwork(event) {
    const preloaded = await event.preloadResponse;
    return preloaded ?? fetch(event.request);
}

/**
 * @param {string} pathname
 * @returns {Promise<Response | undefined>}
 */
async function precachedPage(pathname) {
    const cache = await caches.open(CACHE_NAME);
    const key = pageKeyFor(pathname, BASE_PATH);
    const page = key ? await cache.match(absolute(key)) : undefined;
    if (page) return page;
    const notFound = await cache.match(absolute(NOT_FOUND_PAGE));
    return notFound ? notFoundResponse(notFound) : undefined;
}

/**
 * Network first like a navigation, so an online payload always matches the online page. Offline,
 * the precached payload of the same version as the precached page answers, whatever `_rsc` value
 * the router appended.
 *
 * @param {Request} request
 */
function rscPayload(request) {
    return networkFirst(fetch(request), async () => {
        const cache = await caches.open(CACHE_NAME);
        return cache.match(absolute(new URL(request.url).pathname), { ignoreSearch: true, ignoreVary: true });
    });
}

/**
 * The first bytes of a page, which Next's <Link> prefetch reads to check the page's build id. Network
 * first, so an online prefetch sees the deployed build even while an update is still waiting; offline,
 * a slice of the precached page, whose build id matches the precached payloads it will then load.
 *
 * @param {Request} request
 */
function pageRange(request) {
    return networkFirst(fetch(request), async () => {
        const cache = await caches.open(CACHE_NAME);
        const key = pageKeyFor(new URL(request.url).pathname, BASE_PATH);
        const page = key ? await cache.match(absolute(key)) : undefined;
        return page ? partialResponse(page, request.headers.get("Range") ?? "") : undefined;
    });
}

/** @param {FetchEventLike} event */
async function cacheFirst(event) {
    const { request } = event;
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request.url, { ignoreVary: true });
    if (cached) return cached;

    // Not precached (a newer deploy's chunk requested by a page loaded from the network): keep it, so
    // the page that needed it also works offline next time.
    const response = await fetch(request);
    if (isCacheableResponse(response)) {
        event.waitUntil(cache.put(request.url, response.clone()));
    }
    return response;
}

/** @param {Request} request */
async function byteRange(request) {
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(absolute(new URL(request.url).pathname), { ignoreVary: true });
    if (!cached) return fetch(request);
    return partialResponse(cached, request.headers.get("Range") ?? "");
}

/** @param {FetchEventLike} event */
async function staleWhileRevalidate(event) {
    const { request } = event;
    const cache = await caches.open(CACHE_NAME);
    const cached = await cache.match(request.url, { ignoreVary: true });

    const refresh = fetch(request).then(response => {
        if (isCacheableResponse(response)) {
            event.waitUntil(cache.put(request.url, response.clone()));
        }
        return response;
    });

    if (cached) {
        // Answer now; the refreshed copy is for next time. Offline, the refresh fails quietly.
        event.waitUntil(
            refresh.then(
                () => undefined,
                () => undefined,
            ),
        );
        return cached;
    }
    return refresh;
}
