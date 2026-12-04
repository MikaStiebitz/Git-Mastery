"use client";

import { useSyncExternalStore } from "react";

import { isChapterSlug, type ChapterSlug } from "./chapters";

/**
 * What the Basics area remembers on this device: which chapters the reader has ticked as read, and
 * which notation they prefer for relationship lines. It is optional and local only; nothing here
 * counts towards XP or the course progress.
 */

export const LEARN_KEY = "sql-mastery-learn";
const CHANGE_EVENT = "sql-mastery-learn-change";

/** How relationship ends are drawn: crow's foot symbols, or the short "1 / n" labels. */
export type Notation = "crow" | "label";

export interface LearnState {
    version: 1;
    /** Chapters ticked as read, with the time of the tick. */
    read: Readonly<Partial<Record<ChapterSlug, string>>>;
    notation: Notation;
}

export const EMPTY_LEARN: LearnState = { version: 1, read: {}, notation: "crow" };

/** Reads the stored state, dropping anything malformed instead of failing on it. */
export function parseLearn(raw: string | null): LearnState {
    if (!raw) return EMPTY_LEARN;
    try {
        const parsed = JSON.parse(raw) as { version?: unknown; read?: unknown; notation?: unknown };
        if (parsed.version !== 1) return EMPTY_LEARN;
        const read: Partial<Record<ChapterSlug, string>> = {};
        if (parsed.read && typeof parsed.read === "object") {
            for (const [slug, at] of Object.entries(parsed.read as Record<string, unknown>)) {
                if (isChapterSlug(slug) && typeof at === "string") read[slug] = at;
            }
        }
        const notation: Notation = parsed.notation === "label" ? "label" : "crow";
        return { version: 1, read, notation };
    } catch {
        return EMPTY_LEARN;
    }
}

/** Ticks a chapter as read, or takes the tick away. */
export function withRead(state: LearnState, slug: ChapterSlug, read: boolean, now: Date): LearnState {
    const next = { ...state.read };
    if (read) next[slug] ??= now.toISOString();
    else delete next[slug];
    return { ...state, read: next };
}

export function withNotation(state: LearnState, notation: Notation): LearnState {
    return state.notation === notation ? state : { ...state, notation };
}

// ── The store ────────────────────────────────────────────────────────────────

let cache: { raw: string | null; state: LearnState } | undefined;

function read(): LearnState {
    let raw: string | null = null;
    try {
        raw = localStorage.getItem(LEARN_KEY);
    } catch {
        // Storage blocked: the ticks last for this page only.
        return cache?.state ?? EMPTY_LEARN;
    }
    if (cache && cache.raw === raw) return cache.state;
    cache = { raw, state: parseLearn(raw) };
    return cache.state;
}

function write(next: LearnState) {
    const raw = JSON.stringify(next);
    try {
        localStorage.setItem(LEARN_KEY, raw);
        cache = { raw, state: next };
    } catch {
        cache = { raw: cache?.raw ?? null, state: next };
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(onChange: () => void) {
    const onStorage = (event: StorageEvent) => {
        if (event.key === LEARN_KEY) onChange();
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
        window.removeEventListener(CHANGE_EVENT, onChange);
        window.removeEventListener("storage", onStorage);
    };
}

export function setChapterRead(slug: ChapterSlug, isRead: boolean) {
    write(withRead(read(), slug, isRead, new Date()));
}

export function setNotation(notation: Notation) {
    write(withNotation(read(), notation));
}

/**
 * The stored state, in sync across components and tabs. The server render and hydration see the
 * empty state, so the static HTML never depends on this device.
 */
export function useLearnState(): LearnState {
    return useSyncExternalStore(subscribe, read, () => EMPTY_LEARN);
}
