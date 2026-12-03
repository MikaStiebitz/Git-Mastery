/**
 * Marks <html> while the browser reports no connection, before the first paint.
 *
 * The offline strip under the navbar (OfflineNotice) is part of the page flow. If React decided
 * whether to show it, an offline start (the installed app on a train) would paint the page without
 * it, hydrate, and then push everything down by the strip's height: a layout jump on every page. So
 * this tiny script runs inline at the top of <body>, sets the attribute before anything is painted,
 * and keeps it current; the strip is always in the markup and CSS shows it while the attribute is set.
 *
 * Kept in sync by hand with the `[html[data-offline]_&]` variant in OfflineNotice.tsx, since Tailwind
 * class names cannot be built from a constant.
 */
export const OFFLINE_ATTRIBUTE = "data-offline";

export const OFFLINE_FLAG_SCRIPT = `(function(){var root=document.documentElement;function sync(){root.toggleAttribute("${OFFLINE_ATTRIBUTE}",!navigator.onLine)}sync();window.addEventListener("online",sync);window.addEventListener("offline",sync)})();`;
