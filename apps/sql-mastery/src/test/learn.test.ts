// @vitest-environment node
import type { SqlSandbox } from "@mastery/sql-engine";
import { createNodeSandboxFactory } from "@mastery/sql-engine/node";
import { beforeAll, describe, expect, it } from "vitest";

import { byteShop } from "~/content/byteShop";
import {
    ALL_ENDS,
    endId,
    INSTANCES,
    isCorrect,
    partnerCounts,
    QUIZ,
    quizScore,
    rangeLabel,
    shortLabel,
    ZERO_OR_MANY,
    EXACTLY_ONE,
    ZERO_OR_ONE,
} from "~/lib/learn/cardinality";
import { CHAPTER_SLUGS, chapterLabel, chapterPath, isChapterSlug, neighbours } from "~/lib/learn/chapters";
import {
    BYTE_SHOP_ENTITIES,
    columnY,
    connectorPath,
    drawRelationships,
    edgeAnchor,
    endGlyph,
    entityHeight,
    NARROW_LAYOUT,
    WIDE_LAYOUT,
    type ErLayout,
} from "~/lib/learn/erLayout";
import { KEY_EXPERIMENTS, PLAYGROUND_QUERIES, SELF_JOIN_SQL } from "~/lib/learn/experiments";
import {
    computeJoin,
    fates,
    JOIN_TYPES,
    joinSql,
    links,
    pairKey,
    pairOf,
    SLICE_CUSTOMERS,
    SLICE_ORDERS,
    SLICE_SEED,
    vennRegions,
} from "~/lib/learn/joins";
import { EMPTY_LEARN, parseLearn, withNotation, withRead } from "~/lib/learn/progress";
import { SAMPLE_TABLES, sampleSql } from "~/lib/learn/sample";

const factory = createNodeSandboxFactory();
const shopSeed = byteShop.schema + byteShop.visible;

async function query(db: SqlSandbox, sql: string) {
    const outcome = await db.exec(sql);
    if (!outcome.ok) throw new Error(`${sql}: ${outcome.error}`);
    return outcome.results[outcome.results.length - 1]!;
}

let shop: SqlSandbox;
let slice: SqlSandbox;

beforeAll(async () => {
    shop = await factory(shopSeed);
    slice = await factory(SLICE_SEED);
});

describe("chapters", () => {
    it("names every chapter once, with a path and a two-digit label", () => {
        expect(new Set(CHAPTER_SLUGS).size).toBe(CHAPTER_SLUGS.length);
        expect(chapterPath("joins")).toBe("/learn/joins/");
        expect(chapterLabel("tables")).toBe("01");
        expect(isChapterSlug("keys")).toBe(true);
        expect(isChapterSlug("nope")).toBe(false);
    });

    it("links each chapter to its neighbours", () => {
        expect(neighbours("tables")).toEqual({ previous: undefined, next: "keys" });
        expect(neighbours("next-steps")).toEqual({ previous: "joins", next: undefined });
    });
});

describe("the local Basics state", () => {
    it("survives a round trip and drops anything malformed", () => {
        const now = new Date("2026-12-04T10:00:00Z");
        const state = withNotation(withRead(EMPTY_LEARN, "keys", true, now), "label");
        expect(parseLearn(JSON.stringify(state))).toEqual(state);
        expect(parseLearn("not json")).toEqual(EMPTY_LEARN);
        expect(parseLearn(JSON.stringify({ version: 2, read: { keys: "x" } }))).toEqual(EMPTY_LEARN);
        expect(
            parseLearn(JSON.stringify({ version: 1, read: { keys: "x", bogus: "y", joins: 3 }, notation: "?" })),
        ).toEqual({ version: 1, read: { keys: "x" }, notation: "crow" });
    });

    it("keeps the first tick time and can take a tick away", () => {
        const first = withRead(EMPTY_LEARN, "joins", true, new Date("2026-01-01T00:00:00Z"));
        const again = withRead(first, "joins", true, new Date("2026-02-01T00:00:00Z"));
        expect(again.read.joins).toBe("2026-01-01T00:00:00.000Z");
        expect(withRead(again, "joins", false, new Date()).read).toEqual({});
    });
});

