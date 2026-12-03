import { beginnerCourse } from "./beginner";
import type { Course, Level, Stage } from "./types";

export type { Course, Dataset, Level, Localized, Stage } from "./types";

export const COURSES: readonly Course[] = [beginnerCourse];

/** A level with everything around it that a page needs. */
export interface LevelEntry {
    course: Course;
    stage: Stage;
    level: Level;
    /** 1-based position within the course, shown as "Level 7". */
    number: number;
    /** 1-based position within its stage. */
    numberInStage: number;
    stageIndex: number;
    previous?: Level;
    next?: Level;
}

const entries: LevelEntry[] = [];
for (const course of COURSES) {
    const flat = course.stages.flatMap((stage, stageIndex) =>
        stage.levels.map((level, index) => ({ course, stage, level, stageIndex, numberInStage: index + 1 })),
    );
    flat.forEach((item, index) =>
        entries.push({ ...item, number: index + 1, previous: flat[index - 1]?.level, next: flat[index + 1]?.level }),
    );
}

const byId = new Map(entries.map(entry => [entry.level.id, entry]));

export const ALL_LEVELS: readonly LevelEntry[] = entries;

export function findLevel(id: string): LevelEntry | undefined {
    return byId.get(id);
}

/** The visible seed: schema plus the rows the learner sees. */
export function visibleSeed(course: Course): string {
    return course.dataset.schema + course.dataset.visible;
}

export function hiddenSeed(course: Course): string {
    return course.dataset.schema + course.dataset.hidden;
}

/** Path of a level page. Trailing slash, like every route of the static export. */
export const levelPath = (id: string) => `/levels/${id}/`;
