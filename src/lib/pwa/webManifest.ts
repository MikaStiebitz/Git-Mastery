import type { MetadataRoute } from "next";
import { normaliseBasePath } from "~/config/basePath.js";

/**
 * `gm-void`, the page background, as hex: the splash screen and the title bar of the installed app
 * are the same colour as the first frame the game paints, so launching it never flashes.
 */
export const APP_BACKGROUND = "#0c091f";

/**
 * The web app manifest, with every URL under the deployment's basePath.
 *
 * Next does not rewrite the manifest's contents for a basePath, so a project-page build with a bare
 * `"/"` would install an app that starts outside its own scope. Everything is spelled out from the
 * one basePath instead.
 *
 * No `screenshots`: the richer install sheet they unlock needs real captures at exact sizes, and a
 * stale or made-up screenshot is worse than the plain sheet.
 */
export function buildWebManifest(basePath: string): MetadataRoute.Manifest {
    const base = normaliseBasePath(basePath);
    const url = (path = "") => `${base}/${path}`;

    return {
        // A stable identity, so a future change of start_url does not turn the installed app into a
        // second, different app.
        id: url(),
        name: "GitMastery – Learn Git by Playing",
        short_name: "GitMastery",
        description:
            "Learn Git by playing: type real commands, watch the commit graph react and clear levels. Works offline once installed.",
        start_url: url(),
        scope: url(),
        display: "standalone",
        background_color: APP_BACKGROUND,
        theme_color: APP_BACKGROUND,
        lang: "en",
        dir: "ltr",
        categories: ["education", "games", "developer"],
        icons: [
            { src: url("icon-192.png"), sizes: "192x192", type: "image/png", purpose: "any" },
            { src: url("icon-512.png"), sizes: "512x512", type: "image/png", purpose: "any" },
            { src: url("icon-maskable-512.png"), sizes: "512x512", type: "image/png", purpose: "maskable" },
        ],
        // Long-press / right-click menu of the installed app. All four are static pages, so they open
        // offline too; "Continue" lands on /level/, which picks up the saved stage and level. The
        // emergency finder is the one to open from the home screen when something real just broke.
        shortcuts: [
            {
                name: "Continue playing",
                short_name: "Continue",
                description: "Jump back into the level you were playing",
                url: url("level/"),
                icons: [{ src: url("icon-192.png"), sizes: "192x192", type: "image/png" }],
            },
            {
                name: "Playground",
                short_name: "Playground",
                description: "A free Git sandbox with no goals",
                url: url("playground/"),
                icons: [{ src: url("icon-192.png"), sizes: "192x192", type: "image/png" }],
            },
            {
                name: "Arcade",
                short_name: "Arcade",
                description: "Quick Git mini games",
                url: url("arcade/"),
                icons: [{ src: url("icon-192.png"), sizes: "192x192", type: "image/png" }],
            },
            {
                name: "Git rescue: Help, I …",
                short_name: "Git rescue",
                description: "Find the fix for a Git mistake you just made",
                url: url("rescue/"),
                icons: [{ src: url("icon-192.png"), sizes: "192x192", type: "image/png" }],
            },
        ],
    };
}
