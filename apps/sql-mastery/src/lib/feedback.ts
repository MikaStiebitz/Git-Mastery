import type { GradeResult, Mismatch, SqlTask, SqlValue } from "@mastery/sql-engine";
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

function describeMismatch(mismatch: Mismatch, task: SqlTask, t: Translate): string {
    const state = task.kind === "state";
    switch (mismatch.kind) {
        case "noResult":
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
    if (!result.visible.comparison.equal) {
        const detail = describeMismatch(result.visible.comparison.mismatch, task, t);
        const stale = task.kind === "query" && changesData(scripts) ? ` ${t("feedback.dataChanged")}` : "";
        return { tone: "hint", title: notYet, detail: detail + stale };
    }
    if (result.hidden && !result.hidden.comparison.equal) {
        return { tone: "hint", title: notYet, detail: t("feedback.hiddenOnly") };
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