describe("the data on the pages is the Byte Shop's", () => {
    it("shows the first rows of every table exactly as SQLite does", async () => {
        for (const table of SAMPLE_TABLES) {
            const set = await query(shop, sampleSql(table));
            expect(set.columns).toEqual(table.columns.map(column => column.name));
            expect(
                set.display.map((row, r) => row.map((cell, c) => (set.types[r]![c] === "null" ? null : cell))),
            ).toEqual(table.rows);
            const count = await query(shop, `SELECT count(*) FROM ${table.name};`);
            expect(Number(count.rows[0]![0])).toBe(table.total);
        }
    });

    it("takes the join slice from the real customers and orders", async () => {
        const customers = await query(shop, "SELECT id, name FROM customers WHERE id <= 4 ORDER BY id;");
        expect(customers.rows).toEqual(SLICE_CUSTOMERS.map(c => [c.id, c.name]));
        const ids = SLICE_ORDERS.map(o => o.id).join(", ");
        const orders = await query(
            shop,
            `SELECT id, customer_id, ordered_at FROM orders WHERE id IN (${ids}) ORDER BY id;`,
        );
        expect(orders.rows).toEqual(SLICE_ORDERS.map(o => [o.id, o.customerId, o.orderedAt]));
        // Customer 9 exists in the shop, just not in the slice.
        expect((await query(shop, "SELECT name FROM customers WHERE id = 9;")).rows).toEqual([["Ivan Petrov"]]);
    });

    it("draws the 1:n and n:m pictures from real orders", async () => {
        const nameOf = async (table: string, id: string) =>
            (await query(shop, `SELECT name FROM ${table} WHERE id = ${id};`)).rows[0]![0];
        for (const kind of ["1:n", "n:m"] as const) {
            const example = INSTANCES[kind];
            const labels = new Map(example.columns.flat().map(node => [node.id, node.label]));
            for (const [from, to] of example.edges) {
                const order = from.startsWith("o") ? from.slice(1) : to.slice(1);
                const other = from.startsWith("o") ? to : from;
                const column = other.startsWith("c") ? "customer_id" : "product_id";
                const row = (await query(shop, `SELECT ${column} FROM orders WHERE id = ${order};`)).rows[0]!;
                expect(String(row[0]), `${from} -> ${to}`).toBe(other.slice(1));
                if (!other.startsWith("o")) {
                    const table = other.startsWith("c") ? "customers" : "products";
                    expect(await nameOf(table, other.slice(1))).toBe(labels.get(other));
                }
            }
        }
    });
});

describe("joins", () => {
    it("keeps exactly the rows SQLite keeps, for every join type", async () => {
        for (const type of JOIN_TYPES) {
            const set = await query(slice, joinSql(type));
            const real = set.rows.map(row => pairKey(pairOf(row))).sort();
            const computed = computeJoin(type).map(pairKey).sort();
            expect(real, type).toEqual(computed);
        }
    });

    it("produces the rows the page explains", () => {
        expect(computeJoin("inner")).toHaveLength(4);
        expect(computeJoin("left")).toHaveLength(5);
        expect(computeJoin("right")).toHaveLength(5);
        expect(computeJoin("full")).toHaveLength(6);
        expect(computeJoin("cross")).toHaveLength(SLICE_CUSTOMERS.length * SLICE_ORDERS.length);
        // Anna has two orders, so she is in two rows.
        expect(computeJoin("inner").filter(pair => pair.customerId === 1)).toHaveLength(2);
    });

    it("tells what happens to each source row", () => {
        const left = fates("left");
        expect(left.customers.get(4)).toBe("kept");
        expect(left.orders.get(6)).toBe("dropped");
        const right = fates("right");
        expect(right.customers.get(4)).toBe("dropped");
        expect(right.orders.get(6)).toBe("kept");
        const full = fates("full");
        expect([full.customers.get(4), full.orders.get(6)]).toEqual(["kept", "kept"]);
        const inner = fates("inner");
        expect([inner.customers.get(1), inner.customers.get(4), inner.orders.get(6)]).toEqual([
            "matched",
            "dropped",
            "dropped",
        ]);
        expect([...fates("cross").customers.values()].every(fate => fate === "every")).toBe(true);
    });

    it("draws a line per ON match, or between every pair for CROSS JOIN", () => {
        expect(links("left")).toEqual([
            { customerId: 1, orderId: 1 },
            { customerId: 1, orderId: 7 },
            { customerId: 2, orderId: 3 },
            { customerId: 3, orderId: 2 },
        ]);
        expect(links("inner")).toEqual(links("full"));
        expect(links("cross")).toHaveLength(20);
    });

    it("reads source rows back from a result row, NULL included", () => {
        expect(pairOf([null, null, 6, 9])).toEqual({ customerId: null, orderId: 6 });
        expect(pairOf([4, "Deniz Kaya", null, null])).toEqual({ customerId: 4, orderId: null });
    });

    it("fills the Venn regions each join keeps", () => {
        expect(vennRegions("inner")).toEqual({ left: false, both: true, right: false });
        expect(vennRegions("left")).toEqual({ left: true, both: true, right: false });
        expect(vennRegions("right")).toEqual({ left: false, both: true, right: true });
        expect(vennRegions("full")).toEqual({ left: true, both: true, right: true });
        expect(vennRegions("cross")).toBeNull();
    });

    it("shows statements that read like the lesson", () => {
        expect(joinSql("left")).toBe(
            "SELECT c.id, c.name, o.id, o.customer_id\nFROM customers AS c\nLEFT JOIN orders AS o\n    ON o.customer_id = c.id;",
        );
        expect(joinSql("cross")).not.toContain(" ON ");
    });
});

