import type { ResultSet } from "@mastery/sql-engine";
import { describe, expect, it } from "vitest";

import { sqlCompletions } from "~/lib/completion";
import { changesData, feedbackFor, formatRow } from "~/lib/feedback";
import {
    currentCourse,
    EMPTY_PROGRESS,
    isCourseComplete,
    isCourseUnlocked,
    isUnlocked,
    nextOpenLevel,
    parseProgress,
    starsFor,
    summary,
    withCompletion,
    withCourseOpened,
    type Progress,
} from "~/lib/progress";
import { diffTable } from "~/lib/tableDiff";
import { columnTypes } from "~/components/console/ResultTable";
import { ALL_LEVELS, courseLevels, findCourse, findLevel, levelCode } from "~/content";
import { de } from "~/translations/de";
import { en } from "~/translations/en";

const set = (columns: string[], display: string[][]): ResultSet => ({
    columns,
    display,
    rows: display,
    types: display.map(row => row.map(() => "text" as const)),
    truncated: false,
});

describe("levelCode", () => {
    it("names a level by stage and place in the stage", () => {
        expect(levelCode({ stageIndex: 0, numberInStage: 3 })).toBe("1.03");
        expect(levelCode({ stageIndex: 3, numberInStage: 12 })).toBe("4.12");
        expect(levelCode(findLevel("update")!)).toBe("4.02");
    });
});

describe("columnTypes", () => {
    it("reads a result column's type from its values, skipping NULL", () => {
        const result = {
            columns: ["id", "name", "mixed", "empty"],
            rows: [],
            display: [],
            types: [
                ["integer", "text", "integer", "null"],
                ["integer", "null", "real", "null"],
            ],
            truncated: false,
        } as unknown as ResultSet;
        expect(columnTypes(result)).toEqual(["integer", "text", undefined, undefined]);
    });
});

describe("diffTable", () => {
    const before = set(
        ["__rowid", "id", "stock"],
        [
            ["1", "1", "0"],
            ["2", "2", "4"],
            ["3", "3", "0"],
        ],
    );

    it("marks changed cells, added rows and deleted rows in place", () => {
        const after = set(
            ["__rowid", "id", "stock"],
            [
                ["1", "1", "5"],
                ["3", "3", "0"],
                ["4", "4", "9"],
            ],
        );
        const diff = diffTable(before, after);
        expect(diff.columns).toEqual(["id", "stock"]);
        expect(diff.rows.map(row => [row.key, row.state])).toEqual([
            ["1", "changed"],
            ["removed-2", "removed"],
            ["3", "same"],
            ["4", "added"],
        ]);
        expect([...diff.rows[0]!.changedColumns]).toEqual([1]);
        // A changed row keeps what it held before, for "0 → 5" in the table view.
        expect(diff.rows[0]!.before).toEqual(["1", "0"]);
        expect(diff.rows[0]!.cells).toEqual(["1", "5"]);
        expect(diff.rows[2]!.before).toBeUndefined();
        expect(diff.rows[1]!.cells).toEqual(["2", "4"]);
        expect(diff.counts).toEqual({ added: 1, changed: 1, removed: 1 });
    });

    it("has no old value for a column the learner added", () => {
        // ALTER TABLE … ADD COLUMN note: the new column changed, but it held nothing before, so the
        // table view must not show " → NULL" or read "was , now NULL".
        const after = set(
            ["__rowid", "id", "stock", "note"],
            [
                ["1", "1", "0", "NULL"],
                ["2", "2", "4", "NULL"],
                ["3", "3", "0", "NULL"],
            ],
        );
        const diff = diffTable(before, after);
        expect([...diff.rows[0]!.changedColumns]).toEqual([2]);
        expect(diff.rows[0]!.before).toEqual(["1", "0", undefined]);
    });

    it("treats a table the learner created as plain data", () => {
        const diff = diffTable(undefined, set(["__rowid", "x"], [["1", "a"]]));
        expect(diff.rows.map(row => row.state)).toEqual(["same"]);
        expect(diff.counts).toEqual({ added: 0, changed: 0, removed: 0 });
    });
});

