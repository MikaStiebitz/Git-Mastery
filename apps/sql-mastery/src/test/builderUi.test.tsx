import "@testing-library/jest-dom/vitest";
import type { ResultSet } from "@mastery/sql-engine";
import { act, fireEvent, render, renderHook, screen, waitFor, within } from "@testing-library/react";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { ModeSwitch } from "~/components/builder/ModeSwitch";
import { QueryBuilder } from "~/components/builder/QueryBuilder";
import { useQueryBuilder } from "~/components/builder/useQueryBuilder";
import type { TableInfo } from "~/components/console/useSqlConsole";
import { TablesPanel } from "~/components/TablesPanel";
import { ToolboxStrip } from "~/components/toolbox/ToolboxStrip";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { BUILDER_MODE_KEY, useWriteMode } from "~/lib/builderMode";
import { emptyModel, type BuilderModel } from "~/lib/queryBuilder";
import { getToolbox, toolStates } from "~/lib/toolbox";

const set = (columns: string[], rows: (string | number)[][]): ResultSet => ({
    columns,
    rows,
    types: rows.map(row => row.map(value => (typeof value === "number" ? "integer" : "text"))),
    display: rows.map(row => row.map(String)),
    truncated: false,
});

const fakeEngine = {
    open: vi.fn(async () => 2),
    close: vi.fn(async () => {}),
    exec: vi.fn(async (_db: number, sql: string) => {
        if (sql.startsWith("SELECT DISTINCT category")) {
            return { ok: true, results: [set(["category"], [["Console"], ["Game"]])], changes: 0, ms: 0 };
        }
        if (sql.startsWith("SELECT count(*)")) {
            return { ok: true, results: [set(["n"], [[3]])], changes: 0, ms: 0 };
        }
        return {
            ok: true,
            results: [set(["__rowid", "id", "name", "price"], [[1, 1, "Retro Box", 149]])],
            changes: 0,
            ms: 0,
        };
    }),
};

vi.mock("~/lib/engine", () => ({ getEngine: () => fakeEngine, useEngineVersion: () => null }));

const SCHEMA: TableInfo[] = [
    {
        name: "products",
        columns: [
            { name: "id", type: "INTEGER", primaryKey: true },
            { name: "name", type: "TEXT", primaryKey: false },
            { name: "category", type: "TEXT", primaryKey: false },
            { name: "price", type: "REAL", primaryKey: false },
        ],
    },
    { name: "orders", columns: [{ name: "id", type: "INTEGER", primaryKey: true }] },
];

afterEach(() => {
    window.localStorage.clear();
    vi.clearAllMocks();
});

function Harness({ start, onRun }: { start: BuilderModel; onRun: (sql: string) => void }) {
    const [model, setModel] = useState(start);
    const [armed, setArmed] = useState<Parameters<typeof QueryBuilder>[0]["armed"]>();
    return (
        <QueryBuilder
            model={model}
            onChange={setModel}
            schema={SCHEMA}
            dbId={1}
            dataVersion={0}
            disabled={false}
            busy={false}
            onRun={onRun}
            onOpenInConsole={() => {}}
            onStartOver={() => setModel(start)}
            armed={armed}
            onArm={setArmed}
        />
    );
}

const renderBuilder = (start: BuilderModel = emptyModel("select", "products")) => {
    const onRun = vi.fn();
    render(
        <LanguageProvider>
            <Harness start={start} onRun={onRun} />
        </LanguageProvider>,
    );
    return { onRun };
};

