import { describe, expect, it } from "vitest";
import { normaliseBasePath, resolveBasePath } from "~/config/basePath.js";

describe("resolveBasePath", () => {
    it("serves local builds from the root", () => {
        expect(resolveBasePath({})).toBe("");
        expect(resolveBasePath({ GITHUB_REPOSITORY: "someone/Git-Mastery" })).toBe("");
    });

    it("serves a GitHub Actions build of a project page from /<repo>", () => {
        expect(resolveBasePath({ GITHUB_ACTIONS: "true", GITHUB_REPOSITORY: "someone/Git-Mastery" })).toBe(
            "/Git-Mastery",
        );
    });

    it("treats a github.io SITE_URL as a project page too", () => {
        expect(
            resolveBasePath({
                GITHUB_ACTIONS: "true",
                GITHUB_REPOSITORY: "someone/Git-Mastery",
                SITE_URL: "https://someone.github.io/Git-Mastery",
            }),
        ).toBe("/Git-Mastery");
    });

    it("serves a custom domain from the root, however the domain is declared", () => {
        const actions = { GITHUB_ACTIONS: "true", GITHUB_REPOSITORY: "MikaStiebitz/Git-Mastery" };
        expect(resolveBasePath({ ...actions, GITHUB_PAGES_CUSTOM_DOMAIN: "gitmastery.me" })).toBe("");
        expect(resolveBasePath({ ...actions, SITE_URL: "https://gitmastery.me" })).toBe("");
        // The production deploy sets both.
        expect(
            resolveBasePath({
                ...actions,
                SITE_URL: "https://gitmastery.me",
                GITHUB_PAGES_CUSTOM_DOMAIN: "gitmastery.me",
            }),
        ).toBe("");
    });
});

describe("normaliseBasePath", () => {
    it.each([
        [undefined, ""],
        [null, ""],
        ["", ""],
        ["/", ""],
        ["//", ""],
        ["Git-Mastery", "/Git-Mastery"],
        ["/Git-Mastery", "/Git-Mastery"],
        ["/Git-Mastery/", "/Git-Mastery"],
        ["Git-Mastery/", "/Git-Mastery"],
        [" /nested/path/ ", "/nested/path"],
    ])("normalises %j to %j", (input, expected) => {
        expect(normaliseBasePath(input)).toBe(expected);
    });
});
