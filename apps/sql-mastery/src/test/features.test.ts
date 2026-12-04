// @vitest-environment node
import type { ExecOutcome } from "@mastery/sql-engine";
import { createNodeSandboxFactory } from "@mastery/sql-engine/node";
import { describe, expect, it } from "vitest";

import { FEATURE_DEMO } from "~/components/home/Features";
import { HERO_DEMOS } from "~/components/home/SchemaHero";
import { findCourse, hiddenSeed, visibleSeed } from "~/content";
import { BYTE_SHOP_ENTITIES, drawRelationships, HERO_NARROW_LAYOUT, type EntityName } from "~/lib/learn/erLayout";

/**
 * The home page shows three console moments. They are only worth showing if they are true, so each
 * query runs here against the Byte Shop data in the same SQLite build the browser uses.
 */

const factory = createNodeSandboxFactory();
// The home page shows the beginner course's shop.
const course = findCourse("beginner")!;

async function run(seed: string, sql: string): Promise<ExecOutcome> {
    const sandbox = await factory(seed);
    try {
        return await sandbox.exec(sql);
    } finally {
        await sandbox.close();
    }
}

async function names(seed: string, sql: string): Promise<string[]> {
    const outcome = await run(seed, sql);
    if (!outcome.ok) throw new Error(outcome.error);
    return outcome.results[0]!.display.map(row => row[0]!);
}

describe("home page examples", () => {
    it("shows SQLite's real message for the typo", async () => {
        const outcome = await run(visibleSeed(course), FEATURE_DEMO.real.query);
        expect(outcome.ok).toBe(false);
        expect(outcome.ok ? "" : outcome.error).toContain(FEATURE_DEMO.real.error);
    });

    it("has two different queries that return the rows shown", async () => {
        const [first, second] = FEATURE_DEMO.result.queries;
        expect(first).not.toBe(second);
        expect(await names(visibleSeed(course), first!)).toEqual(FEATURE_DEMO.result.rows);
        expect(await names(visibleSeed(course), second!)).toEqual(FEATURE_DEMO.result.rows);
    });

    it("has a guess that fits the visible data and fails on the hidden data", async () => {
        const soldOut = "SELECT name FROM products WHERE stock = 0;";
        const { query, visible, hidden, wrong } = FEATURE_DEMO.hidden;

        expect(await names(visibleSeed(course), query)).toEqual(visible);
        expect(await names(visibleSeed(course), soldOut)).toEqual(visible);

        expect(await names(hiddenSeed(course), query)).toEqual(hidden);
        const reallySoldOut = await names(hiddenSeed(course), soldOut);
        expect(hidden.filter(name => !reallySoldOut.includes(name))).toEqual(wrong);
    });
});

describe("title screen schema", () => {
    it("runs every attract-mode query with the row count it shows", async () => {
        for (const demo of HERO_DEMOS) {
            const outcome = await run(visibleSeed(course), demo.query);
            if (!outcome.ok) throw new Error(outcome.error);
            expect(outcome.results[0]!.rows.length, demo.query).toBe(demo.rows);
        }
    });

    it("only lights up columns the diagram draws, and that the query names", () => {
        for (const demo of HERO_DEMOS) {
            for (const name of demo.columns) {
                const [table, column] = name.split(".") as [EntityName, string];
                expect(BYTE_SHOP_ENTITIES[table].columns.map(entry => entry.name)).toContain(column);
                // As a whole word: "id" must not pass just because "product_id" is in the query.
                expect(demo.query, name).toMatch(new RegExp(`\\b${column}\\b`));
                // The phone picture draws only some tables; a lit column there must be drawn.
                expect(Object.keys(HERO_NARROW_LAYOUT.boxes), name).toContain(table);
            }
            if (demo.relationship) {
                const drawn = drawRelationships(HERO_NARROW_LAYOUT).map(line => line.relationship.id);
                expect(drawn).toContain(demo.relationship);
            }
        }
    });
});
