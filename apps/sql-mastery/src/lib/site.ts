/**
 * Where SQL Mastery lives. A build can point it elsewhere with SQL_MASTERY_SITE_URL (a staging
 * copy, for example); canonical links, the sitemap and robots.txt all follow it.
 */
export const SITE_URL = (process.env.SQL_MASTERY_SITE_URL?.trim() || "https://sqlmastery.app").replace(/\/+$/, "");

/** An absolute URL on this site, for a path such as "/levels/where/". */
export function pageUrl(path = "/"): string {
    return `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
}

/** Where the sister game lives, and this repository. */
export const GIT_MASTERY_URL = "https://gitmastery.me";
export const REPOSITORY_URL = "https://github.com/MikaStiebitz/Dev-Mastery";
/** Both games are run by the same person, so the legal notice is shared. */
export const IMPRINT_URL = "https://gitmastery.me/impressum/";
