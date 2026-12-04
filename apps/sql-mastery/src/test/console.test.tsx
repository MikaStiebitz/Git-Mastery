import { currentCompletions } from "@codemirror/autocomplete";
import { EditorView } from "@codemirror/view";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import { SqlEditor } from "~/components/console/SqlEditor";
import type { ConsoleEntry, SqlConsoleState } from "~/components/console/useSqlConsole";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { en } from "~/translations/en";

/*
 * The SQL editor in jsdom: CodeMirror runs for real (typing, keys, autocomplete, selection), only
 * its layout is empty. How it looks, and the suggestion popup on screen, are checked with
 * Playwright against the static build.
 */

const schema = [
    {
        name: "products",
        columns: ["id", "name", "price", "stock"].map(name => ({ name, type: "TEXT", primaryKey: name === "id" })),
    },
    {
        name: "orders",
        columns: ["id", "customer_id", "product_id"].map(name => ({
            name,
            type: "INTEGER",
            primaryKey: name === "id",
        })),
    },
];

function fakeConsole(overrides: Partial<SqlConsoleState> = {}): SqlConsoleState {
    return {
        status: "ready",
        entries: [],
        history: [],
        schema,
        busy: false,
        dataVersion: 0,
        dbId: 1,
        run: vi.fn(async () => {}),
        reset: vi.fn(async () => {}),
        ...overrides,
    };
}

async function setup(state = fakeConsole()) {
    const utils = render(
        <LanguageProvider>
            <SqlEditor console={state} path="shop.db" />
        </LanguageProvider>,
    );
    const content = await screen.findByRole("textbox", { name: en["console.input"] });
    const view = EditorView.findFromDOM(content)!;
    return { ...utils, content, view, state };
}

/** Types like a person: one character at a time at the cursor, as user input. */
function type(view: EditorView, characters: string) {
    act(() => {
        for (const character of characters) {
            const { from, to } = view.state.selection.main;
            view.dispatch({
                changes: { from, to, insert: character },
                selection: { anchor: from + 1 },
                userEvent: "input.type",
            });
        }
    });
}

/** The labels in the open suggestion list, once autocomplete has answered. */
async function suggestions(view: EditorView) {
    await waitFor(() => expect(currentCompletions(view.state).length).toBeGreaterThan(0));
    return currentCompletions(view.state).map(option => option.label);
}

const press = (content: HTMLElement, key: string, options: Partial<KeyboardEventInit> = {}) =>
    fireEvent.keyDown(content, { key, ...options });

