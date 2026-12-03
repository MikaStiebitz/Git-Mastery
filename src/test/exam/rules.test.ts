import { beforeEach, describe, expect, it } from "vitest";
import {
    EXAM_COURSES,
    EXAM_RULES,
    attemptStorageKey,
    clearAttempt,
    createAttempt,
    drawExamTasks,
    formatClock,
    gradeAttempt,
    isExamCourse,
    isExpired,
    journalStorageKey,
    loadAttempt,
    loadJournals,
    markSolved,
    nextUnsolvedIndex,
    remainingMs,
    saveAttempt,
    saveJournals,
    type ExamAttempt,
} from "~/lib/exam/rules";
import type { ExamTask } from "~/lib/exam/types";
import { examTaskIds, examTasks } from "~/levels/exams";

const task = (id: string, slot: number): ExamTask => ({ id, course: "beginner", slot, goals: [] });

const POOL = [task("a1", 0), task("a2", 0), task("b1", 1), task("b2", 1), task("c1", 2), task("d1", 3)];

/** A random source that returns the given values in turn. */
const sequence =
    (...values: number[]) =>
    () =>
        values.shift() ?? 0;

const START = Date.UTC(2026, 11, 3, 9, 0, 0);

const attemptOf = (ids: string[], overrides: Partial<ExamAttempt> = {}): ExamAttempt => ({
    ...createAttempt(
        "beginner",
        ids.map((id, slot) => task(id, slot)),
        START,
    ),
    ...overrides,
});

describe("exam rules", () => {
    it("gives every course a pass mark it can reach", () => {
        for (const course of EXAM_COURSES) {
            const rules = EXAM_RULES[course];
            expect(rules.minutes, course).toBeGreaterThan(0);
            expect(rules.passMark, course).toBeGreaterThan(0);
            expect(rules.passMark, course).toBeLessThanOrEqual(rules.tasks);
        }
    });

    it("has enough slots in every course's pool for a full exam, and two variants per slot", () => {
        for (const course of EXAM_COURSES) {
            const pool = examTasks[course];
            const slots = new Set(pool.map(item => item.slot));
            expect(slots.size, course).toBe(EXAM_RULES[course].tasks);
            for (const slot of slots) {
                expect(pool.filter(item => item.slot === slot).length, `${course} slot ${slot}`).toBeGreaterThanOrEqual(
                    2,
                );
            }
            for (const item of pool) expect(item.course, item.id).toBe(course);
        }
    });

    it("never reuses a task id across courses", () => {
        const all = EXAM_COURSES.flatMap(course => examTasks[course].map(item => item.id));
        expect(new Set(all).size).toBe(all.length);
        expect(examTaskIds.size).toBe(all.length);
    });

    it("recognises the courses and nothing else", () => {
        expect(isExamCourse("beginner")).toBe(true);
        expect(isExamCourse("pro")).toBe(true);
        expect(isExamCourse("expert")).toBe(false);
        expect(isExamCourse(undefined)).toBe(false);
    });
});

describe("drawExamTasks", () => {
    it("draws one task per slot, in slot order", () => {
        const drawn = drawExamTasks(POOL, [], sequence(0.9, 0.1, 0.5, 0.5));
        expect(drawn.map(item => item.slot)).toEqual([0, 1, 2, 3]);
        expect(drawn.map(item => item.id)).toEqual(["a2", "b1", "c1", "d1"]);
    });

    it("avoids the variant from the previous attempt where a slot has another", () => {
        for (let i = 0; i < 20; i++) {
            const drawn = drawExamTasks(POOL, ["a1", "b2", "c1", "d1"]);
            expect(drawn.map(item => item.id).slice(0, 2)).toEqual(["a2", "b1"]);
            // Slots with only one task still get it.
            expect(drawn.map(item => item.id).slice(2)).toEqual(["c1", "d1"]);
        }
    });

    it("stays in range for a random source that returns 1", () => {
        const drawn = drawExamTasks(POOL, [], () => 1);
        expect(drawn.every(Boolean)).toBe(true);
        expect(drawn).toHaveLength(4);
    });
});

