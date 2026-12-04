// @vitest-environment node
import { afterEach, describe, expect, it, vi } from "vitest";
import {
    NETWORK_TIMEOUT_MS,
    cacheName,
    classifyRequest,
    isCacheableResponse,
    isOwnCache,
    notFoundResponse,
    pageKeyFor,
    parseByteRange,
    partialResponse,
    withTimeout,
    withoutRedirect,
} from "../../../scripts/pwa/sw-runtime.js";

const ORIGIN = "https://gitmastery.me";

type RequestShape = Parameters<typeof classifyRequest>[0];

function request(
    path: string,
    init: Partial<Omit<RequestShape, "url" | "headers">> & { headers?: Record<string, string> } = {},
) {
    const headers = new Headers(init.headers ?? {});
    return {
        method: init.method ?? "GET",
        url: path.startsWith("http") ? path : `${ORIGIN}${path}`,
        mode: init.mode ?? "cors",
        cache: init.cache ?? "default",
        destination: init.destination ?? "",
        headers,
    } satisfies RequestShape;
}

const scope = (basePath = "", precached: string[] = []) => ({
    origin: ORIGIN,
    basePath,
    precached: new Set(precached),
});

describe("cache names", () => {
    it("carry the basePath and the version", () => {
        expect(cacheName("", "abc")).toBe("gitmastery-precache:/:abc");
        expect(cacheName("/Git-Mastery", "abc")).toBe("gitmastery-precache:/Git-Mastery:abc");
    });

    it("only claim caches of the same deployment, so a cleanup never deletes another app's cache", () => {
        expect(isOwnCache(cacheName("", "old"), "")).toBe(true);
        expect(isOwnCache(cacheName("/Git-Mastery", "old"), "")).toBe(false);
        expect(isOwnCache(cacheName("", "old"), "/Git-Mastery")).toBe(false);
        expect(isOwnCache(cacheName("/Git-Mastery-2", "old"), "/Git-Mastery")).toBe(false);
        expect(isOwnCache("workbox-precache-v2", "")).toBe(false);
    });
});

describe("pageKeyFor", () => {
    it.each([
        ["/", "/"],
        ["/index.html", "/"],
        ["/intro", "/intro/"],
        ["/intro/", "/intro/"],
        ["/intro/index.html", "/intro/"],
        ["/404.html", "/404.html"],
        ["/does/not/exist", "/does/not/exist/"],
    ])("maps %s to %s at the root", (path, key) => {
        expect(pageKeyFor(path, "")).toBe(key);
    });

    it.each([
        ["/Git-Mastery", "/Git-Mastery/"],
        ["/Git-Mastery/", "/Git-Mastery/"],
        ["/Git-Mastery/index.html", "/Git-Mastery/"],
        ["/Git-Mastery/intro", "/Git-Mastery/intro/"],
        ["/Git-Mastery/intro/", "/Git-Mastery/intro/"],
        ["/Git-Mastery/intro/index.html", "/Git-Mastery/intro/"],
        ["/Git-Mastery/404.html", "/Git-Mastery/404.html"],
    ])("maps %s to %s under a basePath", (path, key) => {
        expect(pageKeyFor(path, "/Git-Mastery")).toBe(key);
    });

    it("refuses paths outside the basePath", () => {
        expect(pageKeyFor("/", "/Git-Mastery")).toBeNull();
        expect(pageKeyFor("/intro/", "/Git-Mastery")).toBeNull();
        expect(pageKeyFor("/Git-Mastery-fork/intro/", "/Git-Mastery")).toBeNull();
    });
});

