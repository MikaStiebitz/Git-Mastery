import { describe, expect, it, vi } from "vitest";

import { createAccountClient, MAX_LEVELS_PER_SYNC, normalizeBaseUrl } from "../src/client";

function respond(status: number, body?: unknown) {
    return vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) =>
        status === 204
            ? new Response(null, { status })
            : new Response(body === undefined ? "not json" : JSON.stringify(body), { status }),
    );
}

const at = "2026-01-01T10:00:00.000Z";

/** The body a mocked fetch was called with, parsed. */
function bodyOf(fetch: ReturnType<typeof respond>, call = 0): Record<string, unknown> {
    return JSON.parse(String(fetch.mock.calls[call]![1]!.body)) as Record<string, unknown>;
}

describe("createAccountClient", () => {
    it("joins paths onto a trimmed base URL and sends JSON with the bearer token", async () => {
        const fetch = respond(200, { app: "sql", levels: {}, cursor: null, rejected: [] });
        const client = createAccountClient({ baseUrl: " https://api.example.test/// ", app: "sql", fetch });

        await client.syncApp("tok", { levels: [{ id: "a", stars: 3, at }], cursor: "b" });

        expect(fetch).toHaveBeenCalledTimes(1);
        const [url, init] = fetch.mock.calls[0]!;
        expect(url).toBe("https://api.example.test/v1/apps/sql/sync");
        expect(init!.method).toBe("POST");
        expect(init!.headers).toEqual({ "Content-Type": "application/json", Authorization: "Bearer tok" });
        expect(bodyOf(fetch)).toEqual({ levels: [{ id: "a", stars: 3, at }], cursor: "b" });
    });

    it("leaves the cursor out when none is given", async () => {
        const fetch = respond(200, { app: "sql", levels: {}, cursor: null, rejected: [] });
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch });
        await client.syncApp("tok", { levels: [] });
        expect(bodyOf(fetch)).toEqual({ levels: [] });
    });

    it("refuses more than one batch per request", async () => {
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch: respond(200, {}) });
        const levels = Array.from({ length: MAX_LEVELS_PER_SYNC + 1 }, (_, i) => ({
            id: `l${i}`,
            stars: 1 as const,
            at,
        }));
        await expect(client.syncApp("tok", { levels })).rejects.toThrow(/at most 100/);
    });

    it("reads the app state and drops malformed levels", async () => {
        const fetch = respond(200, {
            app: "sql",
            levels: {
                good: { stars: 2, at },
                badStars: { stars: 5, at },
                badTime: { stars: 1, at: "yesterday" },
                notAnObject: 3,
            },
            cursor: "good",
        });
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch });
        const result = await client.fetchAppState("tok");
        expect(fetch.mock.calls[0]![0]).toBe("https://api.test/v1/apps/sql/state");
        expect(result).toEqual({ ok: true, app: "sql", levels: { good: { stars: 2, at } }, cursor: "good" });
    });

    it("passes the rejected ids through from a sync", async () => {
        const fetch = respond(200, { app: "sql", levels: {}, cursor: null, rejected: ["nope", 7] });
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch });
        const result = await client.syncApp("tok", { levels: [{ id: "nope", stars: 1, at }] });
        expect(result.ok && result.rejected).toEqual(["nope"]);
    });

    it("resets only this app's routes", async () => {
        const fetch = respond(200, { app: "sql", levels: {}, cursor: null });
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch });
        const result = await client.resetApp("tok");
        const [url, init] = fetch.mock.calls[0]!;
        expect(url).toBe("https://api.test/v1/apps/sql/reset");
        expect(init!.method).toBe("POST");
        expect(result).toEqual({ ok: true, app: "sql", levels: {}, cursor: null });
    });

    it("keeps only the session from a register answer, not Git Mastery's save", async () => {
        const fetch = respond(200, {
            token: "t1",
            expiresAt: at,
            username: "Mika",
            role: "teacher",
            state: { completedLevels: { intro: [1] }, coins: 9 },
        });
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch });
        const result = await client.register("Mika", "a long password");
        expect(result).toEqual({ ok: true, token: "t1", expiresAt: at, username: "Mika", role: "teacher" });
        // No role is sent unless one is chosen: the Worker then makes a learner's account.
        expect(bodyOf(fetch)).toEqual({ username: "Mika", password: "a long password" });
    });

    it("sends a chosen role on register", async () => {
        const fetch = respond(200, { token: "t1", expiresAt: at, username: "Mika" });
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch });
        const result = await client.register("Mika", "pw", "teacher");
        expect(bodyOf(fetch).role).toBe("teacher");
        expect(result.ok && result.role).toBeUndefined();
    });

    it("treats a login answer without a token as a bad response", async () => {
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch: respond(200, {}) });
        expect(await client.login("a", "b")).toMatchObject({ ok: false, code: "bad_response" });
    });

    it("calls the shared account routes", async () => {
        const fetch = vi.fn(async (url: RequestInfo | URL, _init?: RequestInit) =>
            String(url).endsWith("/username")
                ? new Response(JSON.stringify({ username: "New" }), { status: 200 })
                : String(url).endsWith("/check-username")
                  ? new Response(JSON.stringify({ available: false, reason: "reserved" }), { status: 200 })
                  : new Response(null, { status: 204 }),
        );
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch: fetch as never });

        expect(await client.logout("tok")).toEqual({ ok: true });
        expect(await client.changePassword("tok", "new password")).toEqual({ ok: true });
        expect(await client.changeUsername("tok", "New")).toEqual({ ok: true, username: "New" });
        expect(await client.deleteAccount("tok", "pw")).toEqual({ ok: true });
        expect(await client.checkUsername("admin")).toEqual({ ok: true, available: false, reason: "reserved" });

        const calls = fetch.mock.calls.map(([url, init]) => `${init!.method} ${url}`);
        expect(calls).toEqual([
            "POST https://api.test/v1/auth/logout",
            "POST https://api.test/v1/account/password",
            "POST https://api.test/v1/account/username",
            "DELETE https://api.test/v1/account",
            "POST https://api.test/v1/auth/check-username",
        ]);
        expect(JSON.parse(String(fetch.mock.calls[3]![1]!.body))).toEqual({ password: "pw" });
    });

    it.each([
        [429, { error: "rate_limited" }, "rate_limited", true],
        [503, { error: "storage_quota_exhausted" }, "storage_quota_exhausted", true],
        [500, undefined, "http_error", true],
        [400, { error: "invalid_username", reason: "too_short" }, "invalid_username", false],
        [401, { error: "unauthorized" }, "unauthorized", false],
        [404, { error: "unknown_app" }, "unknown_app", false],
    ])("maps HTTP %i to a failure the caller can act on", async (status, body, code, retryable) => {
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch: respond(status, body) });
        const result = await client.fetchAppState("tok");
        expect(result).toMatchObject({ ok: false, code, status, retryable });
        if (status === 400) expect(result).toMatchObject({ reason: "too_short" });
    });

    it("turns a thrown fetch into a retryable network error", async () => {
        const fetch = vi.fn(async () => {
            throw new TypeError("Failed to fetch");
        });
        const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch });
        expect(await client.login("a", "b")).toEqual({ ok: false, code: "network_error", status: 0, retryable: true });
    });

    it("aborts a request that takes too long", async () => {
        vi.useFakeTimers();
        try {
            const fetch = vi.fn(
                (_url: string, init: RequestInit) =>
                    new Promise<Response>((_resolve, reject) =>
                        init.signal!.addEventListener("abort", () => reject(new DOMException("aborted", "AbortError"))),
                    ),
            );
            const client = createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch: fetch as never });
            const pending = client.fetchAppState("tok");
            await vi.advanceTimersByTimeAsync(12_000);
            expect(await pending).toMatchObject({ ok: false, code: "network_error" });
        } finally {
            vi.useRealTimers();
        }
    });

    it("makes no request at all without a base URL", async () => {
        const fetch = vi.fn();
        const client = createAccountClient({ baseUrl: "", app: "sql", fetch });
        expect(client.enabled).toBe(false);
        expect(await client.login("a", "b")).toMatchObject({ ok: false, code: "accounts_disabled" });
        expect(fetch).not.toHaveBeenCalled();
    });

    it("uses the global fetch when none is injected", async () => {
        const fetch = respond(200, { app: "sql", levels: {}, cursor: null });
        vi.stubGlobal("fetch", fetch);
        try {
            const client = createAccountClient({ baseUrl: "https://api.test", app: "sql" });
            await client.fetchAppState("tok");
            expect(fetch).toHaveBeenCalledTimes(1);
        } finally {
            vi.unstubAllGlobals();
        }
    });

    it("refuses Git Mastery and malformed app ids", () => {
        expect(() => createAccountClient({ baseUrl: "https://api.test", app: "git" })).toThrow();
        expect(() => createAccountClient({ baseUrl: "https://api.test", app: "SQL/../x" })).toThrow();
    });
});

describe("normalizeBaseUrl", () => {
    it("trims space and trailing slashes", () => {
        expect(normalizeBaseUrl(" https://a.test/ ")).toBe("https://a.test");
        expect(normalizeBaseUrl(undefined)).toBe("");
        expect(normalizeBaseUrl("")).toBe("");
    });
});
