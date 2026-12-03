// @vitest-environment node
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Script } from "node:vm";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MARKERS, assembleServiceWorker } from "../../../scripts/pwa/assemble.js";

/**
 * Runs the real worker — assembled exactly as the build assembles it — against an in-memory Cache
 * Storage and a scripted network, and checks each strategy end to end.
 */

const ROOT = resolve(__dirname, "../../..");
const TEMPLATE = readFileSync(resolve(ROOT, "scripts/pwa/sw-template.js"), "utf8");
const RUNTIME = readFileSync(resolve(ROOT, "scripts/pwa/sw-runtime.js"), "utf8");
const ORIGIN = "https://gitmastery.me";

// ── A minimal Cache Storage ─────────────────────────────────────────────────────────────────────
class FakeCache {
    readonly entries = new Map<string, Response>();

    async match(input: Request | string, options: { ignoreSearch?: boolean } = {}) {
        const wanted = new URL(typeof input === "string" ? input : input.url, ORIGIN);
        for (const [key, response] of this.entries) {
            const stored = new URL(key);
            const same = options.ignoreSearch
                ? stored.origin + stored.pathname === wanted.origin + wanted.pathname
                : stored.href === wanted.href;
            if (same) return response.clone();
        }
        return undefined;
    }

    async put(input: Request | string, response: Response) {
        // The real API refuses these, and a worker that tried would fail at runtime.
        if (response.status === 206) throw new TypeError("Partial response (status code 206) is unsupported");
        if (response.bodyUsed) throw new TypeError("Response body is already used");
        const key = new URL(typeof input === "string" ? input : input.url, ORIGIN).href;
        this.entries.set(key, response.clone());
    }

    urls() {
        return [...this.entries.keys()].map(key => new URL(key).pathname + new URL(key).search);
    }
}

class FakeCacheStorage {
    readonly stores = new Map<string, FakeCache>();

    async open(name: string) {
        let cache = this.stores.get(name);
        if (!cache) {
            cache = new FakeCache();
            this.stores.set(name, cache);
        }
        return cache;
    }

    async keys() {
        return [...this.stores.keys()];
    }

    async delete(name: string) {
        return this.stores.delete(name);
    }
}

// ── A scripted network ──────────────────────────────────────────────────────────────────────────
type Mode = "online" | "offline" | "hanging";

function createNetwork(files: Record<string, string | (() => Response)>) {
    let mode: Mode = "online";
    const requests: Request[] = [];

    const fetch = vi.fn(async (input: Request | string, init?: RequestInit) => {
        const request = new Request(typeof input === "string" ? new URL(input, ORIGIN).href : input, init);
        requests.push(request);
        if (mode === "offline") throw new TypeError("Failed to fetch");
        if (mode === "hanging") return new Promise<Response>(() => undefined);
        const url = new URL(request.url);
        if (url.origin !== ORIGIN) return new Response("elsewhere");
        const file = files[url.pathname];
        if (file === undefined) return new Response("<h1>GitHub 404</h1>", { status: 404 });
        return typeof file === "function" ? file() : new Response(file, { status: 200 });
    });

    return {
        fetch,
        requests,
        set mode(value: Mode) {
            mode = value;
        },
    };
}

// ── The worker under test ───────────────────────────────────────────────────────────────────────
type Listener = (event: unknown) => void;

interface Responded {
    response: Promise<Response> | null;
    waits: Promise<unknown>[];
}

