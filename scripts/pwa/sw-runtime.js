// @ts-check

/**
 * The decisions the service worker makes, as plain functions.
 *
 * This file is inlined into out/sw.js by scripts/pwa/assemble.js: the `export` keywords are stripped
 * and the functions land in the worker's global scope. That is what lets the same code be unit-tested
 * in Node and run unchanged in the browser — and it is why this module may not import anything, and
 * may only use what both a service worker and Node 20+ provide (URL, Headers, Response, Blob, timers).
 */

/**
 * How long a navigation or an RSC payload waits for the network before the precached copy is used.
 * Long enough for a slow but working connection, short enough that a train's "connected, nothing
 * arrives" Wi-Fi does not leave the player staring at a blank tab.
 */
export const NETWORK_TIMEOUT_MS = 3000;

/**
 * Every cache this app owns starts with this, followed by the deployment's basePath. Caches are per
 * origin, and on `<user>.github.io` several project pages share one origin; the basePath keeps one
 * deployment's cleanup from deleting another's cache.
 *
 * @param {string} basePath
 */
function cachePrefix(basePath) {
    return `gitmastery-precache:${basePath || "/"}:`;
}

/**
 * The cache for one build of one deployment.
 *
 * @param {string} basePath
 * @param {string} version
 */
export function cacheName(basePath, version) {
    return `${cachePrefix(basePath)}${version}`;
}

/**
 * Whether a cache was created by this deployment (of any version), and may therefore be deleted when
 * a newer version activates.
 *
 * @param {string} name
 * @param {string} basePath
 */
export function isOwnCache(name, basePath) {
    return name.startsWith(cachePrefix(basePath));
}

/**
 * The precache key of the page a navigation asks for, or `null` when the path is not ours.
 *
 * With `trailingSlash: true` every page is a folder, so `/intro`, `/intro/` and `/intro/index.html`
 * are one page and are all answered from the `/intro/` entry. A path with an `.html` extension (only
 * `404.html` today) is a file and stays as it is.
 *
 * @param {string} pathname URL pathname, query already removed
 * @param {string} basePath normalised: `""` or `/<prefix>`
 * @returns {string | null}
 */
export function pageKeyFor(pathname, basePath) {
    const root = `${basePath}/`;
    let rest;
    if (pathname === basePath) {
        rest = "";
    } else if (pathname.startsWith(root)) {
        rest = pathname.slice(root.length);
    } else {
        return null;
    }

    if (rest === "index.html") {
        rest = "";
    } else if (rest.endsWith("/index.html")) {
        rest = rest.slice(0, -"index.html".length);
    }
    if (rest !== "" && !rest.endsWith("/") && !rest.endsWith(".html")) {
        rest += "/";
    }
    return root + rest;
}

/**
 * The parts of a Request the routing looks at. A structural type, so tests can pass a plain object.
 *
 * @typedef {object} RequestInfo
 * @property {string} method
 * @property {string} url
 * @property {string} mode
 * @property {string} cache
 * @property {string} destination
 * @property {{ get(name: string): string | null }} headers
 *
 * @typedef {object} WorkerScopeInfo
 * @property {string} origin the worker's own origin
 * @property {string} basePath normalised basePath of this deployment
 * @property {ReadonlySet<string>} precached URL paths in the precache
 *
 * @typedef {"none" | "navigate" | "rsc" | "static" | "page-range" | "range" | "asset"} RequestKind
 */

/**
 * Which strategy answers a request. `"none"` means the worker does not call `respondWith` at all and
 * the browser handles the request as if there were no worker.
 *
 * Left alone on purpose:
 * - anything that is not a GET: writes go to the network or fail honestly, never to a cache;
 * - every other origin: the account Worker (whose sync already queues offline writes in an outbox and
 *   retries), the analytics beacon, the GitHub star count. Caching those would show stale or private
 *   data, and their failures are already handled by the code that calls them;
 * - the worker's own script, which the browser must always fetch fresh to find updates;
 * - media that is not precached (the hero video): it streams with byte ranges, which a cache cannot
 *   store, and the page already falls back to the poster frame.
 *
 * @param {RequestInfo} request
 * @param {WorkerScopeInfo} scope
 * @returns {RequestKind}
 */
