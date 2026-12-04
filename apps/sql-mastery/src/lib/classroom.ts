import {
    createAccountClient,
    createClassroomClient,
    type ApiFailure,
    type MemberProgress,
    type StudentClassSummary,
} from "@mastery/account";

import { COURSES, courseLevels, type Course, type LevelEntry } from "~/content";
import { ACCOUNT_API_URL } from "~/env";
import { en, type TranslationKey } from "~/translations/en";

import { ACCOUNT_APP } from "./accountSync";
import type { Progress } from "./progress";
import { GIT_MASTERY_URL } from "./site";

/**
 * SQL Mastery's side of the classroom: the client for its classes (every call scoped to `?app=sql`),
 * the routes, how a class's levels split into courses, and the small cache that lets the class bar
 * appear without asking the Worker on every page.
 */

export const classroomApi = createClassroomClient(createAccountClient({ baseUrl: ACCOUNT_API_URL, app: ACCOUNT_APP }));

// ── Routes ───────────────────────────────────────────────────────────────────
//
// Static export: every page is one HTML file, so the class and the code travel as query parameters
// that the page reads in the browser, never as dynamic segments.

export const CLASSROOM_PATH = "/classroom/";
export const classPath = (id: number) => `/classroom/class/?id=${id}`;
export const joinPath = (code: string) => `/classroom/join/?code=${encodeURIComponent(code)}`;

/** The invite link a teacher shares: absolute, so it works pasted anywhere. */
export function joinUrl(code: string, origin: string = typeof window === "undefined" ? "" : window.location.origin) {
    return `${origin}${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}${joinPath(code)}`;
}

/** Where a Git Mastery class is joined: Git Mastery's own invite page for the same code. */
export const gitJoinUrl = (code: string) => `${GIT_MASTERY_URL}/classroom/join/?code=${encodeURIComponent(code)}`;

// ── Errors ───────────────────────────────────────────────────────────────────

/** The translation key for a failed classroom call: its own sentence, or the general one. */
export function errorKey(failure: Pick<ApiFailure, "code">): TranslationKey {
    const key = `classroom.error.${failure.code}`;
    // The worker's `unknown_app` comes from the same cause as an outdated one: classes for this app
    // are not on the server yet.
    if (failure.code === "unknown_app") return "classroom.error.server_outdated";
    return Object.prototype.hasOwnProperty.call(en, key) ? (key as TranslationKey) : "classroom.error.unknown";
}

// ── Courses ──────────────────────────────────────────────────────────────────

export interface ClassCourse {
    course: Course;
    /** The class's levels in this course, in the course's order. */
    entries: LevelEntry[];
}

/**
 * A class's levels as courses: each course the class touches, in the order learners take them, with
 * only the levels the class follows. Ids this version of the game does not know are left out.
 */
export function classCourses(levelIds: readonly string[]): ClassCourse[] {
    const wanted = new Set(levelIds);
    return COURSES.map(course => ({
        course,
        entries: courseLevels(course).filter(entry => wanted.has(entry.level.id)),
    })).filter(group => group.entries.length > 0);
}

export interface MemberCourseStats {
    done: number;
    total: number;
    stars: number;
    /** The class level the member is at now, when it is in this course. */
    current: LevelEntry | undefined;
}

/** How one member stands in one course of the class. */
export function memberCourseStats(member: MemberProgress, group: ClassCourse): MemberCourseStats {
    let done = 0;
    let stars = 0;
    for (const entry of group.entries) {
        const record = member.completed[entry.level.id];
        if (!record) continue;
        done += 1;
        stars += record.stars;
    }
    const current = group.entries.find(entry => entry.level.id === member.current);
    return { done, total: group.entries.length, stars, current };
}

/** How far this device's player is on a class's levels. */
export function ownClassProgress(levelIds: readonly string[], progress: Progress) {
    const groups = classCourses(levelIds);
    const entries = groups.flatMap(group => group.entries);
    const done = entries.filter(entry => progress.levels[entry.level.id]).length;
    const next = entries.find(entry => !progress.levels[entry.level.id]);
    return { groups, done, total: entries.length, next };
}

// ── Formatting ───────────────────────────────────────────────────────────────

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
    ["year", 365 * 24 * 3600],
    ["month", 30 * 24 * 3600],
    ["week", 7 * 24 * 3600],
    ["day", 24 * 3600],
    ["hour", 3600],
    ["minute", 60],
];