function startWorker(options: {
    basePath?: string;
    version?: string;
    urls: string[];
    caches?: FakeCacheStorage;
    network: ReturnType<typeof createNetwork>;
}) {
    const basePath = options.basePath ?? "";
    const source = assembleServiceWorker({
        template: TEMPLATE,
        runtime: RUNTIME,
        version: options.version ?? "v1",
        basePath,
        precacheUrls: options.urls,
    });
    const caches = options.caches ?? new FakeCacheStorage();
    const listeners = new Map<string, Listener[]>();
    const self = {
        location: new URL(`${ORIGIN}${basePath}/sw.js`),
        registration: { navigationPreload: { enable: vi.fn(async () => undefined) } },
        clients: { claim: vi.fn(async () => undefined) },
        skipWaiting: vi.fn(async () => undefined),
        addEventListener: (type: string, listener: Listener) => {
            listeners.set(type, [...(listeners.get(type) ?? []), listener]);
        },
    };

    // Running the generated worker exactly as the browser would is the point of this harness.
    new Function("self", "caches", "fetch", source)(self, caches, options.network.fetch);

    const dispatch = (type: string, event: object) => {
        for (const listener of listeners.get(type) ?? []) listener(event);
    };

    const lifecycle = async (type: "install" | "activate") => {
        const waits: Promise<unknown>[] = [];
        dispatch(type, { waitUntil: (promise: Promise<unknown>) => waits.push(promise) });
        await Promise.all(waits);
    };

    const fetchEvent = (
        url: string,
        init: RequestInit & { mode?: RequestMode; destination?: string; preload?: Response } = {},
    ): Responded => {
        const { preload, destination, mode, ...rest } = init;
        const request = new Request(new URL(url, ORIGIN).href, rest);
        // Node's Request cannot be constructed in "navigate" mode or with a destination, so those two
        // read-only fields are set the way a browser would set them.
        Object.defineProperty(request, "mode", { value: mode ?? "cors" });
        Object.defineProperty(request, "destination", { value: destination ?? "" });
        const responded: Responded = { response: null, waits: [] };
        dispatch("fetch", {
            request,
            preloadResponse: Promise.resolve(preload),
            respondWith: (response: Promise<Response>) => {
                responded.response = response;
            },
            waitUntil: (promise: Promise<unknown>) => responded.waits.push(promise),
        });
        return responded;
    };

    const message = (data: unknown) => {
        const waits: Promise<unknown>[] = [];
        dispatch("message", { data, waitUntil: (promise: Promise<unknown>) => waits.push(promise) });
        return Promise.all(waits);
    };

    return { self, caches, source, lifecycle, fetchEvent, message };
}

async function answer(responded: Responded) {
    if (!responded.response) throw new Error("The worker did not respond to this request");
    const response = await responded.response;
    await Promise.all(responded.waits);
    return response;
}

const SITE: Record<string, string> = {
    "/": "<h1>home</h1>",
    "/intro/": "<h1>intro</h1>",
    "/playground/": "<h1>playground</h1>",
    "/404.html": "<h1>not found</h1>",
    "/intro/__next.intro.txt": "intro payload",
    "/intro/__next.intro.__PAGE__.txt": "intro page payload",
    "/_next/static/chunks/app.js": "console.log('app')",
    "/_next/static/chunks/old.js": "console.log('old')",
    "/manifest.webmanifest": "{}",
    "/icon-192.png": "png",
    "/sounds/success.mp3": "0123456789",
};
const URLS = Object.keys(SITE).filter(url => url !== "/_next/static/chunks/old.js");

async function installedWorker(options: { basePath?: string; files?: Record<string, string>; urls?: string[] } = {}) {
    const network = createNetwork(options.files ?? SITE);
    const worker = startWorker({ basePath: options.basePath, urls: options.urls ?? URLS, network });
    await worker.lifecycle("install");
    await worker.lifecycle("activate");
    network.fetch.mockClear();
    network.requests.length = 0;
    return { worker, network };
}

// ── Tests ───────────────────────────────────────────────────────────────────────────────────────
describe("assembling the worker", () => {
    it("produces one classic script with the runtime inlined and the values filled in", () => {
        const source = assembleServiceWorker({
            template: TEMPLATE,
            runtime: RUNTIME,
            version: "abc123",
            basePath: "/Git-Mastery",
            precacheUrls: ["/Git-Mastery/", "/Git-Mastery/level/__next.$d$level.__PAGE__.txt"],
        });

        // Parses as a classic (non-module) script — what navigator.serviceWorker.register loads.
        expect(() => new Script(source)).not.toThrow();
        expect(source).not.toMatch(/^\s*(import|export)\s/m);
        expect(source).toContain('const CACHE_VERSION = "abc123";');
        expect(source).toContain('const BASE_PATH = "/Git-Mastery";');
        // `$d$level` survives intact: no accidental replacement patterns.
        expect(source).toContain('"/Git-Mastery/level/__next.$d$level.__PAGE__.txt"');
        expect(source).toContain("function classifyRequest(");
        expect(source).not.toContain("/* @inject");
    });

    it("refuses a template whose markers or import went missing", () => {
        const base = { runtime: RUNTIME, version: "v", basePath: "", precacheUrls: [] };
        expect(() => assembleServiceWorker({ ...base, template: TEMPLATE.replace(MARKERS.BASE_PATH, '""') })).toThrow(
            /BASE_PATH/,
        );
        expect(() =>
            assembleServiceWorker({ ...base, template: TEMPLATE.replace('from "./sw-runtime.js"', 'from "./x.js"') }),
        ).toThrow(/exactly once/);
    });

    it("refuses a runtime that imports something, since it is inlined as text", () => {
        expect(() =>
            assembleServiceWorker({
                template: TEMPLATE,
                runtime: `import x from "y";\n${RUNTIME}`,
                version: "v",
                basePath: "",
                precacheUrls: [],
            }),
        ).toThrow(/must not import/);
    });
});

