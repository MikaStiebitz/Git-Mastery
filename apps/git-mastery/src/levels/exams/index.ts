import type { ExamTask } from "~/lib/exam/types";
import type { DifficultyLevel } from "~/types";
import { advancedExamTasks } from "./advanced";
import { beginnerExamTasks } from "./beginner";
import { proExamTasks } from "./pro";

/**
 * Every final-exam task, per course.
 *
 * These live apart from `allStages` on purpose: a task is not a level. Registering them as levels
 * would change every course's level count (and with it progress bars, max points and certificates),
 * and exam tasks are graded on outcomes by their own engine, not by the level requirement matcher.
 */
export const examTasks: Record<DifficultyLevel, readonly ExamTask[]> = {
    beginner: beginnerExamTasks,
    advanced: advancedExamTasks,
    pro: proExamTasks,
};

export const allExamTasks: readonly ExamTask[] = Object.values(examTasks).flat();

const byId = new Map(allExamTasks.map(task => [task.id, task]));

export const examTaskIds: ReadonlySet<string> = new Set(byId.keys());

export function getExamTask(id: string): ExamTask | undefined {
    return byId.get(id);
}
