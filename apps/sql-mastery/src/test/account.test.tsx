import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AccountRoot } from "~/components/account/AccountRoot";
import { Navbar } from "~/components/layout/Navbar";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { parseAccountApiUrl } from "~/env";
import { accountOutbox, OUTBOX_KEY } from "~/lib/accountSync";
import { completeLevel, PROGRESS_KEY, readProgress } from "~/lib/progress";

vi.mock("next/navigation", () => ({ usePathname: () => "/" }));
// This file is a build with accounts: the env module is replaced, the real parser is kept.
vi.mock("~/env", async importOriginal => ({
    ...(await importOriginal<typeof import("~/env")>()),
    ACCOUNT_API_URL: "https://api.test",
}));

const T1 = "2026-01-01T10:00:00.000Z";
const T2 = "2026-01-02T10:00:00.000Z";

type Levels = Record<string, { stars: 1 | 2 | 3; at: string }>;

/** A Worker with one account, "mika", speaking the app-scoped contract for "sql". */
function stubWorker(initial: Levels = {}) {
    const account = { levels: { ...initial } as Levels, password: "right password" };
    const requests: { method: string; path: string; body?: Record<string, unknown> }[] = [];
    const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

    const fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const path = new URL(String(input)).pathname;
        const method = init?.method ?? "GET";
        const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : undefined;
        requests.push({ method, path, body });

        if (path === "/v1/auth/login") {
            return body?.password === account.password
                ? json({ token: "tok", expiresAt: T2, username: "mika", role: "student", state: {} })
                : json({ error: "invalid_credentials" }, 401);
        }
        if (path === "/v1/auth/logout") return new Response(null, { status: 204 });
        if (path === "/v1/apps/sql/state") return json({ app: "sql", levels: account.levels, cursor: null });
        if (path === "/v1/apps/sql/sync") {
            for (const entry of body!.levels as { id: string; stars: 1 | 2 | 3; at: string }[]) {
                const stored = account.levels[entry.id];
                if (!stored) account.levels[entry.id] = { stars: entry.stars, at: entry.at };
                else if (entry.stars > stored.stars) stored.stars = entry.stars;
            }
            return json({ app: "sql", levels: account.levels, cursor: body!.cursor ?? null, rejected: [] });
        }
        return json({ error: "not_found" }, 404);
    });
    vi.stubGlobal("fetch", fetch);
    return { account, requests };
}

function renderApp() {
    return render(
        <LanguageProvider>
            <AccountRoot>
                <Navbar />
            </AccountRoot>
        </LanguageProvider>,
    );
}

function signInStored() {
    localStorage.setItem("sql-mastery-token", "tok");
    localStorage.setItem("sql-mastery-username", "mika");
}

beforeEach(() => localStorage.clear());

afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
});

describe("parseAccountApiUrl", () => {
    it("accepts an http(s) URL without its trailing slashes and treats nothing as no accounts", () => {
        expect(parseAccountApiUrl("https://accounts.example.workers.dev/")).toBe(
            "https://accounts.example.workers.dev",
        );
        expect(parseAccountApiUrl("http://localhost:8787")).toBe("http://localhost:8787");
        expect(parseAccountApiUrl(undefined)).toBe("");
        expect(parseAccountApiUrl("  ")).toBe("");
    });

    it("fails the build on a value that is not an http(s) URL", () => {
        expect(() => parseAccountApiUrl("accounts.example")).toThrow(/must be a URL/);
        expect(() => parseAccountApiUrl("ftp://accounts.example")).toThrow(/http\(s\) URL/);
    });
});

describe("the navbar account button", () => {
    it("offers to sign in and opens the dialog in the app's language", async () => {
        stubWorker();
        renderApp();
        const button = await screen.findByRole("button", { name: "Sign in" });
        fireEvent.click(button);
        const dialog = await screen.findByRole("dialog");
        expect(within(dialog).getByRole("heading", { name: "Save your progress" })).toBeVisible();

        fireEvent.click(within(dialog).getByRole("button", { name: "Keep playing without an account" }));
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());

        fireEvent.click(screen.getByRole("button", { name: "de" }));
        fireEvent.click(await screen.findByRole("button", { name: "Anmelden" }));
        expect(within(await screen.findByRole("dialog")).getByText("Speichere deinen Fortschritt")).toBeVisible();
    });
});

