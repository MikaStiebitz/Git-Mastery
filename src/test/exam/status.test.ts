import { beforeEach, describe, expect, it } from "vitest";
import { getAvailableStagesForDifficulty } from "~/config/difficulties";
import { CERTIFICATE_ISSUED_STORAGE_KEY, getCertificates } from "~/lib/certificate";
import { getStageLevelIds } from "~/lib/courseProgress";
import {
    PRE_EXAM_CERTIFICATES_STORAGE_KEY,
    getCertificateExamStatus,
    getCourseExamState,
    getGrandfatheredCourses,
} from "~/lib/exam/status";
import { ProgressManager, mergeExamRecords } from "~/models/ProgressManager";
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

    it("is passed while every level is cleared, and locked again when levels are open", () => {
        const passed = record({ passed: true, passedAt: "2026-12-03T10:00:00.000Z" });
        expect(getCourseExamState("advanced", allLevelsOf("advanced"), passed, false)).toBe("passed");
        // A reset elsewhere, or levels added to the course since: the pass waits for them.
        expect(getCourseExamState("advanced", {}, passed, false)).toBe("locked");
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

    it("grandfathers the certificates issued before the exam, ignoring junk", () => {
        localStorage.setItem(
            CERTIFICATE_ISSUED_STORAGE_KEY,
            JSON.stringify({ beginner: "2026-11-01T08:00:00.000Z", advanced: "not a date", expert: "2026-11-01" }),
        );
        expect(getGrandfatheredCourses()).toEqual({ beginner: true });
        expect(JSON.parse(localStorage.getItem(PRE_EXAM_CERTIFICATES_STORAGE_KEY)!)).toEqual(["beginner"]);
    });

    it("never grandfathers a certificate issued after the exam came", () => {
        // First read on this device: nothing was issued yet.
        expect(getGrandfatheredCourses()).toEqual({});
        // Then the exam is passed and the certificate downloaded, which writes an issued date.
        localStorage.setItem(CERTIFICATE_ISSUED_STORAGE_KEY, JSON.stringify({ advanced: "2026-12-04T08:00:00.000Z" }));
        expect(getGrandfatheredCourses()).toEqual({});
    });

    it("treats unreadable stores as nothing grandfathered", () => {
        localStorage.setItem(CERTIFICATE_ISSUED_STORAGE_KEY, "{broken");
        expect(getGrandfatheredCourses()).toEqual({});
        localStorage.setItem(PRE_EXAM_CERTIFICATES_STORAGE_KEY, JSON.stringify(["pro", "expert", 3]));
        expect(getGrandfatheredCourses()).toEqual({ pro: true });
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

    it("keeps a pass that another tab recorded after this one loaded", () => {
        const stale = new ProgressManager(); // the home page, open in another tab
        new ProgressManager().recordExamResult(result({ passed: true, solved: 4, durationMs: 400_000 }));

        stale.setCurrentLevel("Merge", 2); // any save from the stale tab
        expect(new ProgressManager().getExamRecord("advanced")).toMatchObject({ passed: true, bestSolved: 4 });

        // And a result the stale tab records itself builds on the stored one.
        stale.recordExamResult(result({ passed: false, solved: 1, taskIds: ["x"] }));
        expect(new ProgressManager().getExamRecord("advanced")).toMatchObject({
            passed: true,
            bestSolved: 4,
            bestPassDurationMs: 400_000,
            attempts: 2,
            lastTaskIds: ["x"],
            lastPassed: false,
        });
    });

    it("forgets exam results on a reset, whatever an older copy says", () => {
        const pm = new ProgressManager();
        pm.recordExamResult(result({ passed: true, solved: 3 }));
        pm.clearExamResults();
        expect(new ProgressManager().getExamRecord("advanced")).toBeNull();

        pm.recordExamResult(result({ passed: true, solved: 3 }));
        pm.resetProgress();
        expect(new ProgressManager().getExamRecord("advanced")).toBeNull();
    });

    it("merges two copies of a record field by field", () => {
        const a = record({
            passed: true,
            passedAt: "2026-12-05T00:00:00.000Z",
            bestSolved: 3,
            bestPassDurationMs: 600_000,
            attempts: 2,
        });
        const b = record({
            passed: true,
            passedAt: "2026-12-04T00:00:00.000Z",
            bestSolved: 4,
            bestPassDurationMs: 700_000,
            attempts: 3,
            lastTaskIds: ["n"],
            lastSolved: 4,
            lastPassed: true,
        });
        expect(mergeExamRecords(a, b)).toEqual({
            passed: true,
            passedAt: "2026-12-04T00:00:00.000Z",
            bestSolved: 4,
            total: 4,
            bestPassDurationMs: 600_000,
            attempts: 3,
            lastTaskIds: ["n"],
            lastSolved: 4,
            lastPassed: true,
        });
        expect(mergeExamRecords(undefined, b)).toEqual(b);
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
