import type { DifficultyLevel } from "~/types";
import type { PatchAnswer } from "~/models/git/patch";
import type { ExamAction } from "./session";
import type { ExamTask } from "./types";

/**
 * The rules of the final exam, the draw of tasks, the clock, and the attempt a player is in.
 *
 * Everything here is pure or touches only localStorage, so it can be tested without a browser and
 * reused by any screen that needs to know where an exam stands.
 */

export interface ExamRules {
    /** Time for the whole exam. */
    minutes: number;
    /** Tasks per attempt — one from each slot of the course's pool. */
    tasks: number;
    /** Tasks that must be solved to pass. */
    passMark: number;
}

export const EXAM_RULES: Record<DifficultyLevel, ExamRules> = {
    beginner: { minutes: 12, tasks: 4, passMark: 3 },
    advanced: { minutes: 15, tasks: 4, passMark: 3 },
    pro: { minutes: 18, tasks: 4, passMark: 3 },
};

export const EXAM_COURSES = Object.keys(EXAM_RULES) as DifficultyLevel[];

export function isExamCourse(value: unknown): value is DifficultyLevel {
    return typeof value === "string" && (EXAM_COURSES as string[]).includes(value);
}

/**
 * One task per slot, in slot order, so every attempt covers the whole course in the same sequence of
 * skills. Where a slot has more than one task, the one used in the previous attempt is avoided, so a
 * retake is never the same paper twice in a row.
 */
export function drawExamTasks(
    pool: readonly ExamTask[],
    previousTaskIds: readonly string[] = [],
    random: () => number = Math.random,
): ExamTask[] {
    const slots = [...new Set(pool.map(task => task.slot))].sort((a, b) => a - b);
    const previous = new Set(previousTaskIds);

    return slots.map(slot => {
        const candidates = pool.filter(task => task.slot === slot);
        const fresh = candidates.filter(task => !previous.has(task.id));
        const choices = fresh.length > 0 ? fresh : candidates;
        const index = Math.min(choices.length - 1, Math.floor(random() * choices.length));
        return choices[Math.max(0, index)]!;
    });
}

// ------------------------------------------------------------------------------------------ attempt

/** An exam in progress. Saved on every change, so a reload resumes it with the clock still running. */
export interface ExamAttempt {
    version: 1;
    course: DifficultyLevel;
    taskIds: string[];
    /** Wall-clock start, in ms since the epoch. */
    startedAt: number;
    limitMs: number;
    /** Tasks already solved, in the order they were solved. */
    solved: string[];
    /** Index into `taskIds` of the task on screen. */
    current: number;
    /** When the last task was solved. The exam is over at that moment, whatever ends it on screen. */
    completedAt?: number;
}

export function createAttempt(
    course: DifficultyLevel,
    tasks: readonly ExamTask[],
    now: number,
    rules: ExamRules = EXAM_RULES[course],
): ExamAttempt {
    return {
        version: 1,
        course,
        taskIds: tasks.map(task => task.id),
        startedAt: now,
        limitMs: rules.minutes * 60_000,
        solved: [],
        current: 0,
    };
}

/**
 * Time left, never negative.
 *
 * Computed from the wall clock rather than counted down tick by tick: browsers throttle timers in
 * background tabs, so a ticking counter runs slow exactly when someone leaves to look something up.
 * The deadline is fixed when the exam starts and nothing a player does can move it.
 */
export function remainingMs(attempt: Pick<ExamAttempt, "startedAt" | "limitMs">, now: number): number {
    return Math.max(0, attempt.startedAt + attempt.limitMs - now);
}

export function isExpired(attempt: Pick<ExamAttempt, "startedAt" | "limitMs">, now: number): boolean {
    return remainingMs(attempt, now) === 0;
}

/**
 * Record a solved task at `now`. Idempotent, and ignores tasks that are not part of the attempt.
 * Solving the last one stamps the attempt as complete.
 */
export function markSolved(attempt: ExamAttempt, taskId: string, now: number): ExamAttempt {
    if (!attempt.taskIds.includes(taskId) || attempt.solved.includes(taskId)) return attempt;
    const solved = [...attempt.solved, taskId];
    const complete = attempt.taskIds.every(id => solved.includes(id));
    return { ...attempt, solved, ...(complete ? { completedAt: now } : {}) };
}

/** The first unsolved task after `from`, wrapping around; null when everything is solved. */
export function nextUnsolvedIndex(attempt: ExamAttempt, from = attempt.current): number | null {
    const count = attempt.taskIds.length;
    for (let step = 1; step <= count; step++) {
        const index = (from + step) % count;
        if (!attempt.solved.includes(attempt.taskIds[index]!)) return index;
    }
    return null;
}

export type ExamEndReason = "completed" | "submitted" | "timeout";

/** A finished attempt, graded. */
export interface ExamOutcome {
    course: DifficultyLevel;
    taskIds: string[];
    solvedIds: string[];
    solved: number;
    total: number;
    passed: boolean;
    /** Time used, capped at the limit. */
    durationMs: number;
    finishedAt: number;
    reason: ExamEndReason;
}