describe("syncing SQL Mastery progress", () => {
    it("merges this device with the account on sign-in and pushes what the account lacks", async () => {
        const worker = stubWorker({ "pick-columns": { stars: 2, at: T2 } });
        localStorage.setItem(
            PROGRESS_KEY,
            JSON.stringify({
                version: 1,
                levels: { "select-all": { stars: 3, at: T1 }, "pick-columns": { stars: 1, at: T1 } },
            }),
        );
        renderApp();

        fireEvent.click(await screen.findByRole("button", { name: "Sign in" }));
        const dialog = await screen.findByRole("dialog");
        fireEvent.change(within(dialog).getByLabelText("Username"), { target: { value: "mika" } });
        fireEvent.change(within(dialog).getByLabelText("Password"), { target: { value: "right password" } });
        fireEvent.click(within(dialog).getByRole("button", { name: "Sign in" }));

        const account = await screen.findByRole("button", { name: /^Account: mika\. Progress saved to your account$/ });
        expect(account).toBeVisible();
        expect(readProgress().levels).toEqual({
            "select-all": { stars: 3, at: T1 },
            "pick-columns": { stars: 2, at: T1 },
        });
        expect(worker.account.levels).toEqual({
            "select-all": { stars: 3, at: T1 },
            "pick-columns": { stars: 2, at: T2 },
        });
        const syncs = worker.requests.filter(request => request.path === "/v1/apps/sql/sync");
        expect(syncs).toHaveLength(1);
        expect(syncs[0]!.body).toEqual({ levels: [{ id: "select-all", stars: 3, at: T1 }], cursor: "calculate" });
    });

    it("queues a completion while signed in and uploads it after the debounce", async () => {
        const worker = stubWorker();
        signInStored();
        renderApp();
        await screen.findByRole("button", { name: /Progress saved to your account/ });

        act(() => completeLevel("select-all", 2));
        expect(accountOutbox.list()).toEqual([{ id: "select-all", stars: 2, at: expect.any(String) }]);

        await waitFor(() => expect(worker.account.levels["select-all"]?.stars).toBe(2), { timeout: 4_000 });
        await waitFor(() => expect(localStorage.getItem(OUTBOX_KEY)).toBeNull());
        expect(screen.getByRole("status", { hidden: true })).toHaveTextContent("Progress saved to your account");

        // A replay with fewer stars changes nothing, so nothing new is queued.
        act(() => completeLevel("select-all", 1));
        expect(accountOutbox.size()).toBe(0);
    });

    it("does not queue while signed out, and keeps local progress on sign-out", async () => {
        const worker = stubWorker();
        signInStored();
        renderApp();
        fireEvent.click(await screen.findByRole("button", { name: /Account: mika/ }));
        const dialog = await screen.findByRole("dialog");
        await act(async () => {
            fireEvent.click(within(dialog).getByRole("button", { name: "Sign out" }));
        });
        await screen.findByRole("button", { name: "Sign in" });
        expect(localStorage.getItem("sql-mastery-token")).toBeNull();

        act(() => completeLevel("select-all", 3));
        expect(localStorage.getItem(OUTBOX_KEY)).toBeNull();
        expect(readProgress().levels["select-all"]?.stars).toBe(3);
        expect(worker.requests.some(request => request.path === "/v1/apps/sql/sync")).toBe(false);
    });

    it("restores progress from the account after a reload on a fresh device", async () => {
        stubWorker({ "select-all": { stars: 3, at: T1 } });
        signInStored();
        renderApp();
        await waitFor(() => expect(readProgress().levels).toEqual({ "select-all": { stars: 3, at: T1 } }));
        // The navbar readout follows: one level done is 10 XP.
        expect(await screen.findByText("10 XP")).toBeInTheDocument();
    });
});
