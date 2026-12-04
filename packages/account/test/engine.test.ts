import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { createAccountClient } from "../src/client";
import { createAccountEngine, type AccountEngine } from "../src/engine";
import { mergeEntry, type LevelEntry } from "../src/levels";
import { createOutbox } from "../src/outbox";
import { createSessionStore } from "../src/session";
import { createMemoryProgress, createMockServer, type MockServer } from "./mockServer";

const T1 = "2026-01-01T10:00:00.000Z";
const T2 = "2026-01-02T10:00:00.000Z";
const T3 = "2026-01-03T10:00:00.000Z";

let server: MockServer;
let progress: ReturnType<typeof createMemoryProgress>;
let outbox: ReturnType<typeof createOutbox<LevelEntry>>;
let engine: AccountEngine;
let stop: () => void;

function setup(options: { baseUrl?: string; signedUpAs?: string } = {}) {
    outbox = createOutbox<LevelEntry>({
        storageKey: "sql-mastery-outbox",
        keyOf: entry => entry.id,
        merge: mergeEntry,
    });
    engine = createAccountEngine({
        client: createAccountClient({
            baseUrl: options.baseUrl ?? "https://api.test",
            app: "sql",
            fetch: server.fetch,
        }),
        session: createSessionStore("sql"),
        outbox,
        progress,
        debounceMs: 1_000,
        backoffMs: [2_000, 8_000],
    });
    stop = engine.start();
}

/** A local completion as the app records one: saved, queued if signed in, then announced. */
function complete(id: string, stars: 1 | 2 | 3, at: string) {
    if (engine.getSnapshot().username) outbox.enqueue({ id, stars, at });
    progress.complete(id, stars, at);
}

const flushAsync = () => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
    vi.useFakeTimers();
    server = createMockServer();
    progress = createMemoryProgress();
});

afterEach(() => {
    stop?.();
    vi.useRealTimers();
    localStorage.clear();
});

describe("signing in", () => {
    it("merges both saves and pushes what the account lacks", async () => {
        server.users.set("mika", {
            password: "secret password",
            levels: { b: { stars: 3, at: T3 }, c: { stars: 1, at: T1 } },
        });
        progress = createMemoryProgress({ a: { stars: 2, at: T1 }, b: { stars: 1, at: T2 } });
        setup();

        const result = await engine.signIn(" mika ", "secret password");
        expect(result.ok).toBe(true);
        await flushAsync();

        // This device now has the union, with the better result per level.
        expect(progress.read()).toEqual({
            a: { stars: 2, at: T1 },
            b: { stars: 3, at: T2 },
            c: { stars: 1, at: T1 },
        });
        // Only "a" was missing from the account; "b" has more stars there already.
        expect(server.syncs).toEqual([{ levels: [{ id: "a", stars: 2, at: T1 }], cursor: null }]);
        expect(server.levelsOf("mika")).toMatchObject({ a: { stars: 2 }, b: { stars: 3 }, c: { stars: 1 } });
        expect(engine.getSnapshot()).toMatchObject({
            username: "mika",
            role: "student",
            status: "synced",
            pendingCount: 0,
        });
        expect(localStorage.getItem("sql-mastery-token")).toBe("token-1");
        expect(outbox.size()).toBe(0);
    });

    it("registers without a role and makes no sync request when there is nothing to push", async () => {
        setup();
        const result = await engine.register("Neu", "a long password");
        expect(result.ok).toBe(true);
        await flushAsync();
        expect(server.log).toEqual(["POST /v1/auth/register", "GET /v1/apps/sql/state"]);
        expect(engine.getSnapshot().status).toBe("synced");
    });

    it("reports a wrong password without storing anything", async () => {
        server.users.set("mika", { password: "right one", levels: {} });
        setup();
        expect(await engine.signIn("mika", "wrong one")).toMatchObject({ ok: false, code: "invalid_credentials" });
        expect(engine.getSnapshot().username).toBeNull();
        expect(localStorage.getItem("sql-mastery-token")).toBeNull();
    });

    it("still queues this device's progress when the first pull fails, and retries it", async () => {
        server.users.set("mika", { password: "pw", levels: { z: { stars: 1, at: T1 } } });
        server.catalog.add("z");
        progress = createMemoryProgress({ a: { stars: 3, at: T1 } });
        setup();
        await engine.signIn("mika", "pw");
        server.fail("network");
        await flushAsync();
        expect(engine.getSnapshot()).toMatchObject({ status: "offline", lastError: "network_error" });

        await vi.advanceTimersByTimeAsync(2_000);
        expect(engine.getSnapshot().status).toBe("synced");
        expect(progress.read()).toMatchObject({ a: { stars: 3 }, z: { stars: 1 } });
        expect(server.levelsOf("mika")).toMatchObject({ a: { stars: 3 } });
    });
});

