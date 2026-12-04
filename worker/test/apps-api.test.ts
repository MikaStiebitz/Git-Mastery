import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import worker from "../src/index";
import { MAX_APP_LEVELS_PER_SYNC } from "../src/apps";
import { SQL_LEVEL_IDS } from "../src/catalogs/sql";
import type { Env } from "../src/types";

/**
 * The /v1/apps/:app routes end to end: real requests through the Worker's exported fetch handler,
 * against every migration applied to an in-memory SQLite, through a D1 stand-in whose `batch()` is a
 * transaction like D1's own.
 *
 * What matters most here is what the routes do NOT touch. One account serves Git and SQL, and Git's
 * ledger, stars and cursor feed the leaderboard and the classrooms, so every write and reset below
 * is also checked against the Git rows next to it.
 *
 * Runs on Node's built-in SQLite, which exists from Node 22; on Node 20 the suite skips itself, like
 * `classroom-api.test.ts`, whose harness this copies.
 */

interface SqliteStatement {
    all(...params: unknown[]): Record<string, unknown>[];
    run(...params: unknown[]): { changes: number | bigint; lastInsertRowid: number | bigint };
}
interface SqliteDb {
    exec(sql: string): void;
    prepare(sql: string): SqliteStatement;
}

const MIGRATIONS = [
    "0001_init.sql",
    "0002_stars_and_leaderboard.sql",
    "0003_arcade_boards.sql",
    "0004_classrooms.sql",
    "0005_class_visual_mode.sql",
    "0006_apps.sql",
];

async function openDatabase(): Promise<SqliteDb | null> {
    try {
        const sqliteSpecifier = "node:sqlite";
        const fsSpecifier = "node:fs";
        const sqlite = (await import(/* @vite-ignore */ sqliteSpecifier)) as {
            DatabaseSync: new (path: string) => SqliteDb;
        };
        const fs = (await import(/* @vite-ignore */ fsSpecifier)) as {
            readFileSync: (url: URL, enc: string) => string;
        };
        const database = new sqlite.DatabaseSync(":memory:");
        // D1 enforces foreign keys and cannot be told not to; SQLite needs asking.
        database.exec("PRAGMA foreign_keys = ON");
        for (const file of MIGRATIONS) {
            database.exec(
                fs.readFileSync(
                    new URL(`../migrations/${file}`, (import.meta as unknown as { url: string }).url),
                    "utf8",
                ),
            );
        }
        return database;
    } catch {
        return null;
    }
}

/** Statements that wrote at least one row, for the "a resend costs no writes" assertions. */
let writesRun = 0;

/** Enough of D1 for the whole Worker; see `classroom-api.test.ts` for the reasoning. */
function asD1(database: SqliteDb, refuse?: (sql: string) => Error | null): D1Database {
    const statement = (sql: string, params: unknown[] = []) => {
        const rows = () => {
            const failure = refuse?.(sql);
            if (failure) throw failure;
            const results = database.prepare(sql).all(...params);
            // `changes()` is the rows the last statement wrote; an upsert whose WHERE filtered it out
            // wrote none, and a SELECT leaves it at whatever came before, hence the test on the verb.
            if (/^\s*(INSERT|UPDATE|DELETE)/i.test(sql) && count("SELECT changes()") > 0) writesRun += 1;
            return results;
        };
        return {
            bind: (...next: unknown[]) => statement(sql, next),
            rows,
            all: async () => ({ results: rows(), success: true, meta: { rows_read: 0 } }),
            first: async () => rows()[0] ?? null,
            run: async () => ({ results: rows(), success: true, meta: {} }),
        };
    };
    return {
        prepare: (sql: string) => statement(sql),
        batch: async (statements: { rows: () => Record<string, unknown>[] }[]) => {
            database.exec("BEGIN");
            try {
                const results = statements.map(s => ({ results: s.rows(), success: true, meta: { rows_read: 0 } }));
                database.exec("COMMIT");
                return results;
            } catch (error) {
                database.exec("ROLLBACK");
                throw error;
            }
        },
    } as unknown as D1Database;
}

const sqlite = await openDatabase();

const PEPPER = "test-pepper-value-at-least-16-chars";
const PASSWORD = "correct-horse-battery";
const ORIGIN = "https://gitmastery.me";

function baseEnv(overrides: Partial<Env> = {}): Env {
    return {
        DB: asD1(sqlite!),
        PASSWORD_PEPPER: PEPPER,
        ALLOWED_ORIGINS: ORIGIN,
        SESSION_TTL_DAYS: "90",
        ...overrides,
    };
}

