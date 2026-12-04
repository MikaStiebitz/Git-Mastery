import { beforeAll, beforeEach, describe, expect, it } from "vitest";

import worker from "../src/index";
import { CLASS_COMPLETIONS_SQL, CLASS_MEMBERS_SQL, createClass, regenerateCode } from "../src/db";
import { CLASS_LIMITS, CODE_ALPHABET } from "../src/classroom";
import type { Env } from "../src/types";

/**
 * Classrooms end to end: real requests through the Worker's exported fetch handler, against every
 * migration applied to an in-memory SQLite, through a D1 stand-in whose `batch()` is a transaction
 * like D1's own.
 *
 * Nothing here calls a handler or a query directly unless the point is something a request cannot
 * reach (a code collision). Authorization in particular is only meaningful end to end: the rule
 * that a stranger and a missing class look identical is a property of the whole route, not of any
 * one function.
 *
 * Runs on Node's built-in SQLite, which exists from Node 22; on Node 20 the suite skips itself,
 * like the SQL tests in `leaderboard.test.ts`.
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

/** A rate limiter that refuses the keys `refuse` picks, recording every key it is asked about. */
function limiter(refuse: (key: string) => boolean, seen: string[] = []): RateLimit {
    return {
        limit: async ({ key }: { key: string }) => {
            seen.push(key);
            return { success: !refuse(key) };
        },
    } as unknown as RateLimit;
}

const LEVELS = ["intro/1", "intro/2", "files/1"];
const NOW = () => new Date().toISOString();

