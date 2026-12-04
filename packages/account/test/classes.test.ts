import { describe, expect, it, vi } from "vitest";

import { createClassroomClient, formatCode, isValidCode, normalizeCode, parseClassId } from "../src/classes";
import { createAccountClient } from "../src/client";
import { createAccountEngine } from "../src/engine";
import type { LevelEntry } from "../src/levels";
import { createOutbox } from "../src/outbox";
import { createSessionStore } from "../src/session";

function respond(status: number, body?: unknown) {
    return vi.fn(async (_url: RequestInfo | URL, _init?: RequestInit) =>
        status === 204 ? new Response(null, { status }) : new Response(JSON.stringify(body ?? {}), { status }),
    );
}

function classroom(fetch: ReturnType<typeof respond>) {
    return createClassroomClient(createAccountClient({ baseUrl: "https://api.test/", app: "sql", fetch }));
}

function call(fetch: ReturnType<typeof respond>, index = 0) {
    const [url, init] = fetch.mock.calls[index]!;
    return {
        url: String(url),
        method: init?.method,
        body: init?.body ? (JSON.parse(String(init.body)) as unknown) : undefined,
        auth: (init?.headers as Record<string, string> | undefined)?.Authorization,
    };
}

describe("createClassroomClient", () => {
    it("names its app on every class route, as the Worker's ?app=", async () => {
        const fetch = respond(200, {});
        const api = classroom(fetch);
        await api.list("tok");
        await api.create("tok", { name: "SQL 9a", note: "" });
        await api.get("tok", 7);
        await api.update("tok", 7, { joinOpen: false });
        await api.newCode("tok", 7);
        await api.join("tok", "ABCDEFGH");
        await api.leave("tok", 7);
        await api.removeMember("tok", 7, "anna");
        await api.preview("abcd efgh");

        expect(fetch.mock.calls.map((_, i) => `${call(fetch, i).method} ${call(fetch, i).url}`)).toEqual([
            "GET https://api.test/v1/classes?app=sql",
            "POST https://api.test/v1/classes?app=sql",
            "GET https://api.test/v1/classes/7?app=sql",
            "POST https://api.test/v1/classes/7?app=sql",
            "POST https://api.test/v1/classes/7/code?app=sql",
            "POST https://api.test/v1/classes/join?app=sql",
            "POST https://api.test/v1/classes/7/leave?app=sql",
            "POST https://api.test/v1/classes/7/remove?app=sql",
            "GET https://api.test/v1/classes/preview?code=abcd%20efgh&app=sql",
        ]);
        expect(call(fetch, 1).body).toEqual({ name: "SQL 9a", note: "" });
        expect(call(fetch, 5).body).toEqual({ code: "ABCDEFGH" });
        expect(call(fetch, 7).body).toEqual({ username: "anna" });
        expect(call(fetch, 0).auth).toBe("Bearer tok");
        expect(call(fetch, 8).auth).toBeUndefined();
    });

    it("deletes with DELETE and reads a 204 as plain success", async () => {
        const fetch = respond(204);
        const result = await classroom(fetch).remove("tok", 3);
        expect(call(fetch).method).toBe("DELETE");
        expect(result).toEqual({ ok: true });
    });

    it("passes an answer for its own app through", async () => {
        const list = { role: "teacher", app: "sql", teaching: [{ id: 1, app: "sql", name: "SQL 9a" }], joined: [] };
        const result = await classroom(respond(200, list)).list("tok");
        expect(result).toEqual({ ok: true, ...list });
        const created = await classroom(respond(201, { class: { id: 2, app: "sql" } })).create("tok", { name: "x" });
        expect(created).toEqual({ ok: true, class: { id: 2, app: "sql" } });
    });

    it("refuses answers from a Worker that does not know apps yet, which would be Git's classes", async () => {
        const oldList = await classroom(respond(200, { role: "teacher", teaching: [], joined: [] })).list("tok");
        expect(oldList).toMatchObject({ ok: false, code: "server_outdated", retryable: false });
        const oldCreate = await classroom(respond(201, { class: { id: 2, name: "x" } })).create("tok", { name: "x" });
        expect(oldCreate).toMatchObject({ ok: false, code: "server_outdated" });
        const oldJoin = await classroom(respond(200, { class: { id: 2 } })).join("tok", "ABCDEFGH");
        expect(oldJoin).toMatchObject({ ok: false, code: "server_outdated" });
        const oldView = await classroom(respond(200, { view: "teacher", class: { id: 2 } })).get("tok", 2);
        expect(oldView).toMatchObject({ ok: false, code: "server_outdated" });
        // Its preview of any code is a Git class's, so it reads as one.
        const oldPreview = await classroom(respond(200, { name: "Git 7b", teacher: "x" })).preview("ABCDEFGH");
        expect(oldPreview).toEqual({ ok: false, code: "wrong_app", status: 409, retryable: false, app: "git" });
    });

    it("reports a code of another app with the app it belongs to", async () => {
        const result = await classroom(respond(409, { error: "wrong_app", app: "git" })).join("tok", "ABCDEFGH");
        expect(result).toEqual({ ok: false, code: "wrong_app", status: 409, retryable: false, app: "git" });
    });

    it("never throws: offline is an ordinary failure", async () => {
        const fetch = vi.fn(async () => {
            throw new TypeError("Failed to fetch");
        });
        const api = createClassroomClient(createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch }));
        expect(await api.list("tok")).toMatchObject({ ok: false, code: "network_error", retryable: true });
    });

    it("makes no request at all in a build without accounts", async () => {
        const fetch = respond(200, {});
        const api = createClassroomClient(createAccountClient({ baseUrl: "", app: "sql", fetch }));
        expect(await api.preview("ABCDEFGH")).toMatchObject({ ok: false, code: "accounts_disabled" });
        expect(fetch).not.toHaveBeenCalled();
    });
});

