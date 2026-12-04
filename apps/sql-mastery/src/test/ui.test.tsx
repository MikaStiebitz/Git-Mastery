import "@testing-library/jest-dom/vitest";
import type { ResultSet, SqlType } from "@mastery/sql-engine";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { Home } from "~/components/home/Home";
import { Footer } from "~/components/layout/Footer";
import { Navbar } from "~/components/layout/Navbar";
import { changedColumnNames, isNumericType, revealOffset, TablesPanel } from "~/components/TablesPanel";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { diffTable } from "~/lib/tableDiff";
import { en } from "~/translations/en";

vi.mock("next/navigation", () => ({ usePathname: () => "/", useSearchParams: () => new URLSearchParams() }));

/* ── A fake engine for the tables panel: db 1 is the live data, every other id the untouched seed. ── */

type Table = { columns: string[]; types: SqlType[]; rows: (string | number)[][] };

const PRODUCTS: Table = {
    columns: ["__rowid", "id", "name", "price", "stock"],
    types: ["integer", "integer", "text", "real", "integer"],
    rows: [
        [1, 1, "Super Comet", "29.99", 14],
        [2, 2, "Retro Box", "149.0", 0],
        [3, 3, "Arcade Stick", "59.5", 0],
    ],
};
const CUSTOMERS: Table = {
    columns: ["__rowid", "id", "name"],
    types: ["integer", "integer", "text"],
    rows: [[1, 1, "Anna Becker"]],
};

let live: Record<string, Table> = {};
const seedData: Record<string, Table> = { products: PRODUCTS, customers: CUSTOMERS };

const toSet = (table: Table): ResultSet => ({
    columns: table.columns,
    rows: table.rows,
    types: table.rows.map(() => table.types),
    display: table.rows.map(row => row.map(String)),
    truncated: false,
});

const fakeEngine = {
    open: vi.fn(async () => 2),
    close: vi.fn(async () => {}),
    exec: vi.fn(async (dbId: number, sql: string) => {
        const name = /FROM "?(\w+)"?/.exec(sql)![1]!;
        const table = (dbId === 1 ? live : seedData)[name]!;
        if (sql.startsWith("SELECT count(*)")) {
            return { ok: true, results: [toSet({ columns: ["n"], types: ["integer"], rows: [[table.rows.length]] })] };
        }
        return { ok: true, results: [toSet(table)], changes: 0, ms: 0 };
    }),
};

vi.mock("~/lib/engine", () => ({ getEngine: () => fakeEngine, useEngineVersion: () => null }));

const schema = [
    {
        name: "products",
        columns: [
            { name: "id", type: "INTEGER", primaryKey: true },
            { name: "name", type: "TEXT", primaryKey: false },
            { name: "price", type: "REAL", primaryKey: false },
            { name: "stock", type: "INTEGER", primaryKey: false },
        ],
    },
    { name: "customers", columns: [{ name: "id", type: "INTEGER", primaryKey: true }] },
];

const renderPanel = (dataVersion = 0) => (
    <LanguageProvider>
        <TablesPanel dbId={1} seed="seed" schema={schema} dataVersion={dataVersion} />
    </LanguageProvider>
);

beforeEach(() => {
    live = { products: PRODUCTS, customers: CUSTOMERS };
});

