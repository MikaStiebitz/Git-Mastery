// @vitest-environment node
import { describe, expect, it } from "vitest";
import {
    MAX_ASSET_BYTES,
    buildPrecacheManifest,
    computeCacheVersion,
    precacheDecision,
    precacheUrl,
} from "../../../scripts/pwa/precache.js";

const file = (path: string, size = 1000, hash = `hash-of-${path}`) => ({ path, size, hash });

/** A trimmed-down but faithful copy of what `next build` writes to out/. */
const EXPORT = [
    file("index.html", 136_000),
    file("index.txt"),
    file("__next._tree.txt"),
    file("__next.__PAGE__.txt"),
    file("404.html"),
    file("404/index.html"),
    file("_not-found/index.html"),
    file("_not-found/__next._not-found.__PAGE__.txt"),
    file("intro/index.html"),
    file("intro/index.txt"),
    file("intro/__next._full.txt"),
    file("intro/__next.intro.__PAGE__.txt"),
    file("level/__next.$d$level.__PAGE__.txt"),
    file("_next/static/chunks/0567e6b58863830f.js", 900_000),
    file("_next/static/chunks/439083c760de6c02.css"),
    file("_next/static/media/Geist_Variable-s.p.f19e4721.woff2", 58_000),
    file("_next/static/DxiqJqNb4zheZWiKZwd4M/_buildManifest.js"),
    file("manifest.webmanifest"),
    file("favicon.ico"),
    file("logo.svg"),
    file("icon-192.png"),
    file("icon-512.png"),
    file("icon-maskable-512.png"),
    file("apple-touch-icon.png"),
    file("hero-rails.webp", 32_738),
    file("sounds/success.mp3", 68_160),
    file("fonts/certificate/inter-latin-400-normal.woff2"),
    // Never precached:
    file("hero-rails.mp4", 914_914),
    file("hero-rails.webm", 454_150),
    file("og-cover.jpg", 83_612),
    file("readme-banner.webp", 41_276),
    file("home-screen.png", 923_392),
    file("CNAME", 14),
    file(".nojekyll", 0),
    file("robots.txt"),
    file("sitemap.xml"),
    file("sw.js"),
    file("_next/static/chunks/0567e6b58863830f.js.map"),
];

describe("precacheDecision", () => {
    it.each([
        "index.html",
        "404.html",
        "intro/index.html",
        "intro/__next.intro.__PAGE__.txt",
        "intro/index.txt",
        "level/__next.$d$level.__PAGE__.txt",
        "manifest.webmanifest",
        "icon-192.png",
        "logo.svg",
        "favicon.ico",
        "hero-rails.webp",
        "sounds/success.mp3",
        "fonts/certificate/inter-latin-400-normal.woff2",
    ])("precaches %s", path => {
        expect(precacheDecision(file(path))).toEqual({ include: true });
    });

    it("precaches the app's own code and fonts at any size", () => {
        expect(precacheDecision(file("_next/static/chunks/big.js", 5_000_000))).toEqual({ include: true });
        expect(precacheDecision(file("_next/static/media/font.woff2", 2_000_000))).toEqual({ include: true });
    });

    it.each([
        ["hero-rails.mp4", "video"],
        ["hero-rails.webm", "video"],
        ["og-cover.jpg", "marketing"],
        ["readme-banner.webp", "marketing"],
        ["home-screen.png", "marketing"],
        ["CNAME", "not fetched by the app"],
        ["robots.txt", "not fetched by the app"],
        ["sitemap.xml", "not fetched by the app"],
        ["sw.js", "not fetched by the app"],
        [".nojekyll", "hidden"],
        ["_next/static/chunks/a.js.map", "source map"],
    ])("skips %s (%s)", (path, reason) => {
        const decision = precacheDecision(file(path));
        expect(decision.include).toBe(false);
        expect(decision.include ? "" : decision.reason).toContain(reason);
    });

    it("skips any public asset over the size budget, so a new big image never bloats the install", () => {
        expect(precacheDecision(file("poster.png", MAX_ASSET_BYTES))).toEqual({ include: true });
        const decision = precacheDecision(file("poster.png", MAX_ASSET_BYTES + 1));
        expect(decision.include).toBe(false);
    });

    it("only treats root files as the root's special files", () => {
        // A page called robots/ would still be a page.
        expect(precacheDecision(file("docs/robots.txt"))).toEqual({ include: true });
    });

    it("accepts Windows path separators", () => {
        expect(precacheDecision(file("intro\\index.html"))).toEqual({ include: true });
        expect(precacheDecision(file("public\\hero-rails.mp4")).include).toBe(false);
    });
});

