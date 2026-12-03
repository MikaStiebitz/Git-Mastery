// @vitest-environment node
import { gradeAttempt } from "@mastery/sql-engine";
import { createNodeSandboxFactory } from "@mastery/sql-engine/node";
import { describe, expect, it } from "vitest";

import { ALL_LEVELS, COURSES, findLevel, hiddenSeed, visibleSeed } from "~/content";
import { LANGUAGES } from "~/lib/languages";

/**
 * The course's own test: every level is solvable, the hidden data actually tests something, and the
 * typical wrong answers really fail. A level that breaks here would strand a learner, so this runs
 * every solution in the same SQLite build the browser uses.
 */

const factory = createNodeSandboxFactory();

/** Levels whose answer cannot depend on the shop's rows. */
const SAME_ON_BOTH = new Set(["create-table"]);

const grade = (levelId: string, history: string[]) => {
    const entry = findLevel(levelId)!;
    return gradeAttempt({
        factory,
        datasets: { visible: visibleSeed(entry.course), hidden: hiddenSeed(entry.course) },
        task: entry.level.task,
        history,
    });
};

describe("course structure", () => {
    it("has unique level ids that are safe in a URL", () => {
        const ids = ALL_LEVELS.map(entry => entry.level.id);
        expect(new Set(ids).size).toBe(ids.length);
        for (const id of ids) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    });

    it("writes every text in every language", () => {
        const codes = LANGUAGES.map(language => language.code);
        for (const course of COURSES) {
            for (const stage of course.stages) {
                for (const text of [stage.title, stage.summary]) {
                    for (const code of codes) expect(text[code].trim(), `${stage.id}`).not.toBe("");
                }
                for (const level of stage.levels) {
                    const texts = [level.title, level.goal, level.lesson, ...level.objectives, ...level.hints];
                    if (level.story) texts.push(level.story);
                    for (const text of texts) {
                        for (const code of codes) expect(text[code].trim(), `${level.id}`).not.toBe("");
                    }
                    expect(level.objectives.length, level.id).toBeGreaterThan(0);
                    expect(level.hints.length, level.id).toBeGreaterThanOrEqual(2);
                }
            }
        }
    });

    it("keeps backticks balanced, so code chips never swallow a sentence", () => {
        for (const { level } of ALL_LEVELS) {
            const texts = [level.title, level.goal, level.lesson, ...level.objectives, ...level.hints];
            for (const text of texts) {
                for (const value of Object.values(text)) {
                    expect((value.match(/`/g) ?? []).length % 2, `${level.id}: ${value}`).toBe(0);
                }
            }
        }
    });

    it("shows lesson examples that find rows in the shop the learner sees", async () => {
        // A beginner tries the example right away; "No rows" would read as "this does not work".
        for (const { course, level } of ALL_LEVELS) {
            const examples = [...level.lesson.en.matchAll(/`(SELECT [^`]+;)`/g)].map(match => match[1]!);
            for (const sql of examples) {
                const sandbox = await factory(visibleSeed(course));
                const outcome = await sandbox.exec(sql);
                await sandbox.close();
                expect(outcome.ok, `${level.id}: ${sql}`).toBe(true);
                const rows = outcome.ok ? (outcome.results[0]?.rows.length ?? 0) : 0;
                expect(rows, `${level.id}: ${sql}`).toBeGreaterThan(0);
            }
        }
    });

    it("gives state tasks a check query", () => {
        for (const { level } of ALL_LEVELS) {
            if (level.task.kind === "state") expect(level.task.checkQuery, level.id).toBeTruthy();
        }
    });
});

describe.each(ALL_LEVELS.map(entry => [entry.level.id, entry] as const))("level %s", (id, entry) => {
    it("passes its own solution on both datasets", async () => {
        const result = await grade(id, [entry.level.task.solution]);
        expect(result.missingKeywords).toEqual([]);
        expect(result.visible.comparison).toEqual({ equal: true });
        expect(result.hidden?.comparison).toEqual({ equal: true });
        expect(result.passed).toBe(true);
    });

    it("expects a different answer on the hidden data", async ({ skip }) => {
        // A new table the learner builds from scratch looks the same whatever rows the shop holds.
        if (SAME_ON_BOTH.has(id)) skip();
        const result = await grade(id, [entry.level.task.solution]);
        const visible = result.visible.expected!;
        const hidden = result.hidden!.expected!;
        expect(JSON.stringify(hidden.rows)).not.toBe(JSON.stringify(visible.rows));
    });

    it("passes the hint's own code where the last hint is a full answer", async () => {
        const last = entry.level.hints[entry.level.hints.length - 1]!;
        for (const text of Object.values(last)) {
            const code = /^`([^`]+)`$/.exec(text.trim())?.[1];
            if (!code) continue;
            // A state task's last hint can be the second of two statements; replay the first hint's
            // code ahead of it when the hint alone does not reach the goal.
            const result = await grade(id, [code]);
            if (!result.passed && entry.level.task.kind === "state") {
                const first = /`(CREATE TABLE[^`]+)`/.exec(Object.values(entry.level.hints[0]!)[0]!)?.[1];
                expect(first, `${id}: last hint does not pass on its own`).toBeTruthy();
                expect((await grade(id, [first!, code])).passed).toBe(true);
            } else {
                expect(result.passed, `${id}: ${code}`).toBe(true);
            }
        }
    });
});

/** Answers a learner could plausibly write. Each must pass or fail as listed. */
const CASES: Record<string, { pass?: string[]; fail?: string[] }> = {
    "select-all": {
        pass: ["select * from products", "SELECT id, name, category, price, stock, released FROM products;"],
        fail: ["SELECT name FROM products;", "SELECT * FROM customers;", "SELECT * FROM products LIMIT 5;"],
    },
    "pick-columns": {
        pass: ["SELECT p.name, p.price AS cost FROM products p;"],
        fail: ["SELECT price, name FROM products;", "SELECT * FROM products;"],
    },
    calculate: {
        pass: [
            "SELECT name, stock * price AS STOCK_VALUE FROM products;",
            "SELECT name, price*stock stock_value FROM products;",
        ],
        fail: ["SELECT name, price * stock FROM products;", "SELECT name, price + stock AS stock_value FROM products;"],
    },
    distinct: {
        pass: ["SELECT DISTINCT category FROM products ORDER BY category;"],
        fail: [
            "SELECT category FROM products;",
            "SELECT category FROM products GROUP BY category;",
            "SELECT DISTINCT category FROM products WHERE category IN ('Game', 'Console', 'Accessory');",
            "SELECT COUNT(DISTINCT category) FROM products;",
        ],
    },
    where: {
        pass: ["SELECT name, price FROM products WHERE 'Console' = category;"],
        fail: [
            "SELECT name, price FROM products WHERE category = 'console';",
            "SELECT name, price FROM products WHERE id IN (2, 5, 9);",
        ],
    },
    compare: {
        pass: ["SELECT name, price FROM products WHERE price < 20.0 ORDER BY price;"],
        fail: [
            "SELECT name, price FROM products WHERE price <= 20;",
            "SELECT name, price FROM products WHERE price > 20;",
        ],
    },
    "and-or": {
        pass: ["SELECT name, price FROM products WHERE price < 30 AND category = 'Game';"],
        fail: [
            "SELECT name, price FROM products WHERE category = 'Game' OR price < 30;",
            "SELECT name, price FROM products WHERE category = 'Game';",
        ],
    },
    in: {
        pass: ["SELECT name, city FROM customers WHERE city IN ('Munich', 'Hamburg', 'Berlin') ORDER BY name;"],
        fail: [
            "SELECT name, city FROM customers WHERE city IN ('Berlin', 'Hamburg', 'München');",
            "SELECT name, city FROM customers WHERE city IN ('Berlin', 'Hamburg');",
        ],
    },
    like: {
        pass: ["SELECT name FROM products WHERE name LIKE 'super%';"],
        fail: [
            "SELECT name FROM products WHERE name LIKE '%Super';",
            "SELECT name FROM products WHERE name LIKE '%Super%';",
            "SELECT name FROM products WHERE name LIKE 'Super';",
            "SELECT name FROM products WHERE name LIKE 'Super C%';",
        ],
    },
    null: {
        pass: ["SELECT name FROM customers WHERE email IS NULL ORDER BY name;"],
        fail: [
            "SELECT name FROM customers WHERE email = NULL;",
            "SELECT name FROM customers WHERE email IS NOT NULL;",
            "SELECT name FROM customers WHERE city IS NULL;",
            "SELECT name FROM customers WHERE email = '';",
        ],
    },
    "order-by": {
        pass: ["SELECT name, price FROM products ORDER BY price ASC;"],
        fail: [
            "SELECT name, price FROM products ORDER BY price DESC;",
            "SELECT name, price FROM products ORDER BY name;",
        ],
    },
    "multi-sort": {
        pass: ["SELECT name, category, price FROM products ORDER BY category ASC, price DESC;"],
        fail: [
            "SELECT name, category, price FROM products ORDER BY category, price;",
            "SELECT name, category, price FROM products ORDER BY category DESC, price DESC;",
            "SELECT name, category, price FROM products ORDER BY price DESC;",
        ],
    },
    limit: {
        pass: ["SELECT name, price FROM products ORDER BY price DESC LIMIT 3 OFFSET 0;"],
        fail: [
            "SELECT name, price FROM products ORDER BY price LIMIT 3;",
            "SELECT name, price FROM products ORDER BY price DESC LIMIT 4;",
            "SELECT name, price FROM products ORDER BY id LIMIT 3;",
        ],
    },
    offset: {
        pass: ["SELECT name FROM customers ORDER BY name LIMIT 5, 5;"],
        fail: [
            "SELECT name FROM customers ORDER BY name LIMIT 5;",
            "SELECT name FROM customers ORDER BY id LIMIT 5 OFFSET 5;",
            "SELECT name FROM customers ORDER BY name LIMIT 5 OFFSET 10;",
            "SELECT name FROM customers ORDER BY name LIMIT 5 OFFSET 4;",
        ],
    },
    insert: {
        pass: [
            "INSERT INTO products (name, category, price, stock, released) VALUES ('Pixel Racer', 'Game', 24.99, 10, 2026);",
            "INSERT INTO products VALUES (100, 'Pixel Racer', 'Game', 24.99, 10, 2026);",
        ],
        fail: [
            "INSERT INTO products (name, category, price, stock, released) VALUES ('Pixel Racer', 'Game', 24.99, 10, 2025);",
            "INSERT INTO products (name, category, price, stock) VALUES ('Pixel Racer', 'Game', 24.99, 10);",
        ],
    },
    update: {
        pass: [
            "UPDATE products SET stock = stock + 5 WHERE stock = 0;",
            "UPDATE products SET stock = 5 WHERE stock < 1;",
        ],
        fail: [
            "UPDATE products SET stock = 5;",
            "UPDATE products SET stock = 5 WHERE id IN (3, 5, 8);",
            "UPDATE products SET stock = stock + 5;",
        ],
    },
    delete: {
        pass: ["DELETE FROM orders WHERE status IN ('cancelled');"],
        fail: [
            "DELETE FROM orders;",
            "DELETE FROM orders WHERE id IN (3, 8, 12);",
            "DELETE FROM orders WHERE status <> 'shipped';",
        ],
    },
    "create-table": {
        pass: [
            "CREATE TABLE reviews (id INTEGER PRIMARY KEY, product_id INTEGER, rating INTEGER, comment TEXT); INSERT INTO reviews (product_id, rating, comment) VALUES (1, 4, 'A classic.'); INSERT INTO reviews (product_id, rating, comment) VALUES (4, 5, 'Great fun!');",
        ],
        fail: [
            "CREATE TABLE reviews (product_id INTEGER, rating INTEGER, comment TEXT);",
            "CREATE TABLE reviews (product_id INTEGER, rating INTEGER, comment TEXT); INSERT INTO reviews VALUES (4, 5, 'Great fun!');",
            "CREATE TABLE review (product_id INTEGER, rating INTEGER, comment TEXT); INSERT INTO review VALUES (4, 5, 'Great fun!'), (1, 4, 'A classic.');",
        ],
    },
};

describe("typical answers", () => {
    it("covers every level", () => {
        expect(Object.keys(CASES).sort()).toEqual(ALL_LEVELS.map(entry => entry.level.id).sort());
    });

    for (const [id, { pass = [], fail = [] }] of Object.entries(CASES)) {
        for (const sql of pass) {
            it(`${id} passes: ${sql}`, async () => {
                expect((await grade(id, [sql])).passed).toBe(true);
            });
        }
        for (const sql of fail) {
            it(`${id} fails: ${sql}`, async () => {
                expect((await grade(id, [sql])).passed).toBe(false);
            });
        }
    }
});