describe("the experiments", () => {
    it("refuses a taken id and gives a new row the next free one", async () => {
        const [duplicate, automatic] = KEY_EXPERIMENTS;
        const refused = await (await factory(SLICE_SEED)).exec(duplicate!.sql);
        expect(refused).toMatchObject({ ok: false, error: "UNIQUE constraint failed: customers.id" });
        const added = await (await factory(SLICE_SEED)).exec(automatic!.sql);
        expect(added.ok).toBe(true);
        if (!added.ok) return;
        const rows = added.results[0]!.rows;
        expect(rows).toHaveLength(5);
        expect(rows[4]).toEqual([5, "Anna Becker"]);
    });

    it("finds neighbours with the self join and runs the playground suggestions", async () => {
        const pairs = await query(shop, SELF_JOIN_SQL);
        expect(pairs.rows).toHaveLength(5);
        expect(pairs.rows.every(row => typeof row[0] === "string" && row[0] !== row[1])).toBe(true);
        expect((await query(shop, PLAYGROUND_QUERIES.left)).rows.length).toBeGreaterThan(12);
        expect((await query(shop, PLAYGROUND_QUERIES.nm)).rows).toHaveLength(14);
    });
});

describe("cardinality", () => {
    it("labels the four line ends", () => {
        expect(ALL_ENDS.map(endId)).toEqual(["1-one", "0-one", "1-many", "0-many"]);
        expect(ALL_ENDS.map(rangeLabel)).toEqual(["1..1", "0..1", "1..n", "0..n"]);
        expect([shortLabel(EXACTLY_ONE), shortLabel(ZERO_OR_MANY)]).toEqual(["1", "n"]);
    });

    it("counts partners, through the middle table for n:m", () => {
        expect(partnerCounts(INSTANCES["1:1"])).toEqual(
            new Map([
                ["c1", 1],
                ["c2", 0],
                ["c3", 1],
            ]),
        );
        expect(partnerCounts(INSTANCES["1:n"]).get("c1")).toBe(2);
        expect(partnerCounts(INSTANCES["1:n"]).get("c4")).toBe(0);
        expect(partnerCounts(INSTANCES["n:m"]).get("c3")).toBe(2);
        // In n:m a product has several customers too: the Wireless Pad was bought by Chiara and Emil.
        const buyers = INSTANCES["n:m"].edges.filter(([, to]) => to === "p11").length;
        expect(buyers).toBe(2);
    });

    it("scores the quiz", () => {
        expect(isCorrect(QUIZ[0]!, "1:n")).toBe(true);
        expect(isCorrect(QUIZ[0]!, "n:m")).toBe(false);
        expect(isCorrect(QUIZ[0]!, undefined)).toBe(false);
        expect(quizScore({})).toEqual({ answered: 0, correct: 0, total: 4 });
        expect(quizScore({ "customers-orders": "1:n", "customers-products": "1:n" })).toEqual({
            answered: 2,
            correct: 1,
            total: 4,
        });
        const all = Object.fromEntries(QUIZ.map(item => [item.id, item.answer]));
        expect(quizScore(all)).toEqual({ answered: 4, correct: 4, total: 4 });
    });
});

