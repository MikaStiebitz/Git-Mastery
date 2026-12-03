import { beforeEach, describe, expect, it } from "vitest";
import { getAvailableStagesForDifficulty } from "~/config/difficulties";
import { CERTIFICATE_ISSUED_STORAGE_KEY, getCertificates } from "~/lib/certificate";
import { getStageLevelIds } from "~/lib/courseProgress";
import { getCertificateExamStatus, getCourseExamState, getIssuedCourses } from "~/lib/exam/status";
import { ProgressManager } from "~/models/ProgressManager";
import type { DifficultyLevel, ExamRecord } from "~/types";

/** Every level of a course, as UserProgress.completedLevels records it. */
function allLevelsOf(course: DifficultyLevel): Record<string, number[]> {
    return Object.fromEntries(getAvailableStagesForDifficulty(course).map(stage => [stage, getStageLevelIds(stage)]));
}

const record = (overrides: Partial<ExamRecord> = {}): ExamRecord => ({
    passed: false,
    passedAt: null,
    bestSolved: 2,
    total: 4,
    bestPassDurationMs: null,
    attempts: 1,
    lastTaskIds: [],
    lastSolved: 2,
    lastPassed: false,
    ...overrides,
});

describe("getCourseExamState", () => {
    it("is locked while a level of the course is open", () => {
        const almost = allLevelsOf("beginner");
        const firstStage = Object.keys(almost)[0]!;
        almost[firstStage] = almost[firstStage]!.slice(1);
        expect(getCourseExamState("beginner", almost, null, false)).toBe("locked");
        expect(getCourseExamState("beginner", {}, null, false)).toBe("locked");
    });

    it("is ready once every level is cleared", () => {
        expect(getCourseExamState("beginner", allLevelsOf("beginner"), null, false)).toBe("ready");
        expect(getCourseExamState("beginner", allLevelsOf("beginner"), record(), false)).toBe("ready");
    });

    it("is passed once passed, whatever happens to the levels later", () => {
        const passed = record({ passed: true, passedAt: "2026-12-03T10:00:00.000Z" });
        expect(getCourseExamState("advanced", allLevelsOf("advanced"), passed, false)).toBe("passed");
        expect(getCourseExamState("advanced", {}, passed, false)).toBe("passed");
    });

    it("keeps an already issued certificate, without the exam", () => {
        expect(getCourseExamState("pro", allLevelsOf("pro"), null, true)).toBe("grandfathered");
        // Issued or not, an unfinished course is still locked.
        expect(getCourseExamState("pro", {}, null, true)).toBe("locked");
    });
});

describe("certificate status from progress", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    it("reads the courses whose certificate was issued, ignoring junk", () => {
        localStorage.setItem(
            CERTIFICATE_ISSUED_STORAGE_KEY,
            JSON.stringify({ beginner: "2026-11-01T08:00:00.000Z", advanced: "not a date", expert: "2026-11-01" }),
        );
        expect(getIssuedCourses()).toEqual({ beginner: true });

        localStorage.setItem(CERTIFICATE_ISSUED_STORAGE_KEY, "{broken");
        expect(getIssuedCourses()).toEqual({});
    });

    it("turns a passed exam into an earned certificate, and only with every level done", () => {
        const pm = new ProgressManager();
        pm.recordExamResult({
            course: "beginner",
            solved: 3,
            total: 4,
            passed: true,
            durationMs: 400_000,
            finishedAt: Date.UTC(2026, 11, 3),
            taskIds: ["a", "b", "c", "d"],
        });

        const status = getCertificateExamStatus(pm);
        expect(status.passed).toEqual({ beginner: { solved: 3, total: 4 } });

        const withLevels = getCertificates(allLevelsOf("beginner"), status).find(c => c.difficultyId === "beginner")!;
        expect(withLevels).toMatchObject({ earned: true, examPending: false, exam: { solved: 3, total: 4 } });

        const withoutLevels = getCertificates({}, status).find(c => c.difficultyId === "beginner")!;
        expect(withoutLevels.earned).toBe(false);
    });

    it("leaves the certificate pending while the exam is not passed", () => {
        const pm = new ProgressManager();
        pm.recordExamResult({
            course: "beginner",
            solved: 1,
            total: 4,
            passed: false,
            durationMs: 720_000,
            finishedAt: Date.UTC(2026, 11, 3),
            taskIds: ["a", "b", "c", "d"],
        });
        const certificate = getCertificates(allLevelsOf("beginner"), getCertificateExamStatus(pm)).find(
            c => c.difficultyId === "beginner",
        )!;
        expect(certificate).toMatchObject({ levelsComplete: true, earned: false, examPending: true, exam: null });
    });
});

describe("ProgressManager exam records", () => {
    beforeEach(() => {
        localStorage.clear();
    });

    const result = (overrides: Partial<Parameters<ProgressManager["recordExamResult"]>[0]> = {}) => ({
        course: "advanced" as DifficultyLevel,
        solved: 2,
        total: 4,
        passed: false,
        durationMs: 900_000,
        finishedAt: Date.UTC(2026, 11, 3, 10),
        taskIds: ["t1", "t2", "t3", "t4"],
        ...overrides,
    });

    it("has no record before the first attempt", () => {
        const pm = new ProgressManager();
        expect(pm.getExamRecord("advanced")).toBeNull();
        expect(pm.hasPassedExam("advanced")).toBe(false);
    });

    it("keeps the first pass, the best score and the fastest pass", () => {
        const pm = new ProgressManager();
        pm.recordExamResult(result());
        pm.recordExamResult(
            result({ solved: 3, passed: true, durationMs: 800_000, finishedAt: Date.UTC(2026, 11, 4) }),
        );
        pm.recordExamResult(
            result({ solved: 4, passed: true, durationMs: 500_000, finishedAt: Date.UTC(2026, 11, 5) }),
        );
        pm.recordExamResult(result({ solved: 1, passed: false, durationMs: 900_000, taskIds: ["x1", "x2"] }));

        expect(pm.getExamRecord("advanced")).toEqual({
            passed: true,
            passedAt: new Date(Date.UTC(2026, 11, 4)).toISOString(),
            bestSolved: 4,
            total: 4,
            bestPassDurationMs: 500_000,
            attempts: 4,
            lastTaskIds: ["x1", "x2"],
            lastSolved: 1,
            lastPassed: false,
        });
        expect(pm.hasPassedExam("advanced")).toBe(true);
        expect(pm.hasPassedExam("pro")).toBe(false);
    });

    it("survives a reload and is wiped by a full reset", () => {
        new ProgressManager().recordExamResult(result({ passed: true, solved: 3 }));
        const reloaded = new ProgressManager();
        expect(reloaded.hasPassedExam("advanced")).toBe(true);

        reloaded.resetProgress();
        expect(reloaded.getExamRecord("advanced")).toBeNull();
    });

    it("hands out copies, so a caller cannot change the record", () => {
        const pm = new ProgressManager();
        pm.recordExamResult(result());
        const copy = pm.getExamRecord("advanced")!;
        copy.lastTaskIds.push("hacked");
        copy.passed = true;
        expect(pm.getExamRecord("advanced")).toMatchObject({ passed: false, lastTaskIds: ["t1", "t2", "t3", "t4"] });
    });
});
