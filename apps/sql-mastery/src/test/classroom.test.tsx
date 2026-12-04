import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { AccountRoot } from "~/components/account/AccountRoot";
import { ClassBanner } from "~/components/classroom/ClassBanner";
import { ClassPage } from "~/components/classroom/ClassPage";
import { ClassroomHub } from "~/components/classroom/ClassroomHub";
import { JoinPage } from "~/components/classroom/JoinPage";
import { Navbar } from "~/components/layout/Navbar";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { rememberClasses } from "~/lib/classroom";

import { SQL_LEVEL_IDS } from "../../../../worker/src/catalogs/sql";

const navigation = vi.hoisted(() => ({
    push: vi.fn(),
    params: new URLSearchParams(),
    pathname: "/classroom/",
}));

vi.mock("next/navigation", () => ({
    usePathname: () => navigation.pathname,
    useRouter: () => ({ push: navigation.push, replace: navigation.push, back: vi.fn(), prefetch: vi.fn() }),
    useSearchParams: () => navigation.params,
}));
// A build with accounts: the env module is replaced, the real parser is kept.
vi.mock("~/env", async importOriginal => ({
    ...(await importOriginal<typeof import("~/env")>()),
    ACCOUNT_API_URL: "https://api.test",
}));

const T1 = "2026-03-02T09:00:00.000Z";
const T2 = "2026-03-03T10:30:00.000Z";

type Handler = (body: Record<string, unknown> | undefined) => Response | Promise<Response>;

const json = (body: unknown, status = 200) => new Response(JSON.stringify(body), { status });

/**
 * A fake Worker: `routes` maps "METHOD /path?query" to a handler. Anything else is a 404, and every
 * request is recorded, so a test can say what was asked and what was not.
 */
function stubWorker(routes: Record<string, Handler>) {
    const requests: { key: string; body?: Record<string, unknown> }[] = [];
    const fetch = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
        const url = new URL(String(input));
        const key = `${init?.method ?? "GET"} ${url.pathname}${url.search}`;
        const body = init?.body ? (JSON.parse(String(init.body)) as Record<string, unknown>) : undefined;
        requests.push({ key, body });
        // The account's own sync runs in the background; it is answered and otherwise ignored.
        if (url.pathname === "/v1/apps/sql/state") return json({ app: "sql", levels: {}, cursor: null });
        if (url.pathname === "/v1/apps/sql/sync") return json({ app: "sql", levels: {}, cursor: null, rejected: [] });
        const handler = routes[key];
        return handler ? handler(body) : json({ error: "not_found" }, 404);
    });
    vi.stubGlobal("fetch", fetch);
    return { requests, asked: (key: string) => requests.some(request => request.key === key) };
}

function signIn(username = "Frau_Lehmann", role: "student" | "teacher" = "teacher") {
    localStorage.setItem("sql-mastery-token", "tok");
    localStorage.setItem("sql-mastery-username", username);
    localStorage.setItem("sql-mastery-role", role);
}

function renderPage(page: ReactNode, language: "en" | "de" = "en") {
    localStorage.setItem("sql-mastery-language", language);
    localStorage.setItem("sql-mastery-language-explicit", "1");
    return render(
        <LanguageProvider>
            <AccountRoot>{page}</AccountRoot>
        </LanguageProvider>,
    );
}

const teacherList =
    (teaching: unknown[] = []) =>
    () =>
        json({ role: "teacher", app: "sql", teaching, joined: [] });
const studentList =
    (joined: unknown[] = []) =>
    () =>
        json({ role: "student", app: "sql", teaching: [], joined });

const detail = (members: unknown[] = [], overrides: Record<string, unknown> = {}) => ({
    id: 5,
    app: "sql",
    name: "SQL 9a",
    code: "ABCDEFGH",
    note: "Bis Freitag: Kapitel 1",
    levels: [...SQL_LEVEL_IDS],
    joinOpen: true,
    dueAt: null,
    sequential: false,
    graphVisible: true,
    graphInteractive: true,
    visualMode: true,
    createdAt: T1,
    updatedAt: T1,
    members,
    ...overrides,
});

