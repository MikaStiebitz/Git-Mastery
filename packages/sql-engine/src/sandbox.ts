/**
 * One sandboxed SQLite database, the same in the browser's Web Worker and in Node tests.
 *
 * Everything that makes a learner's database safe and repeatable lives here:
 * - a time budget per script, enforced inside SQLite by a progress handler, so a runaway
 *   `WITH RECURSIVE` stops with an error and the database (and the learner's earlier work) survives;
 * - an authorizer that refuses ATTACH, DETACH (and with it `VACUUM INTO`), writing PRAGMAs and
 *   extension loading;
 * - limits on string and SQL length, so one query cannot grow the WebAssembly heap without bound;
 * - a pinned clock and seeded `random()` / `randomblob()`, so the same statements always produce the
 *   same rows, which is what makes replaying and grading possible.
 *
 * Results keep SQLite's storage class per cell and SQLite's own text rendering, because JavaScript
 * would otherwise print `3.0` as `3` and round integers beyond 2^53.
 */
import type { Database, Sqlite3Static } from "@sqlite.org/sqlite-wasm";

import type { ExecOutcome, ResultSet, SqlType, SqlValue } from "./types";

/**
 * How a REAL is shown: like the sqlite3 shell, with at most 15 significant digits. SQLite's own text
 * carries 17, so `price * stock` would show `419.85999999999996` where the shell prints `419.86`.
 * Short values keep SQLite's text as it is (`3.0` stays `3.0`).
 */
export function displayReal(value: number, sqliteText: string): string {
    const digits = sqliteText.replace(/e.*$/i, "").replace(/\D/g, "").replace(/^0+/, "").length;
    if (digits <= 15 || !Number.isFinite(value)) return sqliteText;
    const rounded = Number(value.toPrecision(15));
    // %g switches to exponent form from 1e15 on; JavaScript would only from 1e21.
    const text = Math.abs(rounded) >= 1e15 ? rounded.toExponential() : String(rounded);
    return /[.e]/i.test(text) ? text : `${text}.0`;
}

export interface DeterminismOptions {
    /** The instant `datetime('now')` and `CURRENT_TIMESTAMP` report, in ms since the epoch. */
    nowMs: number;
    /** Seed for `random()` and `randomblob()`. */
    randomSeed: number;
}

export interface ExecOptions {
    /** Stop the script with an "interrupted" error after this many milliseconds. Default 1000. */
    budgetMs?: number;
    /** Rows kept per statement; the rest is counted as truncated. Default 1000. */
    maxRows?: number;
}

export const DEFAULT_DETERMINISM: DeterminismOptions = {
    // 2026-03-02 09:30 UTC, a Monday morning: dates in exercises read naturally.
    nowMs: Date.UTC(2026, 2, 2, 9, 30, 0),
    randomSeed: 0x5eed,
};

const DEFAULT_BUDGET_MS = 1000;
const DEFAULT_MAX_ROWS = 1000;
/** Longest string or blob a value may become: generous for lessons, small for the heap. */
const MAX_VALUE_LENGTH = 1_000_000;
const MAX_SQL_LENGTH = 100_000;
/** How many virtual-machine steps pass between two looks at the clock. ~0% overhead at 1000. */
const PROGRESS_INTERVAL_OPS = 1000;

/** Read-only PRAGMAs a learner may use to look at the schema. `data_version` is used by FTS5. */
const ALLOWED_PRAGMAS = new Set([
    "table_info",
    "table_xinfo",
    "table_list",
    "index_list",
    "index_info",
    "index_xinfo",
    "foreign_key_list",
    "foreign_key_check",
    "collation_list",
    "function_list",
    "data_version",
]);

const DENIED_FUNCTIONS = new Set(["load_extension", "readfile", "writefile", "edit", "fts3_tokenizer"]);

/** The error SQLite reports when the progress handler stopped a statement. */
export const INTERRUPTED_MESSAGE = "interrupted";

/* The low-level C API takes raw WebAssembly pointers, which the package types as a union of brands
   that ordinary arithmetic cannot satisfy. The pointer juggling is confined to `runScript`. */
/* eslint-disable @typescript-eslint/no-explicit-any */
type Wasm = any;

function mulberry32(seed: number): () => number {
    let state = seed | 0;
    return () => {
        state = (state + 0x6d2b79f5) | 0;
        let t = Math.imul(state ^ (state >>> 15), 1 | state);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return (t ^ (t >>> 14)) >>> 0;
    };
}

function hexBlob(bytes: Uint8Array): string {
    let text = "";
    for (const byte of bytes) text += byte.toString(16).padStart(2, "0");
    return `X'${text.toUpperCase()}'`;
}

export class SqlSandboxDatabase {
    private readonly db: Database;
    private deadline = Infinity;
    private interrupted = false;
    private closed = false;

