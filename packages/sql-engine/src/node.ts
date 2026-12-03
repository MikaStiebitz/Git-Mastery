/**
 * The sandbox for Node: tests and build-time checks (every level's solution runs here in CI).
 * The browser uses the same SqlSandboxDatabase inside a Web Worker (see worker.ts).
 */
import sqlite3InitModule, { type Sqlite3Static } from "@sqlite.org/sqlite-wasm";

import { DEFAULT_DETERMINISM, SqlSandboxDatabase, type DeterminismOptions, type ExecOptions } from "./sandbox";
import type { SandboxFactory, SqlSandbox } from "./types";

let engine: Promise<Sqlite3Static> | undefined;

/** Loads SQLite once per process. */
export function loadSqlite(): Promise<Sqlite3Static> {
    engine ??= sqlite3InitModule();
    return engine;
}

export function createNodeSandboxFactory(
    determinism: DeterminismOptions = DEFAULT_DETERMINISM,
    execOptions: ExecOptions = {},
): SandboxFactory {
    return async (seed: string): Promise<SqlSandbox> => {
        const sqlite3 = await loadSqlite();
        const database = SqlSandboxDatabase.open(sqlite3, seed, determinism);
        return {
            exec: async sql => database.exec(sql, execOptions),
            close: async () => database.close(),
        };
    };
}
