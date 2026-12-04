// @vitest-environment node
import { DEFAULT_DETERMINISM, gradeAttempt } from "@mastery/sql-engine";
import { createNodeSandboxFactory } from "@mastery/sql-engine/node";
import { describe, expect, it } from "vitest";

import { ALL_LEVELS, COURSES, courseLevels, findCourse, findLevel, hiddenSeed, visibleSeed } from "~/content";
import { LANGUAGES } from "~/lib/languages";

/**
 * The courses' own test: every level is solvable, the hidden data actually tests something, and the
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

    it("has unique course and stage ids, and each course requires an earlier one", () => {
        const courseIds = COURSES.map(course => course.id);
        expect(new Set(courseIds).size).toBe(courseIds.length);
        const stageIds = COURSES.flatMap(course => course.stages.map(stage => stage.id));
        expect(new Set(stageIds).size).toBe(stageIds.length);
        COURSES.forEach((course, index) => {
            expect(course.id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
            if (index === 0) expect(course.requires).toBeUndefined();
            else expect(courseIds.slice(0, index)).toContain(course.requires);
            expect(courseLevels(course).length, course.id).toBeGreaterThan(0);
        });
    });

    it("carries the app in every course id it adds after the beginner course", () => {
        // The tier names alone are Git Mastery's ids on the account server.
        for (const course of COURSES.slice(1)) expect(course.id).toMatch(/^sql-/);
    });

    it("numbers levels and links neighbours within each course only", () => {
        for (const course of COURSES) {
            const levels = courseLevels(course);
            levels.forEach((entry, index) => {
                expect(entry.course).toBe(course);
                expect(entry.number).toBe(index + 1);
                expect(entry.previous?.id).toBe(levels[index - 1]?.level.id);
                expect(entry.next?.id).toBe(levels[index + 1]?.level.id);
            });
        }
        expect(courseLevels(COURSES[0]!).at(-1)!.nextCourse).toBe(findCourse("sql-advanced"));
        expect(courseLevels(COURSES.at(-1)!).at(-1)!.nextCourse).toBeUndefined();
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
            const examples = [...level.lesson.en.matchAll(/`((?:SELECT|WITH) [^`]+;)`/g)].map(match => match[1]!);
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

    it("pins the clock that the date levels talk about", async () => {
        // The date level says "today is 2 March 2026"; both the browser and the tests use this clock.
        expect(new Date(DEFAULT_DETERMINISM.nowMs).toISOString().slice(0, 10)).toBe("2026-03-02");
        const { goal } = findLevel("date-functions")!.level;
        expect(goal.en).toContain("today is 2 March 2026");
        expect(goal.de).toContain("heute der 2. März 2026");
        const sandbox = await factory(visibleSeed(findCourse("sql-advanced")!));
        const outcome = await sandbox.exec("SELECT date('now'), date('now', '-30 days');");
        await sandbox.close();
        expect(outcome.ok && outcome.results[0]!.display[0]).toEqual(["2026-03-02", "2026-01-31"]);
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

    // ── Advanced course ──────────────────────────────────────────────────────
    "count-rows": {
        pass: [
            "select count(*) as in_stock from products where stock > 0",
            "SELECT COUNT(id) FROM products WHERE stock <> 0;",
        ],
        fail: [
            "SELECT COUNT(*) FROM products;",
            "SELECT COUNT(*) FROM products WHERE stock >= 0;",
            "SELECT SUM(stock) FROM products;",
            "SELECT * FROM products WHERE stock > 0;",
            "SELECT 13;",
            "SELECT COUNT(*) FROM products WHERE id NOT IN (3, 5, 8);",
        ],
    },
    "count-null": {
        pass: [
            "SELECT COUNT(id) AS total, COUNT(email) AS with_email FROM customers;",
            "SELECT COUNT(*), SUM(email IS NOT NULL) FROM customers;",
        ],
        fail: [
            "SELECT COUNT(*), COUNT(*) FROM customers;",
            "SELECT COUNT(email), COUNT(*) FROM customers;",
            "SELECT COUNT(*) FROM customers WHERE email IS NOT NULL;",
            "SELECT COUNT(*), COUNT(city) FROM customers;",
            "SELECT 14, 11;",
        ],
    },
    "sum-avg": {
        pass: ["SELECT SUM(stock) AS units, ROUND(AVG(price), 2) AS average FROM products;"],
        fail: [
            "SELECT SUM(stock), AVG(price) FROM products;",
            "SELECT SUM(price), ROUND(AVG(price), 2) FROM products;",
            "SELECT COUNT(stock), ROUND(AVG(price), 2) FROM products;",
            "SELECT SUM(stock), ROUND(AVG(price), 1) FROM products;",
            "SELECT ROUND(AVG(price), 2), SUM(stock) FROM products;",
        ],
    },
    "min-max": {
        pass: ["SELECT MIN(price) AS cheapest, MAX(price) AS dearest FROM products WHERE category IN ('Game');"],
        fail: [
            "SELECT MIN(price), MAX(price) FROM products;",
            "SELECT MAX(price), MIN(price) FROM products WHERE category = 'Game';",
            "SELECT MIN(price), MAX(price) FROM products WHERE category = 'game';",
            "SELECT price FROM products WHERE category = 'Game' ORDER BY price LIMIT 1;",
        ],
    },
    "group-by": {
        pass: ["SELECT category, COUNT(id) AS products FROM products GROUP BY category ORDER BY category;"],
        fail: [
            "SELECT category, COUNT(*) FROM products;",
            "SELECT DISTINCT category FROM products;",
            "SELECT category, SUM(stock) FROM products GROUP BY category;",
            "SELECT category, COUNT(*) FROM products WHERE category IN ('Game', 'Console', 'Accessory') GROUP BY category;",
        ],
    },
    "group-sum": {
        pass: ["SELECT product_id, SUM(quantity) AS units FROM order_items GROUP BY product_id ORDER BY units DESC;"],
        fail: [
            "SELECT product_id, COUNT(*) FROM order_items GROUP BY product_id;",
            "SELECT product_id, quantity FROM order_items;",
            "SELECT SUM(quantity) FROM order_items;",
            "SELECT order_id, SUM(quantity) FROM order_items GROUP BY order_id;",
        ],
    },
    having: {
        pass: [
            "SELECT customer_id, COUNT(id) AS n FROM orders GROUP BY customer_id HAVING n >= 3;",
            "SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) > 2 ORDER BY customer_id;",
        ],
        fail: [
            "SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING COUNT(*) > 3;",
            "SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id;",
            "SELECT customer_id, COUNT(*) FROM orders WHERE COUNT(*) >= 3 GROUP BY customer_id;",
            "SELECT customer_id, COUNT(*) FROM orders GROUP BY customer_id HAVING customer_id IN (1, 3, 6, 10, 11, 12);",
        ],
    },
    "group-month": {
        pass: ["SELECT substr(ordered_at, 1, 7) AS m, COUNT(*) FROM orders GROUP BY m ORDER BY m ASC;"],
        fail: [
            "SELECT strftime('%Y-%m', ordered_at) AS month, COUNT(*) FROM orders GROUP BY month ORDER BY month DESC;",
            "SELECT ordered_at, COUNT(*) FROM orders GROUP BY ordered_at ORDER BY ordered_at;",
            "SELECT strftime('%m', ordered_at) AS month, COUNT(*) FROM orders GROUP BY month ORDER BY month;",
            "SELECT strftime('%Y-%m', ordered_at) AS month, COUNT(*) FROM orders GROUP BY month ORDER BY COUNT(*);",
        ],
    },
    "inner-join": {
        pass: [
            "SELECT orders.id, customers.name FROM customers INNER JOIN orders ON orders.customer_id = customers.id;",
        ],
        fail: [
            "SELECT o.id, c.name FROM orders o JOIN customers c ON c.id = o.id;",
            "SELECT id, customer_id FROM orders;",
            "SELECT c.id, c.name FROM orders o JOIN customers c ON c.id = o.customer_id;",
            "SELECT o.id, c.name FROM orders o JOIN customers c;",
        ],
    },
    "join-three": {
        pass: [
            "SELECT oi.order_id, p.name, oi.quantity FROM order_items oi JOIN products p ON p.id = oi.product_id WHERE oi.order_id IN (SELECT id FROM orders WHERE status = 'pending');",
        ],
        fail: [
            "SELECT o.id, p.name, oi.quantity FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id;",
            "SELECT o.id, p.name, oi.quantity FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status <> 'shipped';",
            "SELECT o.id, p.name, oi.quantity FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.order_id WHERE o.status = 'pending';",
            "SELECT o.id, p.name, oi.quantity FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.id IN (27, 29, 30);",
        ],
    },
    "left-join": {
        pass: [
            "SELECT c.name FROM customers c LEFT OUTER JOIN orders o ON c.id = o.customer_id WHERE o.customer_id IS NULL;",
        ],
        fail: [
            "SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id WHERE o.id IS NULL;",
            "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id;",
            "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE o.id IS NOT NULL;",
            "SELECT name FROM customers WHERE id NOT IN (SELECT customer_id FROM orders);",
            "SELECT c.name FROM customers c LEFT JOIN orders o ON o.customer_id = c.id WHERE c.id IN (13, 14) AND o.id IS NULL;",
        ],
    },
    "left-join-count": {
        pass: [
            "SELECT c.name, COUNT(o.customer_id) AS orders FROM customers c LEFT JOIN orders o ON c.id = o.customer_id GROUP BY c.id, c.name;",
        ],
        fail: [
            "SELECT c.name, COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.id;",
            "SELECT c.name, COUNT(o.id) FROM customers c JOIN orders o ON o.customer_id = c.id GROUP BY c.id;",
            "SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id GROUP BY c.name;",
            "SELECT c.name, COUNT(o.id) FROM customers c LEFT JOIN orders o ON o.customer_id = c.id;",
            // Right numbers, but not the LEFT JOIN the level teaches.
            "SELECT c.name, (SELECT COUNT(*) FROM orders o WHERE o.customer_id = c.id) FROM customers c GROUP BY c.id;",
        ],
    },
    "join-revenue": {
        pass: [
            "SELECT p.category, ROUND(SUM(oi.unit_price * oi.quantity), 2) AS revenue FROM orders o JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE o.status = 'shipped' GROUP BY p.category ORDER BY revenue DESC;",
        ],
        fail: [
            "SELECT p.category, SUM(oi.quantity * p.price) FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN products p ON p.id = oi.product_id WHERE o.status = 'shipped' GROUP BY p.category;",
            "SELECT p.category, SUM(oi.quantity * oi.unit_price) FROM order_items oi JOIN products p ON p.id = oi.product_id GROUP BY p.category;",
            "SELECT p.category, SUM(oi.quantity * oi.unit_price) FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN products p ON p.id = oi.product_id WHERE o.status <> 'cancelled' GROUP BY p.category;",
            "SELECT p.category, SUM(oi.unit_price) FROM order_items oi JOIN orders o ON o.id = oi.order_id JOIN products p ON p.id = oi.product_id WHERE o.status = 'shipped' GROUP BY p.category;",
        ],
    },
    "self-join": {
        pass: ["SELECT e.name employee, m.name manager FROM staff m INNER JOIN staff e ON e.manager_id = m.id;"],
        fail: [
            "SELECT e.name, m.name FROM staff e JOIN staff m ON m.id = e.manager_id;",
            "SELECT e.name AS employee, m.name AS manager FROM staff e JOIN staff m ON e.id = m.manager_id;",
            "SELECT e.name AS employee, m.name AS manager FROM staff e LEFT JOIN staff m ON m.id = e.manager_id;",
            "SELECT name AS employee, manager_id AS manager FROM staff WHERE manager_id IS NOT NULL;",
        ],
    },
    case: {
        pass: [
            "SELECT name, CASE WHEN price >= 50 THEN 'premium' WHEN price >= 20 THEN 'standard' ELSE 'budget' END AS band FROM products;",
        ],
        fail: [
            "SELECT name, CASE WHEN price <= 20 THEN 'budget' WHEN price < 50 THEN 'standard' ELSE 'premium' END AS band FROM products;",
            "SELECT name, CASE WHEN price < 20 THEN 'budget' WHEN price <= 50 THEN 'standard' ELSE 'premium' END AS band FROM products;",
            "SELECT name, CASE WHEN price < 20 THEN 'budget' WHEN price < 50 THEN 'standard' ELSE 'premium' END FROM products;",
            "SELECT name, CASE WHEN price < 20 THEN 'Budget' WHEN price < 50 THEN 'Standard' ELSE 'Premium' END AS band FROM products;",
        ],
    },
    coalesce: {
        pass: ["SELECT name, COALESCE(city, 'unknown') AS city FROM customers ORDER BY name;"],
        fail: [
            "SELECT name, city FROM customers;",
            "SELECT name, COALESCE(city, 'unknown') FROM customers WHERE city IS NOT NULL;",
            "SELECT name, COALESCE(city, 'Unknown') FROM customers;",
            "SELECT name, COALESCE(city, '') FROM customers;",
            "SELECT name, IFNULL(city, 'unknown') FROM customers;",
        ],
    },
    "string-functions": {
        pass: [
            "SELECT name, substr(email, instr(email, '@') + 1) AS domain FROM customers WHERE email LIKE '%@%';",
            "SELECT name, REPLACE(email, SUBSTR(email, 1, INSTR(email, '@')), '') FROM customers WHERE email IS NOT NULL;",
        ],
        fail: [
            "SELECT name, SUBSTR(email, INSTR(email, '@')) FROM customers WHERE email IS NOT NULL;",
            "SELECT name, SUBSTR(email, INSTR(email, '@') + 1) FROM customers;",
            "SELECT name, email FROM customers WHERE email IS NOT NULL;",
            "SELECT name, SUBSTR(email, 1, INSTR(email, '@') - 1) FROM customers WHERE email IS NOT NULL;",
        ],
    },
    "date-functions": {
        pass: [
            "SELECT id, ordered_at FROM orders WHERE ordered_at BETWEEN date('now', '-30 days') AND date('now');",
            "SELECT id, ordered_at FROM orders WHERE date(ordered_at) >= DATE('now', '-30 day') ORDER BY ordered_at;",
        ],
        fail: [
            "SELECT id, ordered_at FROM orders WHERE ordered_at > date('now', '-30 days');",
            "SELECT id, ordered_at FROM orders WHERE ordered_at >= date('now', '-1 month');",
            "SELECT id, ordered_at FROM orders WHERE ordered_at >= date('now', '-31 days');",
            "SELECT id, ordered_at FROM orders WHERE ordered_at >= '2026-02-01';",
            "SELECT id, ordered_at FROM orders WHERE ordered_at >= datetime('now', '-30 days');",
        ],
    },
    "subquery-scalar": {
        pass: [
            "SELECT p.name, p.price FROM products p WHERE p.price > (SELECT AVG(price) FROM products) ORDER BY p.price DESC;",
        ],
        fail: [
            "SELECT name, price FROM products WHERE price > 45.59;",
            "SELECT name, price FROM products WHERE price > AVG(price);",
            "SELECT name, price FROM products WHERE price < (SELECT AVG(price) FROM products);",
            "SELECT name, price FROM products WHERE price > (SELECT AVG(price) FROM products WHERE category = 'Game');",
        ],
    },
    "subquery-in": {
        pass: [
            "SELECT c.name FROM customers c WHERE c.id IN (SELECT customer_id FROM orders WHERE id IN (SELECT order_id FROM order_items WHERE product_id IN (SELECT id FROM products WHERE category = 'Console')));",
        ],
        fail: [
            "SELECT c.name FROM customers c JOIN orders o ON o.customer_id = c.id JOIN order_items oi ON oi.order_id = o.id JOIN products p ON p.id = oi.product_id WHERE p.category = 'Console' AND c.id IN (SELECT customer_id FROM orders);",
            "SELECT name FROM customers WHERE id IN (SELECT customer_id FROM orders);",
            "SELECT name FROM customers WHERE id IN (1, 3, 4, 6, 11);",
            "SELECT name FROM customers WHERE id IN (SELECT product_id FROM order_items WHERE product_id IN (SELECT id FROM products WHERE category = 'Console'));",
        ],
    },
    union: {
        pass: ["SELECT name FROM staff UNION SELECT name FROM customers ORDER BY name;"],
        fail: [
            "SELECT name FROM customers UNION ALL SELECT name FROM staff;",
            "SELECT name FROM customers;",
            "SELECT c.name FROM customers c JOIN staff s ON s.name = c.name;",
            "SELECT name FROM customers UNION SELECT role FROM staff;",
            // Keeps the two hidden customers called Noah Weber apart: every name must appear once.
            "SELECT name FROM customers UNION ALL SELECT name FROM staff WHERE name NOT IN (SELECT name FROM customers);",
        ],
    },
    "insert-select": {
        pass: [
            "INSERT INTO archived_orders (id, customer_id, ordered_at, status) SELECT id, customer_id, ordered_at, status FROM orders WHERE status IN ('cancelled');",
        ],
        fail: [
            "INSERT INTO archived_orders SELECT * FROM orders;",
            "INSERT INTO archived_orders VALUES (4, 6, '2025-11-20', 'cancelled'), (9, 2, '2025-12-09', 'cancelled'), (15, 11, '2026-01-09', 'cancelled'), (20, 8, '2026-01-30', 'cancelled'), (25, 7, '2026-02-16', 'cancelled');",
            "INSERT INTO archived_orders SELECT * FROM orders WHERE status = 'cancelled'; DELETE FROM orders WHERE status = 'cancelled';",
            "INSERT INTO archived_orders SELECT * FROM orders WHERE status <> 'shipped';",
        ],
    },
    "update-subquery": {
        pass: [
            "UPDATE products SET price = ROUND(price * 1.1, 2) WHERE id IN (SELECT product_id FROM reviews GROUP BY product_id HAVING AVG(rating) >= 4.5);",
            "UPDATE products SET price = price * 110 / 100 WHERE (SELECT AVG(rating) FROM reviews r WHERE r.product_id = products.id) >= 4.5;",
        ],
        fail: [
            "UPDATE products SET price = price * 1.1 WHERE id IN (SELECT product_id FROM reviews GROUP BY product_id HAVING AVG(rating) > 4.5);",
            "UPDATE products SET price = price * 1.1;",
            "UPDATE products SET price = price * 1.1 WHERE id IN (1, 2, 6, 12, 15, 16);",
            "UPDATE products SET price = price * 1.1 WHERE id IN (SELECT product_id FROM reviews WHERE rating >= 4.5);",
            "UPDATE products SET price = price + 1.1 WHERE id IN (SELECT product_id FROM reviews GROUP BY product_id HAVING AVG(rating) >= 4.5);",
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