describe("precacheUrl", () => {
    it("maps folder-style pages to the URL a visitor navigates to", () => {
        expect(precacheUrl("index.html", "")).toBe("/");
        expect(precacheUrl("intro/index.html", "")).toBe("/intro/");
        expect(precacheUrl("404/index.html", "")).toBe("/404/");
    });

    it("keeps every other file at its own path", () => {
        expect(precacheUrl("404.html", "")).toBe("/404.html");
        expect(precacheUrl("intro/__next.intro.txt", "")).toBe("/intro/__next.intro.txt");
        expect(precacheUrl("_next/static/chunks/a.js", "")).toBe("/_next/static/chunks/a.js");
    });

    it("keeps characters the browser does not escape, so the request and the cache key match", () => {
        expect(precacheUrl("level/__next.$d$level.__PAGE__.txt", "")).toBe("/level/__next.$d$level.__PAGE__.txt");
    });

    it("escapes characters the browser would escape", () => {
        expect(precacheUrl("sounds/level up.mp3", "")).toBe("/sounds/level%20up.mp3");
    });

    it("prefixes the basePath, however it was spelled", () => {
        expect(precacheUrl("index.html", "/Git-Mastery")).toBe("/Git-Mastery/");
        expect(precacheUrl("intro/index.html", "Git-Mastery/")).toBe("/Git-Mastery/intro/");
        expect(precacheUrl("_next/static/chunks/a.js", "/Git-Mastery/")).toBe("/Git-Mastery/_next/static/chunks/a.js");
    });
});

describe("buildPrecacheManifest", () => {
    it("lists every included file once, sorted by URL, and reports what it skipped", () => {
        const { entries, skipped } = buildPrecacheManifest(EXPORT, "");
        const urls = entries.map(entry => entry.url);

        expect(urls).toEqual([...urls].sort());
        expect(new Set(urls).size).toBe(urls.length);
        expect(urls).toContain("/");
        expect(urls).toContain("/intro/");
        expect(urls).toContain("/404.html");
        expect(urls).toContain("/intro/__next.intro.__PAGE__.txt");
        expect(urls).toContain("/_next/static/chunks/0567e6b58863830f.js");
        expect(urls).toContain("/manifest.webmanifest");
        expect(urls).not.toContain("/hero-rails.mp4");
        expect(urls).not.toContain("/sw.js");

        expect(skipped.map(s => s.path).sort()).toEqual(
            [
                "hero-rails.mp4",
                "hero-rails.webm",
                "og-cover.jpg",
                "readme-banner.webp",
                "home-screen.png",
                "CNAME",
                ".nojekyll",
                "robots.txt",
                "sitemap.xml",
                "sw.js",
                "_next/static/chunks/0567e6b58863830f.js.map",
            ].sort(),
        );
        expect(entries.length + skipped.length).toBe(EXPORT.length);
    });

    it("carries the basePath into every URL", () => {
        const { entries } = buildPrecacheManifest(EXPORT, "/Git-Mastery");
        expect(entries.every(entry => entry.url.startsWith("/Git-Mastery/"))).toBe(true);
        expect(entries.map(entry => entry.url)).toContain("/Git-Mastery/");
    });

    it("does not depend on the order the file system listed the files in", () => {
        const forwards = buildPrecacheManifest(EXPORT, "");
        const backwards = buildPrecacheManifest([...EXPORT].reverse(), "");
        expect(backwards).toEqual(forwards);
    });
});

describe("computeCacheVersion", () => {
    const { entries } = buildPrecacheManifest(EXPORT, "");

    it("is a short, stable hex string", () => {
        const version = computeCacheVersion(entries);
        expect(version).toMatch(/^[0-9a-f]{16}$/);
        expect(computeCacheVersion(entries)).toBe(version);
        expect(computeCacheVersion([...entries].reverse())).toBe(version);
    });

    it("changes when any file's content changes, even though its URL does not", () => {
        const edited = entries.map(entry => (entry.url === "/intro/" ? { ...entry, hash: "new content" } : entry));
        expect(computeCacheVersion(edited)).not.toBe(computeCacheVersion(entries));
    });

    it("changes when a file is added or removed", () => {
        expect(computeCacheVersion(entries.slice(1))).not.toBe(computeCacheVersion(entries));
        expect(computeCacheVersion([...entries, { url: "/new/", hash: "x", size: 1 }])).not.toBe(
            computeCacheVersion(entries),
        );
    });

    it("changes with the basePath, so two deployments never share a cache version by accident", () => {
        const rooted = computeCacheVersion(buildPrecacheManifest(EXPORT, "").entries);
        const nested = computeCacheVersion(buildPrecacheManifest(EXPORT, "/Git-Mastery").entries);
        expect(nested).not.toBe(rooted);
    });

    it("cannot be fooled by moving text between the URL and the hash", () => {
        const a = computeCacheVersion([{ url: "/a", hash: "bc", size: 1 }]);
        const b = computeCacheVersion([{ url: "/ab", hash: "c", size: 1 }]);
        expect(a).not.toBe(b);
    });
});