describe("classifyRequest", () => {
    it("leaves non-GET requests alone", () => {
        expect(classifyRequest(request("/api", { method: "POST" }), scope())).toBe("none");
        expect(classifyRequest(request("/intro/", { method: "HEAD" }), scope())).toBe("none");
    });

    it("leaves other origins alone: the account Worker, the analytics beacon, the GitHub API", () => {
        expect(classifyRequest(request("https://accounts.example.workers.dev/progress"), scope())).toBe("none");
        expect(classifyRequest(request("https://static.cloudflareinsights.com/beacon.min.js"), scope())).toBe("none");
        expect(classifyRequest(request("https://api.github.com/repos/x/y", { mode: "navigate" }), scope())).toBe(
            "none",
        );
    });

    it("leaves requests outside the basePath alone", () => {
        expect(classifyRequest(request("/other-app/", { mode: "navigate" }), scope("/Git-Mastery"))).toBe("none");
        expect(classifyRequest(request("/Git-Mastery-2/", { mode: "navigate" }), scope("/Git-Mastery"))).toBe("none");
    });

    it("never answers for its own script", () => {
        expect(classifyRequest(request("/sw.js"), scope())).toBe("none");
        expect(classifyRequest(request("/Git-Mastery/sw.js"), scope("/Git-Mastery"))).toBe("none");
    });

    it("skips the only-if-cached requests DevTools sends, which a worker may not answer", () => {
        expect(classifyRequest(request("/intro/", { cache: "only-if-cached", mode: "no-cors" }), scope())).toBe("none");
    });

    it("recognises navigations, with or without a query string", () => {
        expect(classifyRequest(request("/", { mode: "navigate" }), scope())).toBe("navigate");
        expect(classifyRequest(request("/intro/?stage=Intro&level=3", { mode: "navigate" }), scope())).toBe("navigate");
        expect(classifyRequest(request("/Git-Mastery", { mode: "navigate" }), scope("/Git-Mastery"))).toBe("navigate");
    });

    it("recognises RSC payload requests by the _rsc parameter or the RSC header", () => {
        expect(classifyRequest(request("/intro/__next.intro.txt?_rsc=18axo"), scope())).toBe("rsc");
        expect(classifyRequest(request("/intro/index.txt", { headers: { RSC: "1" } }), scope())).toBe("rsc");
    });

    it("sends Next's immutable output to the cache-first path", () => {
        expect(classifyRequest(request("/_next/static/chunks/a.js"), scope())).toBe("static");
        expect(classifyRequest(request("/Git-Mastery/_next/static/media/f.woff2"), scope("/Git-Mastery"))).toBe(
            "static",
        );
    });

    it("treats every other same-origin GET as an asset", () => {
        expect(classifyRequest(request("/icon-192.png"), scope())).toBe("asset");
        expect(classifyRequest(request("/manifest.webmanifest"), scope())).toBe("asset");
    });

    it("answers byte-range requests only for precached files and leaves the hero video to the network", () => {
        const s = scope("", ["/sounds/success.mp3"]);
        expect(
            classifyRequest(
                request("/sounds/success.mp3", { destination: "audio", headers: { Range: "bytes=0-" } }),
                s,
            ),
        ).toBe("range");
        expect(
            classifyRequest(request("/hero-rails.webm", { destination: "video", headers: { Range: "bytes=0-" } }), s),
        ).toBe("none");
        // A media request without a Range header is still left alone when it is not precached.
        expect(classifyRequest(request("/hero-rails.mp4", { destination: "video" }), s)).toBe("none");
        expect(classifyRequest(request("/sounds/success.mp3", { destination: "audio" }), s)).toBe("asset");
    });

    it("gives byte ranges of a page their own network-first path: Next's <Link> prefetch reads the build id that way", () => {
        const s = scope("", ["/", "/intro/", "/404.html", "/sounds/success.mp3"]);
        const ranged = (path: string) => request(path, { headers: { Range: "bytes=0-63" } });
        expect(classifyRequest(ranged("/intro/"), s)).toBe("page-range");
        expect(classifyRequest(ranged("/intro"), s)).toBe("page-range");
        expect(classifyRequest(ranged("/intro/index.html"), s)).toBe("page-range");
        expect(classifyRequest(ranged("/"), s)).toBe("page-range");
        expect(classifyRequest(ranged("/404.html"), s)).toBe("page-range");
        // Not a page this build has: the network alone answers, as before.
        expect(classifyRequest(ranged("/no-such-page/"), s)).toBe("none");
        // A ranged fetch of a precached file that is not a page keeps the cache-only slice.
        expect(classifyRequest(ranged("/sounds/success.mp3"), s)).toBe("range");
    });

    it("finds ranged pages under a basePath too", () => {
        const s = scope("/Git-Mastery", ["/Git-Mastery/", "/Git-Mastery/intro/"]);
        const ranged = (path: string) => request(path, { headers: { Range: "bytes=0-63" } });
        expect(classifyRequest(ranged("/Git-Mastery/intro/"), s)).toBe("page-range");
        expect(classifyRequest(ranged("/Git-Mastery"), s)).toBe("page-range");
        expect(classifyRequest(ranged("/intro/"), s)).toBe("none");
    });
});