describe("TablesPanel", () => {
    it("is a real tab list: one Tab stop, arrow keys, and a panel the tabs control", async () => {
        render(renderPanel());
        const tabs = screen.getAllByRole("tab");
        expect(tabs.map(tab => tab.tabIndex)).toEqual([0, -1]);

        const panel = await screen.findByRole("tabpanel");
        for (const tab of tabs) expect(tab).toHaveAttribute("aria-controls", panel.id);
        expect(panel).toHaveAttribute("aria-labelledby", tabs[0]!.id);

        tabs[0]!.focus();
        fireEvent.keyDown(tabs[0]!, { key: "ArrowRight" });
        expect(tabs[1]).toHaveAttribute("aria-selected", "true");
        expect(tabs[1]).toHaveFocus();
        expect(tabs.map(tab => tab.tabIndex)).toEqual([-1, 0]);

        // Wraps around at both ends; Home and End jump.
        fireEvent.keyDown(tabs[1]!, { key: "ArrowRight" });
        expect(tabs[0]).toHaveFocus();
        fireEvent.keyDown(tabs[0]!, { key: "ArrowLeft" });
        expect(tabs[1]).toHaveFocus();
        fireEvent.keyDown(tabs[1]!, { key: "Home" });
        expect(tabs[0]).toHaveAttribute("aria-selected", "true");
        fireEvent.keyDown(tabs[0]!, { key: "End" });
        expect(tabs[1]).toHaveAttribute("aria-selected", "true");
    });

    it("puts numbers on the right, as the console's result grid does", async () => {
        render(renderPanel());
        const cell = await screen.findByText("149.0");
        expect(cell).toHaveClass("text-end");
        expect(screen.getByText("Retro Box")).toHaveClass("text-start");
    });

    it("names the changed columns and scrolls the first changed cell into view", async () => {
        // A 320px wide frame with a 30px header; changed cells sit at x = 400..470.
        const scroll = new WeakMap<Element, { left: number; top: number }>();
        const position = (element: Element) => scroll.get(element) ?? { left: 0, top: 0 };
        const restore = [
            stubProperty("clientWidth", function (this: HTMLElement) {
                return this.getAttribute("role") === "tabpanel" ? 320 : 0;
            }),
            stubProperty("clientHeight", function (this: HTMLElement) {
                return this.getAttribute("role") === "tabpanel" ? 300 : 0;
            }),
            stubProperty(
                "scrollLeft",
                function (this: HTMLElement) {
                    return position(this).left;
                },
                function (this: HTMLElement, value: number) {
                    scroll.set(this, { ...position(this), left: value });
                },
            ),
            stubProperty(
                "scrollTop",
                function (this: HTMLElement) {
                    return position(this).top;
                },
                function (this: HTMLElement, value: number) {
                    scroll.set(this, { ...position(this), top: value });
                },
            ),
        ];
        const rect = vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockImplementation(function (
            this: HTMLElement,
        ) {
            if (this.getAttribute("role") === "tabpanel") return box(0, 320, 0, 300);
            if (this.tagName === "THEAD") return box(0, 600, 0, 30);
            if (this.hasAttribute("data-change")) return box(400, 470, 60, 80);
            return box(0, 0, 0, 0);
        });

        try {
            const { rerender } = render(renderPanel(0));
            const panel = await screen.findByRole("tabpanel");
            await screen.findByText("149.0");
            expect(panel.scrollLeft).toBe(0);

            live = {
                ...live,
                products: {
                    ...PRODUCTS,
                    rows: PRODUCTS.rows.map(row => (row[4] === 0 ? [...row.slice(0, 4), 5] : row)),
                },
            };
            rerender(renderPanel(1));

            await waitFor(() => expect(screen.getByText(/changed in stock/)).toBeInTheDocument());
            // 470 - 320 + a 24px margin; the row is already below the header, so no vertical move.
            await waitFor(() => expect(panel.scrollLeft).toBe(174));
            expect(panel.scrollTop).toBe(0);

            // The same change again (another run that changed nothing) does not yank the view back.
            act(() => {
                panel.scrollLeft = 0;
            });
            rerender(renderPanel(2));
            await waitFor(() => expect(fakeEngine.exec).toHaveBeenCalled());
            await new Promise(resolve => setTimeout(resolve, 20));
            expect(panel.scrollLeft).toBe(0);
        } finally {
            rect.mockRestore();
            for (const undo of restore) undo();
        }
    });
});

function box(left: number, right: number, top: number, bottom: number): DOMRect {
    return { left, right, top, bottom, x: left, y: top, width: right - left, height: bottom - top } as DOMRect;
}

