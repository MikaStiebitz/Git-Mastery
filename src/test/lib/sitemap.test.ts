import { describe, expect, it } from "vitest";
import sitemap from "~/app/sitemap";
import { allStages } from "~/levels";
import { RESCUE_SITUATIONS } from "~/lib/rescue/situations";

describe("sitemap", () => {
    // Next writes each url into <loc> as it is, so it has to be valid XML text already.
    const raw = sitemap().map(entry => entry.url);
    const urls = raw.map(url => url.replace(/&amp;/g, "&"));

    it("escapes every ampersand, so the sitemap stays well-formed XML", () => {
        for (const url of raw) expect(url, url).not.toMatch(/&(?!amp;)|[<>"']/);
    });

    it("never doubles the slash after the host", () => {
        for (const url of urls) expect(new URL(url).pathname, url).not.toMatch(/\/\//);
    });

    it("lists every page with the trailing slash its canonical link uses", () => {
        for (const url of urls) expect(new URL(url).pathname, url).toMatch(/\/$/);
    });

    it("links levels with the stage key the game stores progress under", () => {
        const levelUrls = urls.filter(url => url.includes("?stage="));
        expect(levelUrls.length).toBeGreaterThan(0);
        for (const url of levelUrls) {
            const parsed = new URL(url);
            const stage = parsed.searchParams.get("stage")!;
            expect(Object.keys(allStages), url).toContain(stage);
            expect(parsed.pathname).toBe(`/${allStages[stage as keyof typeof allStages].id}/`);
            expect(Number(parsed.searchParams.get("level"))).toBeGreaterThan(0);
        }
    });

    it("lists the emergency finder and every one of its pages", () => {
        expect(urls).toContainEqual(expect.stringMatching(/\/rescue\/$/));
        for (const situation of RESCUE_SITUATIONS) {
            expect(urls).toContainEqual(expect.stringMatching(new RegExp(`/rescue/${situation.slug}/$`)));
        }
        expect(new Set(urls).size).toBe(urls.length);
    });
});