describe("join codes", () => {
    it("reduces what was typed the way the Worker does", () => {
        expect(normalizeCode(" abcd-efgh ")).toBe("ABCDEFGH");
        expect(normalizeCode("ab cd")).toBe("ABCD");
    });

    it("accepts only full codes from the alphabet without look-alikes", () => {
        expect(isValidCode("ABCDEFGH")).toBe(true);
        expect(isValidCode("ABCDEFG")).toBe(false);
        expect(isValidCode("ABCDEFG0")).toBe(false);
        expect(isValidCode("ABCDEFGI")).toBe(false);
    });

    it("splits a code in two for reading aloud", () => {
        expect(formatCode("ABCDEFGH")).toBe("ABCD-EFGH");
        expect(formatCode("ABC")).toBe("ABC");
    });

    it("reads only plain positive ids", () => {
        expect(parseClassId("12")).toBe(12);
        for (const raw of [null, "", "0", "01", "1e3", "-1", "x", "99999999999"]) expect(parseClassId(raw)).toBeNull();
    });
});

describe("the role, through the engine", () => {
    function engine(fetch: ReturnType<typeof respond>) {
        localStorage.setItem("sql-mastery-token", "tok");
        localStorage.setItem("sql-mastery-username", "mika");
        localStorage.setItem("sql-mastery-role", "student");
        const instance = createAccountEngine({
            client: createAccountClient({ baseUrl: "https://api.test", app: "sql", fetch }),
            session: createSessionStore("sql"),
            outbox: createOutbox<LevelEntry>({ storageKey: "test-outbox", keyOf: entry => entry.id }),
            progress: { read: () => ({}), write: () => {}, subscribe: () => () => {} },
            debounceMs: 60_000,
        });
        const stop = instance.start();
        return { instance, stop };
    }

    it("switches the role on the server and remembers it on this device", async () => {
        const fetch = respond(200, { role: "teacher" });
        const { instance, stop } = engine(fetch);
        const result = await instance.setRole("teacher");
        expect(result).toEqual({ ok: true, role: "teacher" });
        expect(fetch.mock.calls.some((_, i) => call(fetch, i).url.endsWith("/v1/account/role"))).toBe(true);
        expect(instance.getSnapshot().role).toBe("teacher");
        expect(localStorage.getItem("sql-mastery-role")).toBe("teacher");
        stop();
        localStorage.clear();
    });

    it("keeps the role when the server refuses the switch", async () => {
        const fetch = respond(409, { error: "member_of_classes" });
        const { instance, stop } = engine(fetch);
        const result = await instance.setRole("teacher");
        expect(result).toMatchObject({ ok: false, code: "member_of_classes" });
        expect(instance.getSnapshot().role).toBe("student");
        stop();
        localStorage.clear();
    });

    it("adopts a role the server reported in passing, without a request", () => {
        const fetch = respond(200, {});
        const { instance, stop } = engine(fetch);
        const before = fetch.mock.calls.length;
        instance.adoptRole("teacher");
        expect(instance.getSnapshot().role).toBe("teacher");
        expect(localStorage.getItem("sql-mastery-role")).toBe("teacher");
        expect(fetch.mock.calls.length).toBe(before);
        stop();
        localStorage.clear();
    });
});