describe("while signed in", () => {
    beforeEach(async () => {
        server.users.set("mika", { password: "pw", levels: {} });
        setup();
        await engine.signIn("mika", "pw");
        await flushAsync();
        server.log.length = 0;
    });

    it("uploads a completion once, after the debounce, with the cursor", async () => {
        progress.cursor = () => "b";
        complete("a", 3, T1);
        complete("a", 3, T1);
        expect(engine.getSnapshot().pendingCount).toBe(1);
        await vi.advanceTimersByTimeAsync(999);
        expect(server.syncs).toHaveLength(0);
        await vi.advanceTimersByTimeAsync(1);
        expect(server.syncs).toEqual([{ levels: [{ id: "a", stars: 3, at: T1 }], cursor: "b" }]);
        expect(engine.getSnapshot()).toMatchObject({ status: "synced", pendingCount: 0 });
        expect(engine.getSnapshot().lastSavedAt).toEqual(expect.any(String));
    });

    it("keeps the queue offline and retries with backoff", async () => {
        server.fail("network", 2);
        complete("a", 2, T1);
        await vi.advanceTimersByTimeAsync(1_000);
        expect(engine.getSnapshot()).toMatchObject({ status: "offline", pendingCount: 1 });
        await vi.advanceTimersByTimeAsync(2_000);
        expect(engine.getSnapshot().status).toBe("offline");
        // The second failure waits the next step of the backoff.
        await vi.advanceTimersByTimeAsync(7_999);
        expect(server.levelsOf("mika")).toEqual({});
        await vi.advanceTimersByTimeAsync(1);
        expect(server.levelsOf("mika")).toEqual({ a: { stars: 2, at: T1 } });
        expect(engine.getSnapshot()).toMatchObject({ status: "synced", pendingCount: 0 });
    });

    it("uploads at once when the browser comes back online", async () => {
        server.fail("network");
        complete("a", 2, T1);
        await vi.advanceTimersByTimeAsync(1_000);
        expect(engine.getSnapshot().status).toBe("offline");
        window.dispatchEvent(new Event("online"));
        await flushAsync();
        expect(engine.getSnapshot().status).toBe("synced");
    });

    it("pauses on the daily storage quota", async () => {
        server.fail("quota");
        complete("a", 1, T1);
        await vi.advanceTimersByTimeAsync(1_000);
        expect(engine.getSnapshot()).toMatchObject({ status: "paused", lastError: "storage_quota_exhausted" });
        await vi.advanceTimersByTimeAsync(2_000);
        expect(engine.getSnapshot().status).toBe("synced");
    });

    it("drops ids the server does not know instead of retrying them forever", async () => {
        complete("unknown-level", 3, T1);
        complete("a", 1, T2);
        await vi.advanceTimersByTimeAsync(1_000);
        expect(server.syncs.at(-1)?.levels.map(entry => entry.id)).toEqual(["unknown-level", "a"]);
        expect(engine.getSnapshot()).toMatchObject({ status: "synced", pendingCount: 0 });
        // The local save keeps it: the learner did finish that level.
        expect(progress.read()["unknown-level"]).toBeDefined();

        await engine.syncNow();
        expect(server.syncs).toHaveLength(1);
    });

    it("drops a batch the server refuses as malformed instead of retrying it forever", async () => {
        const original = server.fetch;
        let refused = 0;
        const fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
            if (String(input).endsWith("/sync") && refused++ === 0) {
                return new Response(JSON.stringify({ error: "malformed" }), { status: 400 });
            }
            return original(input, init);
        });
        server.fetch = fetch as typeof globalThis.fetch;
        stop();
        setup();
        await flushAsync();

        complete("a", 2, T1);
        await vi.advanceTimersByTimeAsync(1_000);
        expect(engine.getSnapshot()).toMatchObject({ status: "paused", lastError: "malformed", pendingCount: 0 });
        await vi.advanceTimersByTimeAsync(60_000);
        expect(refused).toBe(1);
        // The level is still on this device.
        expect(progress.read()).toEqual({ a: { stars: 2, at: T1 } });
    });

    it("sends an improvement made while a request was in flight", async () => {
        complete("a", 1, T1);
        await vi.advanceTimersByTimeAsync(999);
        const sync = vi.advanceTimersByTimeAsync(1);
        complete("a", 3, T1);
        await sync;
        await vi.advanceTimersByTimeAsync(1_000);
        expect(server.levelsOf("mika")).toEqual({ a: { stars: 3, at: T1 } });
        expect(outbox.size()).toBe(0);
    });

    it("pulls progress made on another device on Sync now", async () => {
        server.users.get("mika")!.levels.c = { stars: 2, at: T3 };
        await engine.syncNow();
        expect(progress.read()).toEqual({ c: { stars: 2, at: T3 } });
        expect(server.log).toEqual(["GET /v1/apps/sql/state"]);
        // Nothing was uploaded, so nothing was "saved".
        expect(engine.getSnapshot().lastSavedAt).toBeNull();
    });

    it("ends the session on a dead token but keeps the queue", async () => {
        server.sessions.clear();
        complete("a", 2, T1);
        await vi.advanceTimersByTimeAsync(1_000);
        expect(engine.getSnapshot()).toMatchObject({ username: null, status: "idle", sessionExpired: true });
        expect(localStorage.getItem("sql-mastery-token")).toBeNull();
        expect(outbox.size()).toBe(1);
        expect(progress.read()).toEqual({ a: { stars: 2, at: T1 } });
    });

    it("signs out without touching this device's progress", async () => {
        complete("a", 2, T1);
        await engine.signOut();
        expect(engine.getSnapshot()).toMatchObject({ username: null, status: "idle", sessionExpired: false });
        expect(progress.read()).toEqual({ a: { stars: 2, at: T1 } });
        expect(server.log).toContain("POST /v1/auth/logout");
        await vi.advanceTimersByTimeAsync(5_000);
        expect(server.syncs).toHaveLength(0);
    });

    it("signs itself back in after a password change", async () => {
        expect(await engine.changePassword("new password")).toEqual({ ok: true });
        expect(engine.getSnapshot().username).toBe("mika");
        expect(localStorage.getItem("sql-mastery-token")).toBe("token-2");
        complete("a", 1, T1);
        await vi.advanceTimersByTimeAsync(1_000);
        expect(server.levelsOf("mika")).toEqual({ a: { stars: 1, at: T1 } });
    });

    it("does not lose an upload that was in flight during a password change", async () => {
        complete("a", 2, T1);
        const release = server.hold("/sync");
        await vi.advanceTimersByTimeAsync(1_000);
        expect(engine.getSnapshot().status).toBe("syncing");

        // The change revokes the token the held upload carries, so that upload answers 401.
        expect(await engine.changePassword("new password")).toEqual({ ok: true });
        release();
        await vi.advanceTimersByTimeAsync(0);

        expect(engine.getSnapshot()).toMatchObject({ username: "mika", sessionExpired: false, status: "synced" });
        expect(localStorage.getItem("sql-mastery-username")).toBe("mika");
        expect(server.levelsOf("mika")).toEqual({ a: { stars: 2, at: T1 } });
        expect(outbox.size()).toBe(0);
    });

    it("does not sign back in after a sign-out during a password change", async () => {
        const release = server.hold("/login");
        const changing = engine.changePassword("new password");
        await flushAsync();
        await engine.signOut();
        release();
        await changing;
        expect(engine.getSnapshot().username).toBeNull();
        expect(localStorage.getItem("sql-mastery-token")).toBeNull();
    });

    it("renames the stored session", async () => {
        expect(await engine.changeUsername("Mila ")).toEqual({ ok: true, username: "Mila" });
        expect(engine.getSnapshot().username).toBe("Mila");
        expect(localStorage.getItem("sql-mastery-username")).toBe("Mila");
    });

    it("resets this app in the account and on this device", async () => {
        complete("a", 2, T1);
        await vi.advanceTimersByTimeAsync(1_000);
        expect(await engine.resetProgress()).toEqual({ ok: true });
        expect(server.levelsOf("mika")).toEqual({});
        expect(progress.read()).toEqual({});
        expect(outbox.size()).toBe(0);
        expect(engine.getSnapshot()).toMatchObject({ username: "mika", status: "synced" });
    });

    it("lets an upload in flight land before resetting, so nothing comes back", async () => {
        complete("a", 2, T1);
        const release = server.hold("/sync");
        await vi.advanceTimersByTimeAsync(1_000);

        const resetting = engine.resetProgress();
        await flushAsync();
        // The reset waits for the upload instead of racing it.
        expect(server.log.filter(entry => entry.endsWith("/reset"))).toHaveLength(0);
        release();
        expect(await resetting).toEqual({ ok: true });
        await vi.advanceTimersByTimeAsync(5_000);

        expect(server.levelsOf("mika")).toEqual({});
        expect(progress.read()).toEqual({});
        expect(engine.getSnapshot().status).toBe("synced");
    });

    it("keeps the queue when the reset fails", async () => {
        complete("a", 2, T1);
        server.fail("server");
        expect(await engine.resetProgress()).toMatchObject({ ok: false, code: "internal" });
        expect(progress.read()).toEqual({ a: { stars: 2, at: T1 } });
        await vi.advanceTimersByTimeAsync(1_000);
        expect(server.levelsOf("mika")).toEqual({ a: { stars: 2, at: T1 } });
    });

    it("keeps the session when the delete password is wrong", async () => {
        expect(await engine.deleteAccount("nope")).toMatchObject({ ok: false, code: "invalid_credentials" });
        expect(engine.getSnapshot().username).toBe("mika");
    });

    it("deletes the account and keeps this device's progress", async () => {
        complete("a", 2, T1);
        expect(await engine.deleteAccount("pw")).toEqual({ ok: true });
        expect(server.users.has("mika")).toBe(false);
        expect(engine.getSnapshot()).toMatchObject({ username: null, sessionExpired: false });
        expect(progress.read()).toEqual({ a: { stars: 2, at: T1 } });
        expect(outbox.size()).toBe(0);
    });

    it("follows a sign-out in another tab", async () => {
        localStorage.removeItem("sql-mastery-token");
        window.dispatchEvent(new StorageEvent("storage", { key: "sql-mastery-token" }));
        expect(engine.getSnapshot().username).toBeNull();
    });
});

