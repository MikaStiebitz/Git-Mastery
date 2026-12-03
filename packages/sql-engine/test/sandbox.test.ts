import { describe, expect, it } from "vitest";

import { loadSqlite } from "../src/node";
import { SqlSandboxDatabase, type DeterminismOptions } from "../src/sandbox";

const SEED = `
CREATE TABLE kunden (id INTEGER PRIMARY KEY, name TEXT NOT NULL, stadt TEXT, punkte REAL);
INSERT INTO kunden VALUES (1, 'Anna', 'Berlin', 3.0), (2, 'Ben', NULL, 2.5), (3, 'Cem', 'Köln', NULL);
`;

async function open(determinism?: DeterminismOptions) {
    return SqlSandboxDatabase.open(await loadSqlite(), SEED, determinism);
}

describe("SqlSandboxDatabase", () => {
    it("returns columns, typed cells and SQLite's own rendering", async () => {
        const db = await open();
        const outcome = db.exec(
            "SELECT id, name, stadt, punkte, 9223372036854775807 AS big, x'0aff' AS b FROM kunden ORDER BY id LIMIT 1;",
        );
        expect(outcome.ok).toBe(true);
        if (!outcome.ok) return;
        const [set] = outcome.results;
        expect(set!.columns).toEqual(["id", "name", "stadt", "punkte", "big", "b"]);
        expect(set!.rows[0]).toEqual([1, "Anna", "Berlin", 3, 9223372036854775807n, new Uint8Array([10, 255])]);
        expect(set!.types[0]).toEqual(["integer", "text", "text", "real", "integer", "blob"]);
        expect(set!.display[0]).toEqual(["1", "Anna", "Berlin", "3.0", "9223372036854775807", "X'0AFF'"]);
        db.close();
    });

    it("shows a REAL like the sqlite3 shell, with at most 15 significant digits", async () => {
        const db = await open();
        const outcome = db.exec(
            "SELECT 0.1 + 0.2, 20.99 * 20, 3.0, 2.5, 1e300 * 1e10, -0.000001234, 123456789012345678.0;",
        );
        expect(outcome.ok).toBe(true);
        if (!outcome.ok) return;
        const [set] = outcome.results;
        expect(set!.display[0]).toEqual(["0.3", "419.8", "3.0", "2.5", "Inf", "-1.234e-06", "1.23456789012346e+17"]);
        // The value itself is untouched, so grading still compares the exact number.
        expect(set!.rows[0]![0]).toBe(0.1 + 0.2);
        db.close();
    });

    it("returns one result set per row-returning statement and counts changes", async () => {
        const db = await open();
        const outcome = db.exec(
            "UPDATE kunden SET punkte = 1 WHERE punkte IS NULL; SELECT count(*) FROM kunden; SELECT 'x';",
        );
        expect(outcome).toMatchObject({ ok: true, changes: 1 });
        if (outcome.ok) expect(outcome.results.map(set => set.rows)).toEqual([[[3]], [["x"]]]);
        db.close();
    });

    it("keeps earlier statements when a later one fails, like the sqlite3 shell", async () => {
        const db = await open();
        const outcome = db.exec("INSERT INTO kunden (name) VALUES ('Dana'); SELECT * FROM nope;");
        expect(outcome).toMatchObject({ ok: false, error: "no such table: nope" });
        const count = db.exec("SELECT count(*) FROM kunden;");
        expect(count.ok && count.results[0]!.rows).toEqual([[4]]);
        db.close();
    });

    it("reports syntax errors with SQLite's message", async () => {
        const db = await open();
        expect(db.exec("SELEC * FROM kunden;")).toMatchObject({ ok: false, error: 'near "SELEC": syntax error' });
        db.close();
    });

    it("interrupts a runaway query and keeps the database", async () => {
        const db = await open();
        db.exec("CREATE TABLE notiz (text TEXT); INSERT INTO notiz VALUES ('bleibt');");
        const outcome = db.exec(
            "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c) SELECT count(*) FROM c;",
            {
                budgetMs: 150,
            },
        );
        expect(outcome).toMatchObject({ ok: false, error: "interrupted", timedOut: true });
        expect(outcome.ms).toBeLessThan(1500);
        const after = db.exec("SELECT text FROM notiz;");
        expect(after.ok && after.results[0]!.rows).toEqual([["bleibt"]]);
        db.close();
    });

    it("refuses ATTACH, VACUUM INTO and writing PRAGMAs but allows schema PRAGMAs", async () => {
        const db = await open();
        expect(db.exec("ATTACH ':memory:' AS other;").ok).toBe(false);
        expect(db.exec("VACUUM INTO 'copy.db';").ok).toBe(false);
        expect(db.exec("PRAGMA journal_mode = WAL;").ok).toBe(false);
        expect(db.exec("PRAGMA foreign_keys = ON;").ok).toBe(false);
        const info = db.exec("PRAGMA table_info(kunden);");
        expect(info.ok && info.results[0]!.rows.map(row => row[1])).toEqual(["id", "name", "stadt", "punkte"]);
        expect(db.exec("SELECT load_extension('x');").ok).toBe(false);
        db.close();
    });

    it("limits how large a single value can grow", async () => {
        const db = await open();
        const outcome = db.exec("SELECT length(printf('%.*c', 50000000, 'x'));");
        expect(outcome).toMatchObject({ ok: false, error: "string or blob too big" });
        db.close();
    });

    it("pins the clock and seeds random() so runs repeat exactly", async () => {
        const determinism = { nowMs: Date.UTC(2026, 0, 15, 12, 0, 0), randomSeed: 42 };
        const sql = "SELECT datetime('now'), CURRENT_DATE, random(), hex(randomblob(4)), typeof(random());";
        const first = (await open(determinism)).exec(sql);
        const second = (await open(determinism)).exec(sql);
        expect(first.ok && first.results[0]!.rows[0]!.slice(0, 2)).toEqual(["2026-01-15 12:00:00", "2026-01-15"]);
        expect(first.ok && first.results[0]!.rows[0]![4]).toBe("integer");
        expect(first.ok && second.ok && first.results[0]!.rows).toEqual(second.ok && second.results[0]!.rows);
        // The pin only applies while SQL runs.
        expect(Math.abs(Date.now() - new Date().getTime())).toBeLessThan(1000);
        expect(Date.now()).toBeGreaterThan(Date.UTC(2026, 0, 16));
    });

    it("caps the rows it keeps but still runs the statement to the end", async () => {
        const db = await open();
        const outcome = db.exec(
            "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c WHERE x < 50) SELECT x FROM c;",
            {
                maxRows: 10,
            },
        );
        expect(outcome.ok && outcome.results[0]!.rows.length).toBe(10);
        expect(outcome.ok && outcome.results[0]!.truncated).toBe(true);
        db.close();
    });

    it("fails loudly when the seed script is broken", async () => {
        const sqlite3 = await loadSqlite();
        expect(() => SqlSandboxDatabase.open(sqlite3, "CREATE TABLE (;")).toThrow(/seed script failed/);
    });
});
