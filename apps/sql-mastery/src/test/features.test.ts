// @vitest-environment node
import type { ExecOutcome } from "@mastery/sql-engine";
import { createNodeSandboxFactory } from "@mastery/sql-engine/node";
import { describe, expect, it } from "vitest";

import { FEATURE_DEMO } from "~/components/home/Features";
import { findCourse, hiddenSeed, visibleSeed } from "~/content";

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
