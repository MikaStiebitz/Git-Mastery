/**
 * @mastery/sql-engine: real SQLite in the browser for SQL Mastery.
 *
 * Browser code uses SqlWorkerEngine (SQLite in a Web Worker); Node code (tests, build checks)
 * imports `@mastery/sql-engine/node`. Both run the same SqlSandboxDatabase, so a level that passes
 * its solution check in CI behaves the same for a learner.
 */
export * from "./types";
export * from "./lexer";
export * from "./compare";
export * from "./grade";
export { SqlWorkerEngine, RESTARTED_MESSAGE, type SqlWorkerEngineOptions } from "./client";
export { DEFAULT_DETERMINISM, INTERRUPTED_MESSAGE, type DeterminismOptions, type ExecOptions } from "./sandbox";
