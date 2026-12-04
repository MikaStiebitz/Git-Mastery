/**
 * SQL Mastery is a static export like Git Mastery. It is meant for Cloudflare Pages at the root of
 * its own domain, so there is no basePath unless SQL_MASTERY_BASE_PATH asks for one (a preview under
 * a sub-path, for example).
 */
const rawBasePath = (process.env.SQL_MASTERY_BASE_PATH ?? "").trim().replace(/^\/+|\/+$/g, "");
const basePath = rawBasePath ? `/${rawBasePath}` : "";

/** @type {import("next").NextConfig} */
const config = {
    output: "export",
    basePath,
    assetPrefix: basePath || undefined,
    env: {
        NEXT_PUBLIC_BASE_PATH: basePath,
    },

    // Workspace packages ship TypeScript source; Next compiles them like the app's own files.
    transpilePackages: ["@mastery/account", "@mastery/i18n", "@mastery/sql-engine", "@mastery/ui"],

    trailingSlash: true,
    images: { unoptimized: true },

    turbopack: {
        resolveAlias: {
            // @sqlite.org/sqlite-wasm also ships a ready-made worker ("Worker API #1") that it starts with
            // `new Worker(new URL(<computed>))`, which Turbopack cannot resolve. SQL Mastery runs its own
            // worker (@mastery/sql-engine/worker), so that file is replaced by an empty module.
            "./sqlite3-worker1.mjs": "./src/lib/empty.js",
        },
    },
};

export default config;
