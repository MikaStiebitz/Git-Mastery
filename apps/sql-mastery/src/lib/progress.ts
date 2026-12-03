"use client";

import { useSyncExternalStore } from "react";

import { ALL_LEVELS } from "~/content";

/**
 * The learner's progress, kept in localStorage on this device. SQL Mastery has no accounts yet, and
 * its progress is its own: nothing here touches Git Mastery's keys.
 */

export const PROGRESS_KEY = "sql-mastery-progress";
const CHANGE_EVENT = "sql-mastery-progress-change";

export type Stars = 1 | 2 | 3;

export interface LevelRecord {
    stars: Stars;
    /** ISO time of the first completion. */
    at: string;
}

export interface Progress {
    version: 1;
    levels: Readonly<Record<string, LevelRecord>>;
}

export const EMPTY_PROGRESS: Progress = { version: 1, levels: {} };

/** Points per completed level, like Git Mastery. */
export const XP_PER_LEVEL = 10;

/** Stars from the number of statements that failed with an error: Git Mastery's rule. */
export function starsFor(mistakes: number): Stars {
    if (mistakes === 0) return 3;
    if (mistakes <= 2) return 2;
    return 1;
}

function isRecord(value: unknown): value is LevelRecord {
    if (!value || typeof value !== "object") return false;
    const { stars, at } = value as Partial<LevelRecord>;
    return (stars === 1 || stars === 2 || stars === 3) && typeof at === "string";
}

/** Reads stored progress, dropping anything malformed instead of failing on it. */
export function parseProgress(raw: string | null): Progress {
    if (!raw) return EMPTY_PROGRESS;
    try {
        const parsed = JSON.parse(raw) as { version?: unknown; levels?: unknown };
        if (parsed.version !== 1 || !parsed.levels || typeof parsed.levels !== "object") return EMPTY_PROGRESS;
        const levels: Record<string, LevelRecord> = {};
        for (const [id, record] of Object.entries(parsed.levels as Record<string, unknown>)) {
            if (isRecord(record)) levels[id] = { stars: record.stars, at: record.at };
        }
        return { version: 1, levels };
    } catch {
        return EMPTY_PROGRESS;
    }
}

/** Records a completion. A replay only ever raises the stars; the first completion time stays. */
export function withCompletion(progress: Progress, levelId: string, stars: Stars, now: Date): Progress {
    const previous = progress.levels[levelId];
    if (previous && previous.stars >= stars) return progress;
    return {
        version: 1,
        levels: { ...progress.levels, [levelId]: { stars, at: previous?.at ?? now.toISOString() } },
    };
}

/** A level is open when it is the first one or the one before it is done. */
export function isUnlocked(progress: Progress, levelId: string): boolean {
    const index = ALL_LEVELS.findIndex(entry => entry.level.id === levelId);
    if (index <= 0) return index === 0;
    return Boolean(progress.levels[ALL_LEVELS[index - 1]!.level.id]);
}

/** The first level not yet done, or undefined when the course is finished. */
export function nextOpenLevel(progress: Progress) {
    return ALL_LEVELS.find(entry => !progress.levels[entry.level.id]);
}

export function summary(progress: Progress) {
    const records = ALL_LEVELS.map(entry => progress.levels[entry.level.id]).filter(Boolean) as LevelRecord[];
    return {
        completed: records.length,
        total: ALL_LEVELS.length,
        xp: records.length * XP_PER_LEVEL,
        stars: records.reduce((sum, record) => sum + record.stars, 0),
    };
}

// ── The store ────────────────────────────────────────────────────────────────

let cache: { raw: string | null; progress: Progress } | undefined;

function read(): Progress {
    let raw: string | null = null;
    try {
        raw = localStorage.getItem(PROGRESS_KEY);
    } catch {
        // Storage blocked: progress lasts for this page only.
    }
    if (cache && cache.raw === raw) return cache.progress;
    cache = { raw, progress: parseProgress(raw) };
    return cache.progress;
}

function subscribe(onChange: () => void) {
    const onStorage = (event: StorageEvent) => {
        if (event.key === PROGRESS_KEY) onChange();
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
        window.removeEventListener(CHANGE_EVENT, onChange);
        window.removeEventListener("storage", onStorage);
    };
}

export function completeLevel(levelId: string, stars: Stars) {
    const next = withCompletion(read(), levelId, stars, new Date());
    try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
    } catch {
        cache = { raw: cache?.raw ?? null, progress: next };
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * The progress, kept in sync across components and tabs. The server render (and the first client
 * render, during hydration) sees no progress, so the static HTML never depends on this device.
 */
export function useProgress(): Progress {
    return useSyncExternalStore(subscribe, read, () => EMPTY_PROGRESS);
}

/** False during the server render and hydration, true afterwards. */
export function useHydrated(): boolean {
    return useSyncExternalStore(
        noopSubscribe,
        () => true,
        () => false,
    );
}

const noopSubscribe = () => () => {};