describe("QueryBuilder", () => {
    it("builds a filtered query from clicks and runs it", async () => {
        const { onRun } = renderBuilder();
        fireEvent.click(screen.getByRole("button", { name: "name" }));
        fireEvent.click(screen.getByRole("button", { name: "price" }));
        expect(screen.getByRole("button", { name: "name" })).toHaveAttribute("aria-pressed", "true");

        fireEvent.click(screen.getByRole("button", { name: "Add condition" }));
        // An empty condition keeps Run off and says why.
        const run = screen.getByRole("button", { name: "Run" });
        expect(run).toBeDisabled();
        expect(run).toHaveAccessibleDescription("Fill in every condition: a column and a value.");

        fireEvent.change(screen.getByLabelText("Column, Condition 1"), { target: { value: "category" } });
        fireEvent.focus(screen.getByLabelText("Value, Condition 1"));
        // Values from the live data, read outside the graded console.
        fireEvent.click(await screen.findByRole("button", { name: "Use Console" }));
        expect(fakeEngine.exec).toHaveBeenCalledWith(1, expect.stringContaining("SELECT DISTINCT category"));

        fireEvent.change(screen.getByLabelText("Comparison, Condition 1"), { target: { value: "<>" } });
        expect(screen.getByLabelText("Value, Condition 1")).toHaveValue("Console");

        fireEvent.click(screen.getByRole("button", { name: "Run" }));
        expect(onRun).toHaveBeenCalledWith("SELECT name, price FROM products WHERE category <> 'Console';");
    });

    it("sorts, limits and takes IN lists", () => {
        const { onRun } = renderBuilder();
        fireEvent.click(screen.getByRole("button", { name: "Add sorting" }));
        fireEvent.change(screen.getByLabelText("Column, Sorting 1"), { target: { value: "price" } });
        fireEvent.change(screen.getByLabelText("Direction, Sorting 1"), { target: { value: "DESC" } });
        fireEvent.change(screen.getByLabelText(/^LIMIT/), { target: { value: "3" } });
        fireEvent.click(screen.getByRole("button", { name: "Add condition" }));
        fireEvent.change(screen.getByLabelText("Column, Condition 1"), { target: { value: "category" } });
        fireEvent.change(screen.getByLabelText("Comparison, Condition 1"), { target: { value: "IN" } });
        fireEvent.change(screen.getByLabelText("Value 1, Condition 1"), { target: { value: "Game" } });
        fireEvent.click(screen.getByRole("button", { name: "Add value" }));
        fireEvent.change(screen.getByLabelText("Value 2, Condition 1"), { target: { value: "Console" } });
        fireEvent.click(screen.getByRole("button", { name: "Run" }));
        expect(onRun).toHaveBeenCalledWith(
            "SELECT * FROM products WHERE category IN ('Game', 'Console') ORDER BY price DESC LIMIT 3;",
        );
    });

    it("asks before a DELETE, with the number of rows it hits", async () => {
        const { onRun } = renderBuilder(emptyModel("delete", "products"));
        fireEvent.click(screen.getByRole("button", { name: "Run" }));
        const yes = await screen.findByRole("button", { name: "Yes, run it" });
        expect(screen.getByText(/3 rows will be affected/)).toBeInTheDocument();
        expect(screen.getByText(/no WHERE/)).toBeInTheDocument();
        expect(yes).toHaveFocus();
        expect(onRun).not.toHaveBeenCalled();

        // A click moves the focus onto Cancel, as in a browser; it comes back to Run, not to the
        // button that happens to take Cancel's place.
        const cancel = screen.getByRole("button", { name: "Cancel" });
        cancel.focus();
        fireEvent.click(cancel);
        expect(screen.getByRole("button", { name: "Run" })).toHaveFocus();

        fireEvent.click(screen.getByRole("button", { name: "Run" }));
        fireEvent.click(await screen.findByRole("button", { name: "Yes, run it" }));
        expect(onRun).toHaveBeenCalledWith("DELETE FROM products;");
        expect(screen.getByRole("button", { name: "Run" })).toHaveFocus();
    });

    it("does not call an UPDATE or DELETE an INSERT when the rows cannot be counted, and Escape cancels", async () => {
        const { onRun } = renderBuilder(emptyModel("delete", "products"));
        fakeEngine.exec.mockRejectedValueOnce(new Error("worker restarted"));
        fireEvent.click(screen.getByRole("button", { name: "Run" }));
        const yes = await screen.findByRole("button", { name: "Yes, run it" });
        expect(screen.getByText(/Every row that matches will be affected/)).toBeInTheDocument();
        expect(screen.queryByText(/new row/)).not.toBeInTheDocument();

        fireEvent.keyDown(yes, { key: "Escape" });
        expect(screen.queryByRole("button", { name: "Yes, run it" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "Run" })).toHaveFocus();
        expect(onRun).not.toHaveBeenCalled();
    });

    it("keeps Run focusable while a statement runs, and does not run twice", () => {
        const onRun = vi.fn();
        render(
            <LanguageProvider>
                <QueryBuilder
                    model={emptyModel("select", "products")}
                    onChange={() => {}}
                    schema={SCHEMA}
                    dbId={1}
                    dataVersion={0}
                    disabled={false}
                    busy
                    onRun={onRun}
                    onOpenInConsole={() => {}}
                    onStartOver={() => {}}
                    armed={undefined}
                    onArm={() => {}}
                />
            </LanguageProvider>,
        );
        const run = screen.getByRole("button", { name: "Run" });
        // A disabled button would drop the focus to the page each time Run is pressed.
        expect(run).toBeEnabled();
        expect(run).toHaveAttribute("aria-disabled", "true");
        fireEvent.click(run);
        expect(onRun).not.toHaveBeenCalled();
    });

    it("switches the kind of statement and keeps the table", () => {
        renderBuilder();
        fireEvent.click(screen.getByRole("button", { name: /UPDATE/ }));
        expect(screen.getByRole("button", { name: /UPDATE/ })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByLabelText("Table")).toHaveValue("products");
        expect(screen.getByRole("button", { name: "Add column to change" })).toBeInTheDocument();
    });

    it("waits for the table view when a pick button is pressed, and Escape lets go", () => {
        renderBuilder();
        const pick = screen.getByRole("button", { name: "Pick from the table view: Table" });
        fireEvent.click(pick);
        expect(pick).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("status")).toHaveTextContent(/Esc cancels/);
        fireEvent.click(screen.getByRole("button", { name: "Cancel" }));
        expect(pick).toHaveAttribute("aria-pressed", "false");
    });
});

