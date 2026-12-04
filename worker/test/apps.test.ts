import { describe, expect, it } from "vitest";

import {
    EARLIEST_COMPLETION_MS,
    GIT_CLASSES,
    MAX_APP_LEVELS_PER_SYNC,
    classLevels,
    findApp,
    findClassApp,
    validateAppSync,
} from "../src/apps";
import { SQL_LEVEL_IDS } from "../src/catalogs/sql";
import { STAGE_LEVELS } from "../src/catalog";

/**
 * The app registry and the rules for what an app sync may claim, without a database. The same
 * rules end to end, through the Worker and SQLite, are in `apps-api.test.ts`.
 */

const NOW = Date.parse("2026-12-04T12:00:00.000Z");
const NOW_S = NOW / 1000;
const AT = "2026-12-01T10:00:00.000Z";
const AT_S = Date.parse(AT) / 1000;

const sql = findApp("sql")!;

describe("the app registry", () => {
    it("knows SQL Mastery, with its whole catalog", () => {
        expect(sql.id).toBe("sql");
        expect([...sql.levelIds]).toEqual([...SQL_LEVEL_IDS]);
    });

    it("does not offer Git, whose progress is the ledger behind /v1/sync", () => {
        expect(findApp("git")).toBeNull();
    });

    it("knows nothing else, however it is spelled", () => {
        for (const id of [
            "",
            "SQL",
            "sql ",
            "Sql",
            "python",
            "__proto__",
            "constructor",
            "toString",
            "hasOwnProperty",
        ]) {
            expect(findApp(id), id).toBeNull();
        }
    });
});

describe("the SQL catalog", () => {
    it("has the beginner (18) and advanced (23) courses' levels, each once", () => {
        expect(SQL_LEVEL_IDS).toHaveLength(41);
        expect(new Set(SQL_LEVEL_IDS).size).toBe(SQL_LEVEL_IDS.length);
        for (const id of SQL_LEVEL_IDS) expect(id).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
    });

    // Git's stage ids live in their own namespace (events.subject), but a SQL level named like a Git
    // stage would make the two easy to mix up in a query or a report.
    it("shares no id with a Git stage", () => {
        const stages = new Set(Object.keys(STAGE_LEVELS));
        for (const id of SQL_LEVEL_IDS) expect(stages.has(id), id).toBe(false);
    });
});