    private constructor(
        private readonly sqlite3: Sqlite3Static,
        private readonly determinism: DeterminismOptions,
    ) {
        this.db = new sqlite3.oo1.DB(":memory:", "c");
        this.installGuards();
    }

    /**
     * Opens a database and runs the seed script in it. The seed runs under the same guards and
     * clock as everything after it, so a seed that uses `random()` is just as repeatable.
     */
    static open(sqlite3: Sqlite3Static, seed: string, determinism = DEFAULT_DETERMINISM): SqlSandboxDatabase {
        const sandbox = new SqlSandboxDatabase(sqlite3, determinism);
        if (seed.trim()) {
            const outcome = sandbox.exec(seed, { budgetMs: 10_000, maxRows: 0 });
            if (!outcome.ok) {
                sandbox.close();
                throw new Error(`The seed script failed: ${outcome.error}`);
            }
        }
        return sandbox;
    }

    private installGuards() {
        const { capi } = this.sqlite3;
        const pointer = this.db.pointer!;

        capi.sqlite3_limit(pointer, capi.SQLITE_LIMIT_LENGTH, MAX_VALUE_LENGTH);
        capi.sqlite3_limit(pointer, capi.SQLITE_LIMIT_SQL_LENGTH, MAX_SQL_LENGTH);
        capi.sqlite3_limit(pointer, capi.SQLITE_LIMIT_ATTACHED, 0);

        capi.sqlite3_progress_handler(
            pointer,
            PROGRESS_INTERVAL_OPS,
            () => {
                if (performance.now() > this.deadline) {
                    this.interrupted = true;
                    return 1;
                }
                return 0;
            },
            0,
        );

        capi.sqlite3_set_authorizer(
            pointer,
            (_userData, action, first, second) => {
                switch (action) {
                    case capi.SQLITE_ATTACH:
                    case capi.SQLITE_DETACH:
                        return capi.SQLITE_DENY;
                    case capi.SQLITE_PRAGMA: {
                        const name = String(first || "").toLowerCase();
                        // Only the read form: `PRAGMA table_info(t)` has an argument too, but
                        // `foreign_keys = ON` would change behaviour for the whole session.
                        if (!ALLOWED_PRAGMAS.has(name)) return capi.SQLITE_DENY;
                        return capi.SQLITE_OK;
                    }
                    case capi.SQLITE_FUNCTION:
                        return DENIED_FUNCTIONS.has(String(second || "").toLowerCase())
                            ? capi.SQLITE_DENY
                            : capi.SQLITE_OK;
                    default:
                        return capi.SQLITE_OK;
                }
            },
            0,
        );

        const next = mulberry32(this.determinism.randomSeed);
        this.db.createFunction({
            name: "random",
            arity: 0,
            // A signed 64-bit integer, like SQLite's own random(). BigInt maps to sqlite3_result_int64.
            xFunc: () => ((BigInt(next()) - 0x80000000n) << 32n) | BigInt(next()),
        });
        this.db.createFunction({
            name: "randomblob",
            arity: 1,
            xFunc: (_context, length) => {
                const size = Math.max(1, Math.min(Number(length) | 0, MAX_VALUE_LENGTH));
                const bytes = new Uint8Array(size);
                for (let offset = 0; offset < size; offset += 4) {
                    const word = next();
                    for (let k = 0; k < 4 && offset + k < size; k++) bytes[offset + k] = (word >>> (8 * k)) & 0xff;
                }
                return bytes;
            },
        });
    }

    /**
     * Runs a script of one or more statements. Statements before a failing one stay applied, the
     * way the sqlite3 shell behaves; the error names the statement that failed.
     */
    exec(sql: string, options: ExecOptions = {}): ExecOutcome {
        if (this.closed) throw new Error("The database is closed.");
        const started = performance.now();
        const budget = options.budgetMs ?? DEFAULT_BUDGET_MS;
        this.deadline = started + budget;
        this.interrupted = false;

        // SQLite reads "now" through the WebAssembly clock, which calls Date.now() when a statement
        // asks for it. Pinning it only while SQL runs keeps the rest of the program on real time.
        const realNow = Date.now;
        const pinned = this.determinism.nowMs;
        Date.now = () => pinned;
        const before = Number(this.sqlite3.capi.sqlite3_total_changes64(this.db.pointer!));
        try {
            const results = this.runScript(sql, options.maxRows ?? DEFAULT_MAX_ROWS);
            const changes = Number(this.sqlite3.capi.sqlite3_total_changes64(this.db.pointer!)) - before;
            return { ok: true, results, changes, ms: performance.now() - started };
        } catch (error) {
            const message = error instanceof Error ? error.message : String(error);
            return {
                ok: false,
                error: message,
                ...(this.interrupted ? { timedOut: true } : {}),
                ms: performance.now() - started,
            };
        } finally {
            Date.now = realNow;
            this.deadline = Infinity;
        }
    }