/** "3 days ago", "vor 3 Tagen", in whole units, and "now" under a minute. */
export function relativeTime(iso: string, now: number, language: string): string {
    const seconds = Math.round((Date.parse(iso) - now) / 1000);
    const format = new Intl.RelativeTimeFormat(language, { numeric: "auto" });
    for (const [unit, size] of UNITS) {
        if (Math.abs(seconds) >= size) return format.format(Math.round(seconds / size), unit);
    }
    return format.format(0, "second");
}

// ── The class bar's cache ────────────────────────────────────────────────────
//
// The classes a student is in, as the Worker last listed them, for the account that listed them.
// Written whenever the classroom loads a list or joins or leaves a class; read by the class bar, so
// playing a level never waits for, or costs, a request. Per username, so another account signing in
// on this device never sees someone else's class.

export const CLASSES_KEY = "sql-mastery-classes";
export const BANNER_HIDDEN_KEY = "sql-mastery-class-bar-hidden";
const CHANGE_EVENT = "sql-mastery-classes-change";

export interface CachedClass {
    id: number;
    name: string;
    teacher: string;
    levels: string[];
}

interface ClassCache {
    username: string;
    classes: CachedClass[];
}

function readStorage(key: string): string | null {
    try {
        return localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeStorage(key: string, value: string | null) {
    try {
        if (value === null) localStorage.removeItem(key);
        else localStorage.setItem(key, value);
    } catch {
        // Blocked storage: the bar simply does not appear.
    }
    if (typeof window !== "undefined") window.dispatchEvent(new Event(CHANGE_EVENT));
}

function parseCache(raw: string | null): ClassCache | null {
    if (!raw) return null;
    try {
        const value = JSON.parse(raw) as Partial<ClassCache>;
        if (typeof value.username !== "string" || !Array.isArray(value.classes)) return null;
        const classes = value.classes.filter(
            (item): item is CachedClass =>
                typeof item === "object" &&
                item !== null &&
                typeof item.id === "number" &&
                typeof item.name === "string" &&
                typeof item.teacher === "string" &&
                Array.isArray(item.levels),
        );
        return { username: value.username, classes };
    } catch {
        return null;
    }
}

/** Remember the classes `username` is in, as just listed. */
export function rememberClasses(username: string, classes: readonly StudentClassSummary[]) {
    const cache: ClassCache = {
        username,
        classes: classes.map(({ id, name, teacher, levels }) => ({ id, name, teacher, levels })),
    };
    writeStorage(CLASSES_KEY, JSON.stringify(cache));
}

/** Add one class, just joined, in front of the rest. */
export function rememberJoined(username: string, summary: StudentClassSummary) {
    const current = parseCache(readStorage(CLASSES_KEY));
    const others = current?.username === username ? current.classes.filter(item => item.id !== summary.id) : [];
    const { id, name, teacher, levels } = summary;
    writeStorage(CLASSES_KEY, JSON.stringify({ username, classes: [{ id, name, teacher, levels }, ...others] }));
}

/** Drop one class, just left. */
export function forgetClass(classId: number) {
    const current = parseCache(readStorage(CLASSES_KEY));
    if (!current) return;
    writeStorage(
        CLASSES_KEY,
        JSON.stringify({ ...current, classes: current.classes.filter(item => item.id !== classId) }),
    );
}

/** The raw cache, for `useSyncExternalStore`: a string compares equal between reads. */
export const readClassCache = () => readStorage(CLASSES_KEY);
export const readHiddenClass = () => readStorage(BANNER_HIDDEN_KEY);

/** The newest class `username` is in, according to the cache. */
export function cachedClassFor(raw: string | null, username: string | null): CachedClass | null {
    if (!username) return null;
    const cache = parseCache(raw);
    return cache?.username === username ? (cache.classes[0] ?? null) : null;
}

/** Hide the bar for this class; a class joined later brings it back. */
export const hideClassBar = (classId: number) => writeStorage(BANNER_HIDDEN_KEY, String(classId));

export function subscribeClassCache(onChange: () => void) {
    const onStorage = (event: StorageEvent) => {
        if (event.key === null || event.key === CLASSES_KEY || event.key === BANNER_HIDDEN_KEY) onChange();
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
        window.removeEventListener(CHANGE_EVENT, onChange);
        window.removeEventListener("storage", onStorage);
    };
}

// ── Copying ──────────────────────────────────────────────────────────────────

/** Copy text; false when the browser refuses (no permission, no secure context). */
export async function copyText(text: string): Promise<boolean> {
    try {
        await navigator.clipboard.writeText(text);
        return true;
    } catch {
        return false;
    }
}