describe("sqlCompletions", () => {
    const tables = [
        { name: "products", columns: ["id", "name", "price"] },
        { name: "orders", columns: ["id", "product_id"] },
    ];
    const labels = (text: string, pos = text.length, explicit = false) =>
        sqlCompletions(text, pos, tables, explicit)?.options.map(option => option.label);

    it("offers keywords in the case they were started in", () => {
        expect(labels("SE")).toEqual(["SELECT", "SET"]);
        expect(labels("se")).toEqual(["select", "set"]);
        expect(sqlCompletions("SELECT * FROM products WHERE pr", 31, tables)?.from).toBe(29);
    });

    it("puts what fits first: keywords to start, tables after FROM, else names", () => {
        expect(labels("SELECT * FROM ord")).toEqual(["orders", "order"]);
        expect(labels("SELECT pr")).toEqual(["price", "product_id", "products", "primary", "printf"]);
        expect(labels("SELECT 1; S")?.[0]).toBe("SELECT");
        const kinds = sqlCompletions("SELECT pr", 9, tables)!.options.map(option => option.type);
        expect(kinds).toEqual(["column", "column", "table", "keyword", "function"]);
        expect(sqlCompletions("SELECT i", 8, tables)!.options[0]).toEqual({
            label: "id",
            type: "column",
            detail: "products, orders",
        });
    });

    it("offers nothing right after AS, where a new name is made up, unless asked", () => {
        expect(labels("SELECT COUNT(*) AS n")).toBeUndefined();
        expect(labels("SELECT name FROM products AS p")).toBeUndefined();
        expect(labels("SELECT COUNT(*) AS n", undefined, true)).toContain("name");
        // Only the word right after AS: the next clause is offered as usual.
        expect(labels("SELECT COUNT(*) AS n FR")).toEqual(["FROM"]);
    });

    it("knows the keywords and functions of the advanced course", () => {
        expect(labels("SELECT COAL")).toEqual(["COALESCE"]);
        expect(labels("hav")).toEqual(["having"]);
        expect(labels("LEFT OU")).toEqual(["OUTER"]);
        expect(labels("SELECT strf")).toEqual(["strftime"]);
        expect(labels("CASE WHEN x TH")).toEqual(["THEN"]);
        expect(labels("SELECT * FROM a J")).toEqual(["JOIN", "JULIANDAY"]);
        // A statement starts with a keyword, not a function.
        expect(labels("J")).toEqual(["JOIN"]);
    });

    it("offers a table's columns after its name or alias", () => {
        expect(labels("SELECT products.")).toEqual(["id", "name", "price"]);
        expect(labels("SELECT p.pr FROM products AS p", 11)).toEqual(["price"]);
        expect(labels("SELECT o.p FROM orders o", 10)).toEqual(["product_id"]);
        expect(labels("SELECT x.")).toBeUndefined();
    });

    it("offers dot commands only at the start", () => {
        expect(labels(".ta")).toEqual([".tables"]);
        expect(labels(".")).toEqual([".tables", ".schema", ".help", ".clear"]);
        expect(labels("SELECT .ta")).toBeUndefined();
    });

    it("stays quiet in strings and comments, for a whole word, and for nothing typed", () => {
        expect(labels("SELECT * FROM products WHERE name = 'Se")).toBeUndefined();
        expect(labels("-- se")).toBeUndefined();
        expect(labels("SELECT")).toBeUndefined();
        expect(labels("SELECT * FROM products")).toBeUndefined();
        expect(labels("SELECT ")).toBeUndefined();
        expect(labels("SELECT zzz")).toBeUndefined();
        // Ctrl+Space asks anyway.
        expect(labels("SELECT ", 7, true)).toContain("products");
    });
});

