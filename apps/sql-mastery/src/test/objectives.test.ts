// @vitest-environment node
import { gradeAttempt, type ExecOutcome } from "@mastery/sql-engine";
import { createNodeSandboxFactory } from "@mastery/sql-engine/node";
import { describe, expect, it } from "vitest";

import { findLevel, hiddenSeed, visibleSeed } from "~/content";
import { usedTheTool } from "~/lib/objectives";

/** The first objective ticks before the level is solved; it must only tick for the right thing. */

const factory = createNodeSandboxFactory();
const ran: ExecOutcome = { ok: true, results: [] } as unknown as ExecOutcome;

async function ticks(levelId: string, script: string) {
    const entry = findLevel(levelId)!;
    const graded = await gradeAttempt({
        factory,
        datasets: { visible: visibleSeed(entry.course), hidden: hiddenSeed(entry.course) },
        task: entry.level.task,
        history: [script],
    });
    return usedTheTool(entry.level, script, ran, graded);
}

describe("first objective", () => {
    it("calculate: ticks for price * stock under any name, not for two other columns", async () => {
        expect(await ticks("calculate", "SELECT name, price * stock FROM products;")).toBe(true);
        expect(await ticks("calculate", "SELECT name, price * stock AS stock_value FROM products;")).toBe(true);
        expect(await ticks("calculate", "SELECT name, price FROM products WHERE price <= 20;")).toBe(false);
        expect(await ticks("calculate", "SELECT name, price FROM products;")).toBe(false);
    });

    it("pick-columns: ticks for name and price, not for other columns", async () => {
        expect(await ticks("pick-columns", "SELECT name, price FROM products;")).toBe(true);
        expect(await ticks("pick-columns", "SELECT price, name FROM products;")).toBe(true);
        expect(await ticks("pick-columns", "SELECT name, stock FROM products;")).toBe(false);
    });

    it("keyword levels: ticks when the keyword is used and the shape fits", async () => {
        expect(await ticks("where", "SELECT name, price FROM products WHERE category = 'Merch';")).toBe(true);
        expect(await ticks("where", "SELECT name, price FROM products;")).toBe(false);
    });

    it("state levels: ticks for a statement of the right kind", async () => {
        expect(await ticks("delete", "DELETE FROM orders WHERE 0;")).toBe(true);
        expect(await ticks("delete", "SELECT * FROM orders;")).toBe(false);
    });

    it("never ticks for a script that failed", async () => {
        const entry = findLevel("calculate")!;
        const script = "SELECT name, price * stock FROM products;";
        const graded = await gradeAttempt({
            factory,
            datasets: { visible: visibleSeed(entry.course), hidden: hiddenSeed(entry.course) },
            task: entry.level.task,
            history: [script],
        });
        const failed = { ok: false, results: [], error: "boom" } as unknown as ExecOutcome;
        expect(usedTheTool(entry.level, script, failed, graded)).toBe(false);
    });
});
