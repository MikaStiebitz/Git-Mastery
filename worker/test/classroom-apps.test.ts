import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import worker from "../src/index";
import { APP_CLASS_COMPLETIONS_SQL, APP_CLASS_MEMBERS_SQL } from "../src/db";
import { SQL_LEVEL_IDS } from "../src/catalogs/sql";
import type { Env } from "../src/types";

/**
 * Classes of the other Mastery apps (SQL first), end to end, with the harness of
 * `classroom-api.test.ts`: real requests through the Worker's fetch handler, every migration applied
 * to an in-memory SQLite, and a D1 stand-in whose `batch()` is a transaction.
 *
 * Every class belongs to one app. The class routes take it from `?app=`, absent meaning Git, so
 * besides what an SQL class does, what matters here is what it does not do: show up in Git's
 * screens, read Git's progress, or be reached through a Git route, and the other way round.
 *
 * Runs on Node's built-in SQLite, which exists from Node 22; on Node 20 the suite skips itself.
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

async function openDatabase(files: string[] = MIGRATIONS): Promise<SqliteDb | null> {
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
        for (const file of files) {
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

/** How many statements the Worker has run, for the "no query per member" assertion. */
let statementsRun = 0;

/**
 * Enough of D1 for the whole Worker.
 *
 * Every call runs the statement to completion with `all()`, as D1 does even for `first()`. `batch()`
 * is synchronous inside BEGIN/COMMIT, so nothing can interleave with it and a failing statement
 * rolls back the ones before it, which is the property `createUser` and `commitBatch` rely on.
 * Values D1 would refuse to bind (undefined) throw here too.
 */