// Responses are checked field by field below, so their bodies are typed loosely.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Json = any;

interface Reply {
    status: number;
    body: Json;
    headers: Headers;
}

interface CallOptions {
    token?: string;
    body?: unknown;
    /** Sent as is, for bodies that are not JSON. */
    raw?: string;
    env?: Env;
    origin?: string;
}

async function call(method: string, path: string, options: CallOptions = {}): Promise<Reply> {
    const headers: Record<string, string> = { "CF-Connecting-IP": "203.0.113.9" };
    if (options.token) headers.Authorization = `Bearer ${options.token}`;
    if (options.origin) headers.Origin = options.origin;
    let body: string | undefined;
    if (method === "GET") body = undefined;
    else if (options.raw !== undefined) body = options.raw;
    else if (options.body !== undefined) {
        body = JSON.stringify(options.body);
        headers["Content-Type"] = "application/json";
    }
    const response = await worker.fetch(
        new Request(`https://api.gitmastery.test${path}`, { method, headers, body }),
        options.env ?? baseEnv(),
    );
    const text = await response.text();
    return { status: response.status, body: text ? (JSON.parse(text) as Json) : null, headers: response.headers };
}

interface Account {
    id: number;
    username: string;
    token: string;
}

async function register(username: string): Promise<Account> {
    const reply = await call("POST", "/v1/auth/register", { body: { username, password: PASSWORD } });
    expect(reply.status, JSON.stringify(reply.body)).toBe(201);
    const row = sqlite!.prepare("SELECT id FROM users WHERE username = ?1").all(username)[0];
    return { id: Number(row?.id), username, token: reply.body.token as string };
}

function count(sql: string, ...params: unknown[]): number {
    return Number(Object.values(sqlite!.prepare(sql).all(...params)[0] ?? { n: 0 })[0]);
}

function limiter(refuse: (key: string) => boolean, seen: string[] = []): RateLimit {
    return {
        limit: async ({ key }: { key: string }) => {
            seen.push(key);
            return { success: !refuse(key) };
        },
    } as unknown as RateLimit;
}

const AT = "2026-11-30T09:15:00.000Z";
const LATER = "2026-12-01T18:40:00.000Z";
const EARLIER = "2026-11-20T07:00:00.000Z";

const state = (account: Account) => call("GET", "/v1/apps/sql/state", { token: account.token });
const sync = (account: Account, body: unknown, env?: Env) =>
    call("POST", "/v1/apps/sql/sync", { token: account.token, body, env });
const reset = (account: Account) => call("POST", "/v1/apps/sql/reset", { token: account.token });

/** A Git level cleared through the Git client's own route, with two stars. */
async function playGit(account: Account): Promise<void> {
    const reply = await call("POST", "/v1/sync", {
        token: account.token,
        body: {
            events: [{ kind: "level", stage: "intro", level: 1, at: new Date().toISOString() }],
            cursor: { stage: "intro", level: 2, at: new Date().toISOString() },
            stars: { "intro/1": 2 },
        },
    });
    expect(reply.status, JSON.stringify(reply.body)).toBe(200);
}

/** Everything Git keeps for an account, to compare before and after an app route ran. */
function gitRows(account: Account): unknown {
    return {
        events: sqlite!.prepare("SELECT key, subject, score_delta FROM events WHERE user_id = ?1").all(account.id),
        stars: sqlite!.prepare("SELECT subject, stars FROM level_stars WHERE user_id = ?1").all(account.id),
        cursor: sqlite!.prepare("SELECT stage, level FROM cursor WHERE user_id = ?1").all(account.id),
        user: sqlite!.prepare("SELECT reset_count, egg_awarded_at FROM users WHERE id = ?1").all(account.id),
    };
}

