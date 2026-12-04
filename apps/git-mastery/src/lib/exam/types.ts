import type { FileSystem } from "~/models/FileSystem";
import type { GitRepository } from "~/models/GitRepository";
import type { DifficultyLevel, LevelInitialState } from "~/types";

/**
 * The final exam: a few timed tasks per course, no hints, graded on the repository a player leaves
 * behind rather than on the words they typed.
 *
 * A level checks commands ("did they run `git merge`?"). An exam task checks outcomes ("is the fix on
 * `main`, with no conflict markers left?"), because that is what an exam is for: any route through
 * Git that gets the repository into the right state passes, in any language, with any spelling, and
 * a command that merely looks right but did nothing does not.
 */

/** What a task's goals are judged against. */
export interface ExamEnv {
    repo: GitRepository;
    fs: FileSystem;
    /**
     * Commit ids the task recorded while setting itself up (see {@link ExamSetupEnv.mark}). Commit
     * ids are hashed from timestamps and differ on every run, so a goal that has to talk about a
     * specific commit ("the original tip of `main`") looks it up here instead of hard-coding it.
     */
    marks: Readonly<Record<string, string>>;
    /**
     * The remotes the task set up (name → URL), as they were when it started. A goal about "origin"
     * means the team's server, so it is judged by that URL: renaming the remote, removing it or
     * pointing it at another repository does not swap or hide the server being judged.
     */
    servers?: Readonly<Record<string, string>>;
}

/** A yes/no question about the repository. It must not change anything it looks at. */
export type ExamCheck = (env: ExamEnv) => boolean;

/** One outcome the player has to reach. Its text lives at `exam.task.<taskId>.goal.<id>`. */
export interface ExamGoal {
    id: string;
    check: ExamCheck;
}

/** What a task's `prepare` hook can do after the declarative starting state has been built. */
export interface ExamSetupEnv {
    repo: GitRepository;
    fs: FileSystem;
    /** Runs a command exactly as the terminal would and returns its output. */
    run: (command: string) => string[];
    /** Remember a commit id under a name, for goals that need it later (see {@link ExamEnv.marks}). */
    mark: (name: string, commitId: string | null | undefined) => void;
}

export interface ExamTask {
    /** Stable, kebab-case, unique across every course. Translation keys hang off it. */
    id: string;
    course: DifficultyLevel;
    /**
     * Tasks in the same slot test the same skill and are interchangeable: an exam draws one task per
     * slot, so every attempt covers the whole course and a retake still gets a different mix.
     */
    slot: number;
    /** The repository the task starts in, built with the same machinery as a level's. */
    initialState?: LevelInitialState;
    /**
     * Runs after `initialState`, for starting points the declarative shape cannot express (commits
     * that exist locally but were never pushed, a branch that was deleted, …). It must be
     * deterministic: the same task always starts in the same place.
     */
    prepare?: (env: ExamSetupEnv) => void;
    /** Every goal must hold for the task to count as solved. */
    goals: ExamGoal[];
}

/** Translation keys of a task, so the UI and the key-parity tests agree on the naming scheme. */
export function examTaskKeys(task: Pick<ExamTask, "id" | "goals">) {
    const base = `exam.task.${task.id}`;
    return {
        title: `${base}.title`,
        brief: `${base}.brief`,
        goals: task.goals.map(goal => `${base}.goal.${goal.id}`),
    };
}
