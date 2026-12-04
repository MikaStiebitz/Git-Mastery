"use client";

import { useSyncExternalStore } from "react";

import { ALL_LEVELS, COURSES, courseLevels, findCourse, findLevel, type Course } from "~/content";
import { queueForAccount } from "~/lib/accountSync";

/**
 * The learner's progress, kept in localStorage on this device. With an account it is also saved to
 * the account (see `lib/accountSync.ts`), but this device's copy is always the one the game reads,
 * and it is SQL Mastery's own: nothing here touches Git Mastery's keys.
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
    /**
     * Stays 1 for as long as old records still read correctly: a tab running an older build drops
     * records of any other version, and its next completion would overwrite them. New fields are
     * optional instead.
     */
    version: 1;
    levels: Readonly<Record<string, LevelRecord>>;
    /** Courses the learner chose to start before finishing the course they require. */
    openedCourses?: readonly string[];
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
        const parsed = JSON.parse(raw) as { version?: unknown; levels?: unknown; openedCourses?: unknown };
        if (parsed.version !== 1 || !parsed.levels || typeof parsed.levels !== "object") return EMPTY_PROGRESS;
        const levels: Record<string, LevelRecord> = {};
        for (const [id, record] of Object.entries(parsed.levels as Record<string, unknown>)) {
            if (isRecord(record)) levels[id] = { stars: record.stars, at: record.at };
        }
        const opened = Array.isArray(parsed.openedCourses)
            ? [...new Set(parsed.openedCourses.filter((id): id is string => typeof id === "string"))]
            : [];
        return opened.length > 0 ? { version: 1, levels, openedCourses: opened } : { version: 1, levels };
    } catch {
        return EMPTY_PROGRESS;
    }
}

/** Records a completion. A replay only ever raises the stars; the first completion time stays. */
export function withCompletion(progress: Progress, levelId: string, stars: Stars, now: Date): Progress {
    const previous = progress.levels[levelId];
    if (previous && previous.stars >= stars) return progress;
    return {
        ...progress,
        version: 1,
        levels: { ...progress.levels, [levelId]: { stars, at: previous?.at ?? now.toISOString() } },
    };
}

/** Records that the learner chose to start a course early. */
export function withCourseOpened(progress: Progress, courseId: string): Progress {
    if (progress.openedCourses?.includes(courseId)) return progress;
    return { ...progress, version: 1, openedCourses: [...(progress.openedCourses ?? []), courseId] };
}

/** Every level of the course is done. */
export function isCourseComplete(progress: Progress, course: Course): boolean {
    return courseLevels(course).every(entry => progress.levels[entry.level.id]);
}

/**
 * A course is open when it requires nothing, when the course it requires is complete, or when the
 * learner chose to start it early. A level already done also opens it, so progress made in a course
 * never ends up behind a lock.
 */
export function isCourseUnlocked(progress: Progress, course: Course): boolean {
    if (!course.requires) return true;
    if (progress.openedCourses?.includes(course.id)) return true;
    const required = findCourse(course.requires);
    if (!required || isCourseComplete(progress, required)) return true;
    return courseLevels(course).some(entry => progress.levels[entry.level.id]);
}

/**
 * A level is open when it is done already, or when its course is open and it is the course's first
 * level or the one before it is done.
 */
export function isUnlocked(progress: Progress, levelId: string): boolean {
    const entry = findLevel(levelId);
    if (!entry) return false;
    if (progress.levels[levelId]) return true;
    if (!isCourseUnlocked(progress, entry.course)) return false;
    return !entry.previous || Boolean(progress.levels[entry.previous.id]);
}

/** The course's first level not yet done, or undefined when the course is finished. */
export function nextOpenLevel(progress: Progress, course: Course) {
    return courseLevels(course).find(entry => !progress.levels[entry.level.id]);
}

/** Totals for one course, or for every course when none is given (the XP in the navigation bar). */
export function summary(progress: Progress, course?: Course) {
    const levels = course ? courseLevels(course) : ALL_LEVELS;
    const records = levels.map(entry => progress.levels[entry.level.id]).filter(Boolean) as LevelRecord[];
    return {
        completed: records.length,
        total: levels.length,
        xp: records.length * XP_PER_LEVEL,
        stars: records.reduce((sum, record) => sum + record.stars, 0),
    };
}

/**
 * The course the learner is working on: of the open, unfinished courses the last one they started
 * or chose to open early, else the first one. When every open course is finished, the last of them.
 */
export function currentCourse(progress: Progress): Course {
    const open = COURSES.filter(course => isCourseUnlocked(progress, course));
    const unfinished = open.filter(course => !isCourseComplete(progress, course));
    const started = unfinished.filter(
        course =>
            progress.openedCourses?.includes(course.id) ||
            courseLevels(course).some(entry => progress.levels[entry.level.id]),
    );
    return started[started.length - 1] ?? unfinished[0] ?? open[open.length - 1] ?? COURSES[0]!;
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

/** The stored progress, read fresh (cached while localStorage is unchanged). */
export function readProgress(): Progress {
    return read();
}

/** Calls `onChange` when progress changes in this tab or another one. Returns the unsubscribe. */
export function subscribeProgress(onChange: () => void) {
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

function save(next: Progress) {
    try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
    } catch {
        cache = { raw: cache?.raw ?? null, progress: next };
    }
}

export function completeLevel(levelId: string, stars: Stars) {
    const previous = read();
    const next = withCompletion(previous, levelId, stars, new Date());
    save(next);
    // Queued before the change is announced, so the account sync that the announcement wakes up
    // already finds it. A replay that does not beat the stored result changes nothing to upload.
    const record = next.levels[levelId];
    if (next !== previous && record) queueForAccount(levelId, record);
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

/**
 * Replace every level record, e.g. with the merge of this device and the account, or with nothing
 * after the account's SQL Mastery progress was reset.
 */
export function replaceLevels(levels: Readonly<Record<string, LevelRecord>>) {
    // Keeps everything else this device knows, such as courses opened early.
    save(parseProgress(JSON.stringify({ ...read(), version: 1, levels })));
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Saves a change and announces it, unless nothing changed. */
function write(next: Progress) {
    if (next === read()) return;
    save(next);
    window.dispatchEvent(new Event(CHANGE_EVENT));
}

/** Opens a course before the one it requires is finished: the learner's explicit choice. */
export function openCourseEarly(courseId: string) {
    write(withCourseOpened(read(), courseId));
}

/**
 * The progress, kept in sync across components and tabs. The server render (and the first client
 * render, during hydration) sees no progress, so the static HTML never depends on this device.
 */
export function useProgress(): Progress {
    return useSyncExternalStore(subscribeProgress, read, () => EMPTY_PROGRESS);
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
