"use client";

import { CloudOff } from "lucide-react";
import { useLanguage } from "~/contexts/LanguageContext";
import { useOnlineStatus } from "~/lib/pwa/hooks";
import { cn } from "~/lib/utils";

/**
 * A calm strip under the navbar while the device is offline.
 *
 * Its job is reassurance, not alarm: the game runs entirely on this device, so nothing is broken, and
 * the one thing a player wonders — "is my progress lost?" — is answered in the same line. That is why
 * it uses no accent colour (coral would say "error", and nothing has gone wrong) and sits in the
 * `gm-deep` strip the design keeps for inset bars. It is part of the sticky header so it stays in view,
 * and full width so it costs the crowded phone navbar no space. It is one line at every width: on a
 * phone the reassurance is shortened, so the header does not grow by a second line on every page.
 *
 * Two halves, for two reasons:
 * - The visible strip is always in the markup and shown by CSS while <html data-offline> is set. An
 *   inline script sets that before the first paint (src/lib/pwa/offlineFlag.ts), so an offline start
 *   lays the page out with the strip from the beginning instead of pushing it down after hydration.
 * - What screen readers hear is a separate live region driven by React, rendered even while online:
 *   a region that already exists announces text added to it, which a region that appears together
 *   with its text does not reliably do. The visible strip is hidden from them, so nothing is read twice.
 *
 * `stripHidden` drops the visible strip while the phone navigation drawer is open: the drawer is sized
 * to the screen below the bar, and a strip above it would push the drawer's last item off screen.
 */
export function OfflineNotice({ stripHidden = false }: { stripHidden?: boolean }) {
    const online = useOnlineStatus();
    const { t } = useLanguage();

    return (
        <>
            <div
                aria-hidden="true"
                className={cn(
                    "border-gm-line bg-gm-deep hidden border-t-2",
                    // Must match OFFLINE_ATTRIBUTE in src/lib/pwa/offlineFlag.ts.
                    !stripHidden && "[html[data-offline]_&]:block",
                )}>
                {/* Centred as a group; if a long translation ever wraps on a very narrow screen, the
                    text stays start-aligned beside the icon instead of drifting away from it. */}
                <p className="text-gm-ink-soft container mx-auto flex items-center justify-center gap-2 px-4 py-2 text-sm leading-5">
                    <CloudOff className="text-gm-ink-dim h-4 w-4 shrink-0" />
                    <span className="min-w-0 text-start text-pretty">
                        <span className="text-gm-ink font-semibold">{t("pwa.offline.title")}</span>{" "}
                        <span className="sm:hidden">{t("pwa.offline.short")}</span>
                        <span className="hidden sm:inline">{t("pwa.offline.body")}</span>
                    </span>
                </p>
            </div>
            <div role="status" aria-live="polite" className="sr-only">
                {online ? null : `${t("pwa.offline.title")} ${t("pwa.offline.body")}`}
            </div>
        </>
    );
}
