/**
 * How (and whether) this browser can install GitMastery as an app.
 *
 * Pure functions over plain inputs, so every browser in the table below is covered by a unit test
 * instead of by whoever happens to own that phone. The hooks in installStore.ts feed them the live
 * `navigator` and `matchMedia`.
 */

/**
 * - `"ios"`: iPhone or iPad. There is no install event there; installing is a manual trip through the
 *   Share menu, so the app shows instructions instead of a button that does nothing.
 * - `"other"`: everything else. Chromium browsers fire `beforeinstallprompt` when the app is
 *   installable; Firefox and desktop Safari never do, and then nothing is offered at all.
 */
export type InstallPlatform = "ios" | "other";

/**
 * What the install entry points do: open the browser's own install prompt, show the iOS steps, or
 * stay hidden.
 */
export type InstallMode = "prompt" | "ios" | null;

export interface NavigatorInfo {
    userAgent: string;
    maxTouchPoints?: number;
}

/**
 * In-app browsers on iOS (Instagram, Facebook, …) are web views without a Share → Add to Home Screen
 * entry, and offering steps the player cannot follow is worse than offering nothing. Their user agents
 * lack the `Safari/` token that every real iOS browser (Safari, Chrome, Firefox, Edge) carries; the
 * explicit list catches the ones that add it anyway.
 */
const IN_APP_BROWSER = /\b(?:FBAN|FBAV|FBIOS|Instagram|Line\/|LinkedInApp|Snapchat|TikTok|musical_ly|Twitter)\b/i;

export function detectInstallPlatform({ userAgent, maxTouchPoints = 0 }: NavigatorInfo): InstallPlatform {
    const iPhoneOrIPod = /\b(?:iPhone|iPod)\b/.test(userAgent);
    const iPad = /\biPad\b/.test(userAgent);
    // iPadOS 13+ asks for desktop sites by default and then reports itself as a Mac. A Mac has no
    // touch screen, so touch points are what give it away.
    const iPadAsMac = /\bMacintosh\b/.test(userAgent) && maxTouchPoints > 1;

    if (!(iPhoneOrIPod || iPad || iPadAsMac)) return "other";
    if (!/\bSafari\//.test(userAgent) || IN_APP_BROWSER.test(userAgent)) return "other";
    return "ios";
}

/**
 * Display modes that only an installed app gets. `fullscreen` is deliberately missing: a normal
 * browser tab matches it too when the player presses F11, and that is not an installed app.
 */
export const INSTALLED_DISPLAY_MODES = [
    "(display-mode: standalone)",
    "(display-mode: minimal-ui)",
    "(display-mode: window-controls-overlay)",
] as const;

/**
 * Whether the game is already running as an installed app, where every install prompt is noise.
 * iOS before 16.4 does not support the display-mode query for home-screen apps and reports
 * `navigator.standalone` instead, so both are checked.
 */
export function isRunningInstalled(matches: (query: string) => boolean, navigatorStandalone?: boolean): boolean {
    return navigatorStandalone === true || INSTALLED_DISPLAY_MODES.some(query => matches(query));
}

export interface InstallState {
    /** Running as an installed app right now. */
    standalone: boolean;
    /** The browser reported a finished install in this session (`appinstalled`). */
    installed: boolean;
    /** A deferred `beforeinstallprompt` event is waiting to be used. */
    hasPrompt: boolean;
    platform: InstallPlatform;
}

export function resolveInstallMode({ standalone, installed, hasPrompt, platform }: InstallState): InstallMode {
    if (standalone || installed) return null;
    if (hasPrompt) return "prompt";
    if (platform === "ios") return "ios";
    return null;
}
