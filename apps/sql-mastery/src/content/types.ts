import type { SqlTask } from "@mastery/sql-engine";

import type { Language } from "~/lib/languages";

/**
 * The shape of SQL Mastery's courses.
 *
 * Level text is written inline in every language the app ships, instead of behind translation
 * keys: a level is one self-contained thing an author writes and reviews at once, and the type
 * system then refuses a level that is missing a language. UI strings (buttons, labels) stay in
 * src/translations like in Git Mastery.
 */
export type Localized = Readonly<Record<Language, string>>;

export interface Level {
    /** Stable id, part of the URL and of saved progress. Never rename one that shipped. */
    id: string;
    title: Localized;
    /** What the learner should do, in a sentence or two. Shown first. */
    goal: Localized;
    /**
     * The concept, explained briefly before the task: what the keyword does and a tiny example.
     * Backticks mark code.
     */
    lesson: Localized;
    /** A line from a colleague in the shop, for flavour. */
    story?: Localized;
    /** Checklist lines shown with the goal. The last one is ticked when the answer is right. */
    objectives: Localized[];
    hints: Localized[];
    /** Which table the "Tables" tab opens on. */
    focusTable: string;
    task: SqlTask;
    /** Shown as the console's placeholder, so an empty console is never a dead end. */
    starter?: string;
}

export interface Stage {
    id: string;
    title: Localized;
    summary: Localized;
    levels: Level[];
}

export interface Course {
    id: string;
    title: Localized;
    /** The data every level of the course starts from. */
    dataset: Dataset;
    stages: Stage[];
}

export interface Dataset {
    /** CREATE TABLE statements; the same for both variants. */
    schema: string;
    /** INSERTs for the data the learner sees. */
    visible: string;
    /**
     * INSERTs for a second set of rows that grading also checks, so an answer that only fits the
     * visible rows (hard-coded ids or names) does not pass.
     */
    hidden: string;
}