function stubProperty(name: string, get: (this: HTMLElement) => number, set?: (this: HTMLElement, v: number) => void) {
    const original = Object.getOwnPropertyDescriptor(Element.prototype, name);
    Object.defineProperty(HTMLElement.prototype, name, { configurable: true, get, set });
    return () => {
        delete (HTMLElement.prototype as unknown as Record<string, unknown>)[name];
        if (original) Object.defineProperty(Element.prototype, name, original);
    };
}

describe("TablesPanel change marks", () => {
    it("draws the gutter only once something changed, and shows old and new values", async () => {
        const { container, rerender } = render(renderPanel(0));
        await screen.findByText("149.0");
        // No change yet: no mark column, and no row numbers next to the id column either.
        expect(container.querySelectorAll(".grid-gutter")).toHaveLength(0);

        live = {
            ...live,
            products: {
                ...PRODUCTS,
                rows: [
                    ...PRODUCTS.rows.map(row => (row[0] === 2 ? [...row.slice(0, 4), 5] : row)),
                    [4, 4, "New", "1.0", 1],
                ],
            },
        };
        rerender(renderPanel(1));
        await waitFor(() => expect(screen.getByText("was 0, now 5")).toBeInTheDocument());
        const changed = screen.getByText("was 0, now 5").closest("tr")!;
        expect(changed).toHaveAttribute("data-mark", "changed");
        // The sign carries the meaning, not only the colour.
        expect(within(changed).getByText("~")).toBeInTheDocument();
        expect(within(changed).getByText("changed")).toHaveClass("sr-only");
        const added = screen.getByText("New").closest("tr")!;
        expect(added).toHaveAttribute("data-mark", "added");
        expect(within(added).getByText("+")).toBeInTheDocument();
        expect(screen.getByText("1 changed in stock")).toBeInTheDocument();
        expect(screen.getByText("1 added")).toBeInTheDocument();

        // Every body cell has its own header: the gutter's header is named, not hidden, so the column
        // headers do not slide one place against the cells (a screen reader would read "id" as "name").
        const headers = within(container.querySelector("thead")!).getAllByRole("columnheader");
        expect(headers[0]).toHaveAccessibleName("Change");
        expect(headers[1]).toHaveAccessibleName(/^primary key\s*id/);
        for (const row of container.querySelectorAll("tbody tr")) {
            expect(within(row as HTMLElement).getAllByRole("cell")).toHaveLength(headers.length);
        }
    });
});

describe("TablesPanel helpers", () => {
    it("reads numeric columns from the declared type, by SQLite's affinity rules", () => {
        for (const type of ["INTEGER", "int", "BIGINT", "REAL", "DOUBLE", "FLOAT", "NUMERIC", "DECIMAL(10,2)"]) {
            expect(isNumericType(type)).toBe(true);
        }
        for (const type of ["TEXT", "VARCHAR(20)", "BLOB", "", undefined]) expect(isNumericType(type)).toBe(false);
    });

    it("lists the columns an UPDATE changed, in table order", () => {
        const before = toSet(PRODUCTS);
        const after = toSet({
            ...PRODUCTS,
            rows: [
                [1, 1, "Super Comet", "29.99", 14],
                [2, 2, "Retro Box", "99.0", 5],
                [3, 3, "Arcade Stick", "59.5", 5],
            ],
        });
        expect(changedColumnNames(diffTable(before, after))).toEqual(["price", "stock"]);
        expect(changedColumnNames(diffTable(before, before))).toEqual([]);
    });

    it("scrolls only as far as needed, and never when the target is visible", () => {
        const frame = { left: 0, right: 300, top: 0, bottom: 200 };
        expect(revealOffset(frame, { left: 10, right: 80, top: 40, bottom: 60 }, 30)).toEqual({ x: 0, y: 0 });
        expect(revealOffset(frame, { left: 400, right: 470, top: 40, bottom: 60 }, 30)).toEqual({ x: 194, y: 0 });
        // Hidden under the sticky header, or above the frame: line the row up below the header.
        expect(revealOffset(frame, { left: 10, right: 80, top: 20, bottom: 40 }, 30).y).toBe(-34);
        expect(revealOffset(frame, { left: 10, right: 80, top: 500, bottom: 520 }, 30).y).toBe(344);
        // Already scrolled past it to the right.
        expect(revealOffset(frame, { left: -100, right: -20, top: 40, bottom: 60 }).x).toBe(-124);
    });
});