describe("install and activate", () => {
    it("downloads every precache URL, bypassing the HTTP cache for pages", async () => {
        const network = createNetwork(SITE);
        const worker = startWorker({ urls: URLS, network });
        await worker.lifecycle("install");

        const cache = worker.caches.stores.get("gitmastery-precache:/:v1");
        expect(cache?.urls().sort()).toEqual([...URLS].sort());
        const modeOf = (path: string) => network.requests.find(r => new URL(r.url).pathname === path)?.cache;
        expect(modeOf("/intro/")).toBe("reload");
        expect(modeOf("/intro/__next.intro.txt")).toBe("reload");
        expect(modeOf("/_next/static/chunks/app.js")).toBe("default");
        // Installing never activates on its own.
        expect(worker.self.skipWaiting).not.toHaveBeenCalled();
    });

    it("fails the install when any file fails, so a half-filled cache never goes live", async () => {
        const network = createNetwork(SITE);
        const worker = startWorker({ urls: [...URLS, "/missing/"], network });
        await expect(worker.lifecycle("install")).rejects.toThrow(/missing.*404/);
    });

    it("copies unchanged static files from the previous version instead of downloading them again", async () => {
        const caches = new FakeCacheStorage();
        const previous = await caches.open("gitmastery-precache:/:v0");
        await previous.put(`${ORIGIN}/_next/static/chunks/app.js`, new Response("console.log('app')"));
        await previous.put(`${ORIGIN}/intro/`, new Response("<h1>old intro</h1>"));

        const network = createNetwork(SITE);
        const worker = startWorker({ urls: URLS, network, caches, version: "v1" });
        await worker.lifecycle("install");

        const fetched = network.requests.map(r => new URL(r.url).pathname);
        expect(fetched).not.toContain("/_next/static/chunks/app.js");
        // Pages always come fresh, even when the old cache has them.
        expect(fetched).toContain("/intro/");
        const intro = await caches.stores.get("gitmastery-precache:/:v1")?.match("/intro/");
        expect(await intro?.text()).toBe("<h1>intro</h1>");
    });

    it("on activate deletes this deployment's older caches, keeps everyone else's, and takes control", async () => {
        const caches = new FakeCacheStorage();
        await caches.open("gitmastery-precache:/:v0");
        await caches.open("gitmastery-precache:/Git-Mastery:v0");
        await caches.open("some-other-library");

        const network = createNetwork(SITE);
        const worker = startWorker({ urls: URLS, network, caches, version: "v1" });
        await worker.lifecycle("install");
        await worker.lifecycle("activate");

        expect((await caches.keys()).sort()).toEqual(
            ["gitmastery-precache:/:v1", "gitmastery-precache:/Git-Mastery:v0", "some-other-library"].sort(),
        );
        expect(worker.self.clients.claim).toHaveBeenCalledOnce();
        expect(worker.self.registration.navigationPreload.enable).toHaveBeenCalledOnce();
    });

    it("activates a waiting update only when the page asks for it", async () => {
        const { worker } = await installedWorker();
        await worker.message({ type: "SOMETHING_ELSE" });
        await worker.message("SKIP_WAITING");
        await worker.message(null);
        expect(worker.self.skipWaiting).not.toHaveBeenCalled();

        await worker.message({ type: "SKIP_WAITING" });
        expect(worker.self.skipWaiting).toHaveBeenCalledOnce();
    });
});