describe("attempts", () => {
    it("starts with the course's time limit and nothing solved", () => {
        const attempt = attemptOf(["a1", "b1", "c1", "d1"]);
        expect(attempt.limitMs).toBe(EXAM_RULES.beginner.minutes * 60_000);
        expect(attempt.solved).toEqual([]);
        expect(attempt.current).toBe(0);
    });

    it("counts time from the wall clock and never below zero", () => {
        const attempt = attemptOf(["a1"]);
        expect(remainingMs(attempt, START)).toBe(attempt.limitMs);
        expect(remainingMs(attempt, START + 61_000)).toBe(attempt.limitMs - 61_000);
        expect(remainingMs(attempt, START + attempt.limitMs + 5_000)).toBe(0);
        expect(isExpired(attempt, START + attempt.limitMs - 1)).toBe(false);
        expect(isExpired(attempt, START + attempt.limitMs)).toBe(true);
    });

    it("marks a task solved once, and only tasks of the attempt", () => {
        const attempt = attemptOf(["a1", "b1"]);
        const once = markSolved(attempt, "b1", START + 10);
        expect(once.solved).toEqual(["b1"]);
        expect(once.completedAt).toBeUndefined();
        expect(markSolved(once, "b1", START + 20)).toBe(once);
        expect(markSolved(once, "zz", START + 20)).toBe(once);
        expect(attempt.solved).toEqual([]);
    });

    it("stamps the moment the last task is solved", () => {
        const done = markSolved(markSolved(attemptOf(["a1", "b1"]), "b1", START + 10), "a1", START + 99);
        expect(done).toMatchObject({ solved: ["b1", "a1"], completedAt: START + 99 });
    });

    it("finds the next open task after the current one, wrapping around", () => {
        const attempt = attemptOf(["a1", "b1", "c1", "d1"], { current: 2, solved: ["d1"] });
        expect(nextUnsolvedIndex(attempt)).toBe(0);
        expect(nextUnsolvedIndex({ ...attempt, current: 0 })).toBe(1);
        expect(nextUnsolvedIndex({ ...attempt, solved: ["a1", "b1", "c1", "d1"] })).toBeNull();
    });
});

describe("gradeAttempt", () => {
    const ids = ["a1", "b1", "c1", "d1"];

    it("passes at the pass mark and not below it", () => {
        const three = gradeAttempt(attemptOf(ids, { solved: ["a1", "b1", "c1"] }), START + 300_000, "submitted");
        expect(three).toMatchObject({ solved: 3, total: 4, passed: true, reason: "submitted", durationMs: 300_000 });

        const two = gradeAttempt(attemptOf(ids, { solved: ["a1", "b1"] }), START + 300_000, "submitted");
        expect(two.passed).toBe(false);
    });

    it("caps the time used at the limit, however late the grade is made", () => {
        const attempt = attemptOf(ids, { solved: ["a1", "b1", "c1"] });
        const late = gradeAttempt(attempt, START + attempt.limitMs + 3_600_000, "submitted");
        expect(late.durationMs).toBe(attempt.limitMs);
        expect(late.finishedAt).toBe(START + attempt.limitMs);
        expect(late.reason).toBe("timeout");
        expect(late.passed).toBe(true);
    });

    it("keeps 'completed' when everything was solved before the deadline was noticed", () => {
        const attempt = attemptOf(ids, { solved: ids });
        expect(gradeAttempt(attempt, START + attempt.limitMs + 10, "completed").reason).toBe("completed");
    });

    it("ends a full paper when its last task was solved, whatever ends it on screen", () => {
        const attempt = attemptOf(ids, { solved: ids, completedAt: START + 720_000 - 1_000 });
        // The pause before the results ran past the deadline, and the clock got there first.
        for (const reason of ["timeout", "submitted", "completed"] as const) {
            expect(gradeAttempt(attempt, START + attempt.limitMs + 400, reason)).toMatchObject({
                reason: "completed",
                finishedAt: START + attempt.limitMs - 1_000,
                durationMs: attempt.limitMs - 1_000,
            });
        }
        // A plain finish is not charged for the pause either.
        expect(gradeAttempt(attempt, START + attempt.limitMs - 1, "completed").durationMs).toBe(
            attempt.limitMs - 1_000,
        );
    });

    it("ignores solved ids that are not part of the attempt", () => {
        const graded = gradeAttempt(attemptOf(ids, { solved: ["a1", "zz", "yy"] }), START + 1, "submitted");
        expect(graded.solvedIds).toEqual(["a1"]);
        expect(graded.solved).toBe(1);
    });
});