describe("restoring a session", () => {
    it("pulls the account's progress and pushes the device's on start", async () => {
        server.users.set("mika", { password: "pw", levels: { b: { stars: 2, at: T2 } } });
        server.sessions.set("stored", "mika");
        localStorage.setItem("sql-mastery-token", "stored");
        localStorage.setItem("sql-mastery-username", "mika");
        localStorage.setItem("sql-mastery-role", "teacher");
        progress = createMemoryProgress({ a: { stars: 1, at: T1 } });
        setup();
        expect(engine.getSnapshot()).toMatchObject({ username: "mika", role: "teacher" });
        await flushAsync();
        expect(progress.read()).toEqual({ a: { stars: 1, at: T1 }, b: { stars: 2, at: T2 } });
        expect(server.levelsOf("mika")).toMatchObject({ a: { stars: 1 } });
        expect(engine.getSnapshot().status).toBe("synced");
    });

    it("does nothing at all without a base URL", async () => {
        localStorage.setItem("sql-mastery-token", "stored");
        localStorage.setItem("sql-mastery-username", "mika");
        const fetch = vi.spyOn(server, "fetch");
        setup({ baseUrl: "" });
        await flushAsync();
        expect(engine.getSnapshot().username).toBeNull();
        expect(fetch).not.toHaveBeenCalled();
        expect(server.log).toEqual([]);
    });

    it("pauses quietly against a Worker without this app's routes", async () => {
        server = createMockServer({ app: "other" });
        server.users.set("mika", { password: "pw", levels: {} });
        setup();
        await engine.signIn("mika", "pw");
        await flushAsync();
        expect(engine.getSnapshot()).toMatchObject({ status: "paused", lastError: "unknown_app", username: "mika" });
        await vi.advanceTimersByTimeAsync(60_000);
        // Not retried on its own: it would fail the same way.
        expect(server.log.filter(line => line.includes("/apps/"))).toHaveLength(1);
    });
});
