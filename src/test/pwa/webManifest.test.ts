import { describe, expect, it } from "vitest";
import { APP_BACKGROUND, buildWebManifest } from "~/lib/pwa/webManifest";

/** Every URL a manifest carries, so none of them can be forgotten by a test. */
function urlsOf(manifest: ReturnType<typeof buildWebManifest>): string[] {
    return [
        manifest.id,
        manifest.start_url,
        manifest.scope,
        ...(manifest.icons ?? []).map(icon => icon.src),
        ...(manifest.shortcuts ?? []).flatMap(shortcut => [shortcut.url, ...(shortcut.icons ?? []).map(i => i.src)]),
    ].filter((url): url is string => typeof url === "string");
}

describe("buildWebManifest", () => {
    it("is installable: name, standalone display, start URL and both icon purposes", () => {
        const manifest = buildWebManifest("");
        expect(manifest.short_name).toBe("GitMastery");
        expect(manifest.display).toBe("standalone");
        expect(manifest.start_url).toBe("/");
        expect(manifest.scope).toBe("/");
        expect(manifest.id).toBe("/");
        const icons = manifest.icons ?? [];
        expect(icons.some(icon => icon.sizes === "192x192" && icon.purpose === "any")).toBe(true);
        expect(icons.some(icon => icon.sizes === "512x512" && icon.purpose === "any")).toBe(true);
        expect(icons.some(icon => icon.purpose === "maskable")).toBe(true);
    });

    it("paints the splash and title bar in gm-void", () => {
        const manifest = buildWebManifest("");
        expect(APP_BACKGROUND).toBe("#0c091f");
        expect(manifest.background_color).toBe(APP_BACKGROUND);
        expect(manifest.theme_color).toBe(APP_BACKGROUND);
    });

    it("offers shortcuts to static pages that open offline", () => {
        const shortcuts = buildWebManifest("").shortcuts ?? [];
        expect(shortcuts.map(shortcut => shortcut.url)).toEqual(["/level/", "/playground/", "/arcade/", "/rescue/"]);
    });

    it("puts every URL under the basePath of a project-page build", () => {
        const manifest = buildWebManifest("/Git-Mastery");
        expect(manifest.start_url).toBe("/Git-Mastery/");
        expect(manifest.scope).toBe("/Git-Mastery/");
        const urls = urlsOf(manifest);
        expect(urls.length).toBeGreaterThan(6);
        for (const url of urls) {
            expect(url.startsWith("/Git-Mastery/")).toBe(true);
        }
    });

    it("keeps every URL inside the scope, which an installed app requires", () => {
        for (const basePath of ["", "/Git-Mastery", "Git-Mastery/"]) {
            const manifest = buildWebManifest(basePath);
            const scope = manifest.scope ?? "";
            for (const url of urlsOf(manifest)) {
                expect(url.startsWith(scope)).toBe(true);
                expect(url).not.toContain("//");
            }
        }
    });
});