export function gradeAttempt(
    attempt: ExamAttempt,
    now: number,
    reason: ExamEndReason,
    rules: ExamRules = EXAM_RULES[attempt.course],
): ExamOutcome {
    const solvedIds = attempt.solved.filter(id => attempt.taskIds.includes(id));
    const deadline = attempt.startedAt + attempt.limitMs;
    // Everything solved: the exam ended with the last task, not with the pause before the results,
    // nor with a deadline that passed during it.
    const complete = solvedIds.length === attempt.taskIds.length && attempt.completedAt !== undefined;
    const endedAt = complete ? Math.min(attempt.completedAt!, now) : now;
    const endReason = complete ? "completed" : reason;
    // Once the clock has run out the exam is over, however late the result is looked at.
    const finishedAt = Math.min(endedAt, deadline);
    return {
        course: attempt.course,
        taskIds: [...attempt.taskIds],
        solvedIds,
        solved: solvedIds.length,
        total: attempt.taskIds.length,
        passed: solvedIds.length >= Math.min(rules.passMark, attempt.taskIds.length),
        durationMs: Math.max(0, finishedAt - attempt.startedAt),
        finishedAt,
        reason: isExpired(attempt, endedAt) && endReason !== "completed" ? "timeout" : endReason,
    };
}

/** "12:00", "0:59" — whole seconds, rounded up so the clock reads 0:00 only when time is really up. */
export function formatClock(ms: number): string {
    const total = Math.max(0, Math.ceil(ms / 1000));
    const minutes = Math.floor(total / 60);
    const seconds = total % 60;
    return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

// ------------------------------------------------------------------------------------------ storage

const ATTEMPT_KEY_PREFIX = "gitmastery-exam-attempt:";

export function attemptStorageKey(course: DifficultyLevel): string {
    return `${ATTEMPT_KEY_PREFIX}${course}`;
}

/** The saved attempt for a course, if there is one and it is still well-formed. */
export function loadAttempt(course: DifficultyLevel, knownTaskIds: ReadonlySet<string>): ExamAttempt | null {
    let raw: string | null;
    try {
        raw = localStorage.getItem(attemptStorageKey(course));
    } catch {
        return null;
    }
    if (!raw) return null;

    try {
        const data = JSON.parse(raw) as Partial<ExamAttempt>;
        const valid =
            data.version === 1 &&
            data.course === course &&
            Array.isArray(data.taskIds) &&
            data.taskIds.length > 0 &&
            data.taskIds.every(id => typeof id === "string" && knownTaskIds.has(id)) &&
            Array.isArray(data.solved) &&
            data.solved.every(id => typeof id === "string") &&
            typeof data.startedAt === "number" &&
            Number.isFinite(data.startedAt) &&
            typeof data.limitMs === "number" &&
            data.limitMs > 0 &&
            typeof data.current === "number";
        if (!valid) return null;
        const { completedAt, ...attempt } = data as ExamAttempt;
        return {
            ...attempt,
            solved: attempt.solved.filter(id => attempt.taskIds.includes(id)),
            current: Math.min(Math.max(0, Math.floor(attempt.current)), attempt.taskIds.length - 1),
            ...(typeof completedAt === "number" && Number.isFinite(completedAt) ? { completedAt } : {}),
        };
    } catch {
        return null;
    }
}

/** Save the attempt; false when storage refused it. */
export function saveAttempt(attempt: ExamAttempt): boolean {
    try {
        localStorage.setItem(attemptStorageKey(attempt.course), JSON.stringify(attempt));
        return true;
    } catch {
        // Blocked storage: the exam still runs, it just cannot survive a reload.
        return false;
    }
}

/** Ends an attempt for good: the attempt and the journals of its tasks. */
export function clearAttempt(course: DifficultyLevel): void {
    try {
        localStorage.removeItem(attemptStorageKey(course));
        localStorage.removeItem(journalStorageKey(course));
    } catch {
        // Nothing to clear.
    }
}

// ----------------------------------------------------------------------------------------- journals

/** What the player did in each task of the running attempt, by task id. */
export type ExamJournals = Record<string, ExamAction[]>;

const JOURNAL_KEY_PREFIX = "gitmastery-exam-journal:";

export function journalStorageKey(course: DifficultyLevel): string {
    return `${JOURNAL_KEY_PREFIX}${course}`;
}

/** The keys a `git add -p` session takes; see PatchAnswer. */
const PATCH_KEYS: ReadonlySet<string> = new Set(["y", "n", "a", "d", "q", "s"] satisfies PatchAnswer[]);

function isExamAction(value: unknown): value is ExamAction {
    if (!value || typeof value !== "object") return false;
    const action = value as Record<string, unknown>;
    if (typeof action.at !== "number" || !Number.isFinite(action.at)) return false;
    switch (action.type) {
        case "run":
            return typeof action.command === "string";
        case "save":
            return typeof action.path === "string" && typeof action.content === "string";
        case "commit":
            return typeof action.message === "string";
        case "dismiss":
            return true;
        case "patch":
            return (
                Array.isArray(action.answers) &&
                action.answers.every(answer => typeof answer === "string" && PATCH_KEYS.has(answer))
            );
        case "mergetool":
            return typeof action.path === "string" && typeof action.content === "string";
        case "mergetoolAbort":
            return typeof action.path === "string";
        default:
            return false;
    }
}

/**
 * The saved journals for the tasks of an attempt. A journal that is not well-formed is dropped,
 * which only means that task starts over; it never stops the exam from loading.
 */
export function loadJournals(course: DifficultyLevel, taskIds: readonly string[]): ExamJournals {
    try {
        const raw = localStorage.getItem(journalStorageKey(course));
        if (!raw) return {};
        const data = JSON.parse(raw) as Record<string, unknown>;
        const journals: ExamJournals = {};
        for (const id of taskIds) {
            const journal = data?.[id];
            if (Array.isArray(journal) && journal.every(isExamAction)) journals[id] = journal;
        }
        return journals;
    } catch {
        return {};
    }
}

export function saveJournals(course: DifficultyLevel, journals: ExamJournals): void {
    try {
        localStorage.setItem(journalStorageKey(course), JSON.stringify(journals));
    } catch {
        // Blocked or full storage: a reload restarts the unsolved tasks, nothing worse.
    }
}