describe("withTimeout", () => {
    afterEach(() => {
        vi.useRealTimers();
    });

    it("waits about three seconds for the network by default", () => {
        expect(NETWORK_TIMEOUT_MS).toBe(3000);
    });

    it("resolves with the value when it arrives in time", async () => {
        await expect(withTimeout(Promise.resolve("page"), 50)).resolves.toBe("page");
    });

    it("passes a rejection through", async () => {
        await expect(withTimeout(Promise.reject(new TypeError("Failed to fetch")), 50)).rejects.toThrow(
            "Failed to fetch",
        );
    });

    it("rejects once the time is up", async () => {
        vi.useFakeTimers();
        const pending = withTimeout(new Promise(() => undefined), 3000);
        const assertion = expect(pending).rejects.toThrow(/timed out/);
        await vi.advanceTimersByTimeAsync(3000);
        await assertion;
    });
});

describe("parseByteRange", () => {
    it.each([
        ["bytes=0-", 100, { start: 0, end: 99 }],
        ["bytes=0-9", 100, { start: 0, end: 9 }],
        ["bytes=90-200", 100, { start: 90, end: 99 }],
        ["bytes=-10", 100, { start: 90, end: 99 }],
        ["bytes=-500", 100, { start: 0, end: 99 }],
        [" bytes = 5 - 6 ", 100, { start: 5, end: 6 }],
    ])("parses %j of %d bytes", (header, size, expected) => {
        expect(parseByteRange(header, size)).toEqual(expected);
    });

    it.each([["bytes=0-1,5-6"], ["items=0-1"], ["bytes=5-2"], ["bytes=100-"], ["bytes=-0"], ["bytes=-"], ["nonsense"]])(
        "ignores %j, which means serving the whole file",
        header => {
            expect(parseByteRange(header, 100)).toBeNull();
        },
    );
});

describe("partialResponse", () => {
    const full = () =>
        new Response("0123456789", { status: 200, headers: { "Content-Type": "audio/mpeg", "X-Kept": "yes" } });

    it("answers a byte range with 206 and the right slice", async () => {
        const response = await partialResponse(full(), "bytes=2-5");
        expect(response.status).toBe(206);
        expect(response.headers.get("Content-Range")).toBe("bytes 2-5/10");
        expect(response.headers.get("Content-Length")).toBe("4");
        expect(response.headers.get("Content-Type")).toBe("audio/mpeg");
        expect(response.headers.get("X-Kept")).toBe("yes");
        expect(await response.text()).toBe("2345");
    });

    it("serves the whole file when the range cannot be honoured", async () => {
        const response = await partialResponse(full(), "bytes=0-1,4-5");
        expect(response.status).toBe(200);
        expect(await response.text()).toBe("0123456789");
    });
});

describe("response helpers", () => {
    it("only caches complete, successful responses", () => {
        expect(isCacheableResponse(new Response("ok", { status: 200 }))).toBe(true);
        expect(isCacheableResponse(new Response("", { status: 206 }))).toBe(false);
        expect(isCacheableResponse(new Response("", { status: 404 }))).toBe(false);
        expect(isCacheableResponse(new Response("", { status: 500 }))).toBe(false);
        expect(isCacheableResponse(Response.error())).toBe(false);
    });

    it("keeps the 404 page's body and headers but answers with status 404", async () => {
        const cached = new Response("<h1>404</h1>", { status: 200, headers: { "Content-Type": "text/html" } });
        const response = notFoundResponse(cached);
        expect(response.status).toBe(404);
        expect(response.headers.get("Content-Type")).toBe("text/html");
        expect(await response.text()).toBe("<h1>404</h1>");
    });

    it("drops the redirected flag, which a navigation may not be answered with", async () => {
        const plain = new Response("x");
        expect(withoutRedirect(plain)).toBe(plain);

        const redirected = new Response("page", { status: 200, headers: { "Content-Type": "text/html" } });
        Object.defineProperty(redirected, "redirected", { value: true });
        const cleaned = withoutRedirect(redirected);
        expect(cleaned).not.toBe(redirected);
        expect(cleaned.redirected).toBe(false);
        expect(cleaned.headers.get("Content-Type")).toBe("text/html");
        expect(await cleaned.text()).toBe("page");
    });
});