describe("formatClock", () => {
    it("shows minutes and seconds, rounding up", () => {
        expect(formatClock(12 * 60_000)).toBe("12:00");
        expect(formatClock(59_001)).toBe("1:00");
        expect(formatClock(59_000)).toBe("0:59");
        expect(formatClock(1)).toBe("0:01");
        expect(formatClock(0)).toBe("0:00");
        expect(formatClock(-500)).toBe("0:00");
    });
});

describe("attempt storage", () => {
    const known = new Set(["a1", "b1", "c1", "d1"]);

    beforeEach(() => {
        localStorage.clear();
    });

    it("round-trips an attempt", () => {
        const attempt = attemptOf(["a1", "b1", "c1", "d1"], { solved: ["b1"], current: 1 });
        saveAttempt(attempt);
        expect(loadAttempt("beginner", known)).toEqual(attempt);
        expect(loadAttempt("advanced", known)).toBeNull();
    });

    it("rejects attempts that are malformed or name unknown tasks", () => {
        const bad = [
            "not json",
            JSON.stringify({ version: 2 }),
            JSON.stringify({ ...attemptOf(["a1"]), taskIds: ["gone"] }),
            JSON.stringify({ ...attemptOf(["a1"]), taskIds: [] }),
            JSON.stringify({ ...attemptOf(["a1"]), startedAt: "yesterday" }),
            JSON.stringify({ ...attemptOf(["a1"]), limitMs: 0 }),
            JSON.stringify({ ...attemptOf(["a1"]), course: "pro" }),
        ];
        for (const raw of bad) {
            localStorage.setItem(attemptStorageKey("beginner"), raw);
            expect(loadAttempt("beginner", known), raw).toBeNull();
        }
    });

    it("repairs an out-of-range current task and stray solved ids", () => {
        localStorage.setItem(
            attemptStorageKey("beginner"),
            JSON.stringify({ ...attemptOf(["a1", "b1"]), current: 9, solved: ["b1", "zz"] }),
        );
        expect(loadAttempt("beginner", known)).toMatchObject({ current: 1, solved: ["b1"] });
    });

    it("keeps journals per task and drops malformed ones", () => {
        saveJournals("beginner", {
            a1: [{ type: "run", at: START, command: "git init" }],
            b1: [{ type: "save", at: START, path: "/a.txt", content: "x" }],
        });
        expect(loadJournals("beginner", ["a1", "b1"])).toEqual({
            a1: [{ type: "run", at: START, command: "git init" }],
            b1: [{ type: "save", at: START, path: "/a.txt", content: "x" }],
        });
        // Only the tasks asked for come back.
        expect(Object.keys(loadJournals("beginner", ["a1"]))).toEqual(["a1"]);

        localStorage.setItem(
            journalStorageKey("beginner"),
            JSON.stringify({
                a1: [{ type: "run", command: "git init" }],
                b1: [{ type: "explode", at: START }],
                c1: [{ type: "commit", at: START, message: "ok" }],
            }),
        );
        expect(loadJournals("beginner", ["a1", "b1", "c1"])).toEqual({
            c1: [{ type: "commit", at: START, message: "ok" }],
        });
    });

    it("keeps hunk picker and merge tool answers, and drops keys Git does not know", () => {
        const interactive = [
            { type: "patch", at: START, answers: ["y", "s", "n", "q"] },
            { type: "mergetool", at: START, path: "/a.txt", content: "merged" },
            { type: "mergetoolAbort", at: START, path: "/a.txt" },
        ];
        localStorage.setItem(
            journalStorageKey("beginner"),
            JSON.stringify({
                a1: interactive,
                b1: [{ type: "patch", at: START, answers: ["y", "x"] }],
                c1: [{ type: "mergetool", at: START, path: "/a.txt" }],
            }),
        );
        expect(loadJournals("beginner", ["a1", "b1", "c1"])).toEqual({ a1: interactive });
    });

    it("clears the attempt together with its journals", () => {
        saveAttempt(attemptOf(["a1"]));
        saveJournals("beginner", { a1: [{ type: "run", at: START, command: "ls" }] });
        clearAttempt("beginner");
        expect(localStorage.getItem(attemptStorageKey("beginner"))).toBeNull();
        expect(localStorage.getItem(journalStorageKey("beginner"))).toBeNull();
    });
});