describe("SqlEditor", () => {
    it("is a labelled, multi-line editor that explains its keys", async () => {
        const { content } = await setup();
        expect(content).toHaveAttribute("aria-multiline", "true");
        const hint = document.getElementById(content.getAttribute("aria-describedby")!);
        expect(hint).toHaveTextContent("Ctrl/⌘+Enter");
        expect(screen.getByRole("region", { name: en["console.label"] })).toBeInTheDocument();
    });

    it("offers SELECT for SE, and takes the first suggestion with Tab", async () => {
        const { view, content } = await setup();
        type(view, "SE");
        expect(await suggestions(view)).toEqual(["SELECT", "SET"]);
        // CodeMirror ignores keys for a moment after the list opens; a person is never that fast.
        await new Promise(resolve => setTimeout(resolve, 100));
        expect(press(content, "Tab")).toBe(false);
        expect(view.state.doc.toString()).toBe("SELECT");
    });

    it("takes a suggestion with Enter only after one was picked with the arrow keys", async () => {
        const { view, content } = await setup();
        type(view, "SE");
        await suggestions(view);
        await new Promise(resolve => setTimeout(resolve, 100));
        press(content, "ArrowDown");
        press(content, "ArrowDown");
        press(content, "Enter");
        expect(view.state.doc.toString()).toBe("SET");
    });

    it("keeps Enter a new line when a list opened by itself, e.g. after an alias", async () => {
        const { view, content } = await setup();
        type(view, "SELECT name FROM products p");
        // `p` could be `price` or `products`, but the learner is naming the table, not asking.
        expect(await suggestions(view)).toContain("price");
        await new Promise(resolve => setTimeout(resolve, 100));
        press(content, "Enter");
        expect(view.state.doc.toString()).toBe("SELECT name FROM products p\n");
        // After AS comes a new name: no list at all.
        type(view, "SELECT COUNT(*) AS n");
        await new Promise(resolve => setTimeout(resolve, 150));
        expect(currentCompletions(view.state)).toEqual([]);
    });

    it("offers the database's tables and columns, and a table's columns after its name", async () => {
        const { view } = await setup();
        type(view, "SELECT * FROM pr");
        expect((await suggestions(view))[0]).toBe("products");

        act(() => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: "" } }));
        type(view, "SELECT pri");
        expect(await suggestions(view)).toContain("price");

        act(() => view.dispatch({ changes: { from: 0, to: view.state.doc.length, insert: "" } }));
        type(view, "SELECT o.cu");
        // `o` is not known yet: nothing to offer until the FROM names it.
        await new Promise(resolve => setTimeout(resolve, 150));
        expect(currentCompletions(view.state)).toEqual([]);
        act(() => view.dispatch({ changes: { from: view.state.doc.length, insert: " FROM orders o" } }));
        act(() => view.dispatch({ selection: { anchor: "SELECT o.cu".length } }));
        type(view, "s");
        expect(await suggestions(view)).toEqual(["customer_id"]);
    });

    it("follows the live schema: a table created later is offered", async () => {
        const state = fakeConsole();
        const { view, rerender } = await setup(state);
        rerender(
            <LanguageProvider>
                <SqlEditor
                    console={{ ...state, schema: [...schema, { name: "suppliers", columns: [] }] }}
                    path="shop.db"
                />
            </LanguageProvider>,
        );
        type(view, "SELECT * FROM su");
        expect(await suggestions(view)).toEqual(["suppliers", "sum", "substr"]);
    });

    it("lets Enter start a new line once a word is complete, and indents it", async () => {
        const { view, content } = await setup();
        type(view, "SELECT name");
        await new Promise(resolve => setTimeout(resolve, 150));
        expect(currentCompletions(view.state)).toEqual([]);
        press(content, "Enter");
        expect(view.state.doc.lines).toBe(2);
    });

    it("closes the suggestions with Escape, and then lets Tab move focus on", async () => {
        const { view, content } = await setup();
        type(view, "SE");
        await suggestions(view);
        press(content, "Escape");
        expect(currentCompletions(view.state)).toEqual([]);
        // Not handled by the editor: the browser moves focus to the next control.
        expect(press(content, "Tab")).toBe(true);
        expect(view.state.doc.toString()).toBe("SE");
    });

    it("runs everything with Ctrl+Enter and with the Run query button, and keeps the text", async () => {
        const { view, content, state } = await setup();
        type(view, "SELECT 1;\nSELECT 2;");
        press(content, "Enter", { ctrlKey: true });
        expect(state.run).toHaveBeenLastCalledWith("SELECT 1;\nSELECT 2;");
        fireEvent.click(screen.getByRole("button", { name: /Run query/ }));
        expect(state.run).toHaveBeenCalledTimes(2);
        expect(view.state.doc.toString()).toBe("SELECT 1;\nSELECT 2;");
    });

    it("runs only the selection when there is one, and says so on the button", async () => {
        const { view, content, state } = await setup();
        type(view, "SELECT 1;\nSELECT 2;");
        act(() => view.dispatch({ selection: { anchor: 10, head: 19 } }));
        const button = screen.getByRole("button", { name: /Run selection/ });
        fireEvent.click(button);
        expect(state.run).toHaveBeenLastCalledWith("SELECT 2;");
        press(content, "Enter", { metaKey: false, ctrlKey: true });
        expect(state.run).toHaveBeenLastCalledWith("SELECT 2;");
    });

    it("does not run an empty editor", async () => {
        const { content, state } = await setup();
        press(content, "Enter", { ctrlKey: true });
        expect(state.run).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: /Run query/ })).toBeDisabled();
    });

    it("walks through earlier queries with Ctrl+Up and Ctrl+Down, and comes back to the draft", async () => {
        const { view, content } = await setup(fakeConsole({ history: ["SELECT 1;", "SELECT 2;"] }));
        type(view, "SELECT 3");
        press(content, "ArrowUp", { ctrlKey: true });
        expect(view.state.doc.toString()).toBe("SELECT 2;");
        press(content, "ArrowUp", { ctrlKey: true });
        expect(view.state.doc.toString()).toBe("SELECT 1;");
        press(content, "ArrowUp", { ctrlKey: true });
        expect(view.state.doc.toString()).toBe("SELECT 1;");
        press(content, "ArrowDown", { ctrlKey: true });
        expect(view.state.doc.toString()).toBe("SELECT 2;");
        press(content, "ArrowDown", { ctrlKey: true });
        expect(view.state.doc.toString()).toBe("SELECT 3");
        // The cursor is at the end, so typing goes on there.
        type(view, ";");
        expect(view.state.doc.toString()).toBe("SELECT 3;");
    });

    it("runs .help from the header without wiping what the learner wrote", async () => {
        const { view, state } = await setup();
        type(view, "SELECT name FROM prod");
        fireEvent.click(screen.getByRole("button", { name: en["console.helpButton"] }));
        expect(state.run).toHaveBeenCalledWith(".help");
        expect(view.state.doc.toString()).toBe("SELECT name FROM prod");
    });

    it("shows the latest run, and earlier runs folded away with a way back into the editor", async () => {
        const ok = (rows: number) => ({
            ok: true as const,
            results: [
                {
                    columns: ["n"],
                    rows: Array.from({ length: rows }, (_, index) => [index]),
                    types: Array.from({ length: rows }, () => ["integer" as const]),
                    display: Array.from({ length: rows }, (_, index) => [String(index)]),
                    truncated: false,
                },
            ],
            changes: 0,
            ms: 3,
        });
        const entries: ConsoleEntry[] = [
            { id: 1, run: 0, kind: "info", lines: ["welcome"] },
            { id: 2, run: 2, kind: "sql", input: "SELECT n FROM a;", outcome: ok(2) },
            {
                id: 3,
                run: 3,
                kind: "sql",
                input: "SELECT nope;",
                outcome: { ok: false, error: "no such column: nope", timedOut: false, ms: 0 },
            },
            { id: 4, run: 4, kind: "sql", input: "SELECT n FROM b;", outcome: ok(3) },
        ];
        const { view } = await setup(fakeConsole({ entries }));
        // The latest run: its status line with rows and time, and its grid.
        expect(screen.getByRole("region", { name: en["console.label"] })).toHaveTextContent("3 rows · 3 ms");
        expect(screen.queryByText("welcome")).toBeNull();
        expect(screen.getByRole("status")).toHaveTextContent("3 rows · 3 ms");

        const history = screen.getByText("Earlier runs (2)").closest("details")!;
        expect(history).not.toHaveAttribute("open");
        expect(history).toHaveTextContent("SELECT nope;");
        expect(history).toHaveTextContent("no such column: nope");
        fireEvent.click(screen.getByRole("button", { name: `${en["console.historyLoad"]}: SELECT n FROM a;` }));
        expect(view.state.doc.toString()).toBe("SELECT n FROM a;");
    });

    it("says what went wrong in SQLite's words, and when a query was stopped", async () => {
        const entries: ConsoleEntry[] = [
            {
                id: 1,
                run: 1,
                kind: "sql",
                input: "WITH RECURSIVE r(n) AS (SELECT 1 UNION ALL SELECT n + 1 FROM r) SELECT count(*) FROM r;",
                outcome: { ok: false, error: "interrupted", timedOut: true, ms: 1000 },
            },
        ];
        await setup(fakeConsole({ entries }));
        expect(screen.getAllByText(en["console.timedOut"]).length).toBeGreaterThan(0);
    });

    it("keeps the editor read-only until SQLite is ready", async () => {
        const { view } = await setup(fakeConsole({ status: "loading" }));
        expect(view.state.readOnly).toBe(true);
        expect(screen.getByRole("button", { name: /Run query/ })).toBeDisabled();
    });
});
