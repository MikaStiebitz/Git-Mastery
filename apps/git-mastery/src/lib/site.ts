const defaultSiteUrl = "https://gitmastery.me";

export function getSiteUrl() {
    return process.env.SITE_URL?.replace(/\/$/, "") ?? defaultSiteUrl;
}

export function getPageUrl(pathname = "") {
    const siteUrl = getSiteUrl();
    const normalizedPath = pathname.startsWith("/") ? pathname : `/${pathname}`;
    return `${siteUrl}${normalizedPath}`;
}

/**
 * The sister game for SQL. Its navbar and footer link back here (apps/sql-mastery/src/lib/site.ts,
 * GIT_MASTERY_URL), and both directions open in the same tab.
 */
export const SQL_MASTERY_URL = "https://sqlmastery.app";
/** A product name, so it stays the same in every language, like "GitMastery" next to the logo. */
export const SQL_MASTERY_NAME = "SQL Mastery";
