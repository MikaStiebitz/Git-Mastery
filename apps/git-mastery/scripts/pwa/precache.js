// @ts-check
import { createHash } from "node:crypto";
import { normaliseBasePath } from "../../src/config/basePath.js";

/**
 * What the service worker downloads on install, and the cache version that follows from it.
 *
 * Pure on purpose: the build script does the file-system walk and hands every file in as
 * `{ path, size, hash }`, so the rules below can be tested without a build and without disk.
 *
 * The goal is "the whole game works on a train": every page, every React Server Component payload
 * that client-side navigation asks for, all of Next's static output, and the small public assets the
 * UI actually uses (icons, sounds, fonts, the hero poster). What is left out is what the game never
 * needs to be played — the hero video, the social-media card, README art — because a player installing
 * on a metered connection should not pay for marketing.
 */

/**
 * Public assets above this size are not precached. Everything the UI uses today is under 100 KB;
 * the budget exists so that a large image dropped into public/ later is left to the network instead
 * of silently making every install heavier. The app's own code under `_next/static` is exempt: the
 * game cannot run without it.
 */
export const MAX_ASSET_BYTES = 256 * 1024;

/** Root files the app never requests: hosting config, crawler files, and the worker itself. */
const NOT_FETCHED_BY_APP = new Set(["CNAME", "robots.txt", "sitemap.xml", "sw.js"]);

/** Root images that exist for link previews and the README, never shown in the game. */
const MARKETING_IMAGES = new Set(["og-cover.jpg", "readme-banner.webp", "home-screen.png"]);

const VIDEO = /\.(?:mp4|webm|mov|m4v|ogv)$/i;

/**
 * @typedef {object} ExportedFile
 * @property {string} path path relative to out/, either separator
 * @property {number} size bytes
 * @property {string} hash content hash, any stable string
 *
 * @typedef {{ include: true } | { include: false; reason: string }} PrecacheDecision
 *
 * @typedef {object} PrecacheEntry
 * @property {string} url absolute path on the site, basePath included
 * @property {string} hash
 * @property {number} size
 *
 * @typedef {object} SkippedFile
 * @property {string} path
 * @property {string} reason
 */

/**
 * Whether one exported file belongs in the precache, and if not, why (the build prints the reason).
 *
 * @param {Pick<ExportedFile, "path" | "size">} file
 * @returns {PrecacheDecision}
 */
export function precacheDecision(file) {
    const path = toPosix(file.path);
    const name = path.split("/").pop() ?? path;
    const atRoot = !path.includes("/");

    if (path.split("/").some(segment => segment.startsWith("."))) {
        return { include: false, reason: "hidden file" };
    }
    if (atRoot && NOT_FETCHED_BY_APP.has(name)) {
        return { include: false, reason: "not fetched by the app" };
    }
    if (path.endsWith(".map")) {
        return { include: false, reason: "source map" };
    }
    // Next's own output: chunks, CSS, fonts and the build manifests. Content-hashed and required.
    if (path.startsWith("_next/static/")) {
        return { include: true };
    }
    if (VIDEO.test(name)) {
        return { include: false, reason: "video; its poster frame is precached instead" };
    }
    if (atRoot && MARKETING_IMAGES.has(name)) {
        return { include: false, reason: "marketing image, not used by the game" };
    }
    // Every page and every RSC payload, whatever its size: without them a route is not offline.
    if (name.endsWith(".html") || name.endsWith(".txt") || name === "manifest.webmanifest") {
        return { include: true };
    }
    if (file.size > MAX_ASSET_BYTES) {
        return { include: false, reason: `larger than ${MAX_ASSET_BYTES / 1024} KB, left to the network` };
    }
    return { include: true };
}

/**
 * The URL a file is requested under. Folder-style pages are cached under the folder URL, because
 * that is what a visitor navigates to with `trailingSlash: true` (`/intro/`, never
 * `/intro/index.html`); the service worker normalises the other spellings onto this one.
 *
 * `encodeURI` and not `encodeURIComponent`: the browser leaves `$` alone in a request path (Next names
 * dynamic-segment payloads `__next.$d$level.…txt`), so escaping it here would produce a cache key that
 * no request ever matches.
 *
 * @param {string} path relative to out/
 * @param {string} basePath
 * @returns {string}
 */
export function precacheUrl(path, basePath) {
    const base = normaliseBasePath(basePath);
    const posix = toPosix(path);
    const folder =
        posix === "index.html" ? "" : posix.endsWith("/index.html") ? posix.slice(0, -"index.html".length) : null;
    return `${base}/${encodeURI(folder ?? posix)}`;
}

/**
 * Applies the rules to a whole export.
 *
 * @param {readonly ExportedFile[]} files
 * @param {string} basePath
 * @returns {{ entries: PrecacheEntry[]; skipped: SkippedFile[] }}
 */
export function buildPrecacheManifest(files, basePath) {
    /** @type {PrecacheEntry[]} */
    const entries = [];
    /** @type {SkippedFile[]} */
    const skipped = [];

    for (const file of files) {
        const decision = precacheDecision(file);
        if (decision.include) {
            entries.push({ url: precacheUrl(file.path, basePath), hash: file.hash, size: file.size });
        } else {
            skipped.push({ path: toPosix(file.path), reason: decision.reason });
        }
    }

    entries.sort((a, b) => compare(a.url, b.url));
    skipped.sort((a, b) => compare(a.path, b.path));
    return { entries, skipped };
}

/**
 * The cache version: a hash over every precached URL together with the hash of its content.
 *
 * URLs alone would not do. Pages and payloads keep their URL from one deploy to the next while their
 * content changes, and a version that did not move would leave players on the old pages forever.
 * Including the content means any deploy that changes anything activates a fresh cache, and an
 * identical rebuild does not pester players with an update. The basePath is part of every URL, so two
 * deployments of the same files under different prefixes never share a version.
 *
 * @param {readonly PrecacheEntry[]} entries
 * @returns {string} 16 hex characters
 */
export function computeCacheVersion(entries) {
    const hash = createHash("sha256");
    for (const entry of [...entries].sort((a, b) => compare(a.url, b.url))) {
        // Length-prefixed fields, so text can never move between the URL and the hash unnoticed.
        hash.update(`${entry.url.length}:${entry.url}${entry.hash.length}:${entry.hash}\n`);
    }
    return hash.digest("hex").slice(0, 16);
}

/** @param {string} path */
function toPosix(path) {
    return path.replace(/\\/g, "/");
}

/**
 * Plain code-unit order, so the manifest and the version are identical on every machine regardless of
 * locale (`localeCompare` is not).
 *
 * @param {string} a
 * @param {string} b
 */
function compare(a, b) {
    return a < b ? -1 : a > b ? 1 : 0;
}
