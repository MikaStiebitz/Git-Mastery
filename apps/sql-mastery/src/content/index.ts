import { advancedCourse } from "./advanced";
import { beginnerCourse } from "./beginner";
import type { Course, Dataset, Level, Stage } from "./types";

export type { Course, CourseTier, Dataset, Level, Localized, Stage } from "./types";

/** Every course, in the order a learner takes them. */
export const COURSES: readonly Course[] = [beginnerCourse, advancedCourse];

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
    /** The level before this one in the same course; undefined on a course's first level. */
    previous?: Level;
    /** The level after this one in the same course; undefined on a course's last level. */
    next?: Level;
    /** The course after this one, set on a course's last level only. */
    nextCourse?: Course;
}

const entries: LevelEntry[] = [];
const entriesByCourse = new Map<string, LevelEntry[]>();
COURSES.forEach((course, courseIndex) => {
    const flat = course.stages.flatMap((stage, stageIndex) =>
        stage.levels.map((level, index) => ({ course, stage, level, stageIndex, numberInStage: index + 1 })),
    );
    const own = flat.map((item, index) => ({
        ...item,
        number: index + 1,
        previous: flat[index - 1]?.level,
        next: flat[index + 1]?.level,
        nextCourse: index === flat.length - 1 ? COURSES[courseIndex + 1] : undefined,
    }));
    entriesByCourse.set(course.id, own);
    entries.push(...own);
});

const byId = new Map(entries.map(entry => [entry.level.id, entry]));

/**
 * Every level of every course. Level ids are unique across courses (the URL `/levels/<id>/` and
 * saved progress carry no course), which the content test checks.
 */
export const ALL_LEVELS: readonly LevelEntry[] = entries;

export function findLevel(id: string): LevelEntry | undefined {
    return byId.get(id);
}

/**
 * A level's number in the form stage.level ("1.03", "4.02"), counted within its course. It names the
 * level on tiles, in the level header and under "Up next", and is short enough for a mono chip.
 */
export function levelCode(entry: Pick<LevelEntry, "stageIndex" | "numberInStage">): string {
    return `${entry.stageIndex + 1}.${String(entry.numberInStage).padStart(2, "0")}`;
}

export function findCourse(id: string | null | undefined): Course | undefined {
    return COURSES.find(course => course.id === id);
}

/** The levels of one course, in order. */
export function courseLevels(course: Course): readonly LevelEntry[] {
    return entriesByCourse.get(course.id) ?? [];
}

/** Each dataset once, in the order the courses first use them. */
export const DATASETS: readonly Dataset[] = [...new Set(COURSES.map(course => course.dataset))];

export function findDataset(id: string | null | undefined): Dataset | undefined {
    return DATASETS.find(dataset => dataset.id === id);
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

/** The query and hash that pick a course in the home page's course switcher. */
export const courseQuery = (id: string) => `?course=${encodeURIComponent(id)}#course`;

/** The home page with one course picked in the course switcher. */
export const coursePath = (id: string) => `/${courseQuery(id)}`;
