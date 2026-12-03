import { describe, expect, it } from "vitest";

import { gradeAttempt, type SqlDatasets, type SqlTask } from "../src/grade";
import { createNodeSandboxFactory } from "../src/node";

const SCHEMA = "CREATE TABLE kunden (id INTEGER PRIMARY KEY, name TEXT NOT NULL, stadt TEXT, punkte INTEGER);";
const datasets: SqlDatasets = {
    visible: `${SCHEMA} INSERT INTO kunden VALUES (1,'Anna','Berlin',30),(2,'Ben','Hamburg',20),(3,'Cem','Berlin',10);`,
    hidden: `${SCHEMA} INSERT INTO kunden VALUES (1,'Dora','Berlin',5),(2,'Emil','Köln',50),(3,'Finn','Berlin',15),(4,'Gül','Berlin',25);`,
};
const factory = createNodeSandboxFactory();

const berlinTask: SqlTask = {
    kind: "query",
    solution: "SELECT name FROM kunden WHERE stadt = 'Berlin';",
    requireKeywords: ["WHERE"],
};

describe("gradeAttempt for query tasks", () => {
    it("passes a correct query written differently from the solution", async () => {
        const result = await gradeAttempt({
            factory,
            datasets,
            task: berlinTask,
            history: ["select k.name as wer from kunden k where k.stadt in ('Berlin') order by punkte;"],
        });
        expect(result.passed).toBe(true);
        expect(result.hidden?.comparison).toEqual({ equal: true });
    });

    it("catches an answer that only fits the visible rows", async () => {
        const result = await gradeAttempt({
            factory,
            datasets,
            task: berlinTask,
            history: ["SELECT name FROM kunden WHERE id IN (1, 3);"],
        });
        expect(result.passed).toBe(false);
        expect(result.visible.comparison).toEqual({ equal: true });
        expect(result.hidden?.comparison).toEqual({
            equal: false,
            mismatch: { kind: "rowCount", expected: 3, actual: 2 },
        });
    });

    it("explains a wrong answer on the visible data and skips the hidden one", async () => {
        const result = await gradeAttempt({
            factory,
            datasets,
            task: berlinTask,
            history: ["SELECT name, stadt FROM kunden WHERE stadt = 'Berlin';"],
        });
        expect(result.passed).toBe(false);
        expect(result.visible.comparison).toEqual({
            equal: false,
            mismatch: { kind: "columnCount", expected: 1, actual: 2 },
        });
        expect(result.hidden).toBeUndefined();
    });

    it("grades only the latest script but replays the earlier ones", async () => {
        const result = await gradeAttempt({
            factory,
            datasets,
            task: berlinTask,
            history: [
                "SELECT * FROM kunden;",
                "CREATE VIEW berliner AS SELECT * FROM kunden WHERE stadt = 'Berlin';",
                "SELECT name FROM berliner WHERE 1;",
            ],
        });
        expect(result.passed).toBe(true);
    });

    it("requires keywords in the latest script", async () => {
        const result = await gradeAttempt({
            factory,
            datasets,
            task: { ...berlinTask, requireKeywords: ["WHERE", "ORDER BY"] },
            history: ["SELECT name FROM kunden WHERE stadt = 'Berlin';"],
        });
        expect(result.passed).toBe(false);
        expect(result.missingKeywords).toEqual(["ORDER BY"]);
    });

    it("respects order only when the task asks for it", async () => {
        const task: SqlTask = {
            kind: "query",
            solution: "SELECT name FROM kunden ORDER BY punkte DESC;",
            ordered: true,
        };
        const wrongOrder = await gradeAttempt({
            factory,
            datasets,
            task,
            history: ["SELECT name FROM kunden ORDER BY punkte;"],
        });
        expect(wrongOrder.visible.comparison).toEqual({ equal: false, mismatch: { kind: "order" } });
        const right = await gradeAttempt({
            factory,
            datasets,
            task,
            history: ["SELECT name FROM kunden ORDER BY 0 - punkte;"],
        });
        expect(right.passed).toBe(true);
    });

    it("reports the SQLite error of a failing latest script", async () => {
        const result = await gradeAttempt({
            factory,
            datasets,
            task: berlinTask,
            history: ["SELECT nam FROM kunden WHERE 1;"],
        });
        expect(result.passed).toBe(false);
        expect(result.visible.error).toBe("no such column: nam");
        expect(result.visible.comparison).toEqual({ equal: false, mismatch: { kind: "noResult" } });
    });

    it("refuses a level whose solution does not run", async () => {
        await expect(
            gradeAttempt({
                factory,
                datasets,
                task: { kind: "query", solution: "SELECT nope;" },
                history: ["SELECT 1;"],
            }),
        ).rejects.toThrow(/model solution fails/);
    });
});

describe("gradeAttempt for state tasks", () => {
    const task: SqlTask = {
        kind: "state",
        solution: "UPDATE kunden SET punkte = punkte + 5 WHERE stadt = 'Berlin';",
        checkQuery: "SELECT id, punkte FROM kunden ORDER BY id;",
        ordered: true,
    };

    it("compares the resulting table, however it was reached", async () => {
        const result = await gradeAttempt({
            factory,
            datasets,
            task,
            history: [
                "SELECT * FROM kunden;",
                "UPDATE kunden SET punkte = punkte + 2 WHERE stadt = 'Berlin';",
                "UPDATE kunden SET punkte = punkte + 3 WHERE stadt = 'Berlin';",
            ],
        });
        expect(result.passed).toBe(true);
    });

    it("catches an update that hard-codes ids", async () => {
        const result = await gradeAttempt({
            factory,
            datasets,
            task,
            history: ["UPDATE kunden SET punkte = punkte + 5 WHERE id IN (1, 3);"],
        });
        expect(result.visible.comparison.equal).toBe(true);
        expect(result.passed).toBe(false);
        expect(result.hidden?.comparison).toMatchObject({ equal: false, mismatch: { kind: "rows" } });
    });

    it("replays a failed script's earlier statements, which SQLite kept", async () => {
        const result = await gradeAttempt({
            factory,
            datasets,
            task,
            history: ["UPDATE kunden SET punkte = punkte + 5 WHERE stadt = 'Berlin'; SELECT * FROM nope;"],
        });
        expect(result.passed).toBe(true);
        expect(result.visible.error).toBe("no such table: nope");
    });

    it("replays a script stopped by the time budget up to the statement that was stopped", async () => {
        // The live console keeps the UPDATE of such a script, so the grader has to as well.
        const runaway = "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c) SELECT count(*) FROM c;";
        const result = await gradeAttempt({
            factory: createNodeSandboxFactory(undefined, { budgetMs: 100 }),
            datasets,
            task,
            history: [`UPDATE kunden SET punkte = punkte + 5 WHERE stadt = 'Berlin'; ${runaway}`],
        });
        expect(result.passed).toBe(true);
        expect(result.visible.error).toBe("interrupted");
    });
});
