import "@testing-library/jest-dom/vitest";
import type { ExecOutcome, ResultSet } from "@mastery/sql-engine";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ErDiagram } from "~/components/learn/ErDiagram";
import { JoinLab } from "~/components/learn/JoinLab";
import { NotationToggle, useNotation } from "~/components/learn/NotationToggle";
import { KeysChapter } from "~/components/learn/chapters/KeysChapter";
import { CardinalityQuiz } from "~/components/learn/chapters/RelationshipsChapter";
import { TableExplorer, TablesChapter } from "~/components/learn/chapters/TablesChapter";
import { Footer } from "~/components/layout/Footer";
import { Navbar } from "~/components/layout/Navbar";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { KEY_EXPERIMENTS } from "~/lib/learn/experiments";
import { computeJoin, JOIN_TYPES, joinSql, SLICE_CUSTOMERS, SLICE_ORDERS } from "~/lib/learn/joins";
import { LEARN_KEY } from "~/lib/learn/progress";
import { clearRunCache } from "~/lib/learn/run";
import { SAMPLE_TABLES } from "~/lib/learn/sample";
import { en } from "~/translations/en";

vi.mock("next/navigation", () => ({ usePathname: () => "/learn/keys/" }));

/* ── A fake SQLite that answers the statements these pages run, the way the real one does. ── */

const set = (columns: string[], rows: (string | number | null)[][]): ResultSet => ({
    columns,
    rows,
    types: rows.map(row => row.map(cell => (cell === null ? "null" : typeof cell === "number" ? "integer" : "text"))),
    display: rows.map(row => row.map(cell => (cell === null ? "NULL" : String(cell)))),
    truncated: false,
});

function answer(sql: string): ExecOutcome {
    const type = JOIN_TYPES.find(candidate => joinSql(candidate) === sql);
    if (type) {
        const rows = computeJoin(type).map(pair => {
            const customer = SLICE_CUSTOMERS.find(c => c.id === pair.customerId);
            const order = SLICE_ORDERS.find(o => o.id === pair.orderId);
            return [customer?.id ?? null, customer?.name ?? null, order?.id ?? null, order?.customerId ?? null];
        });
        return { ok: true, results: [set(["id", "name", "id", "customer_id"], rows)], changes: 0, ms: 0 };
    }
    if (sql === KEY_EXPERIMENTS[0]!.sql) return { ok: false, error: "UNIQUE constraint failed: customers.id", ms: 0 };
    if (sql === KEY_EXPERIMENTS[1]!.sql) {
        const rows = [...SLICE_CUSTOMERS.map(c => [c.id, c.name]), [5, "Anna Becker"]];
        return { ok: true, results: [set(["id", "name"], rows)], changes: 1, ms: 0 };
    }
    return { ok: false, error: `unexpected statement: ${sql}`, ms: 0 };
}

const fakeEngine = {
    open: vi.fn(async () => 1),
    close: vi.fn(async () => {}),
    exec: vi.fn(async (_id: number, sql: string) => answer(sql)),
};

vi.mock("~/lib/engine", () => ({
    getEngine: () => fakeEngine,
    useEngineVersion: () => "3.54.1",
    announceEngineReady: () => {},
}));

const wrap = (node: ReactNode) => render(<LanguageProvider>{node}</LanguageProvider>);

beforeEach(() => {
    localStorage.clear();
    clearRunCache();
    fakeEngine.exec.mockClear();
});

afterEach(() => {
    localStorage.clear();
});

describe("TableExplorer", () => {
    const products = SAMPLE_TABLES.find(table => table.name === "products")!;

    it("reads a cell out as row, column, type and value", () => {
        wrap(<TableExplorer table={products} />);
        expect(screen.getByText(en["learn.tables.readout.idle"])).toBeInTheDocument();

        fireEvent.mouseEnter(screen.getByText("149.0"));
        const readout = screen.getByText(en["learn.tables.readout.value"]).closest("dl")!;
        expect(within(readout).getByText("price, in every row")).toBeInTheDocument();
        expect(within(readout).getByText("REAL")).toBeInTheDocument();
        expect(within(readout).getByText("149.0")).toBeInTheDocument();
    });

    it("is one Tab stop that the arrow keys, Home and End move", () => {
        wrap(<TableExplorer table={products} />);
        const grid = screen.getByRole("grid");
        const stops = () => grid.querySelectorAll('td[tabindex="0"]');
        expect(stops()).toHaveLength(1);
        expect(stops()[0]).toHaveAttribute("data-cell", "0-1");

        fireEvent.keyDown(grid, { key: "ArrowDown" });
        fireEvent.keyDown(grid, { key: "ArrowRight" });
        expect(grid.querySelector('[data-cell="1-2"]')).toHaveFocus();
        expect(stops()).toHaveLength(1);

        fireEvent.keyDown(grid, { key: "End" });
        expect(grid.querySelector(`[data-cell="1-${products.columns.length - 1}"]`)).toHaveFocus();
        fireEvent.keyDown(grid, { key: "Home" });
        expect(grid.querySelector('[data-cell="1-0"]')).toHaveFocus();

        // The edges hold: no wrapping, no leaving the table.
        fireEvent.keyDown(grid, { key: "ArrowLeft" });
        expect(grid.querySelector('[data-cell="1-0"]')).toHaveFocus();
    });

    it("stays reachable by keyboard after switching to a table with fewer columns", () => {
        wrap(<TablesChapter />);
        let grid = screen.getByRole("grid");
        // The last column of products (6 columns) does not exist in customers (5 columns).
        fireEvent.focus(grid.querySelector('[data-cell="0-1"]')!);
        fireEvent.keyDown(grid, { key: "End" });
        expect(grid.querySelector('[data-cell="0-5"]')).toHaveFocus();

        fireEvent.click(screen.getByRole("radio", { name: /customers/ }));
        grid = screen.getByRole("grid");
        expect(grid).toHaveAccessibleName(/table customers/);
        const stops = grid.querySelectorAll('td[tabindex="0"]');
        expect(stops).toHaveLength(1);
        fireEvent.focus(stops[0]!);
        fireEvent.keyDown(grid, { key: "End" });
        expect(grid.querySelector('[data-cell="0-4"]')).toHaveFocus();
    });
});

