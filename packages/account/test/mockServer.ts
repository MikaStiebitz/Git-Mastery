import type { LevelMap, LevelRecord } from "../src/levels";

/**
 * An in-memory Worker that speaks the app-scoped account contract, for tests: register, login,
 * logout, check-username, password, username, delete, and GET state / POST sync / POST reset under
 * /v1/apps/:app. `fail` makes the next requests fail in a chosen way.
 */

export interface MockServer {
    fetch: typeof fetch;
    users: Map<string, { password: string; levels: Record<string, LevelRecord> }>;
    sessions: Map<string, string>;
    /** Every request, as "METHOD /path". */
    log: string[];
    /** Bodies of every sync request. */
    syncs: { levels: { id: string; stars: number; at: string }[]; cursor?: string | null }[];
    catalog: Set<string>;
    fail(kind: "network" | "server" | "quota" | "unauthorized" | "rate", times?: number): void;
    /**
     * Hold every request whose path ends with `suffix` before the server sees it, until the returned
     * release is called: a slow request, for races with whatever happens meanwhile.
     */
    hold(suffix: string): () => void;
    levelsOf(username: string): LevelMap;
}

const json = (body: unknown, status = 200) =>
    new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

export function createMockServer(options: { catalog?: string[]; app?: string } = {}): MockServer {
    const app = options.app ?? "sql";
    const users = new Map<string, { password: string; levels: Record<string, LevelRecord> }>();
    const sessions = new Map<string, string>();
    const log: string[] = [];
    const syncs: MockServer["syncs"] = [];
    const catalog = new Set(options.catalog ?? ["a", "b", "c", "d"]);
    let failures: { kind: Parameters<MockServer["fail"]>[0]; times: number } | null = null;
    let nextToken = 1;
    let holding: { suffix: string; waiting: (() => void)[] } | null = null;

    const issue = (username: string) => {
        const token = `token-${nextToken++}`;
        sessions.set(token, username);
        return token;
    };

    const state = (username: string) => ({ app, levels: { ...users.get(username)!.levels }, cursor: null });

    const handler = async (input: RequestInfo | URL, init?: RequestInit): Promise<Response> => {
        const url = new URL(String(input));
        const method = init?.method ?? "GET";
        const path = url.pathname;
        log.push(`${method} ${path}`);

        if (holding && path.endsWith(holding.suffix)) {
            const { waiting } = holding;
            await new Promise<void>(resolve => waiting.push(resolve));
        }

        if (failures && failures.times > 0) {
            failures.times -= 1;
            const { kind } = failures;
            if (failures.times === 0) failures = null;
            if (kind === "network") throw new TypeError("Failed to fetch");
            if (kind === "server") return json({ error: "internal" }, 500);
            if (kind === "quota") return json({ error: "storage_quota_exhausted" }, 503);
            if (kind === "rate") return json({ error: "rate_limited" }, 429);
            if (kind === "unauthorized") return json({ error: "unauthorized" }, 401);
        }

        const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : {};

        if (path === "/v1/auth/register" && method === "POST") {
            const username = String(body.username);
            if (users.has(username.toLowerCase())) return json({ error: "username_taken" }, 409);
            users.set(username.toLowerCase(), { password: String(body.password), levels: {} });
            return json({
                token: issue(username.toLowerCase()),
                expiresAt: "2030-01-01T00:00:00.000Z",
                username,
                role: body.role ?? "student",
                state: { completedLevels: { git: [1] } },
            });
        }
        if (path === "/v1/auth/login" && method === "POST") {
            const user = users.get(String(body.username).toLowerCase());
            if (!user || user.password !== body.password) return json({ error: "invalid_credentials" }, 401);
            return json({
                token: issue(String(body.username).toLowerCase()),
                expiresAt: "2030-01-01T00:00:00.000Z",
                username: body.username,
                role: "student",
                state: { completedLevels: {} },
            });
        }
        if (path === "/v1/auth/check-username" && method === "POST") {
            const name = String(body.username);
            if (name === "admin") return json({ available: false, reason: "reserved" });
            return json({ available: !users.has(name.toLowerCase()) });
        }

        const auth = (init?.headers as Record<string, string> | undefined)?.Authorization ?? "";
        const username = sessions.get(auth.replace(/^Bearer /, ""));
        if (!username) return json({ error: "unauthorized" }, 401);
        const user = users.get(username)!;

        if (path === "/v1/auth/logout" && method === "POST") {
            sessions.delete(auth.replace(/^Bearer /, ""));
            return new Response(null, { status: 204 });
        }
        if (path === "/v1/account/password" && method === "POST") {
            user.password = String(body.newPassword);
            for (const [token, owner] of sessions) if (owner === username) sessions.delete(token);
            return new Response(null, { status: 204 });
        }
        if (path === "/v1/account/username" && method === "POST") {
            return json({ username: body.newUsername });
        }
        if (path === "/v1/account" && method === "DELETE") {
            if (body.password !== user.password) return json({ error: "invalid_credentials" }, 401);
            users.delete(username);
            return new Response(null, { status: 204 });
        }

        const match = /^\/v1\/apps\/([^/]+)\/(state|sync|reset)$/.exec(path);
        if (match) {
            if (match[1] !== app) return json({ error: "unknown_app" }, 404);
            if (match[2] === "state" && method === "GET") return json(state(username));
            if (match[2] === "reset" && method === "POST") {
                user.levels = {};
                return json(state(username));
            }
            if (match[2] === "sync" && method === "POST") {
                const payload = body as MockServer["syncs"][number];
                if (!Array.isArray(payload.levels) || payload.levels.length > 100) {
                    return json({ error: "malformed" }, 400);
                }
                syncs.push(payload);
                const rejected: string[] = [];
                for (const entry of payload.levels) {
                    if (!catalog.has(entry.id)) {
                        rejected.push(entry.id);
                        continue;
                    }
                    const stored = user.levels[entry.id];
                    if (!stored) user.levels[entry.id] = { stars: entry.stars as 1 | 2 | 3, at: entry.at };
                    else if (entry.stars > stored.stars) stored.stars = entry.stars as 1 | 2 | 3;
                }
                return json({ ...state(username), rejected });
            }
        }
        return json({ error: "not_found" }, 404);
    };

    return {
        fetch: handler as typeof fetch,
        users,
        sessions,
        log,
        syncs,
        catalog,
        fail(kind, times = 1) {
            failures = { kind, times };
        },
        hold(suffix) {
            const held = { suffix, waiting: [] as (() => void)[] };
            holding = held;
            return () => {
                if (holding === held) holding = null;
                for (const resolve of held.waiting.splice(0)) resolve();
            };
        },
        levelsOf: username => users.get(username.toLowerCase())?.levels ?? {},
    };
}

/** A level-progress source over a plain object, standing in for an app's localStorage store. */
export function createMemoryProgress(initial: LevelMap = {}) {
    let levels: LevelMap = initial;
    const listeners = new Set<() => void>();
    return {
        read: () => levels,
        write(next: LevelMap) {
            levels = next;
            for (const listener of listeners) listener();
        },
        subscribe(listener: () => void) {
            listeners.add(listener);
            return () => void listeners.delete(listener);
        },
        cursor: () => null as string | null,
        /** A local completion, the way an app records one. */
        complete(id: string, stars: 1 | 2 | 3, at: string) {
            this.write({ ...levels, [id]: { stars, at } });
        },
    };
}