describe("the ER diagram's geometry", () => {
    const inside = (layout: ErLayout) => {
        for (const box of Object.values(layout.boxes)) {
            expect(box.x).toBeGreaterThanOrEqual(0);
            expect(box.y).toBeGreaterThanOrEqual(0);
            expect(box.x + box.width).toBeLessThanOrEqual(layout.width);
            expect(box.y + box.height).toBeLessThanOrEqual(layout.height);
        }
    };

    it("keeps every box inside its picture, without overlaps", () => {
        for (const layout of [WIDE_LAYOUT, NARROW_LAYOUT]) {
            inside(layout);
            const boxes = Object.values(layout.boxes);
            for (const a of boxes) {
                for (const b of boxes) {
                    if (a === b) continue;
                    const apart =
                        a.x + a.width <= b.x || b.x + b.width <= a.x || a.y + a.height <= b.y || b.y + b.height <= a.y;
                    expect(apart).toBe(true);
                }
            }
        }
    });

    it("draws straight lines between key rows on wide screens", () => {
        for (const drawn of drawRelationships(WIDE_LAYOUT)) {
            expect(drawn.one.y).toBe(drawn.many.y);
            expect(drawn.path.startsWith(`M${drawn.one.x},${drawn.one.y}`)).toBe(true);
            expect(drawn.path.endsWith(`H${drawn.many.x}`)).toBe(true);
        }
    });

    it("routes stacked boxes through the gutters, clear of the boxes and the picture's edge", () => {
        for (const drawn of drawRelationships(NARROW_LAYOUT)) {
            expect(drawn.one.dx).toBe(drawn.many.dx);
            expect(drawn.mid.x).toBeGreaterThan(0);
            expect(drawn.mid.x).toBeLessThan(NARROW_LAYOUT.width);
            const box = NARROW_LAYOUT.boxes.orders;
            expect(drawn.mid.x < box.x || drawn.mid.x > box.x + box.width).toBe(true);
            // The many end's symbols must fit between the box and the gutter.
            const room = Math.abs(drawn.many.x - drawn.mid.x);
            expect(room).toBeGreaterThan(30);
        }
    });

    it("anchors on the edge, at the column's row", () => {
        const entity = BYTE_SHOP_ENTITIES.orders;
        const box = { x: 10, y: 20, width: 100, height: entityHeight(entity) };
        expect(columnY(box, entity, "id")).toBe(20 + 40 + 14);
        expect(columnY(box, entity, "customer_id")).toBe(20 + 40 + 28 + 14);
        expect(() => columnY(box, entity, "nope")).toThrow();
        expect(edgeAnchor(box, "left", 5)).toEqual({ x: 10, y: 5, dx: -1 });
        expect(edgeAnchor(box, "right", 5)).toEqual({ x: 110, y: 5, dx: 1 });
        expect(connectorPath({ x: 0, y: 0, dx: 1 }, { x: 100, y: 40, dx: -1 }).d).toBe("M0,0H50V40H100");
    });

    it("draws a foot for many, a circle for zero and bars for one", () => {
        const at = { x: 100, y: 50, dx: 1 as const };
        const many = endGlyph(at, ZERO_OR_MANY);
        expect(many.d.match(/L/g)).toHaveLength(3);
        expect(many.circle).toBeDefined();
        expect(many.circle!.cx).toBeGreaterThan(at.x);
        const one = endGlyph(at, EXACTLY_ONE);
        expect(one.circle).toBeUndefined();
        expect(one.d.match(/V/g)).toHaveLength(2);
        const optional = endGlyph({ ...at, dx: -1 }, ZERO_OR_ONE);
        expect(optional.circle!.cx).toBeLessThan(at.x);
    });
});