/* ── Home, navbar and footer ─────────────────────────────────────────────── */

describe("Home", () => {
    beforeEach(() => {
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

    it("lets the next level's name wrap instead of cutting it off", () => {
        render(
            <LanguageProvider>
                <Home />
            </LanguageProvider>,
        );
        const label = screen.getByText(en["home.stats.next"]);
        const value = label.nextElementSibling!;
        expect(value.tagName).toBe("DD");
        expect(value).not.toHaveClass("truncate");
        expect(value).toHaveClass("line-clamp-3");
        expect(value).toHaveAttribute("lang", "en");
    });

    it("shows each claim instead of three look-alike tiles", () => {
        render(
            <LanguageProvider>
                <Home />
            </LanguageProvider>,
        );
        const section = screen.getByRole("heading", { level: 2, name: en["home.features.title"] }).closest("section")!;
        const scope = within(section);
        // A real database: SQLite's own error.
        expect(scope.getByText("no such column: nme")).toBeInTheDocument();
        // Checked by result: two queries, both pass.
        expect(scope.getByText(/WHERE price < 20;/)).toBeInTheDocument();
        expect(scope.getByText(/WHERE NOT price >= 20;/)).toBeInTheDocument();
        // No lucky guesses: passes on the visible data, fails on the hidden data, wrong rows struck out.
        expect(scope.getAllByText(en["home.features.pass"])).toHaveLength(3);
        expect(scope.getAllByText(en["home.features.fail"])).toHaveLength(1);
        expect(scope.getByText("Handheld Pro")).toHaveClass("line-through");
        expect(scope.getByText("Link Cable")).not.toHaveClass("line-through");
        // No tinted icon squares any more.
        expect(section.querySelectorAll("article svg.lucide-database, article svg.lucide-eye-off")).toHaveLength(0);
    });
});

describe("Navbar", () => {
    it("keeps the XP and coin readout on a phone, as one link to the shop", () => {
        localStorage.setItem(
            "sql-mastery-progress",
            JSON.stringify({ version: 1, levels: { "select-all": { stars: 3, at: "2026-01-01T00:00:00Z" } } }),
        );
        render(
            <LanguageProvider>
                <Navbar />
            </LanguageProvider>,
        );
        const readout = screen.getByText("10 XP").closest("a")!;
        expect(readout).toHaveAttribute("href", "/shop");
        expect(readout.className).not.toMatch(/(^|\s)hidden(\s|$)/);
        // The phone version shows the numbers on their own, stacked over "XP" and a coin: 10 XP, 15 coins.
        const phone = readout.querySelector("span.sm\\:hidden") as HTMLElement;
        expect(within(phone).getByText("10")).toBeInTheDocument();
        expect(within(phone).getByText("15")).toBeInTheDocument();
        // Screen readers get one sentence.
        expect(within(readout).getByText("10 XP, 15 coins. Open the shop.")).toBeInTheDocument();
        localStorage.clear();
    });
});

describe("Footer", () => {
    it("labels its navigation differently from the main navigation", () => {
        render(
            <LanguageProvider>
                <Footer />
            </LanguageProvider>,
        );
        const nav = screen.getByRole("navigation");
        expect(nav).toHaveAccessibleName(en["footer.nav"]);
        expect(en["footer.nav"]).not.toBe(en["nav.main"]);
    });
});
