"use client";

import { useCallback, useId, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import { MonitorSmartphone, X } from "lucide-react";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { textDirection } from "~/lib/languages";
import { focusBefore } from "~/lib/pwa/focus";
import { useInstall } from "~/lib/pwa/hooks";
import { cn } from "~/lib/utils";
import { ProgressManager } from "~/models/ProgressManager";
import { AppKeycap } from "./AppKeycap";

/** Set once the player hides the card; the footer link stays as the quiet way in. */
const DISMISSED_KEY = "gitmastery-install-card-dismissed";

/** Covers browsers that block storage: there the card stays hidden for the rest of the visit. */
let dismissedThisPage = false;
const dismissListeners = new Set<() => void>();

function readDismissed(): boolean {
    if (dismissedThisPage) return true;
    try {
        return localStorage.getItem(DISMISSED_KEY) !== null;
    } catch {
        return false;
    }
}

function rememberDismissed() {
    dismissedThisPage = true;
    try {
        localStorage.setItem(DISMISSED_KEY, new Date().toISOString());
    } catch {
        // Storage blocked: the module flag above hides it for this visit, the best this browser allows.
    }
    for (const listener of dismissListeners) listener();
}

function subscribeDismissed(listener: () => void) {
    dismissListeners.add(listener);
    window.addEventListener("storage", listener);
    return () => {
        dismissListeners.delete(listener);
        window.removeEventListener("storage", listener);
    };
}

function subscribeProgress(listener: () => void) {
    window.addEventListener(ProgressManager.CHANGE_EVENT, listener);
    window.addEventListener("storage", listener);
    return () => {
        window.removeEventListener(ProgressManager.CHANGE_EVENT, listener);
        window.removeEventListener("storage", listener);
    };
}

/**
 * The install offer on the home page, directly under the player's HUD.
 *
 * Placement: the HUD is where a returning player looks first — points, level, "continue" — so an
 * offer about *their* game belongs right there, and nowhere a first-time visitor is still deciding
 * whether to play at all. It therefore only appears once at least one level is cleared: installing
 * is worth suggesting to someone who plays, not to someone who just arrived.
 *
 * Shape: a recessed slot (void with a dashed border) rather than another raised night panel, so it
 * reads as an optional add-on to the HUD above it, not as a second HUD competing with "continue".
 * Its button is the quiet arcade key for the same reason, with a grape icon (the app itself, `main`);
 * lime stays with the one primary action. One click hides it for good.
 *
 * Timing: the browser's install event can arrive seconds after the page, when the player may already
 * have scrolled down to the stage map. Inserting the card then would push what they are reading down
 * by its whole height. So the card is placed only if, at the moment it becomes available, its slot is
 * still below the visible part of the page (always true on arrival: the hero fills the first screen);
 * otherwise it sits this visit out, and the footer's install row is there instead.
 */
export function InstallCard({ className }: { className?: string }) {
    const { t, language } = useLanguage();
    const { mode, install } = useInstall();
    const { progressManager } = useGameContext();
    const titleId = useId();
    const slotRef = useRef<HTMLDivElement>(null);
    const cardRef = useRef<HTMLDivElement>(null);
    const [placement, setPlacement] = useState<"undecided" | "shown" | "skipped">("undecided");

    // Both inputs live in localStorage, so the static render (server snapshot) never shows the card;
    // the client decides after hydration and stays in sync when a level is cleared or it is dismissed.
    const hasClearedALevel = useCallback(
        () => Object.values(progressManager.getProgress().completedLevels).some(levels => (levels?.length ?? 0) > 0),
        [progressManager],
    );
    const played = useSyncExternalStore(subscribeProgress, hasClearedALevel, () => false);
    const dismissed = useSyncExternalStore(subscribeDismissed, readDismissed, () => true);
    const available = mode !== null && played && !dismissed;

    // A layout effect, so the decision is made before the browser paints the card (or its absence).
    // Decided once per page view: a card that went away (installed, dismissed) does not come back.
    useLayoutEffect(() => {
        if (placement === "undecided" && available) {
            const slotTop = slotRef.current?.getBoundingClientRect().top ?? 0;
            setPlacement(slotTop >= window.innerHeight ? "shown" : "skipped");
        } else if (placement === "shown" && !available) {
            setPlacement("skipped");
        }
    }, [available, placement]);

    const dismiss = () => {
        // The focused button is about to disappear: keep keyboard focus next to where it was.
        if (cardRef.current?.contains(document.activeElement)) focusBefore(cardRef.current);
        rememberDismissed();
    };

    // The empty slot marks where the card would go, for the measurement above.
    if (placement !== "shown" || !available) return <div ref={slotRef} />;

    return (
        // A plain block with its own heading, not an <aside>: an install offer is no complementary
        // landmark, and one nested in <main> would only clutter a screen reader's landmark list.
        // In the reader's direction, so a Persian sentence that starts with "GitMastery" still reads
        // from the right; every class here is logical, so keycap and close button mirror with it.
        <div
            ref={cardRef}
            dir={textDirection(language)}
            lang={language}
            className={cn(
                // A grid rather than nested rows so that on a phone the body text gets the full width
                // under the keycap and title, instead of a narrow column squeezed beside the keycap.
                "border-gm-line relative grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 gap-y-3 rounded-[1.4rem] border-2 border-dashed p-5 sm:grid-cols-[auto_minmax(0,1fr)_auto] sm:gap-x-5 sm:gap-y-1 sm:p-6 sm:pe-20",
                className,
            )}>
            <AppKeycap className="sm:row-span-2" />
            {/* pe-10 keeps the title clear of the close button, which sits beside it on a phone. */}
            <h2
                id={titleId}
                className="text-gm-ink pe-10 text-lg leading-snug font-bold text-balance sm:self-end sm:pe-0">
                {t("pwa.install.cardTitle")}
            </h2>
            <p className="text-gm-ink-soft col-span-2 max-w-[60ch] text-sm leading-relaxed text-pretty sm:col-span-1 sm:col-start-2 sm:self-start sm:text-base">
                {t("pwa.install.cardBody")}
            </p>

            <button
                type="button"
                onClick={install}
                className="btn-arcade btn-arcade-sm btn-arcade-night col-span-2 mt-1 w-full sm:col-span-1 sm:col-start-3 sm:row-span-2 sm:row-start-1 sm:mt-0 sm:w-auto">
                <MonitorSmartphone className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                {t("pwa.install.action")}
            </button>

            {/* A 44px target around the 36px close square the dialogs use; on a phone it lines up with
                the keycap's centre, from sm on with the middle of the card. */}
            <button
                type="button"
                onClick={dismiss}
                aria-label={t("pwa.install.cardDismiss")}
                title={t("pwa.install.cardDismiss")}
                className="group focus-visible:outline-gm-cyan absolute end-2.5 top-6.5 inline-flex h-11 w-11 cursor-pointer items-center justify-center rounded-[0.85rem] focus-visible:outline-3 focus-visible:-outline-offset-2 sm:end-4 sm:top-1/2 sm:-translate-y-1/2">
                <span className="border-gm-line text-gm-ink-dim group-hover:border-gm-coral group-hover:text-gm-coral inline-flex h-9 w-9 items-center justify-center rounded-[0.7rem] border-2 transition-colors duration-150">
                    <X className="h-4 w-4" aria-hidden="true" />
                </span>
            </button>
        </div>
    );
}
