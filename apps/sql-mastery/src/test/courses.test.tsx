import "@testing-library/jest-dom/vitest";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Home } from "~/components/home/Home";
import { Navbar } from "~/components/layout/Navbar";
import { LevelView } from "~/components/LevelView";
import { Playground, PLAYGROUND_DATASET_KEY } from "~/components/Playground";
import { courseLevels, coursePath, courseQuery, findCourse, levelPath } from "~/content";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { PROGRESS_KEY } from "~/lib/progress";
import { en } from "~/translations/en";

/** The pieces that let a learner move between courses: switcher, skip ahead, level navigation. */

const nav = vi.hoisted(() => ({ pathname: "/", search: "" }));
vi.mock("next/navigation", () => ({
    usePathname: () => nav.pathname,
    useSearchParams: () => new URLSearchParams(nav.search),
}));

const engine = vi.hoisted(() => ({
    open: vi.fn(async (seed: string) => (seed.includes("CREATE TABLE staff") ? 22 : 11)),
    close: vi.fn(async () => {}),
    exec: vi.fn(async () => ({ ok: true, results: [], changes: 0, ms: 0 })),
    version: "3.54.1",
    restarts: 0,
}));
vi.mock("~/lib/engine", () => ({
    getEngine: () => engine,
    announceEngineReady: () => {},
    useEngineVersion: () => null,
}));

const beginner = findCourse("beginner")!;
const advanced = findCourse("sql-advanced")!;
const beginnerIds = courseLevels(beginner).map(entry => entry.level.id);
const advancedIds = courseLevels(advanced).map(entry => entry.level.id);

function store(levelIds: string[], openedCourses?: string[]) {
    const levels = Object.fromEntries(levelIds.map(id => [id, { stars: 3, at: "2026-01-01T00:00:00Z" }]));
    localStorage.setItem(PROGRESS_KEY, JSON.stringify({ version: 1, levels, openedCourses }));
}

const inLanguage = (node: React.ReactNode) => render(<LanguageProvider>{node}</LanguageProvider>);