const anna = {
    username: "anna",
    joinedAt: T1,
    lastActiveAt: T2,
    current: "where",
    completed: { "select-all": { at: T1, stars: 3 }, distinct: { at: T2, stars: 2 }, "group-by": { at: T2, stars: 1 } },
};
const bob = { username: "Bob", joinedAt: T1, lastActiveAt: null, current: null, completed: {} };

beforeEach(() => {
    localStorage.clear();
    navigation.push.mockReset();
    navigation.params = new URLSearchParams();
});

afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
});

// ── The hub ──────────────────────────────────────────────────────────────────

describe("the classroom hub", () => {
    it("explains classes to a signed-out visitor and asks the Worker nothing about them", async () => {
        const worker = stubWorker({});
        renderPage(<ClassroomHub />);
        const main = await screen.findByRole("main");
        expect(await within(main).findByRole("button", { name: "Sign in" })).toBeVisible();
        expect(within(main).getByRole("button", { name: "Create an account" })).toBeVisible();
        expect(screen.getByRole("link", { name: "I have a class code" }).getAttribute("href")).toMatch(
            /^\/classroom\/join\/?$/,
        );
        expect(worker.requests.filter(request => request.key.includes("/v1/classes"))).toEqual([]);
    });

    it("shows a loading state until the list arrives", async () => {
        let answer: (response: Response) => void = () => {};
        stubWorker({ "GET /v1/classes?app=sql": () => new Promise<Response>(resolve => (answer = resolve)) });
        signIn();
        renderPage(<ClassroomHub />);
        expect(await within(await screen.findByRole("main")).findByRole("status")).toHaveTextContent("Loading");
        await act(async () => answer(teacherList()()));
        expect(await screen.findByText(/No classes yet/)).toBeVisible();
    });

    it("shows a teacher with no classes the empty sheet and the way to make one", async () => {
        const worker = stubWorker({ "GET /v1/classes?app=sql": teacherList() });
        signIn();
        renderPage(<ClassroomHub />);
        expect(await screen.findByText(/No classes yet/)).toBeVisible();
        expect(screen.getByRole("button", { name: "New class" })).toBeVisible();
        expect(screen.getByText("Teacher account")).toBeVisible();
        expect(worker.asked("GET /v1/classes?app=sql")).toBe(true);
    });

    it("lists a teacher's classes with their code, size and whether joining is open", async () => {
        stubWorker({
            "GET /v1/classes?app=sql": teacherList([
                {
                    id: 5,
                    app: "sql",
                    name: "SQL 9a",
                    code: "ABCDEFGH",
                    levelCount: 41,
                    memberCount: 24,
                    joinOpen: true,
                },
                {
                    id: 6,
                    app: "sql",
                    name: "Info-AG",
                    code: "JKMNPQRS",
                    levelCount: 41,
                    memberCount: 0,
                    joinOpen: false,
                },
            ]),
        });
        signIn();
        renderPage(<ClassroomHub />);
        const first = await screen.findByRole("link", { name: /SQL 9a/ });
        // Next drops the trailing slash outside a build with `trailingSlash`; the export keeps it.
        expect(first.getAttribute("href")).toMatch(/^\/classroom\/class\/?\?id=5$/);
        expect(within(first).getAllByText(/ABCD-EFGH/).length).toBeGreaterThan(0);
        expect(screen.getByText("2 classes")).toBeVisible();
        expect(within(screen.getByRole("link", { name: /Info-AG/ })).getAllByText(/closed/).length).toBeGreaterThan(0);
    });

    it("creates a class and opens it, after asking for the missing name", async () => {
        const worker = stubWorker({
            "GET /v1/classes?app=sql": teacherList(),
            "POST /v1/classes?app=sql": () => json({ class: detail() }, 201),
        });
        signIn();
        renderPage(<ClassroomHub />);
        fireEvent.click(await screen.findByRole("button", { name: "New class" }));
        fireEvent.click(screen.getByRole("button", { name: "Create class" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("Give the class a name.");
        expect(worker.asked("POST /v1/classes?app=sql")).toBe(false);

        fireEvent.change(screen.getByLabelText("Name of the class"), { target: { value: "SQL 9a" } });
        fireEvent.change(screen.getByLabelText("Note for the class (optional)"), { target: { value: "Bis Freitag" } });
        fireEvent.click(screen.getByRole("button", { name: "Create class" }));
        await waitFor(() => expect(navigation.push).toHaveBeenCalledWith("/classroom/class/?id=5"));
        expect(worker.requests.find(request => request.key === "POST /v1/classes?app=sql")?.body).toEqual({
            name: "SQL 9a",
            note: "Bis Freitag",
        });
    });

    it("says what went wrong when the list cannot load, and tries again", async () => {
        let fail = true;
        stubWorker({
            "GET /v1/classes?app=sql": () => (fail ? json({ error: "internal_error" }, 500) : teacherList()()),
        });
        signIn();
        renderPage(<ClassroomHub />);
        expect(await screen.findByRole("alert")).toHaveTextContent("Something went wrong");
        fail = false;
        fireEvent.click(screen.getByRole("button", { name: "Try again" }));
        expect(await screen.findByText(/No classes yet/)).toBeVisible();
    });

    it("refuses to work with a Worker that does not know apps yet, without a retry loop", async () => {
        const worker = stubWorker({
            "GET /v1/classes?app=sql": () => json({ role: "teacher", teaching: [], joined: [] }),
        });
        signIn();
        renderPage(<ClassroomHub />);
        expect(await screen.findByRole("alert")).toHaveTextContent("not switched on on the server yet");
        expect(screen.queryByRole("button", { name: "Try again" })).toBeNull();
        expect(screen.queryByRole("button", { name: "New class" })).toBeNull();
        expect(worker.asked("POST /v1/classes?app=sql")).toBe(false);
    });

    it("shows a learner the join form and their classes, and remembers them for the class bar", async () => {
        stubWorker({
            "GET /v1/classes?app=sql": studentList([
                {
                    id: 5,
                    app: "sql",
                    name: "SQL 9a",
                    teacher: "Frau_Lehmann",
                    note: "",
                    levels: ["select-all", "pick-columns"],
                    dueAt: null,
                    joinedAt: T1,
                },
            ]),
        });
        signIn("anna", "student");
        renderPage(<ClassroomHub />);
        expect(await screen.findByRole("link", { name: /SQL 9a/ })).toHaveTextContent("0 of 2 levels");
        expect(JSON.parse(localStorage.getItem("sql-mastery-classes")!)).toMatchObject({
            username: "anna",
            classes: [{ id: 5, name: "SQL 9a" }],
        });

        const code = screen.getByLabelText("Class code");
        fireEvent.change(code, { target: { value: "abc" } });
        fireEvent.click(screen.getByRole("button", { name: "Find class" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("This one has 3");
        fireEvent.change(code, { target: { value: "abcd-efgh" } });
        fireEvent.click(screen.getByRole("button", { name: "Find class" }));
        expect(navigation.push).toHaveBeenCalledWith("/classroom/join/?code=ABCDEFGH");
    });

    it("switches a learner to a teacher account and shows the teacher's hub", async () => {
        let role = "student";
        const worker = stubWorker({
            "GET /v1/classes?app=sql": () => json({ role, app: "sql", teaching: [], joined: [] }),
            "POST /v1/account/role": body => {
                role = String(body?.role);
                return json({ role });
            },
        });
        signIn("anna", "student");
        renderPage(<ClassroomHub />);
        fireEvent.click(await screen.findByRole("button", { name: "Switch to teacher account" }));
        expect(await screen.findByRole("button", { name: "New class" })).toBeVisible();
        expect(worker.requests.find(request => request.key === "POST /v1/account/role")?.body).toEqual({
            role: "teacher",
        });
        expect(localStorage.getItem("sql-mastery-role")).toBe("teacher");
    });

    it("explains a refused switch in plain words", async () => {
        stubWorker({
            "GET /v1/classes?app=sql": studentList(),
            "POST /v1/account/role": () => json({ error: "member_of_classes" }, 409),
        });
        signIn("anna", "student");
        renderPage(<ClassroomHub />, "de");
        fireEvent.click(await screen.findByRole("button", { name: "Auf Lehrkraft-Konto umstellen" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("Du bist noch in einer Klasse");
    });
});

// ── A class ──────────────────────────────────────────────────────────────────

describe("a class page", () => {
    beforeEach(() => {
        navigation.params = new URLSearchParams("id=5");
    });

    it("shows a new class's code and an empty roster", async () => {
        stubWorker({ "GET /v1/classes/5?app=sql": () => json({ view: "teacher", class: detail() }) });
        signIn();
        renderPage(<ClassPage />);
        expect(await screen.findByRole("heading", { level: 1, name: "SQL 9a" })).toBeVisible();
        expect(screen.getByText("ABCD-EFGH")).toBeVisible();
        expect(screen.getByText(/Nobody has joined yet/)).toBeVisible();
        expect(screen.getByText(/classroom\/join\/\?code=ABCDEFGH/)).toBeVisible();
        expect(screen.getByRole("switch", { name: "New learners can join" })).toBeChecked();
    });

    it("copies the code and says so, without renaming the button", async () => {
        const writeText = vi.fn(async () => {});
        vi.stubGlobal("navigator", { ...navigator, clipboard: { writeText } });
        stubWorker({ "GET /v1/classes/5?app=sql": () => json({ view: "teacher", class: detail() }) });
        signIn();
        renderPage(<ClassPage />);
        fireEvent.click(await screen.findByRole("button", { name: "Copy code" }));
        await waitFor(() => expect(screen.getAllByRole("status").some(el => el.textContent === "Copied")).toBe(true));
        expect(writeText).toHaveBeenCalledWith("ABCD-EFGH");
        expect(screen.getByRole("button", { name: "Copy code" })).toBeVisible();
    });

    it("shows each learner's progress per course and per level", async () => {
        stubWorker({ "GET /v1/classes/5?app=sql": () => json({ view: "teacher", class: detail([anna, bob]) }) });
        signIn();
        renderPage(<ClassPage />);
        const table = await screen.findByRole("table");
        const rows = within(table).getAllByRole("row");
        expect(rows).toHaveLength(3);
        const annaRow = within(table).getByRole("row", { name: /anna/ });
        // Beginner course: select-all (3) and distinct (2) of 18, now at "where".
        expect(within(annaRow).getAllByRole("cell")[0]).toHaveTextContent("2/18");
        expect(within(annaRow).getAllByRole("cell")[1]).toHaveTextContent("5/54");
        // "where" is level 5 of the beginner course.
        expect(within(annaRow).getAllByRole("cell")[2]).toHaveTextContent(/^5 /);
        expect(within(annaRow).getByText(/Level 1, .*: 3 of 3 stars/)).toBeInTheDocument();
        expect(within(table).getByRole("row", { name: /Bob/ })).toHaveTextContent("not yet");

        fireEvent.click(screen.getByRole("button", { name: "Advanced" }));
        const advancedAnna = within(screen.getByRole("table")).getByRole("row", { name: /anna/ });
        expect(within(advancedAnna).getAllByRole("cell")[0]).toHaveTextContent("1/23");
    });

    it("removes a learner after asking", async () => {
        const worker = stubWorker({
            "GET /v1/classes/5?app=sql": () => json({ view: "teacher", class: detail([anna, bob]) }),
            "POST /v1/classes/5/remove?app=sql": () => new Response(null, { status: 204 }),
        });
        signIn();
        renderPage(<ClassPage />);
        fireEvent.click(await screen.findByRole("button", { name: "Remove Bob" }));
        const dialog = await screen.findByRole("dialog");
        expect(within(dialog).getByRole("heading")).toHaveTextContent("Remove Bob from the class?");
        fireEvent.click(within(dialog).getByRole("button", { name: "Remove" }));
        await waitFor(() => expect(screen.queryByRole("row", { name: /Bob/ })).toBeNull());
        expect(worker.requests.find(request => request.key.endsWith("/remove?app=sql"))?.body).toEqual({
            username: "Bob",
        });
        // The button that opened the dialog went with Bob's row; focus must not fall to the page.
        await waitFor(() => expect(screen.getByRole("heading", { name: "Progress" })).toHaveFocus());
    });

    it("returns focus to the remove button when the removal is cancelled", async () => {
        stubWorker({ "GET /v1/classes/5?app=sql": () => json({ view: "teacher", class: detail([anna, bob]) }) });
        signIn();
        renderPage(<ClassPage />);
        const button = await screen.findByRole("button", { name: "Remove Bob" });
        button.focus();
        fireEvent.click(button);
        fireEvent.keyDown(await screen.findByRole("dialog"), { key: "Escape" });
        await waitFor(() => expect(screen.queryByRole("dialog")).toBeNull());
        await waitFor(() => expect(screen.getByRole("button", { name: "Remove Bob" })).toHaveFocus());
    });

    it("closes joining from the dashboard", async () => {
        const worker = stubWorker({
            "GET /v1/classes/5?app=sql": () => json({ view: "teacher", class: detail() }),
            "POST /v1/classes/5?app=sql": body => json({ class: detail([], body) }),
        });
        signIn();
        renderPage(<ClassPage />);
        fireEvent.click(await screen.findByRole("switch", { name: "New learners can join" }));
        await waitFor(() => expect(screen.getByRole("switch")).not.toBeChecked());
        expect(screen.getByText(/Joining is closed/)).toBeVisible();
        expect(worker.requests.find(request => request.key === "POST /v1/classes/5?app=sql")?.body).toEqual({
            joinOpen: false,
        });
    });

    it("says so when the class is gone or not this account's", async () => {
        stubWorker({ "GET /v1/classes/5?app=sql": () => json({ error: "class_not_found" }, 404) });
        signIn();
        renderPage(<ClassPage />);
        expect(await screen.findByText(/doesn't exist anymore/)).toBeVisible();
    });

    it("shows a member their class, and lets them leave", async () => {
        rememberClasses("anna", []);
        const worker = stubWorker({
            "GET /v1/classes/5?app=sql": () =>
                json({
                    view: "student",
                    class: {
                        id: 5,
                        app: "sql",
                        name: "SQL 9a",
                        teacher: "Frau_Lehmann",
                        note: "Bis Freitag",
                        levels: [...SQL_LEVEL_IDS],
                        dueAt: null,
                        joinedAt: T1,
                    },
                }),
            "POST /v1/classes/5/leave?app=sql": () => new Response(null, { status: 204 }),
        });
        signIn("anna", "student");
        renderPage(<ClassPage />, "de");
        expect(await screen.findByRole("heading", { level: 1, name: "SQL 9a" })).toBeVisible();
        expect(screen.getByText("Bis Freitag")).toBeVisible();
        expect(screen.getByText("Lehrkraft: Frau_Lehmann")).toBeVisible();
        fireEvent.click(screen.getByRole("button", { name: "Klasse verlassen" }));
        fireEvent.click(within(await screen.findByRole("dialog")).getByRole("button", { name: "Klasse verlassen" }));
        await waitFor(() => expect(navigation.push).toHaveBeenCalledWith("/classroom/"));
        expect(worker.asked("POST /v1/classes/5/leave?app=sql")).toBe(true);
    });
});

// ── Joining ──────────────────────────────────────────────────────────────────

describe("the join page", () => {
    const preview = () => json({ app: "sql", name: "SQL 9a", teacher: "Frau_Lehmann", levelCount: 41, joinOpen: true });

    beforeEach(() => {
        navigation.params = new URLSearchParams("code=abcd-efgh");
    });

    it("shows a signed-out visitor what the code leads to and how to get in", async () => {
        stubWorker({ "GET /v1/classes/preview?code=ABCDEFGH&app=sql": preview });
        renderPage(<JoinPage />);
        expect(await screen.findByRole("heading", { name: "SQL 9a" })).toBeVisible();
        expect(screen.getByText("Teacher: Frau_Lehmann")).toBeVisible();
        expect(screen.getByText("41 levels")).toBeVisible();
        expect(within(screen.getByRole("main")).getByRole("button", { name: "Sign in" })).toBeVisible();
        expect(screen.queryByRole("button", { name: "Join class" })).toBeNull();
    });

    it("joins a signed-in learner and opens the class", async () => {
        const worker = stubWorker({
            "GET /v1/classes/preview?code=ABCDEFGH&app=sql": preview,
            "POST /v1/classes/join?app=sql": () =>
                json({
                    class: {
                        id: 5,
                        app: "sql",
                        name: "SQL 9a",
                        teacher: "Frau_Lehmann",
                        note: "",
                        levels: [...SQL_LEVEL_IDS],
                        dueAt: null,
                        joinedAt: T1,
                    },
                }),
        });
        signIn("anna", "student");
        renderPage(<JoinPage />);
        expect(await screen.findByText("You join as anna.")).toBeVisible();
        fireEvent.click(screen.getByRole("button", { name: "Join class" }));
        await waitFor(() => expect(navigation.push).toHaveBeenCalledWith("/classroom/class/?id=5"));
        expect(worker.requests.find(request => request.key === "POST /v1/classes/join?app=sql")?.body).toEqual({
            code: "ABCDEFGH",
        });
        expect(JSON.parse(localStorage.getItem("sql-mastery-classes")!).classes[0].id).toBe(5);
    });

    it("sends a Git Mastery code to Git Mastery", async () => {
        stubWorker({
            "GET /v1/classes/preview?code=ABCDEFGH&app=sql": () => json({ error: "wrong_app", app: "git" }, 409),
        });
        signIn("anna", "student");
        renderPage(<JoinPage />, "de");
        expect(await screen.findByRole("heading", { name: "Diese Klasse ist in Git Mastery" })).toBeVisible();
        expect(screen.getByRole("link", { name: /In Git Mastery beitreten/ })).toHaveAttribute(
            "href",
            "https://gitmastery.me/classroom/join/?code=ABCDEFGH",
        );
    });

    it("says when no class has the code", async () => {
        stubWorker({
            "GET /v1/classes/preview?code=ABCDEFGH&app=sql": () => json({ error: "class_not_found" }, 404),
        });
        renderPage(<JoinPage />);
        expect(await screen.findByRole("heading", { name: "No class with this code" })).toBeVisible();
    });

    it("tells a teacher account why it cannot join", async () => {
        const worker = stubWorker({ "GET /v1/classes/preview?code=ABCDEFGH&app=sql": preview });
        signIn("Herr_Okafor", "teacher");
        renderPage(<JoinPage />);
        expect(await screen.findByRole("heading", { name: "Teacher accounts can't join classes" })).toBeVisible();
        expect(worker.asked("POST /v1/classes/join?app=sql")).toBe(false);
    });

    it("still opens a closed class for a learner who is already in it", async () => {
        const worker = stubWorker({
            "GET /v1/classes/preview?code=ABCDEFGH&app=sql": () =>
                json({ app: "sql", name: "SQL 9a", teacher: "Frau_Lehmann", levelCount: 41, joinOpen: false }),
            // The Worker answers a member's join with the class even while joining is closed.
            "POST /v1/classes/join?app=sql": () =>
                json({
                    class: {
                        id: 5,
                        app: "sql",
                        name: "SQL 9a",
                        teacher: "Frau_Lehmann",
                        note: "",
                        levels: [...SQL_LEVEL_IDS],
                        dueAt: null,
                        joinedAt: T1,
                    },
                }),
        });
        signIn("anna", "student");
        renderPage(<JoinPage />);
        expect(await screen.findByText(/If you're already in it, you can still open it/)).toBeVisible();
        expect(screen.getByText("Signed in as anna.")).toBeVisible();
        fireEvent.click(screen.getByRole("button", { name: "Open class" }));
        await waitFor(() => expect(navigation.push).toHaveBeenCalledWith("/classroom/class/?id=5"));
        expect(worker.asked("POST /v1/classes/join?app=sql")).toBe(true);
    });

    it("says plainly when a closed class does not have this account in it", async () => {
        stubWorker({
            "GET /v1/classes/preview?code=ABCDEFGH&app=sql": () =>
                json({ app: "sql", name: "SQL 9a", teacher: "Frau_Lehmann", levelCount: 41, joinOpen: false }),
            "POST /v1/classes/join?app=sql": () => json({ error: "class_closed" }, 403),
        });
        signIn("anna", "student");
        renderPage(<JoinPage />, "de");
        fireEvent.click(await screen.findByRole("button", { name: "Klasse öffnen" }));
        expect(await screen.findByRole("alert")).toHaveTextContent(
            "Mit diesem Konto bist du nicht in der Klasse, und sie nimmt gerade niemanden neu auf.",
        );
        expect(navigation.push).not.toHaveBeenCalled();
    });

    it("asks a signed-out visitor to sign in to open a closed class", async () => {
        stubWorker({
            "GET /v1/classes/preview?code=ABCDEFGH&app=sql": () =>
                json({ app: "sql", name: "SQL 9a", teacher: "Frau_Lehmann", levelCount: 41, joinOpen: false }),
        });
        renderPage(<JoinPage />);
        expect(await screen.findByText("Already in this class? Sign in to open it.")).toBeVisible();
        expect(within(screen.getByRole("main")).getByRole("button", { name: "Sign in" })).toBeVisible();
    });

    it("asks for the code when the link carries none, or a broken one", async () => {
        stubWorker({});
        navigation.params = new URLSearchParams("code=abc");
        renderPage(<JoinPage />);
        expect(await screen.findByText(/doesn't hold a complete class code/)).toBeVisible();
        expect(screen.getByLabelText("Class code")).toHaveValue("ABC");
    });
});

// ── The class bar ────────────────────────────────────────────────────────────

describe("the class bar", () => {
    function cacheClass(username: string, levels: string[] = [...SQL_LEVEL_IDS]) {
        rememberClasses(username, [
            { id: 5, app: "sql", name: "SQL 9a", teacher: "Frau_Lehmann", note: "", levels, dueAt: null, joinedAt: T1 },
        ]);
    }

    it("shows a learner their class and how far they are, without a request", async () => {
        const worker = stubWorker({});
        signIn("anna", "student");
        cacheClass("anna");
        renderPage(<ClassBanner />);
        const bar = await screen.findByRole("navigation", { name: "Your class" });
        expect(bar).toHaveTextContent("SQL 9a");
        expect(bar).toHaveTextContent(`0 of ${SQL_LEVEL_IDS.length} done`);
        expect(within(bar).getByRole("link", { name: "Open class" }).getAttribute("href")).toMatch(
            /^\/classroom\/class\/?\?id=5$/,
        );
        expect(worker.requests.filter(request => request.key.includes("/v1/classes"))).toEqual([]);
    });

    it("hides when asked, and stays hidden for that class", async () => {
        signIn("anna", "student");
        cacheClass("anna");
        stubWorker({});
        renderPage(<ClassBanner />);
        fireEvent.click(await screen.findByRole("button", { name: "Hide the class bar" }));
        await waitFor(() => expect(screen.queryByRole("navigation")).toBeNull());
    });

    it("is absent for a teacher, for another account and on a level outside the class", async () => {
        stubWorker({});
        signIn("Frau_Lehmann", "teacher");
        cacheClass("Frau_Lehmann");
        const { unmount } = renderPage(<ClassBanner />);
        await act(async () => {});
        expect(screen.queryByRole("navigation")).toBeNull();
        unmount();

        signIn("bob", "student");
        cacheClass("anna");
        const second = renderPage(<ClassBanner />);
        await act(async () => {});
        expect(screen.queryByRole("navigation")).toBeNull();
        second.unmount();

        signIn("anna", "student");
        cacheClass("anna", ["select-all"]);
        renderPage(<ClassBanner levelId="having" />);
        await act(async () => {});
        expect(screen.queryByRole("navigation")).toBeNull();
    });
});

describe("the navigation in a build with accounts", () => {
    it("links the classroom, and makes room for it on a phone by letting Home step aside", async () => {
        stubWorker({});
        navigation.pathname = "/classroom/";
        renderPage(<Navbar />, "de");
        const nav = await screen.findByRole("navigation", { name: /./ });
        const classLink = within(nav).getByRole("link", { name: "Klasse" });
        expect(classLink.getAttribute("href")).toMatch(/^\/classroom\/?$/);
        expect(classLink).toHaveAttribute("aria-current", "page");
        // The logo still leads home on a phone; from sm up, the Home link is back.
        expect(within(nav).getByRole("link", { name: "Start" }).closest("li")).toHaveClass("hidden", "sm:block");
        // ...and so it must keep its name there: visually hidden, never display:none.
        const logoName = within(nav).getByRole("link", { name: "SQL Mastery" }).querySelector("span:last-child");
        expect(logoName).toHaveClass("sr-only", "sm:not-sr-only");
        expect(logoName).not.toHaveClass("hidden");
    });
});
