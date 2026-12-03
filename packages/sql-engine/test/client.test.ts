import type { Sqlite3Static } from "@sqlite.org/sqlite-wasm";
import { beforeAll, describe, expect, it } from "vitest";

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
    onmessage: ((event: MessageEvent<FromWorker>) => void) | null = null;
    terminated = false;
    private readonly databases = new Map<number, SqlSandboxDatabase>();

    constructor() {
        FakeWorker.instances.push(this);
    }

    postMessage(message: ToWorker) {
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