describe("feedback", () => {
    const t = (key: keyof typeof en, values?: Record<string, string | number>) =>
        Object.entries(values ?? {}).reduce<string>(
            (text, [name, value]) => text.replaceAll(`{${name}}`, String(value)),
            en[key],
        );
    const task = { kind: "query" as const, solution: "SELECT 1;" };

    it("writes rows the way they would be typed", () => {
        expect(formatRow(["O'Brien", null, 3.5])).toBe("('O''Brien', NULL, 3.5)");
    });

    it("explains a shape mismatch before anything else", () => {
        const feedback = feedbackFor(
            {
                passed: false,
                visible: { comparison: { equal: false, mismatch: { kind: "columnCount", expected: 2, actual: 6 } } },
                missingKeywords: ["WHERE"],
            },
            task,
            ["SELECT * FROM products;"],
            t,
        );
        expect(feedback).toEqual({
            tone: "hint",
            title: en["feedback.notYet"],
            detail: "Expected 2 columns, yours has 6.",
        });
    });

    it("says when an answer only fits the visible rows", () => {
        const feedback = feedbackFor(
            {
                passed: false,
                visible: { comparison: { equal: true } },
                hidden: { comparison: { equal: false, mismatch: { kind: "rowCount", expected: 3, actual: 2 } } },
                missingKeywords: [],
            },
            task,
            ["SELECT 1;"],
            t,
        );
        expect(feedback?.detail).toBe(en["feedback.hiddenOnly"]);
    });

    it("stays quiet about a query that failed, whose error is already shown", () => {
        const feedback = feedbackFor(
            {
                passed: false,
                visible: { comparison: { equal: false, mismatch: { kind: "noResult" } }, error: "x" },
                missingKeywords: [],
            },
            task,
            ["SELECT nope;"],
            t,
        );
        expect(feedback).toBeUndefined();
    });

    it("knows which scripts change data", () => {
        expect(changesData(["SELECT 1;", "BEGIN; COMMIT;"])).toBe(false);
        expect(changesData(["SELECT 1; DELETE FROM t;"])).toBe(true);
    });
});

describe("formatRow", () => {
    it("rounds floats like the grids and quotes text", () => {
        expect(formatRow([20.99 * 20, 3, null, "Mo's"])).toBe("(419.8, 3, NULL, 'Mo''s')");
    });
});

