import { normalizeBaseUrl } from "@mastery/account/client";

/**
 * Build-time configuration, like Git Mastery's `src/env.js`.
 *
 * NEXT_PUBLIC_ACCOUNT_API_URL is the base URL of the optional account Worker, e.g.
 * https://gitmastery-accounts.<sub>.workers.dev. Leave it unset and accounts are simply absent: no
 * sign-in button, no network calls, and the game behaves exactly as it does without them.
 *
 * Public by nature: under `output: "export"` there is no server at runtime, so every NEXT_PUBLIC_
 * value is inlined into files served to everyone. Nothing secret may ever gain that prefix.
 */

/** The configured URL without trailing slashes, or "" when unset. A value that is not a URL fails the build. */
export function parseAccountApiUrl(raw: string | undefined): string {
    const url = normalizeBaseUrl(raw);
    if (!url) return "";
    let parsed: URL;
    try {
        parsed = new URL(url);
    } catch {
        throw new Error(`NEXT_PUBLIC_ACCOUNT_API_URL must be a URL, got "${raw}"`);
    }
    if (parsed.protocol !== "https:" && parsed.protocol !== "http:") {
        throw new Error(`NEXT_PUBLIC_ACCOUNT_API_URL must be an http(s) URL, got "${raw}"`);
    }
    return url;
}

// Spelled out in full so Next can inline it into the client bundle.
export const ACCOUNT_API_URL = parseAccountApiUrl(process.env.NEXT_PUBLIC_ACCOUNT_API_URL);

/**
 * The site token of Cloudflare Web Analytics (dashboard → Analytics & Logs → Web Analytics → the
 * site → "Manage site"). Public by design: it sits in every visitor's page source, and only says
 * which site a page view belongs to. Unset, the beacon is not loaded at all. A value that is not a
 * 32-character hex token is ignored (with a build-time warning) instead of shipping a script tag
 * that can never work.
 */
export function parseAnalyticsToken(raw: string | undefined): string {
    const token = raw?.trim() ?? "";
    if (!token) return "";
    if (!/^[0-9a-f]{32}$/i.test(token)) {
        console.warn("NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN is not a 32-character token, so Web Analytics stays off.");
        return "";
    }
    return token;
}

export const CLOUDFLARE_ANALYTICS_TOKEN = parseAnalyticsToken(process.env.NEXT_PUBLIC_CLOUDFLARE_ANALYTICS_TOKEN);
