/**
 * Shapes shared by the SQL driver, the grader and the UI.
 *
 * A cell keeps SQLite's storage class next to its value, because a learner who writes `SELECT 3.0`
 * sees `3.0` in the sqlite3 shell and expects to see it here too, while JavaScript would print `3`.
 */

/** A cell as it leaves the engine. Integers beyond 2^53 stay `bigint` so they are never rounded. */
export type SqlValue = number | bigint | string | Uint8Array | null;

/** SQLite's storage class of one cell. */
export type SqlType = "integer" | "real" | "text" | "blob" | "null";

/** The rows one statement returned. Statements without result columns produce none. */
export interface ResultSet {
    columns: string[];
    rows: SqlValue[][];
    types: SqlType[][];
    /** SQLite's own rendering of each cell: REAL `3.0` stays "3.0", NULL is "NULL", a blob `X'0AFF'`. */
    display: string[][];
    /** The statement returned more rows than were kept. */
    truncated: boolean;
}

/** What happened to one script the learner (or the grader) ran. */
export type ExecOutcome =
    | {
          ok: true;
          /** One entry per statement that returned columns, in order. */
          results: ResultSet[];
          /** Rows inserted, updated or deleted by the script, as SQLite's total_changes() saw it. */
          changes: number;
          ms: number;
      }
    | {
          ok: false;
          /** SQLite's own message, e.g. `no such table: kunden`. */
          error: string;
          /** The script ran past the time limit and the engine was restarted. */
          timedOut?: boolean;
          ms: number;
      };

/**
 * One isolated database. The browser keeps these in a Web Worker; tests run them in Node. Both sides
 * implement the same interface so the grader does not care where SQL runs.
 */
export interface SqlSandbox {
    exec(sql: string): Promise<ExecOutcome>;
    close(): Promise<void>;
}

/** Makes a fresh database from a seed script (CREATE TABLE and INSERT statements). */
export type SandboxFactory = (seed: string) => Promise<SqlSandbox>;