describe.skipIf(sqlite === null)("other apps' progress through the Worker", () => {
    let ada: Account;
    let ben: Account;

    // Registration runs real PBKDF2, so the accounts are made once and their rows cleared per test.
    beforeAll(async () => {
        ada = await register("ada_sql");
        ben = await register("ben_sql");
    }, 30_000);

    beforeEach(() => {
        sqlite!.exec(`DELETE FROM app_progress;
                      DELETE FROM app_cursor;
                      DELETE FROM events;
                      DELETE FROM level_stars;
                      DELETE FROM classes;
                      UPDATE cursor SET stage = 'intro', level = 1, updated_at = unixepoch();`);
        writesRun = 0;
    });

    describe("the schema", () => {
        it("adds the two tables and the classes column without touching existing rows", () => {
            expect(count("SELECT COUNT(*) FROM pragma_table_info('app_progress')")).toBe(5);
            expect(count("SELECT COUNT(*) FROM pragma_table_info('app_cursor')")).toBe(4);
            const column = sqlite!
                .prepare("SELECT dflt_value, \"notnull\" FROM pragma_table_info('classes') WHERE name = 'app'")
                .all()[0];
            expect(column).toEqual({ dflt_value: "'git'", notnull: 1 });
        });

        it("puts every class made by today's Worker in Git", async () => {
            sqlite!.prepare("UPDATE users SET role = 'teacher' WHERE id = ?1").run(ben.id);
            try {
                const reply = await call("POST", "/v1/classes", {
                    token: ben.token,
                    body: { name: "Git 7b", levels: ["intro/1"] },
                });
                expect(reply.status, JSON.stringify(reply.body)).toBe(201);
                expect(reply.body.class).not.toHaveProperty("app");
                expect(sqlite!.prepare("SELECT app FROM classes").all()).toEqual([{ app: "git" }]);
            } finally {
                sqlite!.prepare("UPDATE users SET role = 'student' WHERE id = ?1").run(ben.id);
            }
        });

        it("refuses a star count outside one to three even if the Worker were to send one", () => {
            expect(() =>
                sqlite!
                    .prepare(
                        "INSERT INTO app_progress (user_id, app, level_id, stars, completed_at) VALUES (?1, 'sql', 'where', 4, 0)",
                    )
                    .run(ada.id),
            ).toThrow(/CHECK/);
        });
    });

    describe("reading the state", () => {
        it("starts empty for an account that never played", async () => {
            const reply = await state(ada);
            expect(reply.status).toBe(200);
            expect(reply.body).toEqual({ app: "sql", levels: {}, cursor: null });
        });

        it("answers with what was synced, times in ISO 8601", async () => {
            await sync(ada, { levels: [{ id: "select-all", stars: 2, at: AT }], cursor: "pick-columns" });
            const reply = await state(ada);
            expect(reply.body).toEqual({
                app: "sql",
                levels: { "select-all": { stars: 2, at: AT } },
                cursor: "pick-columns",
            });
        });

        it("shows each account only its own progress", async () => {
            await sync(ada, { levels: [{ id: "where", stars: 3, at: AT }] });
            expect((await state(ben)).body.levels).toEqual({});
        });
    });

    describe("syncing", () => {
        it("stores catalog levels and the cursor, and answers with the state and no rejections", async () => {
            const reply = await sync(ada, {
                levels: [
                    { id: "select-all", stars: 3, at: AT },
                    { id: "pick-columns", stars: 1, at: LATER },
                ],
                cursor: "calculate",
            });
            expect(reply.status).toBe(200);
            expect(reply.body).toEqual({
                app: "sql",
                levels: {
                    "select-all": { stars: 3, at: AT },
                    "pick-columns": { stars: 1, at: LATER },
                },
                cursor: "calculate",
                rejected: [],
            });
            expect(count("SELECT COUNT(*) FROM app_progress WHERE user_id = ?1 AND app = 'sql'", ada.id)).toBe(2);
        });

        it("raises stars and never lowers them", async () => {
            await sync(ada, { levels: [{ id: "where", stars: 2, at: AT }] });

            const lower = await sync(ada, { levels: [{ id: "where", stars: 1, at: AT }] });
            expect(lower.body.levels.where).toEqual({ stars: 2, at: AT });

            const higher = await sync(ada, { levels: [{ id: "where", stars: 3, at: LATER }] });
            expect(higher.body.levels.where).toEqual({ stars: 3, at: AT });

            const again = await sync(ada, { levels: [{ id: "where", stars: 2, at: LATER }] });
            expect(again.body.levels.where).toEqual({ stars: 3, at: AT });
        });

        it("keeps the first completion time, taking an earlier one another device reports", async () => {
            await sync(ada, { levels: [{ id: "compare", stars: 1, at: AT }] });

            const later = await sync(ada, { levels: [{ id: "compare", stars: 3, at: LATER }] });
            expect(later.body.levels.compare).toEqual({ stars: 3, at: AT });

            // A second device that cleared it first, and syncs only now.
            const earlier = await sync(ada, { levels: [{ id: "compare", stars: 1, at: EARLIER }] });
            expect(earlier.body.levels.compare).toEqual({ stars: 3, at: EARLIER });
        });

        it("writes nothing when nothing improved, so resending costs reads only", async () => {
            const body = {
                levels: [
                    { id: "in", stars: 2, at: AT },
                    { id: "like", stars: 3, at: AT },
                ],
                cursor: "like",
            };
            await sync(ada, body);
            expect(writesRun).toBe(3);

            writesRun = 0;
            const resent = await sync(ada, body);
            expect(resent.status).toBe(200);
            expect(writesRun).toBe(0);

            await sync(ada, { levels: [{ id: "in", stars: 1, at: LATER }], cursor: null });
            expect(writesRun).toBe(0);
        });

        it("answers ids outside the catalog in rejected, stores none of them, and stores the rest", async () => {
            const reply = await sync(ada, {
                levels: [
                    { id: "window-functions", stars: 3, at: AT },
                    { id: "distinct", stars: 2, at: AT },
                    { id: "intro", stars: 3, at: AT },
                    { id: "window-functions", stars: 1, at: AT },
                ],
            });
            expect(reply.status).toBe(200);
            expect(reply.body.rejected).toEqual(["window-functions", "intro"]);
            expect(Object.keys(reply.body.levels)).toEqual(["distinct"]);
            expect(count("SELECT COUNT(*) FROM app_progress")).toBe(1);
        });

        it("leaves the cursor alone when it is absent, null or outside the catalog", async () => {
            await sync(ada, { levels: [], cursor: "order-by" });
            for (const body of [{ levels: [] }, { levels: [], cursor: null }, { levels: [], cursor: "pivot" }]) {
                const reply = await sync(ada, body);
                expect(reply.status, JSON.stringify(body)).toBe(200);
                expect(reply.body.cursor, JSON.stringify(body)).toBe("order-by");
            }
            expect((await sync(ada, { levels: [], cursor: "limit" })).body.cursor).toBe("limit");
        });

        it("takes a full catalog in one request", async () => {
            const levels = SQL_LEVEL_IDS.map(id => ({ id, stars: 3, at: AT }));
            const reply = await sync(ada, { levels });
            expect(reply.status).toBe(200);
            expect(Object.keys(reply.body.levels)).toHaveLength(SQL_LEVEL_IDS.length);
        });

        it("refuses a malformed body with 400 and stores nothing of it", async () => {
            const bodies: unknown[] = [
                {},
                { levels: {} },
                { levels: [{ id: "where", stars: 4, at: AT }] },
                { levels: [{ id: "where", stars: 3 }] },
                { levels: [{ id: "Where", stars: 3, at: AT }] },
                {
                    levels: [
                        { id: "where", stars: 3, at: AT },
                        { id: "in", stars: 3, at: "soon" },
                    ],
                },
                { levels: [], cursor: 7 },
                { levels: Array(MAX_APP_LEVELS_PER_SYNC + 1).fill({ id: "where", stars: 1, at: AT }) },
            ];
            for (const body of bodies) {
                const reply = await sync(ada, body);
                expect(reply.status, JSON.stringify(body).slice(0, 80)).toBe(400);
                expect(reply.body).toEqual({ error: "malformed" });
            }
            const notJson = await call("POST", "/v1/apps/sql/sync", { token: ada.token, raw: "{levels:" });
            expect(notJson.status).toBe(400);
            expect(notJson.body).toEqual({ error: "malformed" });
            expect(count("SELECT COUNT(*) FROM app_progress")).toBe(0);
        });

        it("refuses an oversized body before parsing it", async () => {
            const reply = await call("POST", "/v1/apps/sql/sync", {
                token: ada.token,
                raw: JSON.stringify({ levels: [], padding: "x".repeat(20_000) }),
            });
            expect(reply.status).toBe(413);
            expect(reply.body).toEqual({ error: "payload_too_large" });
        });

        it("never reaches Git's ledger, stars, cursor or Git state", async () => {
            await playGit(ada);
            const before = gitRows(ada);
            const gitState = (await call("GET", "/v1/state", { token: ada.token })).body.state;

            await sync(ada, { levels: SQL_LEVEL_IDS.map(id => ({ id, stars: 3, at: AT })), cursor: "update" });

            expect(gitRows(ada)).toEqual(before);
            const after = (await call("GET", "/v1/state", { token: ada.token })).body.state;
            expect({ ...after, serverTime: null }).toEqual({ ...gitState, serverTime: null });
            expect(after.completedLevels).toEqual({ intro: [1] });
        });
    });

    describe("resetting", () => {
        it("forgets this app's progress and cursor and answers with the empty state", async () => {
            await sync(ada, { levels: [{ id: "insert", stars: 3, at: AT }], cursor: "update" });
            const reply = await reset(ada);
            expect(reply.status).toBe(200);
            expect(reply.body).toEqual({ app: "sql", levels: {}, cursor: null });
            expect((await state(ada)).body).toEqual({ app: "sql", levels: {}, cursor: null });
        });

        it("leaves Git, other accounts and other apps alone", async () => {
            await playGit(ada);
            await sync(ada, { levels: [{ id: "insert", stars: 3, at: AT }], cursor: "update" });
            await sync(ben, { levels: [{ id: "insert", stars: 2, at: AT }], cursor: "delete" });
            // A row of an app this Worker does not know yet, as a later release would write it.
            sqlite!
                .prepare(
                    "INSERT INTO app_progress (user_id, app, level_id, stars, completed_at) VALUES (?1, 'py', 'loops', 2, 1)",
                )
                .run(ada.id);
            const before = gitRows(ada);

            await reset(ada);

            expect(gitRows(ada)).toEqual(before);
            expect((await call("GET", "/v1/state", { token: ada.token })).body.state.completedLevels).toEqual({
                intro: [1],
            });
            expect((await state(ben)).body).toEqual({
                app: "sql",
                levels: { insert: { stars: 2, at: AT } },
                cursor: "delete",
            });
            expect(count("SELECT COUNT(*) FROM app_progress WHERE user_id = ?1 AND app = 'py'", ada.id)).toBe(1);
        });

        it("is not what Git's own reset does: restarting Git keeps the SQL course", async () => {
            await playGit(ada);
            await sync(ada, { levels: [{ id: "delete", stars: 3, at: AT }], cursor: "create-table" });

            const gitReset = await call("POST", "/v1/account/reset", { token: ada.token });
            expect(gitReset.status).toBe(200);
            expect(gitReset.body.state.completedLevels).toEqual({});

            expect((await state(ada)).body).toEqual({
                app: "sql",
                levels: { delete: { stars: 3, at: AT } },
                cursor: "create-table",
            });
        });
    });

    describe("which apps exist", () => {
        it("answers Git and unknown apps with unknown_app, on every route", async () => {
            for (const app of ["git", "python", "SQL", "__proto__", "constructor", "%73ql"]) {
                for (const [method, action] of [
                    ["GET", "state"],
                    ["POST", "sync"],
                    ["POST", "reset"],
                ] as const) {
                    const reply = await call(method, `/v1/apps/${app}/${action}`, {
                        token: ada.token,
                        body: { levels: [{ id: "intro", stars: 3, at: AT }] },
                    });
                    expect(reply.status, `${method} ${app}/${action}`).toBe(404);
                    expect(reply.body).toEqual({ error: "unknown_app" });
                }
            }
            expect(count("SELECT COUNT(*) FROM app_progress")).toBe(0);
        });

        it("answers other paths and methods under /v1/apps as not found", async () => {
            for (const [method, path] of [
                ["POST", "/v1/apps/sql/state"],
                ["GET", "/v1/apps/sql/sync"],
                ["GET", "/v1/apps/sql/reset"],
                ["DELETE", "/v1/apps/sql/state"],
                ["GET", "/v1/apps/sql/levels"],
                ["GET", "/v1/apps/sql"],
                ["GET", "/v1/apps/sql/state/extra"],
            ] as const) {
                const reply = await call(method, path, { token: ada.token });
                expect(reply.status, `${method} ${path}`).toBe(404);
                expect(reply.body).toEqual({ error: "not_found" });
            }
        });

        it("accepts a trailing slash like every other route", async () => {
            expect((await call("GET", "/v1/apps/sql/state/", { token: ada.token })).status).toBe(200);
        });
    });

    describe("authentication, limits and errors", () => {
        it("needs a valid session on every route", async () => {
            for (const [method, path] of [
                ["GET", "/v1/apps/sql/state"],
                ["POST", "/v1/apps/sql/sync"],
                ["POST", "/v1/apps/sql/reset"],
            ] as const) {
                for (const token of [undefined, "not-a-real-token"]) {
                    const reply = await call(method, path, { token, body: { levels: [] } });
                    expect(reply.status, `${method} ${path} ${token}`).toBe(401);
                    expect(reply.body).toEqual({ error: "unauthorized" });
                }
            }
        });

        it("stops working the moment the session is signed out", async () => {
            const login = await call("POST", "/v1/auth/login", { body: { username: "ada_sql", password: PASSWORD } });
            const token = login.body.token as string;
            expect((await call("GET", "/v1/apps/sql/state", { token })).status).toBe(200);
            await call("POST", "/v1/auth/logout", { token });
            expect((await call("GET", "/v1/apps/sql/state", { token })).status).toBe(401);
        });

        it("spends the account's sync budget, on every route", async () => {
            const seen: string[] = [];
            const env = baseEnv({ RL_SYNC_USER: limiter(() => true, seen) });
            for (const [method, path] of [
                ["GET", "/v1/apps/sql/state"],
                ["POST", "/v1/apps/sql/sync"],
                ["POST", "/v1/apps/sql/reset"],
            ] as const) {
                const reply = await call(method, path, { token: ada.token, body: { levels: [] }, env });
                expect(reply.status, path).toBe(429);
                expect(reply.body).toEqual({ error: "rate_limited" });
                expect(reply.headers.get("Retry-After")).toBe("10");
            }
            expect(seen).toEqual([`sync:${ada.id}`, `sync:${ada.id}`, `sync:${ada.id}`]);
        });

        it("says saving is paused when D1's daily quota is spent", async () => {
            const env = baseEnv({
                DB: asD1(sqlite!, sql =>
                    sql.includes("INSERT INTO app_progress")
                        ? new Error("Exceeded the daily free tier row write limit")
                        : null,
                ),
            });
            const reply = await sync(ada, { levels: [{ id: "where", stars: 3, at: AT }] }, env);
            expect(reply.status).toBe(503);
            expect(reply.body).toEqual({ error: "storage_quota_exhausted" });
            expect(reply.headers.get("Retry-After")).toBe("3600");
        });

        it("carries CORS headers for an allowed site, errors included", async () => {
            const ok = await call("GET", "/v1/apps/sql/state", { token: ada.token, origin: ORIGIN });
            expect(ok.headers.get("Access-Control-Allow-Origin")).toBe(ORIGIN);
            const unknown = await call("GET", "/v1/apps/git/state", { token: ada.token, origin: ORIGIN });
            expect(unknown.headers.get("Access-Control-Allow-Origin")).toBe(ORIGIN);
            const foreign = await call("GET", "/v1/apps/sql/state", {
                token: ada.token,
                origin: "https://evil.example",
            });
            expect(foreign.headers.get("Access-Control-Allow-Origin")).toBeNull();
        });
    });

    describe("the shared account", () => {
        it("signs in once for both apps: the login answer still carries Git's state", async () => {
            await playGit(ada);
            await sync(ada, { levels: [{ id: "where", stars: 3, at: AT }] });
            const login = await call("POST", "/v1/auth/login", { body: { username: "ada_sql", password: PASSWORD } });
            expect(login.status).toBe(200);
            expect(login.body.state.completedLevels).toEqual({ intro: [1] });
            expect(login.body).not.toHaveProperty("levels");
            const sqlState = await call("GET", "/v1/apps/sql/state", { token: login.body.token });
            expect(sqlState.body.levels).toEqual({ where: { stars: 3, at: AT } });
        });

        it("deletes every app's progress with the account", async () => {
            const doomed = await register("doomed_sql");
            await playGit(doomed);
            await sync(doomed, { levels: [{ id: "where", stars: 3, at: AT }], cursor: "compare" });
            await sync(ada, { levels: [{ id: "where", stars: 2, at: AT }] });
            expect(count("SELECT COUNT(*) FROM app_progress WHERE user_id = ?1", doomed.id)).toBe(1);

            const reply = await call("DELETE", "/v1/account", { token: doomed.token, body: { password: PASSWORD } });
            expect(reply.status).toBe(204);

            expect(count("SELECT COUNT(*) FROM app_progress WHERE user_id = ?1", doomed.id)).toBe(0);
            expect(count("SELECT COUNT(*) FROM app_cursor WHERE user_id = ?1", doomed.id)).toBe(0);
            expect(count("SELECT COUNT(*) FROM events WHERE user_id = ?1", doomed.id)).toBe(0);
            expect(count("SELECT COUNT(*) FROM app_progress WHERE user_id = ?1", ada.id)).toBe(1);
        });
    });
});