export function classifyRequest(request, scope) {
    if (request.method !== "GET") return "none";
    // DevTools issues these and a worker may not answer them; fetching them throws.
    if (request.cache === "only-if-cached" && request.mode !== "same-origin") return "none";

    const url = new URL(request.url);
    if (url.origin !== scope.origin) return "none";

    const { basePath } = scope;
    if (url.pathname !== basePath && !url.pathname.startsWith(`${basePath}/`)) return "none";
    if (url.pathname === `${basePath}/sw.js`) return "none";

    if (request.mode === "navigate") return "navigate";
    if (url.searchParams.has("_rsc") || request.headers.get("RSC") === "1") return "rsc";

    const ranged = request.headers.get("Range") !== null;
    const media = request.destination === "video" || request.destination === "audio";
    if (ranged && !media) {
        // The first bytes of a page: in output: "export" mode Next's <Link> prefetch reads them to
        // compare the page's build id with the running app's. They need the network-first path of a
        // navigation, not the cache-only slice below: after a deploy the open tab already runs the new
        // build while the previous worker (and its precache) still serves, and an old build id would
        // switch prefetching off for every link until the update is applied.
        const page = pageKeyFor(url.pathname, basePath);
        if (page !== null && scope.precached.has(page)) return "page-range";
    }
    if (ranged || media) {
        if (!scope.precached.has(url.pathname)) return "none";
        return ranged ? "range" : "asset";
    }

    if (url.pathname.startsWith(`${basePath}/_next/static/`)) return "static";
    return "asset";
}

/**
 * Settles like `promise`, or rejects once `ms` have passed without an answer. The original promise
 * keeps running; its late result is simply not waited for.
 *
 * @template T
 * @param {Promise<T>} promise
 * @param {number} ms
 * @returns {Promise<T>}
 */
export function withTimeout(promise, ms) {
    return new Promise((resolve, reject) => {
        const timer = setTimeout(() => reject(new Error(`Network timed out after ${ms} ms`)), ms);
        promise.then(
            value => {
                clearTimeout(timer);
                resolve(value);
            },
            error => {
                clearTimeout(timer);
                reject(error);
            },
        );
    });
}

/**
 * Reads a single-range `Range: bytes=…` header against a body of `size` bytes. Returns `null` for
 * anything it cannot honour exactly (several ranges, other units, an empty or inverted range), and
 * the caller then serves the whole body with 200, which HTTP allows a server to do.
 *
 * @param {string} header
 * @param {number} size
 * @returns {{ start: number; end: number } | null}
 */
export function parseByteRange(header, size) {
    const match = /^\s*bytes\s*=\s*(\d*)\s*-\s*(\d*)\s*$/i.exec(header);
    if (!match || size <= 0) return null;
    const [, from = "", to = ""] = match;

    if (from === "" && to === "") return null;
    if (from === "") {
        // Suffix range: the last N bytes.
        const length = Number(to);
        if (length <= 0) return null;
        return { start: Math.max(0, size - length), end: size - 1 };
    }

    const start = Number(from);
    const end = to === "" ? size - 1 : Math.min(Number(to), size - 1);
    if (start >= size || end < start) return null;
    return { start, end };
}

/**
 * A 206 answer cut from a complete cached response. Media elements ask for byte ranges even for a
 * short sound effect, and Safari refuses to play a 200 answer to a range request — so without this,
 * the precached sounds would be silent offline on iPhones.
 *
 * @param {Response} response complete (200) response from the cache
 * @param {string} rangeHeader
 * @returns {Promise<Response>}
 */
export async function partialResponse(response, rangeHeader) {
    const body = await response.blob();
    const range = parseByteRange(rangeHeader, body.size);
    const headers = new Headers(response.headers);

    if (!range) {
        headers.set("Content-Length", String(body.size));
        return new Response(body, { status: 200, statusText: "OK", headers });
    }

    const slice = body.slice(range.start, range.end + 1);
    headers.set("Content-Range", `bytes ${range.start}-${range.end}/${body.size}`);
    headers.set("Content-Length", String(slice.size));
    return new Response(slice, { status: 206, statusText: "Partial Content", headers });
}

/**
 * Only complete, successful, same-origin answers go into the cache. Partial (206), error, opaque and
 * redirect answers would be replayed later as if they were the file.
 *
 * @param {Response} response
 */
export function isCacheableResponse(response) {
    return response.status === 200 && (response.type === "basic" || response.type === "default");
}

/**
 * The precached 404 page, answered with the status it stands for. Unknown paths offline show the
 * site's own "not found" screen, not the browser's offline dinosaur.
 *
 * @param {Response} page
 */
export function notFoundResponse(page) {
    return new Response(page.body, { status: 404, statusText: "Not Found", headers: page.headers });
}

/**
 * A copy without the `redirected` flag. A response that was redirected on its way into the cache may
 * not answer a navigation (the browser rejects it), so precached pages are stored clean.
 *
 * @param {Response} response
 */
export function withoutRedirect(response) {
    if (!response.redirected) return response;
    return new Response(response.body, {
        status: response.status,
        statusText: response.statusText,
        headers: response.headers,
    });
}
