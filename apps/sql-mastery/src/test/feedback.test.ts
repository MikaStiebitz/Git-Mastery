// @vitest-environment node
import { gradeAttempt, type ExecOutcome } from "@mastery/sql-engine";
import { createNodeSandboxFactory } from "@mastery/sql-engine/node";
import { describe, expect, it } from "vitest";

import { findLevel, hiddenSeed, visibleSeed } from "~/content";
import { changesData, countsForGrading, feedbackFor } from "~/lib/feedback";
import { en } from "~/translations/en";

/**
 * Feedback on real levels, graded in the same SQLite build the browser uses: what a learner reads
 * after a typical mistake.
 */

const factory = createNodeSandboxFactory();

const t = (key: keyof typeof en, values?: Record<string, string | number>) =>
    Object.entries(values ?? {}).reduce<string>(
        (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
        en[key],
    );

async function feedbackOn(levelId: string, history: string[]) {
    const entry = findLevel(levelId)!;
    const result = await gradeAttempt({
        factory,
        datasets: { visible: visibleSeed(entry.course), hidden: hiddenSeed(entry.course) },
        task: entry.level.task,
        history,
    });
    return { result, feedback: feedbackFor(result, entry.level.task, history, t) };
}

describe("feedback on state levels", () => {
    it("names the missing column or table instead of asking for a SELECT", async () => {
        const cases: [string, string, string][] = [
            [
                "create-table",
                "CREATE TABLE reviews (product INTEGER, rating INTEGER, comment TEXT);",
                "no such column: product_id",
            ],
            [
                "create-table",
                "CREATE TABLE review (product_id INTEGER, rating INTEGER, comment TEXT);",
                "no such table: reviews",
            ],
            ["delete", "DROP TABLE orders;", "no such table: orders"],
        ];
        for (const [levelId, script, error] of cases) {
            const { feedback } = await feedbackOn(levelId, [script]);
            expect(feedback?.detail, script).toBe(t("feedback.stateError", { error }));
        }
    });

    it("points to a reset when an earlier statement already changed the data", async () => {
        const cases: [string, string[]][] = [
            ["delete", ["DELETE FROM orders;", "DELETE FROM orders WHERE status = 'cancelled';"]],
            ["update", ["UPDATE products SET stock = 5;", "UPDATE products SET stock = 5 WHERE stock = 0;"]],
        ];
        for (const [levelId, history] of cases) {
            const { result, feedback } = await feedbackOn(levelId, history);
            expect(result.passed, levelId).toBe(false);
            expect(feedback?.detail, levelId).toContain(en["feedback.dataChangedState"]);
        }
    });

    it("leaves out the reset hint when the latest script is the only change", async () => {
        const { feedback } = await feedbackOn("delete", ["DELETE FROM orders;"]);
        expect(feedback?.detail).not.toContain(en["feedback.dataChangedState"]);
    });

    it("counts a data change that starts with WITH as one, and grades it", async () => {
        const script =
            "WITH r AS (SELECT 'Pixel Racer' AS n) INSERT INTO products (name, category, price, stock, released) SELECT n, 'Game', 24.99, 10, 2026 FROM r;";
        expect(changesData([script])).toBe(true);
        expect(changesData(["WITH r AS (SELECT 1) SELECT * FROM r;"])).toBe(false);
        const { result } = await feedbackOn("insert", [script]);
        expect(result.passed).toBe(true);
    });
});

describe("feedback on query levels", () => {
    it("says plainly when only the column order is wrong", async () => {
        const { feedback } = await feedbackOn("where", [
            "SELECT price, name FROM products WHERE category = 'Console';",
        ]);
        expect(feedback?.detail).toBe(en["feedback.columnOrder"]);
    });
});

describe("countsForGrading", () => {
    const ok: ExecOutcome = { ok: true, results: [], changes: 1, ms: 1 };
    const failed: ExecOutcome = { ok: false, error: "no such table: x", ms: 1 };
    const stopped: ExecOutcome = { ok: false, error: "interrupted", timedOut: true, ms: 1000 };

    const change =
        "UPDATE products SET stock = 0; WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c) SELECT count(*) FROM c;";
    const readOnly = "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c) SELECT count(*) FROM c;";

    it("keeps every script the live database kept", () => {
        expect(countsForGrading("SELECT 1;", ok, false)).toBe(true);
        expect(countsForGrading("SELECT nope;", failed, false)).toBe(true);
        // Stopped by the time budget: the statements before the stopped one stay applied.
        expect(countsForGrading(change, stopped, false)).toBe(true);
    });

    it("drops a stopped script that only read data, so later checks do not wait for the budget again", () => {
        expect(countsForGrading(readOnly, stopped, false)).toBe(false);
    });

    it("drops a script that made the engine restart, because the live database was rebuilt without it", () => {
        expect(countsForGrading(change, stopped, true)).toBe(false);
    });
});