describe.skipIf(sqlite === null)("classrooms through the Worker", () => {
    let teacher: Account;
    let otherTeacher: Account;
    let anna: Account;
    let bob: Account;
    let carl: Account;
    let legacy: Account;
    const roles = new Map<number, "student" | "teacher">();

    // Registration runs real PBKDF2, so the accounts are made once and reset between tests.
    beforeAll(async () => {
        teacher = await register("Frau_Lehmann", "teacher");
        otherTeacher = await register("Herr_Okafor", "teacher");
        anna = await register("anna", "student");
        bob = await register("Bob", "student");
        carl = await register("carl", "student");
        legacy = await register("Legacy_Player");
        for (const account of [teacher, otherTeacher]) roles.set(account.id, "teacher");
        for (const account of [anna, bob, carl, legacy]) roles.set(account.id, "student");
    }, 30_000);

    beforeEach(() => {
        const database = sqlite!;
        database.exec(`DELETE FROM classes;
                       DELETE FROM events;
                       DELETE FROM level_stars;
                       DELETE FROM minigame_best;
                       DELETE FROM users WHERE password_hash = 'x';
                       UPDATE cursor SET stage = 'intro', level = 1, updated_at = unixepoch();`);
        for (const [id, role] of roles) database.prepare("UPDATE users SET role = ?2 WHERE id = ?1").run(id, role);
    });

    async function newClass(owner: Account = teacher, input: Record<string, unknown> = {}): Promise<Json> {
        const reply = await call("POST", "/v1/classes", {
            token: owner.token,
            body: { name: "Git 7b", levels: LEVELS, ...input },
        });
        expect(reply.status, JSON.stringify(reply.body)).toBe(201);
        return reply.body.class;
    }

    const join = (account: Account, code: unknown, env?: Env) =>
        call("POST", "/v1/classes/join", { token: account.token, body: { code }, env });

    async function joined(account: Account, code: string): Promise<Json> {
        const reply = await join(account, code);
        expect(reply.status, JSON.stringify(reply.body)).toBe(200);
        return reply.body.class;
    }

    const view = (account: Account, id: number) => call("GET", `/v1/classes/${id}`, { token: account.token });

    /** Fake users, with a cursor, made by SQL in a blink rather than by registration. */
    function fakeMembers(classId: number, n: number, prefix = "member"): void {
        for (let i = 0; i < n; i++) {
            const name = `${prefix}${i}`;
            const { lastInsertRowid } = sqlite!
                .prepare("INSERT INTO users (username, username_key, password_hash) VALUES (?1, ?2, 'x')")
                .run(name, name.toLowerCase());
            sqlite!.prepare("INSERT INTO cursor (user_id) VALUES (?1)").run(lastInsertRowid);
            sqlite!
                .prepare("INSERT INTO class_members (class_id, user_id) VALUES (?1, ?2)")
                .run(classId, lastInsertRowid);
        }
    }

    /** Filler classes. Their codes contain a 0, which no real code can, so they never collide. */
    function fakeClasses(ownerId: number, n: number): number[] {
        const ids: number[] = [];
        for (let i = 0; i < n; i++) {
            const code = `F${String(i).padStart(7, "0")}`;
            const { lastInsertRowid } = sqlite!
                .prepare("INSERT INTO classes (owner_id, name, code) VALUES (?1, ?2, ?3)")
                .run(ownerId, `Filler ${i}`, code);
            ids.push(Number(lastInsertRowid));
        }
        return ids;
    }

    // ── Roles ────────────────────────────────────────────────────────────────

    describe("roles at registration", () => {
        it("records the role chosen and answers with it", () => {
            expect(teacher.registered.role).toBe("teacher");
            expect(anna.registered.role).toBe("student");
            expect(sqlite!.prepare("SELECT role FROM users WHERE id = ?1").all(teacher.id)[0]?.role).toBe("teacher");
        });

        it("makes an account from an older client, which sends no role, a student", async () => {
            expect(legacy.registered.role).toBe("student");
            const state = await call("GET", "/v1/state", { token: legacy.token });
            expect(state.body).toMatchObject({ username: "Legacy_Player", role: "student" });
        });

        it("refuses any role that is not one of the two, and creates no account", async () => {
            for (const role of ["admin", "Teacher", "", null, 1, true, ["teacher"]]) {
                const reply = await call("POST", "/v1/auth/register", {
                    body: { username: "Would_Be", password: PASSWORD, role },
                });
                expect(reply.status, JSON.stringify(role)).toBe(400);
                expect(reply.body).toEqual({ error: "malformed" });
            }
            expect(count("SELECT COUNT(*) FROM users WHERE username_key = 'wouldbe'")).toBe(0);
        });

        it("reports the role on login and in the state", async () => {
            const login = await call("POST", "/v1/auth/login", {
                body: { username: "frau_lehmann", password: PASSWORD },
            });
            expect(login.status).toBe(200);
            expect(login.body).toMatchObject({ username: "Frau_Lehmann", role: "teacher" });

            const state = await call("GET", "/v1/state", { token: anna.token });
            expect(state.body).toMatchObject({ username: "anna", role: "student" });
        });
    });

    describe("switching roles", () => {
        const setRole = (account: Account, body: unknown, env?: Env) =>
            call("POST", "/v1/account/role", { token: account.token, body, env });

        it("lets a student become a teacher and back, and the next request already knows", async () => {
            expect((await setRole(anna, { role: "teacher" })).body).toEqual({ role: "teacher" });
            expect((await call("GET", "/v1/state", { token: anna.token })).body.role).toBe("teacher");
            const own = await newClass(anna);
            expect((await join(anna, "AAAAAAAA")).body).toEqual({ error: "not_student" });

            await call("DELETE", `/v1/classes/${own.id}`, { token: anna.token });
            expect((await setRole(anna, { role: "student" })).body).toEqual({ role: "student" });
            expect((await call("GET", "/v1/classes", { token: anna.token })).body.role).toBe("student");
        });

        it("answers a switch to the current role with success and writes nothing", async () => {
            const reply = await setRole(bob, { role: "student" });
            expect(reply.status).toBe(200);
            expect(reply.body).toEqual({ role: "student" });
        });

        it("refuses to make a teacher who still owns classes a student", async () => {
            const created = await newClass(otherTeacher);
            const refused = await setRole(otherTeacher, { role: "student" });
            expect(refused.status).toBe(409);
            expect(refused.body).toEqual({ error: "owns_classes" });
            expect((await call("GET", "/v1/state", { token: otherTeacher.token })).body.role).toBe("teacher");

            await call("DELETE", `/v1/classes/${created.id}`, { token: otherTeacher.token });
            expect((await setRole(otherTeacher, { role: "student" })).status).toBe(200);
        });

        it("refuses to make a student who is still in a class a teacher, until they leave it", async () => {
            const created = await newClass();
            await joined(carl, created.code);

            const refused = await setRole(carl, { role: "teacher" });
            expect(refused.status).toBe(409);
            expect(refused.body).toEqual({ error: "member_of_classes" });
            expect((await call("GET", "/v1/state", { token: carl.token })).body.role).toBe("student");
            // Still a member, and still on the teacher's dashboard.
            expect((await view(teacher, created.id)).body.class.members.map((m: Json) => m.username)).toEqual(["carl"]);

            await call("POST", `/v1/classes/${created.id}/leave`, { token: carl.token });
            expect((await setRole(carl, { role: "teacher" })).body).toEqual({ role: "teacher" });
        });

        it("checks each guard only in its own direction", async () => {
            // In a class and switching to the role they already have: nothing to refuse.
            const created = await newClass();
            await joined(carl, created.code);
            expect((await setRole(carl, { role: "student" })).body).toEqual({ role: "student" });
            // A teacher who owns classes may stay a teacher.
            expect((await setRole(teacher, { role: "teacher" })).body).toEqual({ role: "teacher" });
        });

        it("refuses anything but a known role", async () => {
            for (const body of [{ role: "admin" }, { role: null }, {}, [], "teacher"]) {
                const reply = await setRole(bob, body);
                expect(reply.status, JSON.stringify(body)).toBe(400);
                expect(reply.body).toEqual({ error: "malformed" });
            }
            const notJson = await call("POST", "/v1/account/role", { token: bob.token, raw: "{role:" });
            expect(notJson.body).toEqual({ error: "malformed" });
        });

        it("needs a session", async () => {
            expect((await call("POST", "/v1/account/role", { body: { role: "teacher" } })).status).toBe(401);
        });
    });

    // ── Creating and listing ────────────────────────────────────────────────

    describe("creating a class", () => {
        it("stores the cleaned settings under a fresh code and returns the empty dashboard", async () => {
            const created = await newClass(teacher, {
                name: "  Git   7b  ",
                levels: ["files/1", "intro/2", "files/1"],
            });
            expect(created).toMatchObject({
                name: "Git 7b",
                note: "",
                levels: ["files/1", "intro/2"],
                sequential: false,
                joinOpen: true,
                dueAt: null,
                graphVisible: true,
                graphInteractive: true,
                visualMode: true,
                members: [],
            });
            expect(created.id).toBeGreaterThan(0);
            expect(created.code).toMatch(new RegExp(`^[${CODE_ALPHABET}]{8}$`));
            expect(Date.parse(created.createdAt)).not.toBeNaN();
            expect(created.updatedAt).toBe(created.createdAt);
        });

        it("takes every setting at creation", async () => {
            const created = await newClass(teacher, {
                note: "Bis Freitag\r\n\r\n\r\nviel Erfolg",
                sequential: true,
                joinOpen: false,
                dueAt: "2027-03-07T12:00:00.000Z",
                graphVisible: false,
                graphInteractive: false,
                visualMode: false,
            });
            expect(created).toMatchObject({
                note: "Bis Freitag\n\nviel Erfolg",
                sequential: true,
                joinOpen: false,
                dueAt: "2027-03-07T12:00:00.000Z",
                graphVisible: false,
                graphInteractive: false,
                visualMode: false,
            });
        });

        it("gives every class its own code", async () => {
            const a = await newClass();
            const b = await newClass();
            expect(a.code).not.toBe(b.code);
        });

        it("is only for teachers", async () => {
            const reply = await call("POST", "/v1/classes", { token: anna.token, body: { name: "Mine" } });
            expect(reply.status).toBe(403);
            expect(reply.body).toEqual({ error: "not_teacher" });
            expect(count("SELECT COUNT(*) FROM classes")).toBe(0);
        });

        it("explains what is wrong with the settings", async () => {
            const cases: [unknown, number, string][] = [
                [{ name: "" }, 400, "invalid_name"],
                [{ note: "x" }, 400, "invalid_name"],
                [{ name: "a".repeat(61) }, 400, "invalid_name"],
                [{ name: "Git", note: "x".repeat(501) }, 400, "invalid_note"],
                [{ name: "Git", dueAt: "someday" }, 400, "invalid_due"],
                [{ name: "Git", dueAt: "2019-12-31T00:00:00.000Z" }, 400, "invalid_due"],
                [{ name: "Git", levels: ["intro/1", "intro/99"] }, 400, "unknown_level"],
                [{ name: "Git", levels: Array.from({ length: 121 }, () => "intro/1") }, 400, "too_many_levels"],
                [{ name: 7 }, 400, "malformed"],
                [{ name: "Git", sequential: "yes" }, 400, "malformed"],
                [{ name: "Git", graphVisible: "off" }, 400, "malformed"],
                [{ name: "Git", graphInteractive: 0 }, 400, "malformed"],
                [[{ name: "Git" }], 400, "malformed"],
            ];
            for (const [body, status, code] of cases) {
                const reply = await call("POST", "/v1/classes", { token: teacher.token, body });
                expect([reply.status, reply.body], JSON.stringify(body).slice(0, 80)).toEqual([
                    status,
                    { error: code },
                ]);
            }
            const notJson = await call("POST", "/v1/classes", { token: teacher.token, raw: "name=Git" });
            expect([notJson.status, notJson.body]).toEqual([400, { error: "malformed" }]);
            expect(count("SELECT COUNT(*) FROM classes")).toBe(0);
        });

        it(`stops at ${CLASS_LIMITS.classesPerTeacher} classes per teacher`, async () => {
            fakeClasses(teacher.id, CLASS_LIMITS.classesPerTeacher - 1);
            await newClass(); // the thirtieth
            const refused = await call("POST", "/v1/classes", { token: teacher.token, body: { name: "One more" } });
            expect(refused.status).toBe(409);
            expect(refused.body).toEqual({ error: "too_many_classes" });
            expect(count("SELECT COUNT(*) FROM classes WHERE owner_id = ?1", teacher.id)).toBe(30);
            // The cap is per teacher.
            await newClass(otherTeacher);
        });

        it("needs a session", async () => {
            expect((await call("POST", "/v1/classes", { body: { name: "Git" } })).status).toBe(401);
            expect((await call("GET", "/v1/classes", { token: "not-a-token" })).status).toBe(401);
        });
    });

    describe("the list of classes", () => {
        it("shows a teacher their classes newest first, with member and level counts", async () => {
            const first = await newClass(teacher, { name: "First" });
            const second = await newClass(teacher, { name: "Second", levels: ["intro/1"] });
            await joined(anna, first.code);
            await joined(bob, first.code);

            const reply = await call("GET", "/v1/classes", { token: teacher.token });
            expect(reply.status).toBe(200);
            expect(reply.body.role).toBe("teacher");
            expect(reply.body.joined).toEqual([]);
            expect(reply.body.teaching).toEqual([
                {
                    id: second.id,
                    name: "Second",
                    code: second.code,
                    levelCount: 1,
                    memberCount: 0,
                    joinOpen: true,
                    dueAt: null,
                    createdAt: second.createdAt,
                },
                expect.objectContaining({ id: first.id, name: "First", levelCount: 3, memberCount: 2 }),
            ]);
        });

        it("shows a student the classes they joined, most recent first, without codes", async () => {
            const older = await newClass(teacher, { name: "Older", note: "Hallo" });
            const newer = await newClass(otherTeacher, { name: "Newer", dueAt: "2027-01-01T00:00:00.000Z" });
            await joined(anna, older.code);
            await joined(anna, newer.code);

            const reply = await call("GET", "/v1/classes", { token: anna.token });
            expect(reply.body.role).toBe("student");
            expect(reply.body.teaching).toEqual([]);
            expect(reply.body.joined.map((c: Json) => c.name)).toEqual(["Newer", "Older"]);
            expect(reply.body.joined[0]).toEqual({
                id: newer.id,
                name: "Newer",
                teacher: "Herr_Okafor",
                note: "",
                levels: LEVELS,
                sequential: false,
                dueAt: "2027-01-01T00:00:00.000Z",
                graphVisible: true,
                graphInteractive: true,
                visualMode: true,
                joinedAt: expect.any(String),
            });
            expect(JSON.stringify(reply.body)).not.toContain(older.code);
        });

        it("shows the teacher's name as it is now", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            sqlite!.prepare("UPDATE users SET username = 'Frau_Lehmann_Neu' WHERE id = ?1").run(teacher.id);
            try {
                const reply = await call("GET", "/v1/classes", { token: anna.token });
                expect(reply.body.joined[0].teacher).toBe("Frau_Lehmann_Neu");
            } finally {
                sqlite!.prepare("UPDATE users SET username = 'Frau_Lehmann' WHERE id = ?1").run(teacher.id);
            }
        });
    });

    // ── Codes ────────────────────────────────────────────────────────────────

    describe("previewing a code", () => {
        it("shows what the code leads to, and nothing more, without an account", async () => {
            const created = await newClass();
            for (const typed of [
                created.code,
                created.code.toLowerCase(),
                `${created.code.slice(0, 4)}-${created.code.slice(4)}`,
            ]) {
                const reply = await call("GET", `/v1/classes/preview?code=${encodeURIComponent(typed)}`);
                expect(reply.status, typed).toBe(200);
                expect(reply.body).toEqual({ name: "Git 7b", teacher: "Frau_Lehmann", levelCount: 3, joinOpen: true });
            }
        });

        it("says when joining is closed", async () => {
            const created = await newClass(teacher, { joinOpen: false });
            const reply = await call("GET", `/v1/classes/preview?code=${created.code}`);
            expect(reply.body.joinOpen).toBe(false);
        });

        it("tells a malformed code from one nobody holds", async () => {
            for (const query of ["", "?code=", "?code=ABC", "?code=ABCDEFGI", "?code=ABCDEFGHJ"]) {
                const reply = await call("GET", `/v1/classes/preview${query}`);
                expect([reply.status, reply.body], query).toEqual([400, { error: "invalid_code" }]);
            }
            const unknown = await call("GET", "/v1/classes/preview?code=ZZZZZZZZ");
            expect([unknown.status, unknown.body]).toEqual([404, { error: "class_not_found" }]);
        });

        it("works on a deploy whose pepper is missing, because it needs none", async () => {
            const created = await newClass();
            const env = baseEnv({ PASSWORD_PEPPER: undefined });
            const preview = await call("GET", `/v1/classes/preview?code=${created.code}`, { env });
            expect(preview.status).toBe(200);
            // Everything that does need it still fails loudly.
            const list = await call("GET", "/v1/classes", { token: teacher.token, env });
            expect([list.status, list.body]).toEqual([500, { error: "server_misconfigured" }]);
        });

        it("is throttled per IP, in its own bucket rather than the join bucket", async () => {
            const seen: string[] = [];
            const env = baseEnv({ RL_CLASS_PREVIEW: limiter(() => true, seen) });
            const reply = await call("GET", "/v1/classes/preview?code=ZZZZZZZZ", { env, ip: "198.51.100.4" });
            expect(reply.status).toBe(429);
            expect(reply.body).toEqual({ error: "rate_limited" });
            expect(reply.headers.get("Retry-After")).toBe("60");
            expect(seen).toEqual(["class:preview:ip:198.51.100.4"]);

            // A room full of students joining one after another does not spend the previews.
            const created = await newClass();
            const joinOnly = baseEnv({ RL_CLASS_JOIN: limiter(() => true) });
            expect((await call("GET", `/v1/classes/preview?code=${created.code}`, { env: joinOnly })).status).toBe(200);
        });

        it("carries CORS headers for the site, like every other route", async () => {
            const reply = await call("GET", "/v1/classes/preview?code=ZZZZZZZZ", { origin: ORIGIN });
            expect(reply.headers.get("Access-Control-Allow-Origin")).toBe(ORIGIN);
        });
    });

    describe("joining a class", () => {
        it("accepts the code however it was typed and answers with the student's view", async () => {
            const created = await newClass(teacher, { note: "Viel Erfolg", sequential: true });
            const reply = await join(anna, ` ${created.code.slice(0, 4).toLowerCase()} - ${created.code.slice(4)} `);
            expect(reply.status).toBe(200);
            expect(reply.body.class).toEqual({
                id: created.id,
                name: "Git 7b",
                teacher: "Frau_Lehmann",
                note: "Viel Erfolg",
                levels: LEVELS,
                sequential: true,
                dueAt: null,
                graphVisible: true,
                graphInteractive: true,
                visualMode: true,
                joinedAt: expect.any(String),
            });
        });

        it("is idempotent: joining again changes nothing and still succeeds", async () => {
            const created = await newClass();
            const first = await joined(anna, created.code);
            const again = await joined(anna, created.code);
            expect(again).toEqual(first);
            expect(count("SELECT COUNT(*) FROM class_members WHERE class_id = ?1", created.id)).toBe(1);
        });

        it("still succeeds for a member after the teacher closes joining", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            await call("POST", `/v1/classes/${created.id}`, { token: teacher.token, body: { joinOpen: false } });
            expect((await join(anna, created.code)).status).toBe(200);
        });

        it("is only for students", async () => {
            const created = await newClass();
            const reply = await join(otherTeacher, created.code);
            expect([reply.status, reply.body]).toEqual([403, { error: "not_student" }]);
            // Not even into their own class.
            expect((await join(teacher, created.code)).body).toEqual({ error: "not_student" });
            expect(count("SELECT COUNT(*) FROM class_members")).toBe(0);
        });

        it("refuses a malformed code, an unknown one and a closed class", async () => {
            const closed = await newClass(teacher, { joinOpen: false });
            const malformed = await join(anna, "ABC");
            expect([malformed.status, malformed.body]).toEqual([400, { error: "invalid_code" }]);
            const unknown = await join(anna, "ZZZZZZZZ");
            expect([unknown.status, unknown.body]).toEqual([404, { error: "class_not_found" }]);
            const refused = await join(anna, closed.code);
            expect([refused.status, refused.body]).toEqual([403, { error: "class_closed" }]);
        });

        it("refuses a body without a code string", async () => {
            for (const body of [{}, { code: 12345678 }, { code: null }, ["ABCDEFGH"]]) {
                const reply = await call("POST", "/v1/classes/join", { token: anna.token, body });
                expect([reply.status, reply.body], JSON.stringify(body)).toEqual([400, { error: "malformed" }]);
            }
        });

        it(`stops at ${CLASS_LIMITS.membersPerClass} members`, async () => {
            const created = await newClass();
            fakeMembers(created.id, CLASS_LIMITS.membersPerClass - 1);
            await joined(anna, created.code); // the two hundredth
            const refused = await join(bob, created.code);
            expect([refused.status, refused.body]).toEqual([409, { error: "class_full" }]);
            expect(count("SELECT COUNT(*) FROM class_members WHERE class_id = ?1", created.id)).toBe(200);
        });

        it(`stops a student at ${CLASS_LIMITS.classesPerStudent} classes`, async () => {
            const ids = fakeClasses(otherTeacher.id, CLASS_LIMITS.classesPerStudent);
            for (const id of ids) {
                sqlite!.prepare("INSERT INTO class_members (class_id, user_id) VALUES (?1, ?2)").run(id, anna.id);
            }
            const created = await newClass();
            const refused = await join(anna, created.code);
            expect([refused.status, refused.body]).toEqual([409, { error: "too_many_classes" }]);
            // Someone else still gets in.
            expect((await join(bob, created.code)).status).toBe(200);
        });

        it("is throttled per account", async () => {
            const created = await newClass();
            const seen: string[] = [];
            const reply = await join(anna, created.code, baseEnv({ RL_CLASS_JOIN: limiter(() => true, seen) }));
            expect([reply.status, reply.headers.get("Retry-After")]).toEqual([429, "60"]);
            expect(seen).toEqual([`class:join:user:${anna.id}`]);
            expect(count("SELECT COUNT(*) FROM class_members")).toBe(0);
        });

        it("lets a limiter that is down through rather than locking everyone out", async () => {
            const created = await newClass();
            const broken = {
                limit: async () => {
                    throw new Error("binding unavailable");
                },
            } as unknown as RateLimit;
            expect((await join(anna, created.code, baseEnv({ RL_CLASS_JOIN: broken }))).status).toBe(200);
        });
    });

    describe("a new code", () => {
        it("replaces the old one at once", async () => {
            const created = await newClass();
            const reply = await call("POST", `/v1/classes/${created.id}/code`, { token: teacher.token });
            expect(reply.status).toBe(200);
            const code = reply.body.code as string;
            expect(code).toMatch(new RegExp(`^[${CODE_ALPHABET}]{8}$`));
            expect(code).not.toBe(created.code);

            expect((await call("GET", `/v1/classes/preview?code=${created.code}`)).status).toBe(404);
            expect((await join(anna, created.code)).body).toEqual({ error: "class_not_found" });
            expect((await join(anna, code)).status).toBe(200);
            expect((await view(teacher, created.id)).body.class.code).toBe(code);
        });

        it("draws again when a code is taken, and gives up after five tries", async () => {
            const db = asD1(sqlite!);
            const taken = await newClass();
            const mine = await newClass();

            const draws = [taken.code, taken.code, taken.code, taken.code, "QQQQQQQQ"];
            expect(await regenerateCode(db, mine.id, teacher.id, () => draws.shift()!)).toBe("QQQQQQQQ");
            expect(draws).toEqual([]);

            await expect(regenerateCode(db, mine.id, teacher.id, () => taken.code)).rejects.toThrow(
                /no free class code/,
            );
            // Someone else's class is not theirs to recode, whatever the code.
            expect(await regenerateCode(db, mine.id, otherTeacher.id, () => "RRRRRRRR")).toBeNull();
        });

        it("draws again when creating a class meets a taken code", async () => {
            const db = asD1(sqlite!);
            const taken = await newClass();
            const draws = [taken.code, taken.code, "SSSSSSSS"];
            const created = await createClass(db, teacher.id, { name: "Retry" }, () => draws.shift()!);
            expect(created).toMatchObject({ ok: true, detail: { name: "Retry", code: "SSSSSSSS" } });

            await expect(createClass(db, teacher.id, { name: "Never" }, () => taken.code)).rejects.toThrow(
                /no free class code/,
            );
            expect(count("SELECT COUNT(*) FROM classes WHERE name = 'Never'")).toBe(0);
        });
    });

    // ── Who sees what ────────────────────────────────────────────────────────

    describe("who may see and change a class", () => {
        it("shows the owner the dashboard and a member the student view", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            await joined(bob, created.code);

            const owner = await view(teacher, created.id);
            expect(owner.body.view).toBe("teacher");
            expect(owner.body.class.members.map((m: Json) => m.username)).toEqual(["anna", "Bob"]);

            const member = await view(anna, created.id);
            expect(member.status).toBe(200);
            expect(member.body.view).toBe("student");
            expect(Object.keys(member.body.class).sort()).toEqual(
                [
                    "dueAt",
                    "graphInteractive",
                    "graphVisible",
                    "id",
                    "joinedAt",
                    "levels",
                    "name",
                    "note",
                    "sequential",
                    "teacher",
                    "visualMode",
                ].sort(),
            );
            // Students never see each other, or the code.
            const text = JSON.stringify(member.body);
            expect(text).not.toContain("Bob");
            expect(text).not.toContain(created.code);
        });

        it("answers everyone else exactly as if the class did not exist", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            const missing = await view(teacher, 999_999);
            expect([missing.status, missing.body]).toEqual([404, { error: "class_not_found" }]);

            for (const outsider of [bob, otherTeacher]) {
                const reply = await view(outsider, created.id);
                expect([reply.status, reply.body], outsider.username).toEqual([missing.status, missing.body]);
            }
        });

        it("keeps every owner-only route closed to members, strangers and other teachers", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            await joined(bob, created.code);
            const routes: [string, string, unknown][] = [
                ["POST", `/v1/classes/${created.id}`, { name: "Taken over" }],
                ["POST", `/v1/classes/${created.id}/code`, undefined],
                ["DELETE", `/v1/classes/${created.id}`, undefined],
                ["POST", `/v1/classes/${created.id}/remove`, { username: "Bob" }],
            ];
            for (const outsider of [anna, carl, otherTeacher]) {
                for (const [method, path, body] of routes) {
                    const reply = await call(method, path, { token: outsider.token, body });
                    expect([reply.status, reply.body], `${outsider.username} ${method} ${path}`).toEqual([
                        404,
                        { error: "class_not_found" },
                    ]);
                }
            }
            const after = await view(teacher, created.id);
            expect(after.body.class).toMatchObject({ name: "Git 7b", code: created.code });
            expect(after.body.class.members).toHaveLength(2);
        });

        it("treats anything but a plain id as an unknown route", async () => {
            const created = await newClass();
            for (const path of [
                "/v1/classes/abc",
                "/v1/classes/0",
                `/v1/classes/0${created.id}`,
                `/v1/classes/${created.id}.0`,
                "/v1/classes/2147483649",
                "/v1/classes/1e3",
                `/v1/classes/${created.id}/members`,
                `/v1/classes/${created.id}/code/extra`,
                "/v1/classes//code",
            ]) {
                const reply = await call("GET", path, { token: teacher.token });
                expect([reply.status, reply.body], path).toEqual([404, { error: "not_found" }]);
            }
            // An id in range that nobody has is a missing class, not a missing route.
            expect((await view(teacher, 2 ** 31)).body).toEqual({ error: "class_not_found" });
            // A known path with the wrong method is unknown too.
            expect((await call("PUT", `/v1/classes/${created.id}`, { token: teacher.token })).body).toEqual({
                error: "not_found",
            });
            expect((await call("GET", "/v1/classes/join", { token: anna.token })).body).toEqual({ error: "not_found" });
            // A trailing slash is the same route.
            expect((await call("GET", `/v1/classes/${created.id}/`, { token: teacher.token })).status).toBe(200);
        });

        it("needs a session for everything but the preview", async () => {
            const created = await newClass();
            for (const [method, path] of [
                ["GET", "/v1/classes"],
                ["POST", "/v1/classes"],
                ["POST", "/v1/classes/join"],
                ["GET", `/v1/classes/${created.id}`],
                ["POST", `/v1/classes/${created.id}`],
                ["DELETE", `/v1/classes/${created.id}`],
                ["POST", `/v1/classes/${created.id}/code`],
                ["POST", `/v1/classes/${created.id}/leave`],
                ["POST", `/v1/classes/${created.id}/remove`],
            ]) {
                const reply = await call(method!, path!, { body: {} });
                expect([reply.status, reply.body], `${method} ${path}`).toEqual([401, { error: "unauthorized" }]);
            }
        });
    });

    // ── Progress ─────────────────────────────────────────────────────────────

    describe("the progress a teacher sees", () => {
        const sync = (account: Account, body: Record<string, unknown>) =>
            call("POST", "/v1/sync", { token: account.token, body: { events: [], ...body } });
        const level = (stage: string, n: number) => ({ kind: "level", stage, level: n, at: NOW() });

        it("is each student's synced progress on the class's levels, including what came before joining", async () => {
            const created = await newClass();
            // Played before joining: one class level with three stars, one without, one level that is
            // not part of the class, and a position in a stage the class does not use.
            const synced = await sync(anna, {
                events: [level("intro", 1), level("files", 1), level("branches", 1)],
                stars: { "intro/1": 3, "branches/1": 2 },
                cursor: { stage: "branches", level: 2, at: NOW() },
            });
            expect(synced.status).toBe(200);
            await joined(anna, created.code);
            await joined(bob, created.code);

            const before = Date.now();
            const { body } = await view(teacher, created.id);
            const [annaRow, bobRow] = body.class.members;

            // Anna is positioned outside the class (branches/2), so the teacher does not see where:
            // her last activity is the last class level she cleared.
            expect(annaRow).toEqual({
                username: "anna",
                joinedAt: expect.any(String),
                lastActiveAt: annaRow.completed["intro/1"].at,
                current: null,
                completed: {
                    "intro/1": { at: expect.any(String), stars: 3 },
                    "files/1": { at: expect.any(String), stars: 1 },
                },
            });
            expect(Math.abs(Date.parse(annaRow.completed["intro/1"].at) - before)).toBeLessThan(60_000);
            expect(Math.abs(Date.parse(annaRow.lastActiveAt) - before)).toBeLessThan(60_000);

            expect(bobRow).toMatchObject({ username: "Bob", current: "intro/1", completed: {} });
        });

        it("follows what the student does after joining", async () => {
            const created = await newClass();
            await joined(carl, created.code);
            expect((await view(teacher, created.id)).body.class.members[0].completed).toEqual({});

            await sync(carl, { events: [level("intro", 2)], cursor: { stage: "files", level: 1, at: NOW() } });
            const after = (await view(teacher, created.id)).body.class.members[0];
            expect(Object.keys(after.completed)).toEqual(["intro/2"]);
            expect(after.current).toBe("files/1");
            expect(after.lastActiveAt).not.toBeNull();

            // Stars only ever rise, and the dashboard shows the best.
            await sync(carl, { stars: { "intro/2": 2 } });
            await sync(carl, { stars: { "intro/2": 3 } });
            await sync(carl, { stars: { "intro/2": 2 } });
            expect((await view(teacher, created.id)).body.class.members[0].completed["intro/2"].stars).toBe(3);
        });

        it("shows nothing of where a student plays outside the class, or when", async () => {
            const created = await newClass(teacher, { levels: ["intro/1", "intro/2"] });
            await joined(carl, created.code);
            // Carl's cursor starts on intro/1, a class level, so the teacher sees him there.
            const start = (await view(teacher, created.id)).body.class.members[0];
            expect(start.current).toBe("intro/1");

            // Then he plays something else entirely, late in the evening, and clears it.
            await sync(carl, { events: [level("rebase", 5)], cursor: { stage: "teamwork", level: 2, at: NOW() } });
            const after = (await view(teacher, created.id)).body.class.members[0];
            expect(after.current).toBeNull();
            expect(after.completed).toEqual({});
            // His sync time no longer says anything either: it was a sync outside the class.
            expect(after.lastActiveAt).toBeNull();
        });

        it("takes last activity from class levels cleared, never from when the student synced", async () => {
            const created = await newClass(teacher, { levels: ["intro/1", "intro/2"] });
            await joined(carl, created.code);
            // Registered and joined, bookmark on intro/1, nothing played: not active yet.
            const fresh = (await view(teacher, created.id)).body.class.members[0];
            expect(fresh.current).toBe("intro/1");
            expect(fresh.lastActiveAt).toBeNull();

            await sync(carl, { events: [level("intro", 1)], cursor: { stage: "intro", level: 2, at: NOW() } });
            // Pretend the clear was long ago, so any later sync would show as a newer time.
            sqlite!.prepare("UPDATE events SET occurred_at = 1700000000 WHERE subject = 'intro/1'").run();
            const cleared = (await view(teacher, created.id)).body.class.members[0];
            expect(cleared.lastActiveAt).toBe(new Date(1_700_000_000_000).toISOString());

            // An arcade game and a plain sign-in sync, the bookmark still on a class level.
            await sync(carl, {
                events: [{ kind: "minigame", gameId: "branch-master", at: NOW() }],
                cursor: { stage: "intro", level: 2, at: NOW() },
            });
            await sync(carl, { cursor: { stage: "intro", level: 2, at: NOW() } });
            const after = (await view(teacher, created.id)).body.class.members[0];
            expect(after.current).toBe("intro/2");
            expect(after.lastActiveAt).toBe(new Date(1_700_000_000_000).toISOString());
        });

        it("changes with the class's levels, because nothing is copied into the class", async () => {
            const created = await newClass(teacher, { levels: ["intro/1"] });
            await sync(anna, { events: [level("intro", 1), level("rebase", 5)] });
            await joined(anna, created.code);
            expect(Object.keys((await view(teacher, created.id)).body.class.members[0].completed)).toEqual(["intro/1"]);

            await call("POST", `/v1/classes/${created.id}`, { token: teacher.token, body: { levels: ["rebase/5"] } });
            expect(Object.keys((await view(teacher, created.id)).body.class.members[0].completed)).toEqual([
                "rebase/5",
            ]);
        });

        it("lists members by name, ignoring case, and never exposes account ids", async () => {
            const created = await newClass();
            await joined(carl, created.code);
            await joined(bob, created.code);
            await joined(anna, created.code);
            const { body } = await view(teacher, created.id);
            expect(body.class.members.map((m: Json) => m.username)).toEqual(["anna", "Bob", "carl"]);
            for (const member of body.class.members) {
                expect(Object.keys(member).sort()).toEqual(
                    ["completed", "current", "joinedAt", "lastActiveAt", "username"].sort(),
                );
            }
        });

        it("costs the same number of statements for three members as for two hundred", async () => {
            const small = await newClass();
            fakeMembers(small.id, 3, "small");
            const large = await newClass();
            fakeMembers(large.id, 200, "large");

            statementsRun = 0;
            await view(teacher, small.id);
            const forSmall = statementsRun;
            statementsRun = 0;
            const reply = await view(teacher, large.id);
            expect(reply.body.class.members).toHaveLength(200);
            expect(statementsRun).toBe(forSmall);
        });

        it("reads members and completions through indexes, never by scanning a table", () => {
            for (const sql of [CLASS_MEMBERS_SQL, CLASS_COMPLETIONS_SQL]) {
                const plan = sqlite!
                    .prepare(`EXPLAIN QUERY PLAN ${sql}`)
                    .all()
                    .map(row => String(row.detail));
                const scans = plan.filter(step => step.startsWith("SCAN") && !step.includes("json_each"));
                expect(scans, plan.join("\n")).toEqual([]);
            }
        });
    });

    // ── Changing a class ─────────────────────────────────────────────────────

    describe("changing a class", () => {
        const update = (account: Account, id: number, body: unknown) =>
            call("POST", `/v1/classes/${id}`, { token: account.token, body });

        it("changes only the fields that were sent", async () => {
            const created = await newClass(teacher, { note: "Hallo", sequential: true });
            const reply = await update(teacher, created.id, { name: "Git 8a" });
            expect(reply.status).toBe(200);
            expect(reply.body.class).toMatchObject({
                id: created.id,
                name: "Git 8a",
                note: "Hallo",
                levels: LEVELS,
                sequential: true,
                joinOpen: true,
                code: created.code,
            });
        });

        it("sets and clears every setting", async () => {
            const created = await newClass();
            const changed = await update(teacher, created.id, {
                note: "Neu",
                levels: ["teamwork/2", "intro/1", "teamwork/2"],
                sequential: true,
                joinOpen: false,
                dueAt: "2027-06-30T22:00:00.000Z",
                graphVisible: false,
                graphInteractive: false,
                visualMode: false,
            });
            expect(changed.body.class).toMatchObject({
                note: "Neu",
                levels: ["teamwork/2", "intro/1"],
                sequential: true,
                joinOpen: false,
                dueAt: "2027-06-30T22:00:00.000Z",
                graphVisible: false,
                graphInteractive: false,
                visualMode: false,
            });

            const cleared = await update(teacher, created.id, {
                note: "",
                levels: [],
                dueAt: null,
                joinOpen: true,
                graphVisible: true,
                graphInteractive: true,
                visualMode: true,
            });
            expect(cleared.body.class).toMatchObject({
                note: "",
                levels: [],
                dueAt: null,
                joinOpen: true,
                graphVisible: true,
                graphInteractive: true,
                visualMode: true,
            });
        });

        it("turns each graph setting off and on alone, and members see it in their summary", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            const graph = (body: Json) => ({
                graphVisible: body.class.graphVisible,
                graphInteractive: body.class.graphInteractive,
            });
            const steps: [Record<string, boolean>, { graphVisible: boolean; graphInteractive: boolean }][] = [
                [{ graphInteractive: false }, { graphVisible: true, graphInteractive: false }],
                [{ graphVisible: false }, { graphVisible: false, graphInteractive: false }],
                [{ graphInteractive: true }, { graphVisible: false, graphInteractive: true }],
                [{ graphVisible: true }, { graphVisible: true, graphInteractive: true }],
            ];
            for (const [patch, expected] of steps) {
                const reply = await update(teacher, created.id, patch);
                expect([reply.status, graph(reply.body)], JSON.stringify(patch)).toEqual([200, expected]);
                expect(graph((await view(anna, created.id)).body), JSON.stringify(patch)).toEqual(expected);
                const list = await call("GET", "/v1/classes", { token: anna.token });
                expect(graph({ class: list.body.joined[0] }), JSON.stringify(patch)).toEqual(expected);
            }
            // Nothing else moved.
            expect((await view(teacher, created.id)).body.class).toMatchObject({
                name: "Git 7b",
                levels: LEVELS,
                sequential: false,
                joinOpen: true,
            });
        });

        it("turns visual mode off and on without touching the graph, and members see it", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            const mode = (body: Json) => [body.class.visualMode, body.class.graphVisible, body.class.graphInteractive];
            for (const [patch, expected] of [
                [{ visualMode: false }, [false, true, true]],
                // The graph settings are the graph's own: they neither read nor reset the mode.
                [{ graphVisible: false }, [false, false, true]],
                [{ graphVisible: true, graphInteractive: false }, [false, true, false]],
                [{ visualMode: true }, [true, true, false]],
            ] as const) {
                const reply = await update(teacher, created.id, patch);
                expect([reply.status, mode(reply.body)], JSON.stringify(patch)).toEqual([200, expected]);
                expect(mode((await view(anna, created.id)).body), JSON.stringify(patch)).toEqual(expected);
                const list = await call("GET", "/v1/classes", { token: anna.token });
                expect(mode({ class: list.body.joined[0] }), JSON.stringify(patch)).toEqual(expected);
            }
        });

        it("keeps the mode every class had before the setting existed", async () => {
            // The schema as it was before this setting, with a class in it, then the new migration.
            const migration = "0005_class_visual_mode.sql";
            const before = await openDatabase(MIGRATIONS.slice(0, MIGRATIONS.indexOf(migration)));
            if (!before) return;
            before.exec(
                `INSERT INTO users (username, username_key, password_hash, role) VALUES ('Frau_Lehmann', 'fraulehmann', 'x', 'teacher')`,
            );
            before.exec(`INSERT INTO classes (owner_id, name, code) VALUES (1, 'Git 7b', 'ABCDEFGH')`);
            const fsSpecifier = "node:fs";
            const fs = (await import(/* @vite-ignore */ fsSpecifier)) as {
                readFileSync: (url: URL, enc: string) => string;
            };
            before.exec(
                fs.readFileSync(
                    new URL(`../migrations/${migration}`, (import.meta as unknown as { url: string }).url),
                    "utf8",
                ),
            );
            expect(before.prepare("SELECT visual_mode FROM classes WHERE id = 1").all()).toEqual([{ visual_mode: 1 }]);
        });

        it("shows members the change", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            await update(teacher, created.id, { name: "Umbenannt", levels: ["intro/2"] });
            expect((await view(anna, created.id)).body.class).toMatchObject({ name: "Umbenannt", levels: ["intro/2"] });
        });

        it("writes nothing for an empty change", async () => {
            const created = await newClass();
            sqlite!.prepare("UPDATE classes SET updated_at = 1700000000 WHERE id = ?1").run(created.id);
            const reply = await update(teacher, created.id, {});
            expect(reply.status).toBe(200);
            expect(reply.body.class.updatedAt).toBe(new Date(1_700_000_000_000).toISOString());

            await update(teacher, created.id, { sequential: true });
            expect(count("SELECT updated_at FROM classes WHERE id = ?1", created.id)).toBeGreaterThan(1_700_000_000);
        });

        it("refuses invalid settings and keeps the old ones", async () => {
            const created = await newClass();
            for (const [body, code] of [
                [{ name: "   " }, "invalid_name"],
                [{ note: "x".repeat(501) }, "invalid_note"],
                [{ dueAt: "2101-01-01T00:00:00.000Z" }, "invalid_due"],
                [{ levels: ["intro/1", "Intro/2"] }, "unknown_level"],
                [{ levels: Array.from({ length: 121 }, () => "files/1") }, "too_many_levels"],
                [{ joinOpen: "false" }, "malformed"],
                [{ graphVisible: null }, "malformed"],
                [{ graphInteractive: "true" }, "malformed"],
                [{ visualMode: 0 }, "malformed"],
                [{ levels: "intro/1" }, "malformed"],
            ] as const) {
                const reply = await update(teacher, created.id, body);
                expect([reply.status, reply.body], code).toEqual([400, { error: code }]);
            }
            expect((await view(teacher, created.id)).body.class).toMatchObject({
                name: "Git 7b",
                levels: LEVELS,
                graphVisible: true,
                graphInteractive: true,
            });
        });
    });

    // ── Leaving, removing, deleting ─────────────────────────────────────────

    describe("leaving and being removed", () => {
        it("lets a student leave, after which the class is gone for them", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            const left = await call("POST", `/v1/classes/${created.id}/leave`, { token: anna.token });
            expect([left.status, left.body]).toEqual([204, null]);

            expect((await view(anna, created.id)).body).toEqual({ error: "class_not_found" });
            expect((await call("GET", "/v1/classes", { token: anna.token })).body.joined).toEqual([]);
            expect((await view(teacher, created.id)).body.class.members).toEqual([]);

            const again = await call("POST", `/v1/classes/${created.id}/leave`, { token: anna.token });
            expect([again.status, again.body]).toEqual([404, { error: "class_not_found" }]);
        });

        it("has nothing for the owner or a stranger to leave", async () => {
            const created = await newClass();
            for (const account of [teacher, bob]) {
                const reply = await call("POST", `/v1/classes/${created.id}/leave`, { token: account.token });
                expect(reply.body).toEqual({ error: "class_not_found" });
            }
        });

        it("lets the teacher remove a student by name, however the name is cased", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            await joined(bob, created.code);
            const removed = await call("POST", `/v1/classes/${created.id}/remove`, {
                token: teacher.token,
                body: { username: " BOB " },
            });
            expect([removed.status, removed.body]).toEqual([204, null]);
            expect((await view(teacher, created.id)).body.class.members.map((m: Json) => m.username)).toEqual(["anna"]);
            expect((await view(bob, created.id)).body).toEqual({ error: "class_not_found" });
            // Removal is not a ban: the code still works.
            expect((await join(bob, created.code)).status).toBe(200);
        });

        it("says when the name is not a member", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            for (const username of ["carl", "nobody_here", "", "!!!", "Frau_Lehmann"]) {
                const reply = await call("POST", `/v1/classes/${created.id}/remove`, {
                    token: teacher.token,
                    body: { username },
                });
                expect([reply.status, reply.body], username).toEqual([404, { error: "member_not_found" }]);
            }
            for (const body of [{}, { username: 5 }, ["anna"]]) {
                const reply = await call("POST", `/v1/classes/${created.id}/remove`, { token: teacher.token, body });
                expect([reply.status, reply.body]).toEqual([400, { error: "malformed" }]);
            }
            expect((await view(teacher, created.id)).body.class.members).toHaveLength(1);
        });
    });

    describe("deleting a class", () => {
        it("removes it and every membership, for everyone", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            await joined(bob, created.code);

            const deleted = await call("DELETE", `/v1/classes/${created.id}`, { token: teacher.token });
            expect([deleted.status, deleted.body]).toEqual([204, null]);
            expect(count("SELECT COUNT(*) FROM class_members WHERE class_id = ?1", created.id)).toBe(0);
            expect((await view(teacher, created.id)).body).toEqual({ error: "class_not_found" });
            expect((await view(anna, created.id)).body).toEqual({ error: "class_not_found" });
            expect((await call("GET", "/v1/classes", { token: bob.token })).body.joined).toEqual([]);
            expect((await call("GET", `/v1/classes/preview?code=${created.code}`)).status).toBe(404);

            const again = await call("DELETE", `/v1/classes/${created.id}`, { token: teacher.token });
            expect([again.status, again.body]).toEqual([404, { error: "class_not_found" }]);
        });
    });

    describe("deleting an account", () => {
        const deleteAccount = (account: Account) =>
            call("DELETE", "/v1/account", { token: account.token, body: { password: PASSWORD } });

        it("takes a teacher's classes and their memberships with it", async () => {
            const leaving = await register("Leaving_Teacher", "teacher");
            const created = await newClass(leaving);
            await joined(anna, created.code);

            expect((await deleteAccount(leaving)).status).toBe(204);
            expect(count("SELECT COUNT(*) FROM classes WHERE owner_id = ?1", leaving.id)).toBe(0);
            expect(count("SELECT COUNT(*) FROM class_members WHERE class_id = ?1", created.id)).toBe(0);
            expect((await call("GET", "/v1/classes", { token: anna.token })).body.joined).toEqual([]);
        });

        it("takes a student's memberships with it, and the teacher no longer sees them", async () => {
            const leaving = await register("Leaving_Student", "student");
            const created = await newClass();
            await joined(leaving, created.code);
            await joined(anna, created.code);

            expect((await deleteAccount(leaving)).status).toBe(204);
            expect(count("SELECT COUNT(*) FROM class_members WHERE user_id = ?1", leaving.id)).toBe(0);
            const members = (await view(teacher, created.id)).body.class.members;
            expect(members.map((m: Json) => m.username)).toEqual(["anna"]);
        });
    });

    // ── Throttling and failures ──────────────────────────────────────────────

    describe("throttling a teacher's writes", () => {
        it("covers creating, changing, recoding, removing, deleting and switching roles", async () => {
            const created = await newClass();
            const seen: string[] = [];
            const env = baseEnv({ RL_CLASS_WRITE: limiter(() => true, seen) });
            const routes: [string, string, unknown][] = [
                ["POST", "/v1/classes", { name: "Git" }],
                ["POST", `/v1/classes/${created.id}`, { name: "Git" }],
                ["POST", `/v1/classes/${created.id}/code`, undefined],
                ["POST", `/v1/classes/${created.id}/remove`, { username: "anna" }],
                ["DELETE", `/v1/classes/${created.id}`, undefined],
                ["POST", "/v1/account/role", { role: "teacher" }],
            ];
            for (const [method, path, body] of routes) {
                const reply = await call(method, path, { token: teacher.token, body, env });
                expect([reply.status, reply.body, reply.headers.get("Retry-After")], `${method} ${path}`).toEqual([
                    429,
                    { error: "rate_limited" },
                    "60",
                ]);
            }
            expect(new Set(seen)).toEqual(new Set([`class:write:${teacher.id}`]));
            expect((await view(teacher, created.id)).body.class.code).toBe(created.code);
        });

        it("does not throttle reading or leaving", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            const env = baseEnv({ RL_CLASS_WRITE: limiter(() => true) });
            expect((await call("GET", "/v1/classes", { token: teacher.token, env })).status).toBe(200);
            expect((await call("GET", `/v1/classes/${created.id}`, { token: teacher.token, env })).status).toBe(200);
            expect((await call("POST", `/v1/classes/${created.id}/leave`, { token: anna.token, env })).status).toBe(
                204,
            );
        });
    });

    describe("throttling how often a class is opened", () => {
        it("covers opening a class and saving it, per account, since both read the whole dashboard", async () => {
            const created = await newClass();
            await joined(anna, created.code);
            const seen: string[] = [];
            const env = baseEnv({ RL_CLASS_READ: limiter(() => true, seen) });

            const opened = await call("GET", `/v1/classes/${created.id}`, { token: teacher.token, env });
            expect([opened.status, opened.body, opened.headers.get("Retry-After")]).toEqual([
                429,
                { error: "rate_limited" },
                "30",
            ]);
            const saved = await call("POST", `/v1/classes/${created.id}`, {
                token: teacher.token,
                body: { name: "Renamed" },
                env,
            });
            expect([saved.status, saved.body]).toEqual([429, { error: "rate_limited" }]);
            // A refused save changes nothing.
            expect((await view(teacher, created.id)).body.class.name).toBe(created.name);

            const student = await call("GET", `/v1/classes/${created.id}`, { token: anna.token, env });
            expect(student.status).toBe(429);
            expect(new Set(seen)).toEqual(new Set([`class:read:${teacher.id}`, `class:read:${anna.id}`]));
        });

        it("leaves the class list, joining and leaving alone", async () => {
            const created = await newClass();
            const env = baseEnv({ RL_CLASS_READ: limiter(() => true) });
            expect((await call("GET", "/v1/classes", { token: teacher.token, env })).status).toBe(200);
            expect((await join(anna, created.code, env)).status).toBe(200);
            expect((await call("POST", `/v1/classes/${created.id}/leave`, { token: anna.token, env })).status).toBe(
                204,
            );
        });
    });

    describe("when the database fails", () => {
        it("reports an exhausted daily quota as such, so the client waits instead of giving up", async () => {
            const env = baseEnv({
                DB: asD1(sqlite!, sql =>
                    sql.includes("classes") ? new Error("D1_ERROR: Exceeded daily free tier row read limit") : null,
                ),
            });
            const reply = await call("GET", "/v1/classes", { token: teacher.token, env });
            expect([reply.status, reply.body, reply.headers.get("Retry-After")]).toEqual([
                503,
                { error: "storage_quota_exhausted" },
                "3600",
            ]);
        });

        it("answers anything else with a plain 500 and no detail", async () => {
            const env = baseEnv({
                DB: asD1(sqlite!, sql =>
                    sql.includes("class_members") ? new Error("SQLITE_BUSY: secret detail") : null,
                ),
            });
            const reply = await call("POST", "/v1/classes/join", {
                token: anna.token,
                body: { code: "ZZZZZZZZ" },
                env,
            });
            expect([reply.status, reply.body]).toEqual([500, { error: "internal_error" }]);
        });
    });
});
