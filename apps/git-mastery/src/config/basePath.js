// @ts-check

/**
 * Where the static export is served from.
 *
 * Production runs on a custom domain at the root, but the same build also has to work as a GitHub
 * project page (`https://<user>.github.io/<repo>/`) for forks. Three places need to agree on that
 * prefix — `next.config.js` (routing and assets), the service-worker build (precache URLs and cache
 * names) and the client (worker URL, scope, manifest) — so the rule lives here once, as plain
 * JavaScript, because `next.config.js` and the post-build script both run in Node without a
 * TypeScript loader.
 */

/**
 * The basePath for this build, read from the environment the build runs in.
 *
 * A GitHub Actions build of a project page is served from `/<repo>`; a build for a custom domain (or
 * any build outside Actions, including local ones) is served from the root.
 *
 * @param {Record<string, string | undefined>} env usually `process.env`
 * @returns {string} `""` for the root, otherwise `/<repo>` without a trailing slash
 */
export function resolveBasePath(env) {
    const isGitHubActions = env.GITHUB_ACTIONS === "true";
    const repositoryName = env.GITHUB_REPOSITORY?.split("/")[1] ?? "";
    const siteUrl = env.SITE_URL ?? "";
    const siteHost =
        siteUrl
            .replace(/^https?:\/\//, "")
            .split("/")[0]
            ?.toLowerCase() ?? "";
    const siteUsesGithubPagesDomain = siteHost.endsWith("github.io");
    const hasCustomDomain = Boolean(env.GITHUB_PAGES_CUSTOM_DOMAIN) || Boolean(siteHost && !siteUsesGithubPagesDomain);
    const useRepoBasePath = isGitHubActions && repositoryName && !hasCustomDomain;

    return useRepoBasePath ? normaliseBasePath(repositoryName) : "";
}

/**
 * One spelling for a basePath, whatever the caller was handed: `""` for the root, otherwise a single
 * leading slash and no trailing one (`"Git-Mastery/"` and `"/Git-Mastery"` both become
 * `"/Git-Mastery"`). Every URL in the PWA is built as `${basePath}/…`, so this is what keeps them
 * from growing a double slash or losing the prefix.
 *
 * @param {string | null | undefined} value
 * @returns {string}
 */
export function normaliseBasePath(value) {
    const trimmed = (value ?? "").trim().replace(/^\/+|\/+$/g, "");
    return trimmed ? `/${trimmed}` : "";
}
