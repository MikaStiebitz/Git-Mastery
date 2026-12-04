// @vitest-environment node
import { gradeAttempt } from "@mastery/sql-engine";
import { createNodeSandboxFactory } from "@mastery/sql-engine/node";
import { describe, expect, it } from "vitest";

import { ALL_LEVELS, hiddenSeed, visibleSeed } from "~/content";
import { buildSql, parseToModel, startModel, type SchemaTable } from "~/lib/queryBuilder";

/**
 * Every beginner level the builder offers can really be solved with it: a model of the solution,
 * written out by the builder, passes the grader on both datasets, in the SQLite build the browser
 * uses.
 */

const factory = createNodeSandboxFactory();

/** The levels the builder offers. A level that drops out of this list needs a look, not a fix here. */
const SUPPORTED = [
    "select-all",
    "pick-columns",
    "distinct",
    "where",
    "compare",
    "and-or",
    "in",
    "like",
    "null",
    "order-by",
    "multi-sort",
    "limit",
    "offset",
    "insert",
    "update",
    "delete",
];

async function schemaOf(seed: string): Promise<SchemaTable[]> {
    const box = await factory(seed);
    try {
        const outcome = await box.exec(
            "SELECT m.name, p.name, p.type FROM sqlite_schema AS m JOIN pragma_table_info(m.name) AS p WHERE m.type = 'table' ORDER BY m.rowid, p.cid;",
        );
        const tables: SchemaTable[] = [];
        for (const [table, column, type] of outcome.ok ? outcome.results[0]!.rows : []) {
            let entry = tables.find(item => item.name === String(table));
            if (!entry) tables.push((entry = { name: String(table), columns: [] }));
            (entry.columns as { name: string; type: string }[]).push({ name: String(column), type: String(type) });
        }
        return tables;
    } finally {
        await box.close();
    }
}

describe("the builder on the beginner course", () => {
    const beginner = ALL_LEVELS.filter(entry => entry.course.id === "beginner");

    it("offers exactly the levels it can write", () => {
        const offered = beginner.filter(entry => startModel(entry.level)).map(entry => entry.level.id);
        expect(offered).toEqual(SUPPORTED);
    });

    it("starts on the level's table with the level's kind of statement, and no answer filled in", () => {
        for (const id of SUPPORTED) {
            const { level } = beginner.find(entry => entry.level.id === id)!;
            const start = startModel(level)!;
            expect(start.table, id).toBe(level.focusTable);
            expect(start.kind, id).toBe(parseToModel(level.task.solution)!.kind);
            // The first level's console placeholder is its answer already; nowhere else may the start be.
            if (level.starter !== level.task.solution) {
                expect(buildSql(start), id).not.toBe(buildSql(parseToModel(level.task.solution)!));
            }
        }
    });

    it.each(SUPPORTED)("solves %s with SQL the builder writes", async id => {
        const entry = beginner.find(item => item.level.id === id)!;
        const datasets = { visible: visibleSeed(entry.course), hidden: hiddenSeed(entry.course) };
        const schema = await schemaOf(datasets.visible);
        const model = parseToModel(entry.level.task.solution)!;
        const sql = buildSql(model, schema);
        const result = await gradeAttempt({ factory, datasets, task: entry.level.task, history: [sql] });
        expect(result.missingKeywords, sql).toEqual([]);
        expect(result.visible.comparison.equal, sql).toBe(true);
        expect(result.hidden?.comparison.equal, sql).toBe(true);
        expect(result.passed, sql).toBe(true);
    });
});

describe("the builder on the other courses", () => {
    const others = ALL_LEVELS.filter(entry => entry.course.id !== "beginner");

    // Whatever it offers there must be solvable with it, like on the beginner course.
    it.each(others.filter(entry => startModel(entry.level)).map(entry => entry.level.id))(
        "solves %s with SQL the builder writes",
        async id => {
            const entry = others.find(item => item.level.id === id)!;
            const datasets = { visible: visibleSeed(entry.course), hidden: hiddenSeed(entry.course) };
            const schema = await schemaOf(datasets.visible);
            const model = parseToModel(entry.level.task.solution);
            expect(model, id).toBeTruthy();
            const sql = buildSql(model!, schema);
            const result = await gradeAttempt({ factory, datasets, task: entry.level.task, history: [sql] });
            expect(result.passed, sql).toBe(true);
        },
    );
});
