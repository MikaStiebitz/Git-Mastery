import {
    compareResultSets,
    splitStatements,
    statementKind,
    type ExecOutcome,
    type GradeResult,
} from "@mastery/sql-engine";

import type { Level } from "~/content/types";

/**
 * Did the latest script use the tool this level is about? Ticks the first objective before the
 * level is solved, so it must not tick for an answer that only looks right.
 *
 * - State levels: the script ran a statement of the kind the solution starts with (INSERT, ...).
 * - Query levels about a keyword: the keyword is used and the result has the right shape.
 * - Query levels without one (select-all, pick-columns, calculate): the values are right, even if
 *   the column names or their order are not yet. Two columns of the wrong values do not count.
 */
export function usedTheTool(level: Level, script: string, outcome: ExecOutcome, graded: GradeResult): boolean {
    const { task } = level;
    if (!outcome.ok) return false;
    if (task.kind === "state") {
        const wanted = statementKind(splitStatements(task.solution)[0] ?? "");
        return splitStatements(script).some(statement => statementKind(statement) === wanted);
    }
    if (graded.missingKeywords.length > 0) return false;
    const { comparison, actual, expected } = graded.visible;
    if (comparison.equal) return true;
    if (task.requireKeywords?.length) return !["noResult", "columnCount"].includes(comparison.mismatch.kind);
    if (!actual || !expected) return false;
    const loose = compareResultSets(actual, expected, { ordered: false, columnNames: false });
    return loose.equal || loose.mismatch.kind === "columnOrder";
}