describe("validating an app sync", () => {
    const valid = (body: unknown) => {
        const parsed = validateAppSync(body, sql, NOW);
        expect(parsed, JSON.stringify(body)).not.toBeNull();
        return parsed!;
    };

    it("accepts catalog levels and stores the time in whole seconds", () => {
        const parsed = valid({
            levels: [
                { id: "select-all", stars: 3, at: AT },
                { id: "where", stars: 1, at: "2026-12-01T10:00:00.999Z" },
            ],
        });
        expect(parsed).toEqual({
            levels: [
                { id: "select-all", stars: 3, completedAt: AT_S },
                { id: "where", stars: 1, completedAt: AT_S },
            ],
            rejected: [],
        });
    });

    it("accepts an empty list, which only moves the cursor or asks for the state", () => {
        expect(valid({ levels: [] })).toEqual({ levels: [], rejected: [] });
        expect(valid({ levels: [], cursor: "where" })).toEqual({ levels: [], rejected: [], cursor: "where" });
    });

    it("answers well-formed ids outside the catalog in rejected, once each, and keeps the rest", () => {
        const parsed = valid({
            levels: [
                { id: "window-functions", stars: 3, at: AT },
                { id: "select-all", stars: 2, at: AT },
                { id: "window-functions", stars: 1, at: AT },
                { id: "intro", stars: 3, at: AT },
                // Prototype names are just unknown ids here: the catalog is a Set.
                { id: "constructor", stars: 3, at: AT },
            ],
        });
        expect(parsed.levels.map(level => level.id)).toEqual(["select-all"]);
        expect(parsed.rejected).toEqual(["window-functions", "intro", "constructor"]);
    });

    it("merges repeats of one level: the most stars and the earliest time", () => {
        const parsed = valid({
            levels: [
                { id: "like", stars: 2, at: "2026-12-02T00:00:00.000Z" },
                { id: "like", stars: 3, at: "2026-12-03T00:00:00.000Z" },
                { id: "like", stars: 1, at: "2026-12-01T00:00:00.000Z" },
            ],
        });
        expect(parsed.levels).toEqual([
            { id: "like", stars: 3, completedAt: Date.parse("2026-12-01T00:00:00.000Z") / 1000 },
        ]);
    });

    it("clamps a time from the future to now, and one from before the apps existed to their start", () => {
        const parsed = valid({
            levels: [
                { id: "in", stars: 2, at: "2099-01-01T00:00:00.000Z" },
                { id: "null", stars: 2, at: "1970-01-01T00:00:00.000Z" },
            ],
        });
        expect(parsed.levels).toEqual([
            { id: "in", stars: 2, completedAt: NOW_S },
            { id: "null", stars: 2, completedAt: EARLIEST_COMPLETION_MS / 1000 },
        ]);
    });

    it("treats an absent or null cursor as 'leave it', and ignores one outside the catalog", () => {
        expect(valid({ levels: [] }).cursor).toBeUndefined();
        expect(valid({ levels: [], cursor: null }).cursor).toBeUndefined();
        expect(valid({ levels: [], cursor: "window-functions" }).cursor).toBeUndefined();
        expect(valid({ levels: [], cursor: "order-by" }).cursor).toBe("order-by");
    });

    it(`takes at most ${MAX_APP_LEVELS_PER_SYNC} entries`, () => {
        const entry = { id: "select-all", stars: 1, at: AT };
        expect(validateAppSync({ levels: Array(MAX_APP_LEVELS_PER_SYNC).fill(entry) }, sql, NOW)).not.toBeNull();
        expect(validateAppSync({ levels: Array(MAX_APP_LEVELS_PER_SYNC + 1).fill(entry) }, sql, NOW)).toBeNull();
    });

    it("refuses a body that is not the envelope", () => {
        for (const body of [null, undefined, [], "levels", 1, {}, { levels: {} }, { levels: "select-all" }]) {
            expect(validateAppSync(body, sql, NOW), JSON.stringify(body)).toBeNull();
        }
    });

    it("refuses the whole request for any malformed entry, rather than storing around it", () => {
        const entries: unknown[] = [
            null,
            "select-all",
            ["select-all", 3, AT],
            { stars: 3, at: AT },
            { id: "", stars: 3, at: AT },
            { id: "Select-All", stars: 3, at: AT },
            { id: "select_all", stars: 3, at: AT },
            { id: "select--all", stars: 3, at: AT },
            { id: "-select", stars: 3, at: AT },
            { id: "a".repeat(65), stars: 3, at: AT },
            { id: 7, stars: 3, at: AT },
            { id: "select-all", stars: 0, at: AT },
            { id: "select-all", stars: 4, at: AT },
            { id: "select-all", stars: 2.5, at: AT },
            { id: "select-all", stars: "3", at: AT },
            { id: "select-all", at: AT },
            { id: "select-all", stars: 3 },
            { id: "select-all", stars: 3, at: "yesterday" },
            { id: "select-all", stars: 3, at: 1764583200000 },
            { id: "select-all", stars: 3, at: "" },
        ];
        for (const entry of entries) {
            const body = { levels: [{ id: "where", stars: 3, at: AT }, entry] };
            expect(validateAppSync(body, sql, NOW), JSON.stringify(entry)).toBeNull();
        }
    });

    it("refuses a cursor that is not a level id", () => {
        for (const cursor of [3, "", "Where", "where/1", { id: "where" }, ["where"], true]) {
            expect(validateAppSync({ levels: [], cursor }, sql, NOW), JSON.stringify(cursor)).toBeNull();
        }
    });

    it("ignores fields it does not know, so a newer client is not refused", () => {
        expect(valid({ levels: [{ id: "limit", stars: 2, at: AT, hints: 3 }], version: 2 }).levels).toEqual([
            { id: "limit", stars: 2, completedAt: AT_S },
        ]);
    });
});

describe("findClassApp", () => {
    it("reads no app, and 'git', as Git, whose classes follow only the levels their teacher picked", () => {
        expect(findClassApp(null)).toBe(GIT_CLASSES);
        expect(findClassApp("git")).toBe(GIT_CLASSES);
        expect(GIT_CLASSES.defaultLevels).toEqual([]);
        expect(GIT_CLASSES.isKnownLevel("intro/1")).toBe(true);
        expect(GIT_CLASSES.isKnownLevel("select-all")).toBe(false);
    });

    it("gives an SQL class the SQL catalog, in teaching order, and SQL's level ids", () => {
        const sql = findClassApp("sql");
        expect(sql?.id).toBe("sql");
        expect(sql?.defaultLevels).toEqual(SQL_LEVEL_IDS);
        expect(sql?.isKnownLevel("select-all")).toBe(true);
        expect(sql?.isKnownLevel("intro/1")).toBe(false);
    });

    it("knows no other app, including names that only look like one", () => {
        for (const id of ["chess", "", "SQL", "__proto__", "constructor"]) expect(findClassApp(id)).toBeNull();
    });
});

describe("classLevels", () => {
    it("keeps a class's own list, and fills an empty one with the app's default", () => {
        expect(classLevels("sql", ["where"])).toEqual(["where"]);
        expect(classLevels("sql", [])).toEqual(SQL_LEVEL_IDS);
        expect(classLevels("git", [])).toEqual([]);
        expect(classLevels("git", ["intro/1"])).toEqual(["intro/1"]);
        expect(classLevels("chess", [])).toEqual([]);
    });
});