describe("useQueryBuilder", () => {
    it("fills the waiting slot from a pick and lets go on Escape", () => {
        const { result } = renderHook(() => useQueryBuilder(emptyModel("select", "products")));
        act(() => result.current.arm({ kind: "addColumn" }));
        act(() => result.current.pick({ table: "products", column: "price" }));
        expect(result.current.model).toMatchObject({ columns: ["price"] });
        expect(result.current.armed).toBeUndefined();

        act(() => result.current.arm({ kind: "table" }));
        act(() => {
            window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
        });
        expect(result.current.armed).toBeUndefined();
        act(() => result.current.startOver());
        expect(result.current.model).toEqual(emptyModel("select", "products"));
    });
});

describe("TablesPanel picking", () => {
    it("turns column headers into buttons while the builder waits", async () => {
        const onPickColumn = vi.fn();
        const onPickTable = vi.fn();
        render(
            <LanguageProvider>
                <TablesPanel
                    dbId={1}
                    seed="seed"
                    schema={SCHEMA}
                    dataVersion={0}
                    onPickColumn={onPickColumn}
                    onPickTable={onPickTable}
                />
            </LanguageProvider>,
        );
        fireEvent.click(await screen.findByRole("button", { name: "Put price into the builder" }));
        expect(onPickColumn).toHaveBeenCalledWith("products", "price");
        fireEvent.click(screen.getByRole("tab", { name: "orders" }));
        expect(onPickTable).toHaveBeenCalledWith("orders");
    });

    it("keeps plain headers otherwise", async () => {
        render(
            <LanguageProvider>
                <TablesPanel dbId={1} seed="seed" schema={SCHEMA} dataVersion={0} />
            </LanguageProvider>,
        );
        await screen.findByText("Retro Box");
        expect(screen.queryByRole("button", { name: /into the builder/ })).toBeNull();
    });
});

describe("ToolboxStrip", () => {
    const toolbox = getToolbox(
        {
            task: { solution: "SELECT name FROM products ORDER BY price;", requireKeywords: ["ORDER BY"] },
            goal: { en: "", de: "" },
            lesson: { en: "", de: "" },
            focusTable: "products",
        },
        [],
        SCHEMA,
    );

    it("offers the level's keywords and names, and says which one is next", () => {
        const onInsert = vi.fn();
        render(
            <LanguageProvider>
                <ToolboxStrip
                    toolbox={toolbox}
                    states={toolStates(toolbox, "SELECT name FROM products;")}
                    onInsert={onInsert}
                />
            </LanguageProvider>,
        );
        const region = screen.getByRole("region", { name: "Toolbox" });
        expect(within(region).getByRole("button", { name: "Insert SELECT, used" })).toBeInTheDocument();
        const next = within(region).getByRole("button", {
            name: "Insert ORDER BY, try this next, this level is about it",
        });
        fireEvent.click(next);
        expect(onInsert).toHaveBeenCalledWith(
            expect.objectContaining({ id: "ORDER BY", template: "ORDER BY {column}" }),
        );
        expect(within(region).getByRole("button", { name: "Insert products, used" })).toBeInTheDocument();
    });
});

describe("the write mode", () => {
    it("is remembered under its own key and shown as pressed", () => {
        function Switch() {
            const [mode, setMode] = useWriteMode();
            return <ModeSwitch mode={mode} onChange={setMode} />;
        }
        render(
            <LanguageProvider>
                <Switch />
            </LanguageProvider>,
        );
        const builder = screen.getByRole("button", { name: "Builder" });
        expect(builder).toHaveAttribute("aria-pressed", "false");
        fireEvent.click(builder);
        expect(builder).toHaveAttribute("aria-pressed", "true");
        expect(window.localStorage.getItem(BUILDER_MODE_KEY)).toBe("builder");
    });

    it("falls back to the console when storage is blocked", async () => {
        const getItem = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("blocked");
        });
        const setItem = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("blocked");
        });
        const { result } = renderHook(() => useWriteMode());
        expect(result.current[0]).toBe("console");
        act(() => result.current[1]("builder"));
        await waitFor(() => expect(result.current[0]).toBe("builder"));
        getItem.mockRestore();
        setItem.mockRestore();
    });
});