describe("navigations", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it("prefer the network while online", async () => {
        const files = { ...SITE, "/intro/": "<h1>intro, newer deploy</h1>" };
        const network = createNetwork(SITE);
        const worker = startWorker({ urls: URLS, network });
        await worker.lifecycle("install");
        await worker.lifecycle("activate");

        const fresh = createNetwork(files);
        network.fetch.mockImplementation(fresh.fetch);
        const response = await answer(worker.fetchEvent("/intro/", { mode: "navigate" }));
        expect(await response.text()).toBe("<h1>intro, newer deploy</h1>");
    });

    it("use the navigation-preload response instead of fetching twice", async () => {
        const { worker, network } = await installedWorker();
        const preload = new Response("<h1>preloaded</h1>");
        const response = await answer(worker.fetchEvent("/intro/", { mode: "navigate", preload }));
        expect(await response.text()).toBe("<h1>preloaded</h1>");
        expect(network.fetch).not.toHaveBeenCalled();
    });

    it.each(["/intro", "/intro/", "/intro/index.html", "/intro/?stage=Intro&level=3"])(
        "offline, %s is answered from the precached page",
        async path => {
            const { worker, network } = await installedWorker();
            network.mode = "offline";
            const response = await answer(worker.fetchEvent(path, { mode: "navigate" }));
            expect(response.status).toBe(200);
            expect(await response.text()).toBe("<h1>intro</h1>");
        },
    );

    it("offline, an unknown path gets the site's own 404 page with status 404", async () => {
        const { worker, network } = await installedWorker();
        network.mode = "offline";
        const response = await answer(worker.fetchEvent("/no-such-page/", { mode: "navigate" }));
        expect(response.status).toBe(404);
        expect(await response.text()).toBe("<h1>not found</h1>");
    });

    it("online, an unknown path gets the host's real 404", async () => {
        const { worker } = await installedWorker();
        const response = await answer(worker.fetchEvent("/no-such-page/", { mode: "navigate" }));
        expect(response.status).toBe(404);
        expect(await response.text()).toBe("<h1>GitHub 404</h1>");
    });

    it("fall back to the precached page when the host answers with a server error", async () => {
        const { worker, network } = await installedWorker();
        network.fetch.mockImplementation(async () => new Response("Bad gateway", { status: 502 }));
        const response = await answer(worker.fetchEvent("/playground/", { mode: "navigate" }));
        expect(await response.text()).toBe("<h1>playground</h1>");
    });

    it("give up on a network that never answers after the timeout", async () => {
        const { worker, network } = await installedWorker();
        vi.useFakeTimers();
        network.mode = "hanging";
        const responded = worker.fetchEvent("/playground/", { mode: "navigate" });
        await vi.advanceTimersByTimeAsync(2999);
        let settled = false;
        void responded.response?.then(() => {
            settled = true;
        });
        await Promise.resolve();
        expect(settled).toBe(false);

        await vi.advanceTimersByTimeAsync(1);
        const response = await answer(responded);
        expect(await response.text()).toBe("<h1>playground</h1>");
    });
});

describe("RSC payloads", () => {
    it("online, come from the network", async () => {
        const { worker, network } = await installedWorker();
        await answer(worker.fetchEvent("/intro/__next.intro.txt?_rsc=18axo", { headers: { RSC: "1" } }));
        expect(network.fetch).toHaveBeenCalledOnce();
    });

    it("offline, are answered from the precache whatever the _rsc value", async () => {
        const { worker, network } = await installedWorker();
        network.mode = "offline";
        for (const rsc of ["18axo", "zz9"]) {
            const response = await answer(worker.fetchEvent(`/intro/__next.intro.__PAGE__.txt?_rsc=${rsc}`));
            expect(await response.text()).toBe("intro page payload");
        }
    });
});

describe("byte ranges of a page (Next's <Link> prefetch)", () => {
    // In output: "export" mode Next reads the first 64 bytes of the target page before it prefetches a
    // route, and compares the build id in them with the running app's. After a deploy the open tab
    // already runs the new build (navigations are network first) while the previous worker still
    // controls it, so these bytes must come from the network whenever there is one.
    const RANGE = { headers: { Range: "bytes=0-63" } };

    afterEach(() => {
        vi.useRealTimers();
    });

    it("online, come from the network even when the precache holds an older copy", async () => {
        const { worker, network } = await installedWorker();
        const deployed = createNetwork({ ...SITE, "/intro/": "<!--newBuild--><h1>intro</h1>" });
        network.fetch.mockImplementation(deployed.fetch);
        const response = await answer(worker.fetchEvent("/intro/", RANGE));
        expect(await response.text()).toBe("<!--newBuild--><h1>intro</h1>");
        expect(deployed.requests[0]?.headers.get("Range")).toBe("bytes=0-63");
    });

    it("offline, are cut from the precached page with 206", async () => {
        const { worker, network } = await installedWorker();
        network.mode = "offline";
        const response = await answer(worker.fetchEvent("/intro", { headers: { Range: "bytes=0-3" } }));
        expect(response.status).toBe(206);
        expect(response.headers.get("Content-Range")).toBe("bytes 0-3/14");
        expect(await response.text()).toBe("<h1>");
    });

    it("fall back to the precached slice when the network says nothing in time", async () => {
        const { worker, network } = await installedWorker();
        vi.useFakeTimers();
        network.mode = "hanging";
        const responded = worker.fetchEvent("/playground/", { headers: { Range: "bytes=4-13" } });
        await vi.advanceTimersByTimeAsync(3000);
        const response = await answer(responded);
        expect(response.status).toBe(206);
        expect(await response.text()).toBe("playground");
    });
});