function asD1(database: SqliteDb, refuse?: (sql: string) => Error | null): D1Database {
    const statement = (sql: string, params: unknown[] = []) => {
        const rows = () => {
            const failure = refuse?.(sql);
            if (failure) throw failure;
            statementsRun += 1;
            return database.prepare(sql).all(...params);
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
    ip?: string;
    origin?: string;
}

async function call(method: string, path: string, options: CallOptions = {}): Promise<Reply> {
    const headers: Record<string, string> = { "CF-Connecting-IP": options.ip ?? "203.0.113.7" };
    if (options.token) headers.Authorization = `Bearer ${options.token}`;
    if (options.origin) headers.Origin = options.origin;
    // A GET cannot carry a body; the routes that are GETs never read one.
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
    /** The registration response, for the assertions about it. */
    registered: Json;
}

async function register(username: string, role?: unknown): Promise<Account> {
    const body: Record<string, unknown> = { username, password: PASSWORD };
    if (role !== undefined) body.role = role;
    const reply = await call("POST", "/v1/auth/register", { body });
    expect(reply.status, JSON.stringify(reply.body)).toBe(201);
    return { id: userId(username), username, token: reply.body.token as string, registered: reply.body };
}

function userId(username: string): number {
    const row = sqlite!.prepare("SELECT id FROM users WHERE username = ?1").all(username)[0];
    return Number(row?.id);
}

function count(sql: string, ...params: unknown[]): number {
    return Number(Object.values(sqlite!.prepare(sql).all(...params)[0] ?? { n: 0 })[0]);
}

const SQL = "?app=sql";
const GIT_LEVELS = ["intro/1", "intro/2"];
const T1 = "2026-03-02T09:00:00.000Z";
const T2 = "2026-03-03T10:30:00.000Z";

describe.skipIf(sqlite === null)("classes of other apps", () => {
    let teacher: Account;
    let otherTeacher: Account;
    let anna: Account;
    let bob: Account;
    const roles = new Map<number, "student" | "teacher">();

    beforeAll(async () => {
        teacher = await register("Frau_Lehmann", "teacher");
        otherTeacher = await register("Herr_Okafor", "teacher");
        anna = await register("anna", "student");
        bob = await register("Bob", "student");
        for (const account of [teacher, otherTeacher]) roles.set(account.id, "teacher");
        for (const account of [anna, bob]) roles.set(account.id, "student");
    }, 30_000);

    beforeEach(() => {
        const database = sqlite!;
        database.exec(`DELETE FROM classes;
                       DELETE FROM events;
                       DELETE FROM level_stars;
                       DELETE FROM app_progress;
                       DELETE FROM app_cursor;
                       DELETE FROM users WHERE password_hash = 'x';
                       UPDATE cursor SET stage = 'intro', level = 1, updated_at = unixepoch();`);
        for (const [id, role] of roles) database.prepare("UPDATE users SET role = ?2 WHERE id = ?1").run(id, role);
    });

    async function newClass(app: "sql" | "git", owner: Account = teacher, input: Record<string, unknown> = {}) {
        const reply = await call("POST", app === "sql" ? `/v1/classes${SQL}` : "/v1/classes", {
            token: owner.token,
            body: app === "sql" ? { name: "SQL 9a", ...input } : { name: "Git 7b", levels: GIT_LEVELS, ...input },
        });
        expect(reply.status, JSON.stringify(reply.body)).toBe(201);
        return reply.body.class as Json;
    }

    const join = (account: Account, code: string, query = SQL) =>
        call("POST", `/v1/classes/join${query}`, { token: account.token, body: { code } });

    const view = (account: Account, id: number, query = SQL) =>
        call("GET", `/v1/classes/${id}${query}`, { token: account.token });

    const syncSql = (account: Account, body: Record<string, unknown>) =>
        call("POST", "/v1/apps/sql/sync", { token: account.token, body });

    const memberships = () => count("SELECT COUNT(*) FROM class_members");

    // ── Creating ─────────────────────────────────────────────────────────────

    describe("creating an SQL class", () => {
        it("stores the class under app 'sql' and answers with the app and the whole SQL catalog", async () => {
            const created = await newClass("sql", teacher, { note: "Kapitel 1 bis Freitag" });
            expect(created).toMatchObject({
                app: "sql",
                name: "SQL 9a",
                note: "Kapitel 1 bis Freitag",
                joinOpen: true,
                members: [],
                levels: [...SQL_LEVEL_IDS],
            });
            expect(created.code).toMatch(/^[A-Z2-9]{8}$/);
            expect(sqlite!.prepare("SELECT app, levels FROM classes WHERE id = ?1").all(created.id)[0]).toEqual({
                app: "sql",
                levels: "[]",
            });
        });

        it("takes a list of SQL levels, checked against the SQL catalog and not Git's", async () => {
            const picked = await newClass("sql", teacher, { levels: ["where", "select-all", "where"] });
            expect(picked.levels).toEqual(["where", "select-all"]);

            for (const levels of [["intro/1"], ["no-such-level"]]) {
                const reply = await call("POST", `/v1/classes${SQL}`, {
                    token: teacher.token,
                    body: { name: "SQL", levels },
                });
                expect(reply.status, JSON.stringify(levels)).toBe(400);
                expect(reply.body).toEqual({ error: "unknown_level" });
            }
            // And a Git class still refuses SQL ids.
            const git = await call("POST", "/v1/classes", {
                token: teacher.token,
                body: { name: "Git", levels: ["select-all"] },
            });
            expect(git.body).toEqual({ error: "unknown_level" });
        });

        it("is only for teachers, as in Git", async () => {
            const reply = await call("POST", `/v1/classes${SQL}`, { token: anna.token, body: { name: "Mine" } });
            expect(reply.status).toBe(403);
            expect(reply.body).toEqual({ error: "not_teacher" });
        });

        it("answers an app the Worker does not know with unknown_app, on every class route", async () => {
            const git = await newClass("git");
            const routes: [string, string, unknown?][] = [
                ["GET", "/v1/classes?app=chess"],
                ["POST", "/v1/classes?app=chess", { name: "x" }],
                ["POST", "/v1/classes/join?app=chess", { code: git.code }],
                ["GET", `/v1/classes/${git.id}?app=chess`],
                ["POST", `/v1/classes/${git.id}?app=chess`, { name: "y" }],
                ["DELETE", `/v1/classes/${git.id}?app=chess`],
                ["POST", `/v1/classes/${git.id}/code?app=chess`],
                ["POST", `/v1/classes/${git.id}/leave?app=chess`],
                ["POST", `/v1/classes/${git.id}/remove?app=chess`, { username: "anna" }],
                ["GET", `/v1/classes/preview?code=${git.code}&app=chess`],
                ["GET", "/v1/classes?app=__proto__"],
            ];
            for (const [method, path, body] of routes) {
                const reply = await call(method, path, { token: teacher.token, body });
                expect(reply.status, `${method} ${path}`).toBe(404);
                expect(reply.body, `${method} ${path}`).toEqual({ error: "unknown_app" });
            }
            expect(count("SELECT COUNT(*) FROM classes")).toBe(1);
            expect(count("SELECT name = 'Git 7b' FROM classes")).toBe(1);
        });

        it("treats ?app=git exactly like no app at all", async () => {
            const git = await newClass("git");
            const plain = await call("GET", `/v1/classes/${git.id}`, { token: teacher.token });
            const named = await call("GET", `/v1/classes/${git.id}?app=git`, { token: teacher.token });
            expect(named.status).toBe(200);
            expect(named.body).toEqual(plain.body);
        });
    });

    // ── Keeping the apps apart ───────────────────────────────────────────────

    describe("keeping Git and SQL classes apart", () => {
        it("lists each app's classes only in that app, and answers Git's list without any app field", async () => {
            const git = await newClass("git");
            const sql = await newClass("sql");

            const gitList = await call("GET", "/v1/classes", { token: teacher.token });
            expect(gitList.body.teaching.map((c: Json) => c.id)).toEqual([git.id]);
            expect(gitList.body.teaching[0]).not.toHaveProperty("app");
            expect(Object.keys(gitList.body.teaching[0]).sort()).toEqual(
                ["code", "createdAt", "dueAt", "id", "joinOpen", "levelCount", "memberCount", "name"].sort(),
            );

            expect(Object.keys(gitList.body).sort()).toEqual(["joined", "role", "teaching"]);

            // The SQL list names its app, which is how the client tells this Worker from an older one.
            const sqlList = await call("GET", `/v1/classes${SQL}`, { token: teacher.token });
            expect(sqlList.body).toMatchObject({ role: "teacher", app: "sql", joined: [] });
            expect(sqlList.body.teaching).toEqual([
                expect.objectContaining({ id: sql.id, app: "sql", levelCount: SQL_LEVEL_IDS.length, memberCount: 0 }),
            ]);
        });

        it("answers a Git class exactly as before classes had an app", async () => {
            const git = await newClass("git");
            expect(git).not.toHaveProperty("app");
            await join(anna, git.code, "");
            const asTeacher = await view(teacher, git.id, "");
            expect(asTeacher.body.class).not.toHaveProperty("app");
            const asStudent = await view(anna, git.id, "");
            expect(asStudent.body).toMatchObject({ view: "student" });
            expect(asStudent.body.class).not.toHaveProperty("app");
            const preview = await call("GET", `/v1/classes/preview?code=${git.code}`);
            expect(preview.body).toEqual({ name: "Git 7b", teacher: "Frau_Lehmann", levelCount: 2, joinOpen: true });
        });

        it("does not reach a class of one app through the other app's routes", async () => {
            const git = await newClass("git");
            const sql = await newClass("sql");
            await join(anna, git.code, "");
            await join(bob, sql.code);

            const crossings: [Account, string, string, unknown?][] = [
                [teacher, "GET", `/v1/classes/${git.id}${SQL}`],
                [teacher, "GET", `/v1/classes/${sql.id}`],
                [teacher, "POST", `/v1/classes/${git.id}${SQL}`, { name: "Renamed" }],
                [teacher, "POST", `/v1/classes/${sql.id}`, { name: "Renamed" }],
                [teacher, "POST", `/v1/classes/${git.id}/code${SQL}`],
                [teacher, "POST", `/v1/classes/${sql.id}/code`],
                [teacher, "POST", `/v1/classes/${git.id}/remove${SQL}`, { username: "anna" }],
                [teacher, "POST", `/v1/classes/${sql.id}/remove`, { username: "Bob" }],
                [teacher, "DELETE", `/v1/classes/${git.id}${SQL}`],
                [teacher, "DELETE", `/v1/classes/${sql.id}`],
                [anna, "GET", `/v1/classes/${git.id}${SQL}`],
                [anna, "POST", `/v1/classes/${git.id}/leave${SQL}`],
                [bob, "GET", `/v1/classes/${sql.id}`],
                [bob, "POST", `/v1/classes/${sql.id}/leave`],
            ];
            for (const [account, method, path, body] of crossings) {
                const reply = await call(method, path, { token: account.token, body });
                expect(reply.status, `${account.username} ${method} ${path}`).toBe(404);
                expect(reply.body).toEqual({ error: "class_not_found" });
            }

            // Nothing moved: both classes, their names, codes and members are as they were.
            const rows = sqlite!.prepare("SELECT id, name, code FROM classes ORDER BY id").all();
            expect(rows).toEqual([
                { id: git.id, name: "Git 7b", code: git.code },
                { id: sql.id, name: "SQL 9a", code: sql.code },
            ]);
            expect(memberships()).toBe(2);
        });

        it("shows a student only the classes of the app they are in", async () => {
            const git = await newClass("git");
            const sql = await newClass("sql");
            await join(anna, git.code, "");
            await join(anna, sql.code);

            const inSql = await call("GET", `/v1/classes${SQL}`, { token: anna.token });
            expect(inSql.body.joined.map((c: Json) => c.id)).toEqual([sql.id]);
            expect(inSql.body.joined[0]).toMatchObject({ app: "sql", teacher: "Frau_Lehmann" });
            const inGit = await call("GET", "/v1/classes", { token: anna.token });
            expect(inGit.body.joined.map((c: Json) => c.id)).toEqual([git.id]);
        });
    });

    // ── Previews and joining ─────────────────────────────────────────────────

    describe("previewing and joining an SQL class", () => {
        it("previews an SQL code from SQL Mastery, with the app and the size of the catalog", async () => {
            const sql = await newClass("sql");
            const reply = await call("GET", `/v1/classes/preview?code=${sql.code.toLowerCase()}&app=sql`);
            expect(reply.status).toBe(200);
            expect(reply.body).toEqual({
                name: "SQL 9a",
                teacher: "Frau_Lehmann",
                levelCount: SQL_LEVEL_IDS.length,
                joinOpen: true,
                app: "sql",
            });
        });

        it("says which app a code belongs to when it is previewed from the other app", async () => {
            const git = await newClass("git");
            const sql = await newClass("sql");
            const fromSql = await call("GET", `/v1/classes/preview?code=${git.code}&app=sql`);
            expect(fromSql.status).toBe(409);
            expect(fromSql.body).toEqual({ error: "wrong_app", app: "git" });
            const fromGit = await call("GET", `/v1/classes/preview?code=${sql.code}`);
            expect(fromGit.status).toBe(409);
            expect(fromGit.body).toEqual({ error: "wrong_app", app: "sql" });
        });

        it("lets a student join with the code and answers with the student's view", async () => {
            const sql = await newClass("sql", teacher, { note: "Viel Spaß" });
            const reply = await join(anna, sql.code.slice(0, 4) + "-" + sql.code.slice(4));
            expect(reply.status).toBe(200);
            expect(reply.body.class).toMatchObject({
                id: sql.id,
                app: "sql",
                name: "SQL 9a",
                teacher: "Frau_Lehmann",
                note: "Viel Spaß",
                levels: [...SQL_LEVEL_IDS],
            });
            expect(reply.body.class).not.toHaveProperty("code");
            expect((await view(anna, sql.id)).body).toMatchObject({ view: "student", class: { id: sql.id } });
        });

        it("refuses a code of the other app with wrong_app, naming it, and joins nothing", async () => {
            const git = await newClass("git");
            const sql = await newClass("sql");

            const gitFromSql = await join(anna, git.code);
            expect(gitFromSql.status).toBe(409);
            expect(gitFromSql.body).toEqual({ error: "wrong_app", app: "git" });

            const sqlFromGit = await join(anna, sql.code, "");
            expect(sqlFromGit.status).toBe(409);
            expect(sqlFromGit.body).toEqual({ error: "wrong_app", app: "sql" });

            expect(memberships()).toBe(0);
        });

        it("says wrong_app even to a member of the class, so the app is never in doubt", async () => {
            const git = await newClass("git");
            await join(anna, git.code, "");
            expect((await join(anna, git.code)).body).toEqual({ error: "wrong_app", app: "git" });
            expect(memberships()).toBe(1);
        });

        it("keeps the other rules: only students join, and a closed class stays closed", async () => {
            const sql = await newClass("sql", teacher, { joinOpen: false });
            expect((await join(otherTeacher, sql.code)).body).toEqual({ error: "not_student" });
            const closed = await join(anna, sql.code);
            expect(closed.status).toBe(403);
            expect(closed.body).toEqual({ error: "class_closed" });
        });
    });

    // ── The teacher's view of an SQL class ───────────────────────────────────

    describe("the progress a teacher sees in an SQL class", () => {
        it("is each student's SQL progress: stars, completed levels, current level and last activity", async () => {
            const sql = await newClass("sql");
            const synced = await syncSql(anna, {
                levels: [
                    { id: "select-all", stars: 3, at: T1 },
                    { id: "where", stars: 2, at: T2 },
                    { id: "group-by", stars: 1, at: T1 },
                ],
                cursor: "compare",
            });
            expect(synced.status).toBe(200);
            await join(anna, sql.code);
            await join(bob, sql.code);

            const { body } = await view(teacher, sql.id);
            expect(body.view).toBe("teacher");
            const [annaRow, bobRow] = body.class.members;
            expect(annaRow).toEqual({
                username: "anna",
                joinedAt: expect.any(String),
                lastActiveAt: T2,
                current: "compare",
                completed: {
                    "select-all": { at: T1, stars: 3 },
                    where: { at: T2, stars: 2 },
                    "group-by": { at: T1, stars: 1 },
                },
            });
            expect(bobRow).toEqual({
                username: "Bob",
                joinedAt: expect.any(String),
                lastActiveAt: null,
                current: null,
                completed: {},
            });
        });

        it("follows the student after joining, and stars only rise", async () => {
            const sql = await newClass("sql");
            await join(bob, sql.code);
            await syncSql(bob, { levels: [{ id: "distinct", stars: 1, at: T1 }], cursor: "where" });
            await syncSql(bob, { levels: [{ id: "distinct", stars: 3, at: T2 }] });
            await syncSql(bob, { levels: [{ id: "distinct", stars: 2, at: T2 }] });
            const row = (await view(teacher, sql.id)).body.class.members[0];
            expect(row.completed).toEqual({ distinct: { at: T1, stars: 3 } });
            expect(row.current).toBe("where");
        });

        it("only counts the class's own levels when the teacher picked some", async () => {
            const sql = await newClass("sql", teacher, { levels: ["select-all", "where"] });
            await syncSql(anna, {
                levels: [
                    { id: "select-all", stars: 2, at: T1 },
                    { id: "having", stars: 3, at: T2 },
                ],
                cursor: "having",
            });
            await join(anna, sql.code);
            const row = (await view(teacher, sql.id)).body.class.members[0];
            expect(Object.keys(row.completed)).toEqual(["select-all"]);
            expect(row.current).toBeNull();
            expect(row.lastActiveAt).toBe(T1);
        });

        it("never shows Git progress in an SQL class, nor SQL progress in a Git class", async () => {
            const git = await newClass("git");
            const sql = await newClass("sql");
            // Anna plays both games under one account.
            await call("POST", "/v1/sync", {
                token: anna.token,
                body: {
                    events: [{ kind: "level", stage: "intro", level: 1, at: new Date().toISOString() }],
                    stars: { "intro/1": 3 },
                },
            });
            await syncSql(anna, { levels: [{ id: "select-all", stars: 2, at: T1 }], cursor: "pick-columns" });
            await join(anna, git.code, "");
            await join(anna, sql.code);

            const inSql = (await view(teacher, sql.id)).body.class.members[0];
            expect(inSql.completed).toEqual({ "select-all": { at: T1, stars: 2 } });
            expect(inSql.current).toBe("pick-columns");

            const inGit = (await view(teacher, git.id, "")).body.class.members[0];
            expect(Object.keys(inGit.completed)).toEqual(["intro/1"]);
            expect(inGit.current).toBe("intro/1");
        });

        it("forgets a student's progress in the class when they reset SQL Mastery, and only that", async () => {
            const sql = await newClass("sql");
            await syncSql(anna, { levels: [{ id: "select-all", stars: 2, at: T1 }] });
            await join(anna, sql.code);
            await call("POST", "/v1/apps/sql/reset", { token: anna.token });
            const row = (await view(teacher, sql.id)).body.class.members[0];
            expect(row).toMatchObject({ username: "anna", completed: {}, lastActiveAt: null, current: null });
        });

        it("costs the same number of statements for three members as for two hundred", async () => {
            const counts: number[] = [];
            for (const n of [3, 200]) {
                const sql = await newClass("sql");
                for (let i = 0; i < n; i++) {
                    const name = `m${n}_${i}`;
                    const { lastInsertRowid } = sqlite!
                        .prepare("INSERT INTO users (username, username_key, password_hash) VALUES (?1, ?2, 'x')")
                        .run(name, name.toLowerCase());
                    sqlite!
                        .prepare("INSERT INTO app_progress VALUES (?1, 'sql', 'select-all', 2, 1767225600)")
                        .run(lastInsertRowid);
                    sqlite!
                        .prepare("INSERT INTO class_members (class_id, user_id) VALUES (?1, ?2)")
                        .run(sql.id, lastInsertRowid);
                }
                statementsRun = 0;
                const reply = await view(teacher, sql.id);
                expect(reply.body.class.members).toHaveLength(n);
                counts.push(statementsRun);
            }
            expect(counts[1]).toBe(counts[0]);
        });

        it("reads members and completions through primary keys, never by scanning a table", () => {
            for (const sql of [APP_CLASS_MEMBERS_SQL, APP_CLASS_COMPLETIONS_SQL]) {
                const plan = sqlite!
                    .prepare(`EXPLAIN QUERY PLAN ${sql}`)
                    .all()
                    .map(row => String(row.detail));
                const scans = plan.filter(step => step.startsWith("SCAN") && !step.includes("json_each"));
                expect(scans, plan.join("\n")).toEqual([]);
            }
        });
    });

    // ── Managing an SQL class ────────────────────────────────────────────────

    describe("managing an SQL class", () => {
        it("renames it, closes joining and keeps it an SQL class", async () => {
            const sql = await newClass("sql");
            const reply = await call("POST", `/v1/classes/${sql.id}${SQL}`, {
                token: teacher.token,
                body: { name: "  SQL   9b ", joinOpen: false },
            });
            expect(reply.status).toBe(200);
            expect(reply.body.class).toMatchObject({ app: "sql", name: "SQL 9b", joinOpen: false });
            expect(reply.body.class.levels).toEqual([...SQL_LEVEL_IDS]);
        });

        it("draws a new code that replaces the old one", async () => {
            const sql = await newClass("sql");
            const reply = await call("POST", `/v1/classes/${sql.id}/code${SQL}`, { token: teacher.token });
            expect(reply.status).toBe(200);
            expect(reply.body.code).not.toBe(sql.code);
            expect((await join(anna, sql.code)).body).toEqual({ error: "class_not_found" });
            expect((await join(anna, reply.body.code)).status).toBe(200);
        });

        it("lets a student leave and the teacher remove one", async () => {
            const sql = await newClass("sql");
            await join(anna, sql.code);
            await join(bob, sql.code);

            expect((await call("POST", `/v1/classes/${sql.id}/leave${SQL}`, { token: anna.token })).status).toBe(204);
            expect((await view(anna, sql.id)).body).toEqual({ error: "class_not_found" });

            const removed = await call("POST", `/v1/classes/${sql.id}/remove${SQL}`, {
                token: teacher.token,
                body: { username: "bob" },
            });
            expect(removed.status).toBe(204);
            expect((await view(teacher, sql.id)).body.class.members).toEqual([]);
        });

        it("deletes it with its memberships", async () => {
            const sql = await newClass("sql");
            await join(anna, sql.code);
            expect((await call("DELETE", `/v1/classes/${sql.id}${SQL}`, { token: teacher.token })).status).toBe(204);
            expect(count("SELECT COUNT(*) FROM classes")).toBe(0);
            expect(memberships()).toBe(0);
        });

        it("hides another teacher's SQL class exactly like a missing one", async () => {
            const sql = await newClass("sql");
            const reply = await view(otherTeacher, sql.id);
            expect(reply.status).toBe(404);
            expect(reply.body).toEqual({ error: "class_not_found" });
        });
    });

    // ── One role for every app ───────────────────────────────────────────────

    describe("the role, which every app shares", () => {
        const setRole = (account: Account, role: string) =>
            call("POST", "/v1/account/role", { token: account.token, body: { role } });

        it("keeps a teacher who owns only SQL classes a teacher", async () => {
            await newClass("sql");
            const reply = await setRole(teacher, "student");
            expect(reply.status).toBe(409);
            expect(reply.body).toEqual({ error: "owns_classes" });
        });

        it("keeps a student who is in an SQL class a student until they leave it", async () => {
            const sql = await newClass("sql");
            await join(anna, sql.code);
            expect((await setRole(anna, "teacher")).body).toEqual({ error: "member_of_classes" });
            await call("POST", `/v1/classes/${sql.id}/leave${SQL}`, { token: anna.token });
            expect((await setRole(anna, "teacher")).body).toEqual({ role: "teacher" });
        });

        it("lets a teacher made in Git create SQL classes straight away", async () => {
            await newClass("git");
            const sql = await newClass("sql");
            const list = await call("GET", `/v1/classes${SQL}`, { token: teacher.token });
            expect(list.body.teaching.map((c: Json) => c.id)).toEqual([sql.id]);
        });
    });
});