describe("Keys chapter", () => {
    it("shows SQLite refusing a taken id, and handing out the highest id plus one", async () => {
        wrap(<KeysChapter />);
        fireEvent.click(screen.getByRole("button", { name: en["learn.keys.experiment.duplicate"] }));
        expect(await screen.findByText(/UNIQUE constraint failed: customers\.id/)).toBeInTheDocument();
        expect(screen.getByText(en["learn.keys.experiment.duplicateResult"])).toBeInTheDocument();
        expect(screen.getByRole("button", { name: en["learn.keys.experiment.duplicate"] })).toHaveAttribute(
            "aria-pressed",
            "true",
        );

        fireEvent.click(screen.getByRole("button", { name: en["learn.keys.experiment.automatic"] }));
        expect(await screen.findByText(en["learn.keys.experiment.automaticResult"])).toBeInTheDocument();
        expect(screen.getAllByText("5").length).toBeGreaterThan(0);
    });

    it("follows an order's customer_id to its customer, or says the customer is missing", () => {
        wrap(<KeysChapter />);
        const group = screen.getByRole("radiogroup", { name: en["learn.keys.fk.title"] });
        const orders = within(group).getAllByRole("radio");
        expect(orders).toHaveLength(SLICE_ORDERS.length);

        fireEvent.click(within(group).getByRole("radio", { name: "Order 2" }));
        expect(screen.getByText("Order 2 has customer_id 3, so it belongs to Chiara Rossi.")).toBeInTheDocument();

        fireEvent.click(within(group).getByRole("radio", { name: "Order 6" }));
        expect(screen.getByText(/Order 6 has customer_id 9/)).toHaveClass("text-gm-coral");
    });

    it("stores the read tick under its own key and shows it pressed", () => {
        wrap(<KeysChapter />);
        const toggle = screen.getByRole("button", { name: en["learn.markRead"] });
        expect(toggle).toHaveAttribute("aria-pressed", "false");
        fireEvent.click(toggle);
        expect(screen.getByRole("button", { name: en["learn.isRead"] })).toHaveAttribute("aria-pressed", "true");
        expect(JSON.parse(localStorage.getItem(LEARN_KEY)!).read).toHaveProperty("keys");

        fireEvent.click(screen.getByRole("button", { name: en["learn.isRead"] }));
        expect(JSON.parse(localStorage.getItem(LEARN_KEY)!).read).not.toHaveProperty("keys");
    });
});

describe("CardinalityQuiz", () => {
    it("answers each pick at once and counts the score", () => {
        wrap(<CardinalityQuiz />);
        const pair = (name: string) => screen.getByRole("group", { name: `Cardinality of ${name}` }).closest("li")!;

        fireEvent.click(within(pair("customers and orders")).getByRole("radio", { name: "n:m" }));
        expect(within(pair("customers and orders")).getByText(en["learn.quiz.wrong"])).toBeInTheDocument();
        expect(screen.getAllByText("0 of 4 right").length).toBeGreaterThan(0);

        fireEvent.click(within(pair("customers and orders")).getByRole("radio", { name: "1:n" }));
        expect(within(pair("customers and orders")).getByText(en["learn.quiz.right"])).toBeInTheDocument();

        fireEvent.click(within(pair("customers and products")).getByRole("radio", { name: "n:m" }));
        fireEvent.click(within(pair("customers and customer cards")).getByRole("radio", { name: "1:1" }));
        fireEvent.click(within(pair("products and orders")).getByRole("radio", { name: "1:n" }));
        expect(screen.getByText(en["learn.quiz.done"])).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: en["learn.quiz.reset"] }));
        expect(screen.queryByText(en["learn.quiz.right"])).not.toBeInTheDocument();
        expect(screen.getAllByRole("radio").filter(radio => (radio as HTMLInputElement).checked)).toHaveLength(0);
    });
});

