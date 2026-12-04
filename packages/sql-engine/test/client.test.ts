import type { Sqlite3Static } from "@sqlite.org/sqlite-wasm";
import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";

import { RESTARTED_MESSAGE, SqlWorkerEngine } from "../src/client";
import { gradeAttempt } from "../src/grade";
import { loadSqlite } from "../src/node";
import type { FromWorker, ToWorker } from "../src/protocol";
import { SqlSandboxDatabase } from "../src/sandbox";

let sqlite3: Sqlite3Static;
beforeAll(async () => {
    sqlite3 = await loadSqlite();
});

/**
 * Stands in for the Web Worker: same protocol, same sandbox, run in-process. A script containing
 * the marker below never answers, like a worker stuck in a single long native call.
 */
const HANG = "/* hang */";

class FakeWorker {
    static instances: FakeWorker[] = [];
    /** How the next workers start: load at once, wait for load() (a slow download), or fail. */
    static startup: "auto" | "manual" | "broken" = "auto";
    onmessage: ((event: MessageEvent<FromWorker>) => void) | null = null;
    onerror: ((event: Partial<ErrorEvent>) => void) | null = null;
    onmessageerror: (() => void) | null = null;
    terminated = false;
    private loaded = false;
    private broken = false;
    private readonly waiting: ToWorker[] = [];
    private readonly databases = new Map<number, SqlSandboxDatabase>();

    constructor() {
        FakeWorker.instances.push(this);
        if (FakeWorker.startup === "auto") queueMicrotask(() => this.load());
        if (FakeWorker.startup === "broken") {
            // Like a worker whose script cannot be fetched: an error event, and never an answer.
            this.broken = true;
            queueMicrotask(() => this.onerror?.({ message: "Failed to execute importScripts" }));
        }
    }

    /** SQLite has loaded: say so, then answer what came in meanwhile, like the real worker. */
    load() {
        if (this.terminated || this.loaded) return;
        this.loaded = true;
        this.onmessage?.({ data: { type: "ready", version: sqlite3.version.libVersion } } as MessageEvent<FromWorker>);
        for (const message of this.waiting.splice(0)) this.postMessage(message);
    }

    postMessage(message: ToWorker) {
        if (this.broken) return;
        if (!this.loaded) {
            this.waiting.push(message);
            return;
        }
        if (message.type === "exec" && message.sql.includes(HANG)) return;
        queueMicrotask(() => {
            if (this.terminated) return;
            this.onmessage?.({ data: this.handle(message) } as MessageEvent<FromWorker>);
        });
    }

    private handle(message: ToWorker): FromWorker {
        try {
            switch (message.type) {
                case "open":
                    this.databases.set(
                        message.dbId,
                        SqlSandboxDatabase.open(sqlite3, message.seed, message.determinism),
                    );
                    return { type: "opened", requestId: message.requestId, version: sqlite3.version.libVersion };
                case "exec":
                    return {
                        type: "outcome",
                        requestId: message.requestId,
                        outcome: this.databases.get(message.dbId)!.exec(message.sql, message.options),
                    };
                case "close":
                    this.databases.get(message.dbId)?.close();
                    this.databases.delete(message.dbId);
                    return { type: "closed", requestId: message.requestId };
            }
        } catch (error) {
            return { type: "failed", requestId: message.requestId, error: (error as Error).message };
        }
    }

    terminate() {
        this.terminated = true;
        for (const db of this.databases.values()) db.close();
    }
}

const engine = (budgetMs = 200, graceMs = 100) =>
    new SqlWorkerEngine({ createWorker: () => new FakeWorker() as unknown as Worker, budgetMs, graceMs });

const SEED = "CREATE TABLE t (x INTEGER); INSERT INTO t VALUES (1), (2);";

afterEach(() => {
    FakeWorker.startup = "auto";
    vi.useRealTimers();
});

