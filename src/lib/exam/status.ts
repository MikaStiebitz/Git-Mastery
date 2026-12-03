import { CERTIFICATE_ISSUED_STORAGE_KEY, type CertificateExamStatus } from "~/lib/certificate";
import { getDifficultyProgress } from "~/lib/courseProgress";
import type { ProgressManager } from "~/models/ProgressManager";
import type { DifficultyLevel, ExamRecord } from "~/types";
import { EXAM_COURSES } from "./rules";

/**
 * Where a course's final exam stands for this player.
 *
 * - `locked`: levels are still open; the exam unlocks once every level of the course is cleared.
 * - `ready`: every level cleared, exam not passed: the certificate is waiting for it.
 * - `passed`: the exam was passed.
 * - `grandfathered`: the certificate was issued before the exam existed. It stays valid; the exam
 *   can still be taken, and passing it adds the exam to the certificate.
 */
export type CourseExamState = "locked" | "ready" | "passed" | "grandfathered";

/** Courses whose certificate was issued on this device. */
export function getIssuedCourses(): Partial<Record<DifficultyLevel, boolean>> {
    try {
        const raw = localStorage.getItem(CERTIFICATE_ISSUED_STORAGE_KEY);
        const issued = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
        const result: Partial<Record<DifficultyLevel, boolean>> = {};
        for (const course of EXAM_COURSES) {
            const value = issued?.[course];
            if (typeof value === "string" && !Number.isNaN(new Date(value).getTime())) result[course] = true;
        }
        return result;
    } catch {
        return {};
    }
}

/** What `getCertificates` needs to know about exams, read from progress and the issued dates. */
export function getCertificateExamStatus(progressManager: ProgressManager): CertificateExamStatus {
    const passed: CertificateExamStatus["passed"] = {};
    for (const course of EXAM_COURSES) {
        const record = progressManager.getExamRecord(course);
        if (record?.passed) passed[course] = { solved: record.bestSolved, total: record.total };
    }
    return { passed, grandfathered: getIssuedCourses() };
}

export function getCourseExamState(
    course: DifficultyLevel,
    completedLevels: Record<string, number[]>,
    record: ExamRecord | null,
    grandfathered: boolean,
): CourseExamState {
    if (record?.passed) return "passed";
    const progress = getDifficultyProgress(course, completedLevels);
    if (progress.levelsTotal === 0 || progress.levelsDone < progress.levelsTotal) return "locked";
    return grandfathered ? "grandfathered" : "ready";
}
