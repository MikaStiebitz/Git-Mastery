import { CERTIFICATE_ISSUED_STORAGE_KEY, type CertificateExamStatus } from "~/lib/certificate";
import { getDifficultyProgress } from "~/lib/courseProgress";
import type { ProgressManager } from "~/models/ProgressManager";
import type { DifficultyLevel, ExamRecord } from "~/types";
import { EXAM_COURSES, isExamCourse } from "./rules";

/**
 * Where a course's final exam stands for this player.
 *
 * - `locked`: levels are still open; the exam unlocks once every level of the course is cleared.
 *   A pass from before counts again once new or reset levels are cleared too.
 * - `ready`: every level cleared, exam not passed: the certificate is waiting for it.
 * - `passed`: every level cleared and the exam passed.
 * - `grandfathered`: the certificate was issued before the exam existed. It stays valid; the exam
 *   can still be taken, and passing it adds the exam to the certificate.
 */
export type CourseExamState = "locked" | "ready" | "passed" | "grandfathered";

/** Courses whose certificate was issued before the final exam existed, frozen on first read. */
export const PRE_EXAM_CERTIFICATES_STORAGE_KEY = "gitmastery-certificate-pre-exam";

/** Courses with a valid issued date in the certificate store, right now. */
function readIssuedCourses(): DifficultyLevel[] {
    const raw = localStorage.getItem(CERTIFICATE_ISSUED_STORAGE_KEY);
    const issued = raw ? (JSON.parse(raw) as Record<string, unknown>) : {};
    return EXAM_COURSES.filter(course => {
        const value = issued?.[course];
        return typeof value === "string" && !Number.isNaN(new Date(value).getTime());
    });
}

/**
 * Courses whose certificate stays valid without the exam, because it was issued before the exam
 * existed.
 *
 * An issued date alone cannot tell: once the exam is live, passing it and downloading the
 * certificate writes one too. So the first time this runs on a device, the courses issued so far
 * (which can only have been issued without an exam) are copied into a key of their own, and only
 * that copy counts from then on. Every write of an issued date happens after a certificate was
 * found earned, which reads this first, so the copy is always taken before anything new is issued.
 */
export function getGrandfatheredCourses(): Partial<Record<DifficultyLevel, boolean>> {
    try {
        const frozen = localStorage.getItem(PRE_EXAM_CERTIFICATES_STORAGE_KEY);
        let courses: DifficultyLevel[];
        if (frozen === null) {
            courses = readIssuedCourses();
            localStorage.setItem(PRE_EXAM_CERTIFICATES_STORAGE_KEY, JSON.stringify(courses));
        } else {
            const parsed: unknown = JSON.parse(frozen);
            courses = Array.isArray(parsed) ? parsed.filter(isExamCourse) : [];
        }
        return Object.fromEntries(courses.map(course => [course, true]));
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
    return { passed, grandfathered: getGrandfatheredCourses() };
}

export function getCourseExamState(
    course: DifficultyLevel,
    completedLevels: Record<string, number[]>,
    record: ExamRecord | null,
    grandfathered: boolean,
): CourseExamState {
    const progress = getDifficultyProgress(course, completedLevels);
    if (progress.levelsTotal === 0 || progress.levelsDone < progress.levelsTotal) return "locked";
    if (record?.passed) return "passed";
    return grandfathered ? "grandfathered" : "ready";
}