describe("static files and assets", () => {
    it("serves Next's static output from the cache without touching the network", async () => {
        const { worker, network } = await installedWorker();
        const response = await answer(worker.fetchEvent("/_next/static/chunks/app.js"));
        expect(await response.text()).toBe("console.log('app')");
        expect(network.fetch).not.toHaveBeenCalled();
    });

    it("keeps a static file it had to fetch, for the next offline visit", async () => {
        const { worker, network } = await installedWorker();
        await answer(worker.fetchEvent("/_next/static/chunks/old.js"));
        network.mode = "offline";
        const response = await answer(worker.fetchEvent("/_next/static/chunks/old.js"));
        expect(await response.text()).toBe("console.log('old')");
    });

    it("answers assets from the cache and refreshes them in the background", async () => {
        const { worker, network } = await installedWorker();
        network.fetch.mockImplementation(createNetwork({ ...SITE, "/manifest.webmanifest": '{"v":2}' }).fetch);

        const first = await answer(worker.fetchEvent("/manifest.webmanifest"));
        expect(await first.text()).toBe("{}");
        const second = await answer(worker.fetchEvent("/manifest.webmanifest"));
        expect(await second.text()).toBe('{"v":2}');
    });

    it("answers cached assets offline without complaint", async () => {
        const { worker, network } = await installedWorker();
        network.mode = "offline";
        const response = await answer(worker.fetchEvent("/icon-192.png"));
        expect(await response.text()).toBe("png");
    });

    it("never stores failed or partial answers", async () => {
        const { worker, network } = await installedWorker();
        network.fetch.mockImplementation(async () => new Response("", { status: 404 }));
        await answer(worker.fetchEvent("/new-asset.png"));
        expect(worker.caches.stores.get("gitmastery-precache:/:v1")?.urls()).not.toContain("/new-asset.png");
    });

    it("serves a byte range of a precached sound, so audio plays offline in Safari", async () => {
        const { worker, network } = await installedWorker();
        network.mode = "offline";
        const response = await answer(
            worker.fetchEvent("/sounds/success.mp3", { destination: "audio", headers: { Range: "bytes=2-5" } }),
        );
        expect(response.status).toBe(206);
        expect(response.headers.get("Content-Range")).toBe("bytes 2-5/10");
        expect(await response.text()).toBe("2345");
    });
});

describe("requests the worker leaves alone", () => {
    let worker: Awaited<ReturnType<typeof installedWorker>>["worker"];

    beforeEach(async () => {
        ({ worker } = await installedWorker());
    });

    it.each([
        ["a POST", "/intro/", { method: "POST", body: "x" }],
        ["the account Worker", "https://accounts.example.workers.dev/progress", {}],
        ["the analytics beacon", "https://static.cloudflareinsights.com/beacon.min.js", {}],
        ["its own script", "/sw.js", {}],
        ["the hero video", "/hero-rails.webm", { destination: "video", headers: { Range: "bytes=0-" } }],
    ] as const)("does not answer %s", (_label, url, init) => {
        expect(worker.fetchEvent(url, init).response).toBeNull();
    });
});

describe("under a basePath", () => {
    const BASE = "/Git-Mastery";
    const files = Object.fromEntries(Object.entries(SITE).map(([path, body]) => [`${BASE}${path}`, body]));
    const urls = URLS.map(url => `${BASE}${url}`);

    it("serves its own pages offline and the 404 page for unknown ones", async () => {
        const { worker, network } = await installedWorker({ basePath: BASE, files, urls });
        network.mode = "offline";

        const intro = await answer(worker.fetchEvent(`${BASE}/intro`, { mode: "navigate" }));
        expect(await intro.text()).toBe("<h1>intro</h1>");
        const home = await answer(worker.fetchEvent(BASE, { mode: "navigate" }));
        expect(await home.text()).toBe("<h1>home</h1>");
        const missing = await answer(worker.fetchEvent(`${BASE}/nope/`, { mode: "navigate" }));
        expect(missing.status).toBe(404);
    });

    it("stays out of the rest of the origin", async () => {
        const { worker } = await installedWorker({ basePath: BASE, files, urls });
        expect(worker.fetchEvent("/", { mode: "navigate" }).response).toBeNull();
        expect(worker.fetchEvent("/other-project/", { mode: "navigate" }).response).toBeNull();
    });

    it("names its cache after the basePath", async () => {
        const { worker } = await installedWorker({ basePath: BASE, files, urls });
        expect(await worker.caches.keys()).toEqual(["gitmastery-precache:/Git-Mastery:v1"]);
    });
});