describe("SqlWorkerEngine", () => {
    it("opens databases and runs scripts in them", async () => {
        const sql = engine();
        const db = await sql.open(SEED);
        const outcome = await sql.exec(db, "SELECT sum(x) FROM t;");
        expect(outcome.ok && outcome.results[0]!.rows).toEqual([[3]]);
        expect(sql.version).toMatch(/^3\./);
        sql.dispose();
    });

    it("keeps databases apart", async () => {
        const sql = engine();
        const a = await sql.open(SEED);
        const b = await sql.open(SEED);
        await sql.exec(a, "INSERT INTO t VALUES (10);");
        const fromB = await sql.exec(b, "SELECT count(*) FROM t;");
        expect(fromB.ok && fromB.results[0]!.rows).toEqual([[2]]);
        sql.dispose();
    });

    it("passes the soft interrupt through without restarting", async () => {
        const sql = engine(100, 2000);
        const db = await sql.open(SEED);
        const outcome = await sql.exec(
            db,
            "WITH RECURSIVE c(x) AS (SELECT 1 UNION ALL SELECT x + 1 FROM c) SELECT count(*) FROM c;",
        );
        expect(outcome).toMatchObject({ ok: false, error: "interrupted", timedOut: true });
        expect(sql.restarts).toBe(0);
        sql.dispose();
    });

    it("terminates a stuck worker and rebuilds every database from its journal", async () => {
        FakeWorker.instances = [];
        const sql = engine(50, 50);
        const db = await sql.open(SEED);
        await sql.exec(db, "INSERT INTO t VALUES (3);");
        await sql.exec(db, "UPDATE t SET x = x * 10;");

        const stuck = await sql.exec(db, `SELECT 1 ${HANG};`);
        expect(stuck).toMatchObject({ ok: false, error: RESTARTED_MESSAGE, timedOut: true });
        expect(sql.restarts).toBe(1);
        expect(FakeWorker.instances[0]!.terminated).toBe(true);

        const after = await sql.exec(db, "SELECT x FROM t ORDER BY x;");
        expect(after.ok && after.results[0]!.rows).toEqual([[10], [20], [30]]);
        expect(FakeWorker.instances).toHaveLength(2);
        sql.dispose();
    });

    it("does not time out while SQLite is still loading", async () => {
        FakeWorker.instances = [];
        FakeWorker.startup = "manual";
        vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
        const sql = engine();
        let settled = false;
        const opening = sql.open(SEED).finally(() => (settled = true));

        // A slow download: far past the open timeout, and nothing may give up on it.
        await vi.advanceTimersByTimeAsync(60_000);
        expect(settled).toBe(false);
        expect(sql.restarts).toBe(0);

        FakeWorker.instances[0]!.load();
        const db = await opening;
        const outcome = await sql.exec(db, "SELECT count(*) FROM t;");
        expect(outcome.ok && outcome.results[0]!.rows).toEqual([[2]]);
        expect(FakeWorker.instances).toHaveLength(1);
        sql.dispose();
    });

    it("gives up on a download that never finishes, after the load ceiling", async () => {
        FakeWorker.instances = [];
        FakeWorker.startup = "manual";
        vi.useFakeTimers({ toFake: ["setTimeout", "clearTimeout"] });
        const sql = new SqlWorkerEngine({
            createWorker: () => new FakeWorker() as unknown as Worker,
            loadTimeoutMs: 120_000,
        });
        let settled = false;
        const opening = sql
            .open(SEED)
            .catch(error => error as Error)
            .finally(() => (settled = true));

        await vi.advanceTimersByTimeAsync(119_000);
        expect(settled).toBe(false);
        await vi.advanceTimersByTimeAsync(2_000);
        expect(settled).toBe(true);
        expect(await opening).toBeInstanceOf(Error);
        expect(FakeWorker.instances[0]!.terminated).toBe(true);
        sql.dispose();
    });

    it("fails instead of hanging when a worker cannot start", async () => {
        FakeWorker.startup = "broken";
        const sql = engine();
        await expect(sql.open(SEED)).rejects.toThrow(RESTARTED_MESSAGE);

        // Once the worker can load again, the engine works.
        FakeWorker.startup = "auto";
        const db = await sql.open(SEED);
        const outcome = await sql.exec(db, "SELECT count(*) FROM t;");
        expect(outcome.ok && outcome.results[0]!.rows).toEqual([[2]]);
        sql.dispose();
    });

    it("keeps working when the worker started after a restart cannot load at first", async () => {
        FakeWorker.instances = [];
        const sql = engine(50, 50);
        const db = await sql.open(SEED);
        await sql.exec(db, "INSERT INTO t VALUES (3);");

        // The stuck script gets the worker terminated; its replacement then fails to load.
        FakeWorker.startup = "broken";
        await sql.exec(db, `SELECT 1 ${HANG};`);
        await expect(sql.exec(db, "SELECT 1;")).rejects.toThrow(RESTARTED_MESSAGE);

        // The queue is not blocked, and the next request rebuilds the database.
        FakeWorker.startup = "auto";
        const after = await sql.exec(db, "SELECT x FROM t ORDER BY x;");
        expect(after.ok && after.results[0]!.rows).toEqual([[1], [2], [3]]);
        sql.dispose();
    });

    it("serves as the grader's sandbox factory", async () => {
        const sql = engine();
        const result = await gradeAttempt({
            factory: sql.factory,
            datasets: { visible: SEED, hidden: "CREATE TABLE t (x INTEGER); INSERT INTO t VALUES (5);" },
            task: { kind: "query", solution: "SELECT max(x) FROM t;" },
            history: ["SELECT x FROM t ORDER BY x DESC LIMIT 1;"],
        });
        expect(result.passed).toBe(true);
        sql.dispose();
    });

    it("rejects scripts for a database that is not open", async () => {
        const sql = engine();
        await expect(sql.exec(99, "SELECT 1;")).rejects.toThrow(/not open/);
        sql.dispose();
    });
});
