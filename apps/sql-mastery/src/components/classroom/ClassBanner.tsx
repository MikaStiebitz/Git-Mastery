"use client";

import { ArrowRight, School, X } from "lucide-react";
import Link from "next/link";
import { useSyncExternalStore } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import {
    cachedClassFor,
    classPath,
    hideClassBar,
    ownClassProgress,
    readClassCache,
    readHiddenClass,
    subscribeClassCache,
} from "~/lib/classroom";
import { useProgress } from "~/lib/progress";

import { useClassroomAccount } from "./shared";

// The static HTML cannot know whether anyone is in a class, so it renders nothing and the bar
// appears right after hydration.
const onServer = () => null;

/**
 * A slim bar for a learner who is in a class: which class, how far they are in it, and the way to
 * the class page. Read from the cache the classroom keeps, so it costs no request. On a level page
 * (`levelId`) it only shows when that level belongs to the class.
 *
 * Absent without accounts, signed out, for a teacher, outside any class, and once hidden for this
 * class.
 */
export function ClassBanner({ levelId, className = "" }: { levelId?: string; className?: string }) {
    const { t } = useI18n();
    const account = useClassroomAccount();
    const progress = useProgress();
    const cache = useSyncExternalStore(subscribeClassCache, readClassCache, onServer);
    const hidden = useSyncExternalStore(subscribeClassCache, readHiddenClass, onServer);

    if (!account?.signedIn || account.role === "teacher") return null;
    const active = cachedClassFor(cache, account.username);
    if (!active || hidden === String(active.id)) return null;
    if (levelId !== undefined && !active.levels.includes(levelId)) return null;

    const own = ownClassProgress(active.levels, progress);
    const ratio = own.total ? own.done / own.total : 0;

    return (
        <div className={className}>
            <nav
                aria-label={t("classroom.banner.label")}
                className="border-gm-line bg-gm-night relative flex min-h-14 items-center gap-2 overflow-hidden rounded-[10px] border-2 py-1.5 ps-2 pe-1.5 sm:gap-3 sm:ps-3">
                <span
                    className="border-gm-grape-edge bg-gm-grape text-gm-ink flex h-8 w-8 shrink-0 items-center justify-center rounded-[0.6rem] border-2"
                    aria-hidden="true">
                    <School className="h-4 w-4" />
                </span>
                <p className="flex min-w-0 flex-1 flex-col gap-x-3 sm:flex-row sm:items-baseline">
                    <span className="text-gm-ink truncate text-sm font-semibold">
                        <span className="sr-only">{t("classroom.banner.label")}: </span>
                        {active.name}
                    </span>
                    <span className="text-gm-ink-dim shrink-0 [font-family:var(--font-code)] text-xs tabular-nums">
                        {t("classroom.banner.progress", { done: own.done, total: own.total })}
                    </span>
                </p>
                <Link
                    href={classPath(active.id)}
                    className="text-gm-ink-soft hover:bg-gm-deep hover:text-gm-ink focus-visible:outline-gm-cyan inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-[0.7rem] px-2.5 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-2">
                    {/* One label: visible where there is room, spoken everywhere. */}
                    <span className="max-sm:sr-only">{t("classroom.banner.open")}</span>
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
                <button
                    type="button"
                    onClick={() => hideClassBar(active.id)}
                    title={t("classroom.banner.hide")}
                    aria-label={t("classroom.banner.hide")}
                    className="text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink focus-visible:outline-gm-cyan flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center rounded-[0.7rem] transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-2">
                    <X className="h-4 w-4" aria-hidden="true" />
                </button>
                {/* The class's progress as a mint line along the bar's lower edge. Decorative: the
                    numbers are in the text. */}
                <span className="bg-gm-deep absolute inset-x-0 bottom-0 h-1" aria-hidden="true">
                    <span
                        className="bg-gm-lime block h-full transition-[width] duration-500 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
                        style={{ width: `${Math.round(ratio * 100)}%` }}
                    />
                </span>
            </nav>
        </div>
    );
}
