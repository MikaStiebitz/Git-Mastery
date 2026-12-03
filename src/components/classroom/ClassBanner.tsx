"use client";

import { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { ArrowLeft, School, X } from "lucide-react";

import { useLocalProgress } from "~/components/classroom/student/hooks";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { classHref, classProgress, cleanLevelRefs, getActiveClass, levelRef, setActiveClass } from "~/lib/classroom";
import type { ActiveClass } from "~/lib/classroom";

/** Fired here when the strip itself forgets the class, so it can drop out at once. */
const ACTIVE_CLASS_EVENT = "gitmastery:active-class";

function subscribe(onChange: () => void) {
    window.addEventListener(ACTIVE_CLASS_EVENT, onChange);
    return () => window.removeEventListener(ACTIVE_CLASS_EVENT, onChange);
}

// The stored class as a string, so two reads of the same class compare equal and React does not
// see a "change" on every render.
function readActive(): string | null {
    const active = getActiveClass();
    return active ? JSON.stringify(active) : null;
}

// The static HTML cannot know what this tab is playing, so the server (and hydration) render
// nothing and the strip appears right after.
const readOnServer = () => null;

/**
 * A slim strip above a level that belongs to the class being played: which class, where this
 * level sits in it, and the way back to the class page.
 *
 * It only appears while the level is one of the active class's levels, so wandering off to an
 * unrelated level (or opening the game in a new tab) quietly drops it. The class is read on every
 * render, so when `next` carries the player into or out of the class, the strip follows.
 */
export function ClassBanner() {
    const { t } = useLanguage();
    const { currentStage, currentLevel } = useGameContext();
    const { completed } = useLocalProgress();
    const stored = useSyncExternalStore(subscribe, readActive, readOnServer);
    const active = useMemo(() => (stored ? (JSON.parse(stored) as ActiveClass) : null), [stored]);

    if (!active) return null;

    const levels = cleanLevelRefs(active.levels);
    const index = levels.indexOf(levelRef(currentStage, currentLevel));
    if (index === -1) return null;

    const progress = classProgress(levels, completed);
    const href = classHref(active.id, active.preview ? { preview: "1" } : {});
    const position = t("classroom.banner.position")
        .replace("{index}", String(index + 1))
        .replace("{total}", String(levels.length));

    return (
        <nav
            aria-label={t("classroom.banner.label")}
            className="border-gm-line bg-gm-night relative mb-3 flex min-h-14 items-center gap-2 overflow-hidden rounded-[1rem] border-2 py-1.5 ps-2 pe-1.5 sm:mb-4 sm:gap-3 sm:ps-3">
            <span
                className="border-gm-grape-edge bg-gm-grape text-gm-ink flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.6rem] border-2"
                aria-hidden="true">
                <School className="h-4 w-4" />
            </span>

            <p className="flex min-w-0 flex-1 flex-col gap-x-3 sm:flex-row sm:items-baseline">
                <span className="text-gm-ink truncate text-sm font-semibold">{active.name}</span>
                <span className="text-gm-ink-dim flex shrink-0 items-center gap-2 text-xs tabular-nums">
                    {position}
                    {active.preview && (
                        <span className="gm-chip border-gm-grape-hi text-gm-ink-soft py-0 text-[11px]">
                            {t("classroom.preview.chip")}
                        </span>
                    )}
                </span>
            </p>

            <Link
                href={href}
                className="text-gm-ink-soft hover:bg-gm-deep hover:text-gm-ink focus-visible:outline-gm-cyan inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-[0.7rem] px-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-2">
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                {/* One label: visible where there is room, spoken everywhere. */}
                <span className="max-sm:sr-only">{t("classroom.banner.back")}</span>
            </Link>

            <button
                type="button"
                onClick={() => {
                    setActiveClass(null);
                    window.dispatchEvent(new Event(ACTIVE_CLASS_EVENT));
                }}
                title={t("classroom.banner.dismiss")}
                aria-label={t("classroom.banner.dismiss")}
                className="text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink focus-visible:outline-gm-cyan flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[0.7rem] transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-2">
                <X className="h-4 w-4" aria-hidden="true" />
            </button>

            {/* The class's progress as a lime line along the strip's lower edge. Decorative: the
                class page states the numbers, and this only has to move when a level is cleared. */}
            <span className="bg-gm-deep absolute inset-x-0 bottom-0 h-1" aria-hidden="true">
                <span
                    className="bg-gm-lime block h-full transition-[width] duration-500 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
                    style={{ width: `${Math.round(progress.ratio * 100)}%` }}
                />
            </span>
        </nav>
    );
}