/** Outside the Next.js build, `Link` drops the trailing slash that the static export adds back. */
const expectHref = (element: Element, path: string) =>
    expect(element.getAttribute("href")?.replace(/\/?$/, "/")).toBe(path.replace(/\/?(#.*)?$/, "/$1"));

beforeEach(() => {
    nav.pathname = "/";
    nav.search = "";
    vi.stubGlobal("matchMedia", (query: string) => ({
        matches: query.includes("reduce"),
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
    }));
});

afterEach(() => {
    vi.unstubAllGlobals();
    localStorage.clear();
});

describe("course switcher", () => {
    it("lists every course as a tab and shows the current one", () => {
        inLanguage(<Home />);
        const tabs = within(screen.getByRole("tablist", { name: en["courses.switcher"] })).getAllByRole("tab");
        expect(tabs).toHaveLength(2);
        expect(tabs[0]).toHaveAttribute("aria-selected", "true");
        expect(tabs[0]).toHaveAccessibleName(/Beginner/);
        // The advanced course says it is locked, in words and not only with an icon.
        expect(tabs[1]).toHaveAccessibleName(/Advanced.*Locked/);
        expect(tabs.map(tab => tab.tabIndex)).toEqual([0, -1]);
        expect(screen.getByRole("tabpanel")).toHaveAccessibleName(/Beginner/);
    });

    it("shows the course named in the address, with what opens it and a way to skip ahead", () => {
        nav.search = "?course=sql-advanced";
        inLanguage(<Home />);
        expect(screen.getByRole("tab", { name: /Advanced/ })).toHaveAttribute("aria-selected", "true");
        expect(screen.getByText(en["courses.locked"].replace("{course}", "Beginner"))).toBeInTheDocument();
        // Every level of the locked course is drawn, none can be opened.
        const map = screen.getByRole("list", { name: "Stages of Advanced" });
        expect(within(map).queryAllByRole("link")).toHaveLength(0);
        expect(within(map).getAllByRole("img", { name: /Locked/ })).toHaveLength(advancedIds.length);
    });

    it("opens a locked course only after the learner confirms", () => {
        nav.search = "?course=sql-advanced";
        inLanguage(<Home />);
        fireEvent.click(screen.getByRole("button", { name: en["courses.skip"] }));
        // A second, explicit step, with a way back that has the focus.
        const cancel = screen.getByRole("button", { name: en["courses.skipCancel"] });
        expect(cancel).toHaveFocus();
        fireEvent.click(cancel);
        expect(localStorage.getItem(PROGRESS_KEY)).toBeNull();

        fireEvent.click(screen.getByRole("button", { name: en["courses.skip"] }));
        const start = screen.getByRole("link", { name: "Start Advanced now" });
        expectHref(start, levelPath(advancedIds[0]!));
        act(() => start.click());
        expect(JSON.parse(localStorage.getItem(PROGRESS_KEY)!)).toMatchObject({ openedCourses: ["sql-advanced"] });
        // The course is open now: its first level is a link, the second still locked.
        const map = screen.getByRole("list", { name: "Stages of Advanced" });
        expect(within(map).getAllByRole("link")).toHaveLength(1);
        expect(screen.queryByRole("button", { name: en["courses.skip"] })).not.toBeInTheDocument();
    });

    it("moves between courses with the arrow keys and keeps the choice in the address", () => {
        const replace = vi.spyOn(window.history, "replaceState");
        inLanguage(<Home />);
        const [first] = screen.getAllByRole("tab");
        fireEvent.keyDown(first!, { key: "ArrowRight" });
        expect(replace).toHaveBeenLastCalledWith(null, "", courseQuery("sql-advanced"));
        fireEvent.keyDown(first!, { key: "End" });
        expect(replace).toHaveBeenLastCalledWith(null, "", courseQuery("sql-advanced"));
        fireEvent.click(screen.getAllByRole("tab")[0]!);
        expect(replace).toHaveBeenLastCalledWith(null, "", courseQuery("beginner"));
        replace.mockRestore();
    });

    it("continues in the advanced course once the beginner course is done", () => {
        store(beginnerIds);
        inLanguage(<Home />);
        expect(screen.getByRole("tab", { name: /Advanced/ })).toHaveAttribute("aria-selected", "true");
        const [hero] = screen.getAllByRole("link", { name: new RegExp(en["home.continue"]) });
        expectHref(hero!, levelPath(advancedIds[0]!));
        expect(screen.getByText(en["courses.complete"])).toBeInTheDocument();
    });
});

describe("level navigation", () => {
    it("explains a level of a locked course and leads to the course", () => {
        inLanguage(<LevelView levelId={advancedIds[0]!} />);
        expect(screen.getByText(/belongs to the Advanced course, which opens once Beginner is done/)).toBeVisible();
        expect(screen.getByRole("link", { name: en["level.courseLockedAction"] })).toHaveAttribute(
            "href",
            coursePath("sql-advanced"),
        );
        expect(engine.open).not.toHaveBeenCalled();
    });

    it("steps back and forward within the course only", async () => {
        store([...beginnerIds, advancedIds[0]!]);
        inLanguage(<LevelView levelId={advancedIds[0]!} />);
        await act(async () => {});
        const steps = screen.getByRole("navigation", { name: "Advanced course" });
        // The first level of a course has nothing before it, even though another course does.
        const links = within(steps).getAllByRole("link");
        expect(links).toHaveLength(1);
        expectHref(links[0]!, levelPath(advancedIds[1]!));
        expect(links[0]).toHaveAccessibleName(/^Next level: /);
        expect(screen.getByText(/Advanced · Level 1 ·/)).toBeInTheDocument();
        expect(screen.getByText("1 of 23 levels")).toBeInTheDocument();
    });

    it("offers the next course after a course's last level", async () => {
        store(beginnerIds);
        inLanguage(<LevelView levelId={beginnerIds.at(-1)!} />);
        await act(async () => {});
        const onward = screen.getByRole("link", { name: /Next course: Advanced/ });
        expectHref(onward, levelPath(advancedIds[0]!));
    });

    it("picks the next course up where a learner who skipped ahead left off", async () => {
        store([...beginnerIds, ...advancedIds.slice(0, 3)], ["sql-advanced"]);
        inLanguage(<LevelView levelId={beginnerIds.at(-1)!} />);
        await act(async () => {});
        expectHref(screen.getByRole("link", { name: /Next course: Advanced/ }), levelPath(advancedIds[3]!));
    });

    it("leads to the locked next course's page when the current one is not finished", async () => {
        store(beginnerIds.slice(1));
        inLanguage(<LevelView levelId={beginnerIds.at(-1)!} />);
        await act(async () => {});
        expect(screen.getByRole("link", { name: /Next course: Advanced/ })).toHaveAttribute(
            "href",
            coursePath("sql-advanced"),
        );
    });

    it("points the navigation bar's course link at the level's course", () => {
        nav.pathname = levelPath(advancedIds[2]!);
        inLanguage(<Navbar />);
        expect(screen.getByRole("link", { name: en["courses.nav"] })).toHaveAttribute(
            "href",
            coursePath("sql-advanced"),
        );
    });
});

describe("playground", () => {
    it("lets the learner pick a database with real radio buttons and remembers the pick", async () => {
        inLanguage(<Playground />);
        const group = screen.getByRole("group", { name: en["playground.dataset"] });
        const radios = within(group).getAllByRole("radio");
        expect(radios.map(radio => radio.closest("label")!.textContent)).toEqual(["Byte Shop", "Byte Shop Ledger"]);
        expect(radios[0]).toBeChecked();
        await waitFor(() => expect(engine.open).toHaveBeenCalledWith(expect.stringContaining("CREATE TABLE products")));
        expect(screen.getByText("~/playground/byte-shop.db")).toBeInTheDocument();

        fireEvent.click(radios[1]!);
        expect(radios[1]).toBeChecked();
        expect(localStorage.getItem(PLAYGROUND_DATASET_KEY)).toBe("byte-shop-ledger");
        expect(await screen.findByText("~/playground/byte-shop-ledger.db")).toBeInTheDocument();
        await waitFor(() => expect(engine.open).toHaveBeenCalledWith(expect.stringContaining("CREATE TABLE staff")));
    });

    it("starts on the database of the course the learner is in", () => {
        store(beginnerIds);
        inLanguage(<Playground />);
        expect(screen.getByRole("radio", { name: "Byte Shop Ledger" })).toBeChecked();
    });
});
