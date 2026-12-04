/**
 * Grades a learner's work in a SQL level by what it produces, not by what was typed.
 *
 * Every level has a model solution. The learner's scripts are replayed on a fresh copy of the
 * level's data and compared with the solution's outcome, twice: once on the data the learner sees,
 * and once on a hidden variant with different rows. A query that returns the right rows for the
 * visible data but hard-codes them (`SELECT 'Anna'`) fails on the hidden variant, and the result
 * says so, so the hint can explain it instead of just saying "wrong".
 *
 * Two kinds of task:
 * - `query`: the answer is the last result set of the learner's latest script.
 * - `state`: the answer is what a check query sees after all of the learner's scripts ran
 *   (INSERT, UPDATE, DELETE, CREATE TABLE …). This mirrors the Git final exam, which only looks at
 *   the repository's state, never at the commands.
 *
 * Replaying the whole history (failed scripts included, because a failed script can leave earlier
 * statements applied) on a fresh database keeps grading independent of whatever the live console
 * database went through, and works the same in the browser and in Node.
 */
import { compareResultSets, type Comparison, type CompareOptions } from "./compare";
import { usesKeyword } from "./lexer";
import type { ExecOutcome, ResultSet, SandboxFactory, SqlSandbox } from "./types";

export interface SqlTask {
    kind: "query" | "state";
    /** The model solution, run on each dataset to produce the expected answer. */
    solution: string;
    /** For `state` tasks: the query whose result is compared. Should have an ORDER BY. */
    checkQuery?: string;
    /** Row order is part of the answer. */
    ordered?: boolean;
    /** Column names are part of the answer. */
    columnNames?: boolean;
    /** Keyword phrases the learner's SQL must use, e.g. `["JOIN"]` or `["GROUP BY"]`. */
    requireKeywords?: string[];
}

export interface SqlDatasets {
    /** The data the learner sees and plays with. */
    visible: string;
    /** Same tables, different rows. Catches answers that only fit the visible rows. */
    hidden?: string;
}

export interface GradeInput {
    factory: SandboxFactory;
    datasets: SqlDatasets;
    task: SqlTask;
    /** Every script the learner ran in this level, oldest first; the last one is being graded. */
    history: string[];
}

export interface DatasetVerdict {
    comparison: Comparison;
    /** The learner's answer, for showing next to the expected one. */
    actual?: ResultSet;
    expected?: ResultSet;
    /** The learner's latest script failed on this dataset (message from SQLite). */
    error?: string;
}

export interface GradeResult {
    passed: boolean;
    visible: DatasetVerdict;
    /** Absent when the level has no hidden dataset, or when the visible one already failed. */
    hidden?: DatasetVerdict;
    /** Required keyword phrases the latest script does not use. */
    missingKeywords: string[];
}

async function withSandbox<T>(factory: SandboxFactory, seed: string, use: (box: SqlSandbox) => Promise<T>): Promise<T> {
    const box = await factory(seed);
    try {
        return await use(box);
    } finally {
        await box.close();
    }
}

const lastSet = (outcome: ExecOutcome): ResultSet | undefined =>
    outcome.ok ? outcome.results[outcome.results.length - 1] : undefined;

async function answerOf(box: SqlSandbox, task: SqlTask, scripts: string[]) {
    let last: ExecOutcome | undefined;
    for (const script of scripts) last = await box.exec(script);
    if (task.kind === "query") {
        if (!last) return { error: undefined, set: undefined };
        return { error: last.ok ? undefined : last.error, set: lastSet(last) };
    }
    if (!task.checkQuery) throw new Error("A state task needs a checkQuery.");
    const check = await box.exec(task.checkQuery);
    if (!check.ok) return { error: check.error, set: undefined };
    return { error: last && !last.ok ? last.error : undefined, set: lastSet(check) };
}

async function verdictOn(input: GradeInput, seed: string): Promise<DatasetVerdict> {
    const { factory, task, history } = input;
    const expected = await withSandbox(factory, seed, async box => {
        const answer = await answerOf(box, task, [task.solution]);
        if (answer.error || !answer.set) {
            throw new Error(`The model solution fails on its own data: ${answer.error ?? "no result"}`);
        }
        return answer.set;
    });
    const actual = await withSandbox(factory, seed, box => answerOf(box, task, history));
    const options: CompareOptions = { ordered: task.ordered ?? false, columnNames: task.columnNames ?? false };
    return {
        comparison: compareResultSets(actual.set, expected, options),
        actual: actual.set,
        expected,
        ...(actual.error ? { error: actual.error } : {}),
    };
}

export async function gradeAttempt(input: GradeInput): Promise<GradeResult> {
    const latest = input.history[input.history.length - 1] ?? "";
    const missingKeywords = (input.task.requireKeywords ?? []).filter(phrase => !usesKeyword(latest, phrase));

    const visible = await verdictOn(input, input.datasets.visible);
    if (!visible.comparison.equal || !input.datasets.hidden) {
        return { passed: visible.comparison.equal && missingKeywords.length === 0, visible, missingKeywords };
    }
    const hidden = await verdictOn(input, input.datasets.hidden);
    return {
        passed: hidden.comparison.equal && missingKeywords.length === 0,
        visible,
        hidden,
        missingKeywords,
    };
}