describe("progress", () => {
    const beginner = findCourse("beginner")!;
    const advanced = findCourse("sql-advanced")!;
    const first = courseLevels(beginner)[0]!.level.id;
    const second = courseLevels(beginner)[1]!.level.id;
    const now = new Date("2026-12-03T10:00:00Z");
    const complete = (progress: Progress, levelIds: string[]) =>
        levelIds.reduce((done, id) => withCompletion(done, id, 3, now), progress);
    const ids = (course: typeof beginner) => courseLevels(course).map(entry => entry.level.id);

    it("gives stars like Git Mastery", () => {
        expect([0, 1, 2, 3, 9].map(starsFor)).toEqual([3, 2, 2, 1, 1]);
    });

    it("unlocks levels one after another", () => {
        expect(isUnlocked(EMPTY_PROGRESS, first)).toBe(true);
        expect(isUnlocked(EMPTY_PROGRESS, second)).toBe(false);
        const progress = withCompletion(EMPTY_PROGRESS, first, 2, now);
        expect(isUnlocked(progress, second)).toBe(true);
        expect(nextOpenLevel(progress, beginner)?.level.id).toBe(second);
        expect(isUnlocked(progress, "no-such-level")).toBe(false);
    });

    it("keeps the advanced course locked until the beginner course is done", () => {
        const firstAdvanced = ids(advanced)[0]!;
        expect(isCourseUnlocked(EMPTY_PROGRESS, beginner)).toBe(true);
        expect(isCourseUnlocked(EMPTY_PROGRESS, advanced)).toBe(false);
        expect(isUnlocked(EMPTY_PROGRESS, firstAdvanced)).toBe(false);

        const almost = complete(EMPTY_PROGRESS, ids(beginner).slice(0, -1));
        expect(isCourseComplete(almost, beginner)).toBe(false);
        expect(isUnlocked(almost, firstAdvanced)).toBe(false);

        const done = complete(almost, ids(beginner).slice(-1));
        expect(isCourseComplete(done, beginner)).toBe(true);
        expect(isCourseUnlocked(done, advanced)).toBe(true);
        expect(isUnlocked(done, firstAdvanced)).toBe(true);
        expect(isUnlocked(done, ids(advanced)[1]!)).toBe(false);
        expect(nextOpenLevel(done, beginner)).toBeUndefined();
        expect(nextOpenLevel(done, advanced)?.level.id).toBe(firstAdvanced);
    });

    it("opens a course early when the learner chooses to skip ahead", () => {
        const opened = withCourseOpened(EMPTY_PROGRESS, advanced.id);
        expect(opened).toEqual({ version: 1, levels: {}, openedCourses: [advanced.id] });
        expect(withCourseOpened(opened, advanced.id)).toBe(opened);
        expect(isCourseUnlocked(opened, advanced)).toBe(true);
        expect(isUnlocked(opened, ids(advanced)[0]!)).toBe(true);
        expect(isUnlocked(opened, ids(advanced)[1]!)).toBe(false);
        // The beginner course stays as it was.
        expect(isUnlocked(opened, second)).toBe(false);
        // Completing a level keeps the choice.
        expect(withCompletion(opened, first, 3, now).openedCourses).toEqual([advanced.id]);
    });

    it("never locks a level that is already done", () => {
        const done = withCompletion(EMPTY_PROGRESS, ids(advanced)[3]!, 2, now);
        expect(isUnlocked(done, ids(advanced)[3]!)).toBe(true);
        // Progress made in a course opens the course, even when the early-open flag got lost.
        expect(isCourseUnlocked(done, advanced)).toBe(true);
        expect(isUnlocked(done, ids(advanced)[0]!)).toBe(true);
    });

    it("counts per course, and across all courses when none is given", () => {
        const progress = complete(withCourseOpened(EMPTY_PROGRESS, advanced.id), [first, ids(advanced)[0]!]);
        expect(summary(progress, beginner)).toEqual({ completed: 1, total: ids(beginner).length, xp: 10, stars: 3 });
        expect(summary(progress, advanced)).toMatchObject({ completed: 1, total: ids(advanced).length });
        expect(summary(progress)).toEqual({ completed: 2, total: ALL_LEVELS.length, xp: 20, stars: 6 });
    });

    it("picks the course the learner is working on", () => {
        expect(currentCourse(EMPTY_PROGRESS)).toBe(beginner);
        expect(currentCourse(withCompletion(EMPTY_PROGRESS, first, 3, now))).toBe(beginner);
        // Skipping ahead makes the advanced course the current one, even with beginner levels left.
        expect(currentCourse(withCourseOpened(withCompletion(EMPTY_PROGRESS, first, 3, now), advanced.id))).toBe(
            advanced,
        );
        const beginnerDone = complete(EMPTY_PROGRESS, ids(beginner));
        expect(currentCourse(beginnerDone)).toBe(advanced);
        // Everything done: the last course.
        expect(currentCourse(complete(beginnerDone, ids(advanced)))).toBe(advanced);
    });

    it("only ever raises the stars of a replayed level", () => {
        const once = withCompletion(EMPTY_PROGRESS, first, 2, now);
        expect(withCompletion(once, first, 1, new Date())).toBe(once);
        const better = withCompletion(once, first, 3, new Date("2027-01-01"));
        expect(better.levels[first]).toEqual({ stars: 3, at: now.toISOString() });
        expect(summary(better)).toMatchObject({ completed: 1, xp: 10, stars: 3 });
    });

    it("survives anything stored under its key", () => {
        expect(parseProgress(null)).toEqual(EMPTY_PROGRESS);
        expect(parseProgress("{nope")).toEqual(EMPTY_PROGRESS);
        expect(parseProgress(JSON.stringify({ version: 2, levels: {} }))).toEqual(EMPTY_PROGRESS);
        expect(
            parseProgress(
                JSON.stringify({ version: 1, levels: {}, openedCourses: ["sql-advanced", 3, "sql-advanced"] }),
            ),
        ).toEqual({ version: 1, levels: {}, openedCourses: ["sql-advanced"] });
        expect(parseProgress(JSON.stringify({ version: 1, levels: {}, openedCourses: "sql-advanced" }))).toEqual(
            EMPTY_PROGRESS,
        );
        expect(
            parseProgress(
                JSON.stringify({ version: 1, levels: { a: { stars: 4, at: "x" }, b: { stars: 1, at: "y" } } }),
            ),
        ).toEqual({ version: 1, levels: { b: { stars: 1, at: "y" } } });
    });
});

describe("translations", () => {
    it("keep the same placeholders in every language", () => {
        const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map(match => match[1]).sort();
        for (const key of Object.keys(en) as (keyof typeof en)[]) {
            expect(de[key].trim(), key).not.toBe("");
            expect(placeholders(de[key]), key).toEqual(placeholders(en[key]));
        }
    });
});
