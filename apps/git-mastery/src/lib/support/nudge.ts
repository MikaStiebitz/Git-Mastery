import { useSyncExternalStore } from "react";

/**
 * When to ask for support again, and how often.
 *
 * GitMastery is free because one person pays for the domain and the servers, so it asks, and asks
 * again, but never at a bad moment and never faster than a person can forgive. The rules:
 *
 *  - Not before the player got something out of it (a handful of solved levels), and not in the
 *    first minutes of a visit.
 *  - Never for supporters, and never in a classroom, where the player is a pupil doing homework.
 *  - Every time the ask is shown it counts as an ask, whether it was answered or ignored, and the
 *    next one waits longer: 2, 5, 10, 21, then every 30 days. It never stops, and it never nags.
 *  - A tap on a sponsor link means the player is on their way to paying, so it waits two months.
 *
 * Pure functions here, so the schedule is testable without a browser; the hook below reads and
 * writes the one localStorage record.
 */

export const NUDGE_KEY = "gitmastery-support-nudge";
const CHANGE_EVENT = "gitmastery-support-nudge-change";

/** Solved levels before the first ask. */
export const MIN_COMPLETED_LEVELS = 5;
/** Minutes between the first sight of the app and the first ask. */
export const MIN_MINUTES_SINCE_FIRST_SEEN = 10;
/** Days to wait after the 1st, 2nd, 3rd … ask. The last entry repeats. */
export const SNOOZE_DAYS = [2, 5, 10, 21, 30] as const;
/** Days to wait after the player opened a sponsor link from an ask. */
export const CLICK_SNOOZE_DAYS = 60;
/** From this many solved levels the wording thanks the player for coming this far. */
export const LATE_COPY_FROM = 20;

const DAY_MS = 24 * 60 * 60 * 1000;

export interface NudgeState {
    /** ISO time this browser first reached the nudge logic. */
    firstSeen: string;
    /** How many times the ask has been shown. */
    shown: number;
    /** ISO time before which the ask stays quiet; null when it never was shown. */
    snoozeUntil: string | null;
}

export interface NudgeInput {
    completedLevels: number;
    isSupporter: boolean;
    inClass: boolean;
    state: NudgeState;
    now: Date;
}

export function freshState(now: Date): NudgeState {
    return { firstSeen: now.toISOString(), shown: 0, snoozeUntil: null };
}

export function snoozeDaysAfter(shown: number): number {
    return SNOOZE_DAYS[Math.min(Math.max(shown, 1), SNOOZE_DAYS.length) - 1]!;
}

export function isNudgeDue({ completedLevels, isSupporter, inClass, state, now }: NudgeInput): boolean {
    if (isSupporter || inClass) return false;
    if (completedLevels < MIN_COMPLETED_LEVELS) return false;
    const first = Date.parse(state.firstSeen);
    if (Number.isFinite(first) && now.getTime() - first < MIN_MINUTES_SINCE_FIRST_SEEN * 60 * 1000) return false;
    if (state.snoozeUntil !== null) {
        const until = Date.parse(state.snoozeUntil);
        if (Number.isFinite(until) && now.getTime() < until) return false;
    }
    return true;
}

/** The ask was put on screen: it counts, and the next one waits longer. */
export function afterShown(state: NudgeState, now: Date): NudgeState {
    const shown = state.shown + 1;
    return { ...state, shown, snoozeUntil: new Date(now.getTime() + snoozeDaysAfter(shown) * DAY_MS).toISOString() };
}

/** The player opened a sponsor link from the ask. */
export function afterClick(state: NudgeState, now: Date): NudgeState {
    return { ...state, snoozeUntil: new Date(now.getTime() + CLICK_SNOOZE_DAYS * DAY_MS).toISOString() };
}

function parseState(raw: string | null, now: Date): NudgeState {
    if (!raw) return freshState(now);
    try {
        const value = JSON.parse(raw) as Record<string, unknown>;
        const firstSeen = typeof value.firstSeen === "string" && Number.isFinite(Date.parse(value.firstSeen));
        const shown = typeof value.shown === "number" && Number.isInteger(value.shown) && value.shown >= 0;
        const snooze =
            value.snoozeUntil === null ||
            (typeof value.snoozeUntil === "string" && Number.isFinite(Date.parse(value.snoozeUntil)));
        if (!firstSeen || !shown || !snooze) return freshState(now);
        return {
            firstSeen: value.firstSeen as string,
            shown: value.shown as number,
            snoozeUntil: value.snoozeUntil as string | null,
        };
    } catch {
        return freshState(now);
    }
}

let cachedRaw: string | null | undefined;
let cachedState: NudgeState | null = null;

/** The saved state; a first visit (or damaged text) starts a fresh record without writing it yet. */
export function readNudgeState(now: Date = new Date()): NudgeState {
    let raw: string | null = null;
    try {
        raw = window.localStorage.getItem(NUDGE_KEY);
    } catch {
        // Storage blocked: every page load is a "first" visit, so the ask can never come due.
        return cachedState ?? freshState(now);
    }
    if (cachedState === null || raw !== cachedRaw) {
        cachedRaw = raw;
        cachedState = parseState(raw, now);
    }
    return cachedState;
}

export function writeNudgeState(state: NudgeState): void {
    try {
        const raw = JSON.stringify(state);
        window.localStorage.setItem(NUDGE_KEY, raw);
        cachedRaw = raw;
        cachedState = state;
    } catch {
        cachedState = state;
    }
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

function subscribe(listener: () => void): () => void {
    window.addEventListener(CHANGE_EVENT, listener);
    window.addEventListener("storage", listener);
    return () => {
        window.removeEventListener(CHANGE_EVENT, listener);
        window.removeEventListener("storage", listener);
    };
}

const SERVER_STATE: NudgeState = Object.freeze({ firstSeen: "1970-01-01T00:00:00.000Z", shown: 0, snoozeUntil: null });

/** The nudge state for this render (a fixed, never-due value on the server). */
export function useNudgeState(): NudgeState {
    return useSyncExternalStore(
        subscribe,
        () => readNudgeState(),
        () => SERVER_STATE,
    );
}

/** Make sure the first-seen time is on disk, so the "first minutes" rule has a start. */
export function ensureFirstSeen(now: Date = new Date()): void {
    let raw: string | null = null;
    try {
        raw = window.localStorage.getItem(NUDGE_KEY);
    } catch {
        return;
    }
    if (raw === null) writeNudgeState(freshState(now));
}
