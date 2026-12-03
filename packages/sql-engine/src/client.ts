/**
 * The page's handle on SQLite: talks to the Web Worker, and makes sure nothing the learner types
 * can freeze the tab.
 *
 * Two lines of defence against a runaway query:
 * 1. the time budget inside SQLite (the progress handler in SqlSandboxDatabase) stops the
 *    statement with "interrupted" and keeps the database; this handles practically everything;
 * 2. if the worker does not answer within the budget plus a grace period, it is terminated and a
 *    new one is started. Every database is then rebuilt by replaying its seed and the scripts that
 *    ran in it before, which gives exactly the same state because the sandbox is deterministic.
 */
import type { FromWorker, ToWorker } from "./protocol";
import { DEFAULT_DETERMINISM, type DeterminismOptions, type ExecOptions } from "./sandbox";
import type { ExecOutcome, SandboxFactory, SqlSandbox } from "./types";

type Request = ToWorker extends infer T ? (T extends ToWorker ? Omit<T, "requestId"> : never) : never;

interface Pending {
    resolve: (message: FromWorker) => void;
    timer?: ReturnType<typeof setTimeout>;
}

interface OpenDatabase {
    seed: string;
    determinism: DeterminismOptions;
    /** Every script run in this database, in order, for replay after a restart. */
    journal: string[];
}

export interface SqlWorkerEngineOptions {
    /** Starts the worker. Defaults to the package's own worker module. */
    createWorker?: () => Worker;
    /** Time budget per script inside SQLite. Default 1000 ms. */
    budgetMs?: number;
    /** How long past the budget to wait before terminating the worker. Default 1500 ms. */
    graceMs?: number;
    /** Rows kept per statement. Default 1000. */
    maxRows?: number;
}

/** What the engine reports when it had to restart the worker. */
export const RESTARTED_MESSAGE = "interrupted";

const defaultWorker = () => new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });

export class SqlWorkerEngine {
    private worker: Worker | null = null;
    private readonly pending = new Map<number, Pending>();
    private readonly databases = new Map<number, OpenDatabase>();
    private nextRequestId = 1;
    private nextDbId = 1;
    /** Serialises requests, so a replay after a restart never interleaves with new work. */
    private queue: Promise<unknown> = Promise.resolve();
    private readonly options: Required<Omit<SqlWorkerEngineOptions, "createWorker">> & {
        createWorker: () => Worker;
    };
    /** How often the worker had to be terminated. Exposed for tests and diagnostics. */
    restarts = 0;
    version: string | null = null;

    constructor(options: SqlWorkerEngineOptions = {}) {
        this.options = {
            createWorker: options.createWorker ?? defaultWorker,
            budgetMs: options.budgetMs ?? 1000,
            graceMs: options.graceMs ?? 1500,
            maxRows: options.maxRows ?? 1000,
        };
    }

    private ensureWorker(): Worker {
        if (this.worker) return this.worker;
        const worker = this.options.createWorker();
        worker.onmessage = (event: MessageEvent<FromWorker>) => {
            const pending = this.pending.get(event.data.requestId);
            if (!pending) return;
            this.pending.delete(event.data.requestId);
            if (pending.timer) clearTimeout(pending.timer);
            pending.resolve(event.data);
        };
        this.worker = worker;
        return worker;
    }

    private send(request: Request, timeoutMs?: number): Promise<FromWorker> {
        const worker = this.ensureWorker();
        const requestId = this.nextRequestId++;
        return new Promise(resolve => {
            const pending: Pending = { resolve };
            if (timeoutMs !== undefined) {
                pending.timer = setTimeout(() => {
                    this.terminate();
                    resolve({ type: "failed", requestId, error: RESTARTED_MESSAGE });
                }, timeoutMs);
            }
            this.pending.set(requestId, pending);
            worker.postMessage({ ...request, requestId } as ToWorker);
        });
    }

    /** Kills the worker. Requests still waiting fail; databases are rebuilt on next use. */
    private terminate() {
        this.worker?.terminate();
        this.worker = null;
        this.restarts++;
        for (const [requestId, pending] of this.pending) {
            if (pending.timer) clearTimeout(pending.timer);
            pending.resolve({ type: "failed", requestId, error: RESTARTED_MESSAGE });
        }
        this.pending.clear();
        this.needsReplay = true;
    }

    private needsReplay = false;

    /** After a restart: reopen every database and replay its journal. */
    private async replay() {
        if (!this.needsReplay) return;
        this.needsReplay = false;
        for (const [dbId, db] of this.databases) {
            const opened = await this.send({ type: "open", dbId, seed: db.seed, determinism: db.determinism });
            if (opened.type === "failed") throw new Error(opened.error);
            for (const sql of db.journal) {
                await this.send({ type: "exec", dbId, sql, options: this.execOptions() }, this.hardTimeout());
            }
        }
    }

    private execOptions(): ExecOptions {
        return { budgetMs: this.options.budgetMs, maxRows: this.options.maxRows };
    }

    private hardTimeout() {
        return this.options.budgetMs + this.options.graceMs;
    }

    private enqueue<T>(task: () => Promise<T>): Promise<T> {
        const run = this.queue.then(async () => {
            await this.replay();
            return task();
        });
        this.queue = run.catch(() => undefined);
        return run;
    }

    /** Opens a database from a seed script. Seeds get a generous timeout: they are ours, not the learner's. */
    open(seed: string, determinism: DeterminismOptions = DEFAULT_DETERMINISM): Promise<number> {
        return this.enqueue(async () => {
            const dbId = this.nextDbId++;
            const opened = await this.send({ type: "open", dbId, seed, determinism }, 15_000);
            if (opened.type === "failed") throw new Error(opened.error);
            if (opened.type === "opened") this.version = opened.version;
            this.databases.set(dbId, { seed, determinism, journal: [] });
            return dbId;
        });
    }

    exec(dbId: number, sql: string): Promise<ExecOutcome> {
        return this.enqueue(async () => {
            const db = this.databases.get(dbId);
            if (!db) throw new Error(`Database ${dbId} is not open.`);
            const started = performance.now();
            const answer = await this.send(
                { type: "exec", dbId, sql, options: this.execOptions() },
                this.hardTimeout(),
            );
            if (answer.type === "outcome") {
                db.journal.push(sql);
                return answer.outcome;
            }
            // The worker was terminated. The script that caused it is not replayed.
            const error = answer.type === "failed" ? answer.error : "unexpected answer";
            return { ok: false, error, timedOut: error === RESTARTED_MESSAGE, ms: performance.now() - started };
        });
    }

    close(dbId: number): Promise<void> {
        return this.enqueue(async () => {
            if (!this.databases.delete(dbId)) return;
            if (this.worker) await this.send({ type: "close", dbId });
        });
    }

    /** A sandbox factory for the grader, backed by short-lived databases in the same worker. */
    readonly factory: SandboxFactory = async (seed: string): Promise<SqlSandbox> => {
        const dbId = await this.open(seed);
        return { exec: sql => this.exec(dbId, sql), close: () => this.close(dbId) };
    };

    dispose() {
        this.worker?.terminate();
        this.worker = null;
        for (const pending of this.pending.values()) if (pending.timer) clearTimeout(pending.timer);
        this.pending.clear();
        this.databases.clear();
    }
}
