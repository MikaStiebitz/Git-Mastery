/// <reference lib="webworker" />
/**
 * The Web Worker that runs SQLite for the page. It holds any number of sandboxed databases (the
 * live console plus short-lived ones the grader opens) and answers one request at a time, so a
 * slow query never blocks the page; SqlWorkerEngine terminates the whole worker as a last resort.
 */
import sqlite3InitModule, { type Sqlite3Static } from "@sqlite.org/sqlite-wasm";

import type { FromWorker, ToWorker } from "./protocol";
import { SqlSandboxDatabase } from "./sandbox";

const scope = self as unknown as DedicatedWorkerGlobalScope;

// Turbopack starts workers from a blob: URL and rewrites the package's
// `new URL("sqlite3.wasm", import.meta.url)` to a root-relative path ("/_next/static/media/…", with
// the basePath already in front). fetch() cannot resolve a root-relative path against a blob: base,
// so resolve it against the page's origin. Workers started from a real URL (webpack, dev) skip this.
if (scope.location.protocol === "blob:") {
    const fetchFromBlob = scope.fetch.bind(scope);
    scope.fetch = ((input: RequestInfo | URL, init?: RequestInit) =>
        fetchFromBlob(
            typeof input === "string" && input.startsWith("/") ? new URL(input, scope.location.origin).href : input,
            init,
        )) as typeof fetch;
}

// The package types declare no options, but the Emscripten module accepts print/printErr; silencing
// them keeps the console free of SQLite's notes about storage backends a worker does not use.
const initSqlite = sqlite3InitModule as unknown as (options: {
    print: (...args: unknown[]) => void;
    printErr: (...args: unknown[]) => void;
}) => Promise<Sqlite3Static>;

const databases = new Map<number, SqlSandboxDatabase>();

const post = (message: FromWorker) => scope.postMessage(message);

// Load SQLite right away and say when it is there. Downloading the WASM can take a while on a slow
// connection, so the page only starts its timeouts once this "ready" has arrived. If loading
// fails, the waiting "open" reports the error.
const engine = initSqlite({ print: () => {}, printErr: () => {} });
engine.then(
    sqlite3 => post({ type: "ready", version: sqlite3.version.libVersion }),
    () => {},
);

function database(dbId: number): SqlSandboxDatabase {
    const db = databases.get(dbId);
    if (!db) throw new Error(`Database ${dbId} is not open.`);
    return db;
}

scope.onmessage = async (event: MessageEvent<ToWorker>) => {
    const message = event.data;
    try {
        switch (message.type) {
            case "open": {
                const sqlite3 = await engine;
                databases.get(message.dbId)?.close();
                databases.set(message.dbId, SqlSandboxDatabase.open(sqlite3, message.seed, message.determinism));
                post({ type: "opened", requestId: message.requestId, version: sqlite3.version.libVersion });
                return;
            }
            case "exec":
                post({
                    type: "outcome",
                    requestId: message.requestId,
                    outcome: database(message.dbId).exec(message.sql, message.options),
                });
                return;
            case "close":
                databases.get(message.dbId)?.close();
                databases.delete(message.dbId);
                post({ type: "closed", requestId: message.requestId });
                return;
        }
    } catch (error) {
        post({
            type: "failed",
            requestId: message.requestId,
            error: error instanceof Error ? error.message : String(error),
        });
    }
};