    private runScript(sql: string, maxRows: number): ResultSet[] {
        const { capi } = this.sqlite3;
        const wasm: Wasm = this.sqlite3.wasm;
        const db = this.db.pointer!;
        const results: ResultSet[] = [];
        const stack = wasm.scopedAllocPush();
        let statement: any = 0;
        try {
            let remaining = wasm.jstrlen(sql);
            const handles = wasm.scopedAlloc(2 * wasm.ptr.size + remaining + 1);
            const tailHandle = wasm.ptr.add(handles, wasm.ptr.size);
            let cursor = wasm.ptr.add(tailHandle, wasm.ptr.size);
            const end = wasm.ptr.add(cursor, remaining);
            wasm.jstrcpy(sql, wasm.heap8(), cursor, remaining, false);
            wasm.poke8(end, 0);

            while (cursor && wasm.peek8(cursor)) {
                wasm.pokePtr([handles, tailHandle], 0);
                const prepared = capi.sqlite3_prepare_v3(db, cursor, remaining, 0, handles, tailHandle);
                if (prepared) throw this.error();
                statement = wasm.peekPtr(handles);
                cursor = wasm.peekPtr(tailHandle);
                remaining = Number(wasm.ptr.add(end, -cursor));
                // Whitespace or a comment between statements compiles to nothing.
                if (!statement) continue;

                const columnCount = capi.sqlite3_column_count(statement);
                const columns: string[] = [];
                for (let index = 0; index < columnCount; index++) {
                    columns.push(capi.sqlite3_column_name(statement, index) ?? "");
                }
                const set: ResultSet = { columns, rows: [], types: [], display: [], truncated: false };

                let step: number;
                while ((step = capi.sqlite3_step(statement)) === capi.SQLITE_ROW) {
                    if (set.rows.length >= maxRows) {
                        set.truncated = true;
                        // Keep stepping so the statement still runs to completion (an
                        // INSERT … RETURNING must insert every row), but stop collecting.
                        continue;
                    }
                    const row: SqlValue[] = [];
                    const types: SqlType[] = [];
                    const display: string[] = [];
                    for (let index = 0; index < columnCount; index++) {
                        this.readCell(wasm, statement, index, row, types, display);
                    }
                    set.rows.push(row);
                    set.types.push(types);
                    set.display.push(display);
                }
                if (step !== capi.SQLITE_DONE) throw this.error();
                capi.sqlite3_finalize(statement);
                statement = 0;
                if (columnCount > 0) results.push(set);
            }
        } finally {
            if (statement) capi.sqlite3_finalize(statement);
            wasm.scopedAllocPop(stack);
        }
        return results;
    }

    private readCell(wasm: Wasm, statement: any, index: number, row: SqlValue[], types: SqlType[], display: string[]) {
        const { capi } = this.sqlite3;
        switch (capi.sqlite3_column_type(statement, index)) {
            case capi.SQLITE_NULL:
                row.push(null);
                types.push("null");
                display.push("NULL");
                return;
            case capi.SQLITE_INTEGER: {
                const value = BigInt(capi.sqlite3_column_int64(statement, index));
                const safe = value >= BigInt(Number.MIN_SAFE_INTEGER) && value <= BigInt(Number.MAX_SAFE_INTEGER);
                row.push(safe ? Number(value) : value);
                types.push("integer");
                display.push(value.toString());
                return;
            }
            case capi.SQLITE_FLOAT: {
                const value = capi.sqlite3_column_double(statement, index);
                row.push(value);
                types.push("real");
                display.push(displayReal(value, String(capi.sqlite3_column_text(statement, index))));
                return;
            }
            case capi.SQLITE_TEXT: {
                const value = String(capi.sqlite3_column_text(statement, index) ?? "");
                row.push(value);
                types.push("text");
                display.push(value);
                return;
            }
            default: {
                const size = capi.sqlite3_column_bytes(statement, index);
                const pointer = capi.sqlite3_column_blob(statement, index);
                const bytes: Uint8Array = size
                    ? wasm.heap8u().slice(Number(pointer), Number(pointer) + size)
                    : new Uint8Array(0);
                row.push(bytes);
                types.push("blob");
                display.push(hexBlob(bytes));
            }
        }
    }

    private error(): Error {
        const message = this.sqlite3.capi.sqlite3_errmsg(this.db.pointer!);
        return new Error(this.interrupted ? INTERRUPTED_MESSAGE : String(message));
    }

    close() {
        if (this.closed) return;
        this.closed = true;
        this.db.close();
    }
}