describe("Notation", () => {
    function Probe() {
        return <span data-testid="notation">{useNotation()}</span>;
    }

    it("switches between crow's foot and 1 / n and remembers it", () => {
        wrap(
            <>
                <NotationToggle />
                <Probe />
            </>,
        );
        expect(screen.getByTestId("notation")).toHaveTextContent("crow");
        fireEvent.click(screen.getByRole("radio", { name: en["learn.notation.short"] }));
        expect(screen.getByTestId("notation")).toHaveTextContent("label");
        expect(JSON.parse(localStorage.getItem(LEARN_KEY)!).notation).toBe("label");
    });
});

describe("ErDiagram", () => {
    it("reads a picked relationship out as a sentence", () => {
        wrap(<ErDiagram />);
        // The first relationship is open to start with.
        expect(screen.getByText(en["learn.er.sentence.customer-orders"])).toBeInTheDocument();
        const chip = screen.getAllByRole("button", { name: en["learn.er.rel.product-orders"] })[0]!;
        fireEvent.click(chip);
        expect(chip).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByText(en["learn.er.sentence.product-orders"])).toBeInTheDocument();
        expect(screen.queryByText(en["learn.er.sentence.customer-orders"])).not.toBeInTheDocument();
    });
});

describe("JoinLab", () => {
    const resultRows = () => {
        const table = screen.getByRole("table");
        return within(table).getAllByRole("row").slice(1);
    };

    it("runs the chosen join and shows the missing partner as NULL", async () => {
        wrap(<JoinLab />);
        // Nothing is labelled as SQLite's output before SQLite has answered.
        expect(screen.queryByText(en["learn.realOutput"])).not.toBeInTheDocument();
        // LEFT JOIN is the first one shown: every customer stays, Deniz with NULL.
        await waitFor(() => expect(resultRows()).toHaveLength(5));
        expect(screen.getByText(en["learn.realOutput"])).toBeInTheDocument();
        // The legend list stays in place while its entries change with the join type.
        const legendList = screen.getByText(en["learn.joins.fate.matched"], { selector: "li" }).closest("ul")!;
        expect(within(resultRows()[4]!).getAllByText("NULL")).toHaveLength(2);
        expect(within(legendList).getByText(en["learn.joins.fate.kept"])).toBeInTheDocument();
        expect(within(legendList).getByText(en["learn.joins.fate.dropped"])).toBeInTheDocument();
        expect(fakeEngine.exec).toHaveBeenCalledWith(1, joinSql("left"));

        fireEvent.click(screen.getByRole("radio", { name: /INNER JOIN/ }));
        await waitFor(() => expect(resultRows()).toHaveLength(4));
        expect(screen.queryByText("NULL")).not.toBeInTheDocument();
        expect(within(legendList).queryByText(en["learn.joins.fate.kept"])).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("radio", { name: /CROSS JOIN/ }));
        await waitFor(() => expect(resultRows()).toHaveLength(SLICE_CUSTOMERS.length * SLICE_ORDERS.length));
        expect(within(legendList).getByText(en["learn.joins.fate.every"])).toBeInTheDocument();
    });

    it("steps through the result and says where each row comes from", async () => {
        wrap(<JoinLab />);
        await waitFor(() => expect(resultRows()).toHaveLength(5));
        expect(screen.getByText(en["learn.joins.step.idle"])).toBeInTheDocument();

        const next = screen.getByRole("button", { name: en["learn.joins.step.next"] });
        fireEvent.click(next);
        expect(screen.getByText("Row 1: Anna Becker and order 1, because o.customer_id = c.id.")).toBeInTheDocument();
        for (let i = 0; i < 4; i++) fireEvent.click(next);
        expect(screen.getByText("Row 5: Deniz Kaya has no order, so the order columns are NULL.")).toBeInTheDocument();
        expect(next).toBeDisabled();

        fireEvent.click(screen.getByRole("button", { name: en["learn.joins.replay"] }));
        expect(screen.getByText(en["learn.joins.step.idle"])).toBeInTheDocument();
    });
});

describe("Navigation", () => {
    it("links the Basics from the navbar and the footer", () => {
        wrap(
            <>
                <Navbar />
                <Footer />
            </>,
        );
        const links = screen.getAllByRole("link", { name: new RegExp(en["learn.nav"]) });
        expect(links.length).toBeGreaterThanOrEqual(2);
        // next/link drops the trailing slash outside the app; the export adds it back.
        for (const link of links) expect(link.getAttribute("href")).toMatch(/^\/learn\/?$/);
    });
});
