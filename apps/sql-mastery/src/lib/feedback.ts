import type { ExecOutcome, GradeResult, Mismatch, SqlTask, SqlValue } from "@mastery/sql-engine";
import { splitStatements, statementKind } from "@mastery/sql-engine";

import type { Translate } from "~/contexts/LanguageContext";

/**
 * Turns a grade into one short message for the console: what is right, or the single most useful
 * thing about what is not. The checks run in the order a teacher would look: did it run, does it
 * have the right shape, the right rows, the right order, and only then whether it holds beyond the
 * visible data.
 */

export type FeedbackTone = "success" | "hint";

export interface Feedback {
    tone: FeedbackTone;
    title: string;
    detail?: string;
}

/** SQL literal notation for a cell, so an example row reads like something you could type. */
export function formatValue(value: SqlValue): string {
    if (value === null) return "NULL";
    if (typeof value === "string") return `'${value.replaceAll("'", "''")}'`;
    if (value instanceof Uint8Array) {
        return `X'${Array.from(value, byte => byte.toString(16).padStart(2, "0").toUpperCase()).join("")}'`;
    }
    // Like the grids: at most 15 significant digits, so 20.99 * 20 reads 419.8, not 419.79999999999995.
    if (typeof value === "number" && !Number.isInteger(value)) return String(Number(value.toPrecision(15)));
    return String(value);
}

export const formatRow = (row: readonly SqlValue[]) => `(${row.map(formatValue).join(", ")})`;

/** Whether any of the learner's scripts changed data (INSERT, UPDATE, DELETE, DDL). */
export function changesData(scripts: readonly string[]): boolean {
    return scripts.some(script =>
        splitStatements(script).some(
            statement => !["query", "pragma", "transaction", "other"].includes(statementKind(statement)),
        ),
    );
}

/**
 * Whether a script the learner ran belongs in the history the grader replays. The grader must see
 * exactly what the live database went through. A script stopped by the time budget did run up to
 * the statement that was stopped (the statements before it stay applied, and the engine journals
 * it), so it counts, unless it only read data: replaying it could not change anything and would
 * only make every later check wait for the same budget again. A script that made the engine
 * restart its worker left no trace: the live database was rebuilt without it.
 */
export function countsForGrading(script: string, outcome: ExecOutcome, workerRestarted: boolean): boolean {
    if (outcome.ok || !outcome.timedOut) return true;
    if (workerRestarted) return false;
    return splitStatements(script).some(statement => statementKind(statement) !== "query");
}

function describeMismatch(mismatch: Mismatch, task: SqlTask, t: Translate, error?: string): string {
    const state = task.kind === "state";
    switch (mismatch.kind) {
        case "noResult":
            // In a state task this means the check query itself failed, almost always because a
            // table or column it reads is missing or named differently. SQLite's message says which.
            if (state) return t("feedback.stateError", { error: error ?? "" });
            return t("feedback.noResult");
        case "columnCount":
            return t("feedback.columnCount", { expected: mismatch.expected, actual: mismatch.actual });
        case "columnNames":
            return t("feedback.columnNames", {
                expected: mismatch.expected.join(", "),
                actual: mismatch.actual.join(", "),
            });
        case "rowCount":
            return t(state ? "feedback.rowCountState" : "feedback.rowCount", {
                expected: mismatch.expected,
                actual: mismatch.actual,
            });
        case "columnOrder":
            return t("feedback.columnOrder");
        case "order":
            return t("feedback.order");
        case "rows": {
            const lines = [t(state ? "feedback.rowsState" : "feedback.rows")];
            // In a state task the expected rows are the answer; showing a missing one would give it
            // away, so only the stray row is named there.
            if (mismatch.missing && !state)
                lines.push(t("feedback.missingExample", { row: formatRow(mismatch.missing) }));
            if (mismatch.extra) lines.push(t("feedback.extraExample", { row: formatRow(mismatch.extra) }));
            return lines.join(" ");
        }
    }
}

/**
 * `scripts` are all scripts graded so far in this level, the latest last. Returns undefined when
 * there is nothing useful to say (the latest script failed, and its error is already on screen).
 */
export function feedbackFor(
    result: GradeResult,
    task: SqlTask,
    scripts: readonly string[],
    t: Translate,
): Feedback | undefined {
    if (result.passed) {
        return { tone: "success", title: t(task.kind === "state" ? "feedback.passedState" : "feedback.passed") };
    }
    if (result.visible.error && task.kind === "query") return undefined;

    const notYet = t("feedback.notYet");
    // The grader replays every script of the level. A query task sees data an earlier script
    // changed; a state task also counts an earlier mistake (an UPDATE without WHERE). Either way the
    // way out is a reset, so say so.
    let stale = "";
    if (task.kind === "query" && changesData(scripts)) stale = ` ${t("feedback.dataChanged")}`;
    if (task.kind === "state" && changesData(scripts.slice(0, -1))) stale = ` ${t("feedback.dataChangedState")}`;
    if (!result.visible.comparison.equal) {
        const detail = describeMismatch(result.visible.comparison.mismatch, task, t, result.visible.error);
        return { tone: "hint", title: notYet, detail: detail + stale };
    }
    if (result.hidden && !result.hidden.comparison.equal) {
        return { tone: "hint", title: notYet, detail: t("feedback.hiddenOnly") + (task.kind === "state" ? stale : "") };
    }
    if (result.missingKeywords.length) {
        return {
            tone: "hint",
            title: notYet,
            detail: t("feedback.keywords", { keywords: result.missingKeywords.join(", ") }),
        };
    }
    return undefined;
}
