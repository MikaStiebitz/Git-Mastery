"use client";

import { useCallback, useEffect, useMemo, useState } from "react";

import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { completedRefs } from "~/lib/classroom";
import type { LevelRef } from "~/lib/classroomApi";
import { levelStarCount } from "~/lib/stars";
import { ProgressManager } from "~/models/ProgressManager";
import { translations } from "~/translations";
import { fillTemplate } from "~/lib/fillTemplate";

export interface LocalProgress {
    /** Every level this device has cleared, as refs. */
    completed: ReadonlySet<LevelRef>;
    /** 0 for a level not cleared here, otherwise 1–3. */
    starsFor: (ref: LevelRef) => number;
}

/**
 * The student's own progress, straight from this device's save.
 *
 * Deliberately local rather than the account's synced copy: the student should see a level turn
 * green the moment they clear it, not after the next upload. The teacher's view is the one that
 * waits for the sync, and the class page says so while uploads are pending.
 */
export function useLocalProgress(): LocalProgress {
    const { progressManager } = useGameContext();
    const [snapshot, setSnapshot] = useState(() => progressManager.getProgress());

    useEffect(() => {
        const read = () => setSnapshot(progressManager.getProgress());
        read();
        // Fired after every save, including the cloud state adopted after a sign-in or a sync.
        window.addEventListener(ProgressManager.CHANGE_EVENT, read);
        return () => window.removeEventListener(ProgressManager.CHANGE_EVENT, read);
    }, [progressManager]);

    return useMemo(() => {
        const completed = completedRefs(snapshot.completedLevels);
        return {
            completed,
            starsFor: (ref: LevelRef) => levelStarCount(snapshot.levelStars, ref, completed.has(ref)),
        };
    }, [snapshot]);
}

/**
 * `t()` for counted strings: picks `base.one` / `base.other` by the language's plural rules
 * (falling back to `.other` where a language defines no separate form) and fills in `{count}`.
 */
export function usePlural(): (base: string, count: number) => string {
    const { t, language } = useLanguage();
    return useCallback(
        (base: string, count: number) => {
            const own = translations[language] as Record<string, string>;
            const english = translations.en as Record<string, string>;
            let form: string;
            try {
                form = new Intl.PluralRules(language).select(count);
            } catch {
                form = count === 1 ? "one" : "other";
            }
            const candidate = `${base}.${form}`;
            const key = candidate in own || candidate in english ? candidate : `${base}.other`;
            return fillTemplate(t(key), { count: count.toLocaleString(language) });
        },
        [t, language],
    );
}

/** "3 Dec 2026" in the reader's language and calendar. "" for an unparseable timestamp. */
export function formatDay(iso: string, language: string): string {
    const time = Date.parse(iso);
    if (Number.isNaN(time)) return "";
    try {
        return new Intl.DateTimeFormat(language, { dateStyle: "medium" }).format(time);
    } catch {
        return new Date(time).toDateString();
    }
}
