"use client";

import { MonitorSmartphone } from "lucide-react";
import { useLanguage } from "~/contexts/LanguageContext";
import { useInstall } from "~/lib/pwa/hooks";
import { cn } from "~/lib/utils";

/**
 * "Install app" as a footer row: always there when this browser can install the game, never there
 * when it cannot or when the game already runs as an app. It is the quiet, permanent way in; the home
 * page card is the one that asks, and can be dismissed.
 *
 * The row keeps the footer's 36px rhythm; an invisible 44px hit area (`after:`) makes it as easy to
 * tap as a full-size control without pushing its neighbours apart.
 */
export function InstallAppButton({ className }: { className?: string }) {
    const { t } = useLanguage();
    const { mode, install } = useInstall();
    if (!mode) return null;

    return (
        <button
            type="button"
            onClick={install}
            className={cn("relative after:absolute after:inset-x-0 after:-inset-y-1 after:content-['']", className)}>
            <MonitorSmartphone className="text-gm-ink-dim h-4 w-4" aria-hidden="true" />
            {t("pwa.install.action")}
        </button>
    );
}
