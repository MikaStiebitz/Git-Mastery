import { expect } from "vitest";
import { splitChainedCommands } from "~/commands/base/CommandParser";
import { ExamTaskSession } from "~/lib/exam/session";
import type { ExamTask } from "~/lib/exam/types";
import { ProgressManager } from "~/models/ProgressManager";

/**
 * Drive an exam task the way a player would, through the same session the exam page uses.
 *
 * A step is either a command line (split at unquoted `;` / `&&`, as the terminal does), or an object
 * standing in for something the player does outside the shell: saving a file in the editor (`edit`),
 * or typing the message into the dialog a bare `git commit` opens (`commitMessage`).
 */
export type ExamStep =
    | string
    | { edit: string; content: string | ((current: string) => string) }
    | { commitMessage: string };

export function startTask(task: ExamTask): ExamTaskSession {
    return new ExamTaskSession(task, new ProgressManager());
}

export interface PlayResult {
    session: ExamTaskSession;
    /** The file the editor was last asked to open and nobody saved yet, if any. */
    pendingEditor?: string;
}

/** Run the steps in order, failing the test if a commit dialog is left hanging. */
export function play(session: ExamTaskSession, steps: ExamStep[]): PlayResult {
    let pendingEditor: string | undefined;
    let pendingCommit = false;

    for (const step of steps) {
        if (typeof step === "string") {
            expect(pendingCommit, `a commit message was expected before: ${step}`).toBe(false);
            for (const command of splitChainedCommands(step)) {
                const effect = session.run(command);
                pendingEditor = effect.openEditor ?? pendingEditor;
                if (effect.openCommitDialog) pendingCommit = true;
            }
        } else if ("edit" in step) {
            const current = session.readFile(step.edit);
            const content = typeof step.content === "function" ? step.content(current) : step.content;
            pendingEditor = session.saveFile(step.edit, content).openEditor;
        } else {
            expect(pendingCommit, "no commit dialog was open").toBe(true);
            session.commit(step.commitMessage);
            pendingCommit = false;
        }
    }

    expect(pendingCommit, "a commit dialog was left open").toBe(false);
    return { session, pendingEditor };
}

/** Start the task and play the steps. */
export function solve(task: ExamTask, steps: ExamStep[]): ExamTaskSession {
    return play(startTask(task), steps).session;
}

/** Ids of the goals that hold right now. */
export function metGoals(session: ExamTaskSession): string[] {
    const results = session.goalResults();
    return session.task.goals.filter((_, i) => results[i]).map(goal => goal.id);
}

/** The terminal output so far, as one string, for readable failure messages. */
export function transcript(session: ExamTaskSession): string {
    return session.output.join("\n");
}
