import "@testing-library/jest-dom/vitest";
import { createNodeSandboxFactory } from "@mastery/sql-engine/node";
import type { SqlSandbox } from "@mastery/sql-engine";
import { currentCompletions } from "@codemirror/autocomplete";
import { EditorView } from "@codemirror/view";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { LevelView } from "~/components/LevelView";
import { Playground } from "~/components/Playground";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { BUILDER_MODE_KEY } from "~/lib/builderMode";
import { PROGRESS_KEY } from "~/lib/progress";
import { de } from "~/translations/de";
import { en } from "~/translations/en";

/*
 * The editor on real pages, on real SQLite (the WASM build the browser uses, here in Node): a level
 * solved by typing and Ctrl+Enter is graded on the visible and hidden data, a selection runs alone,
 * toolbox chips write at the cursor, and the builder hands its statement to the editor.
 */

vi.mock("next/navigation", () => ({ usePathname: () => "/levels/x/", useSearchParams: () => new URLSearchParams() }));

const engine = vi.hoisted(() => {
    const databases = new Map<number, SqlSandbox>();
    let next = 1;
    const state = {
        version: "3",
        restarts: 0,
        factory: undefined as unknown as (seed: string) => Promise<SqlSandbox>,
        open: async (seed: string) => {
            const id = next++;
            databases.set(id, await state.factory(seed));
            return id;
        },
        close: async (id: number) => {
            await databases.get(id)?.close();
            databases.delete(id);
        },
        exec: async (id: number, sql: string) => databases.get(id)!.exec(sql),
    };
    return state;
});
engine.factory = createNodeSandboxFactory();

vi.mock("~/lib/engine", () => ({
    getEngine: () => engine,
    announceEngineReady: () => {},
    useEngineVersion: () => null,
}));

beforeEach(() => {
    vi.stubGlobal("matchMedia", (query: string) => ({
        matches: false,
        media: query,
        addEventListener: () => {},
        removeEventListener: () => {},
    }));
});

afterEach(() => {
    localStorage.clear();
    vi.unstubAllGlobals();
});

async function openEditor(name: string = en["console.input"]) {
    const content = await screen.findByRole("textbox", { name });
    await waitFor(() => expect(content).toHaveAttribute("contenteditable", "true"), { timeout: 10_000 });
    return { content, view: EditorView.findFromDOM(content)! };
}

function write(view: EditorView, text: string) {
    act(() => {
        view.dispatch({
            changes: { from: 0, to: view.state.doc.length, insert: text },
            selection: { anchor: text.length },
            userEvent: "input.type",
        });
    });
}

const runKeys = (content: HTMLElement) => fireEvent.keyDown(content, { key: "Enter", ctrlKey: true });

describe("solving a level in the editor", () => {
    it("grades a query run with Ctrl+Enter on both datasets and shows the win", async () => {
        render(
            <LanguageProvider>
                <LevelView levelId="select-all" />
            </LanguageProvider>,
        );
        const { view, content } = await openEditor();
        // A wrong answer first: SQLite's own message, and no win.
        write(view, "SELECT * FROM product;");
        runKeys(content);
        expect(await screen.findAllByText(/no such table: product/, {}, { timeout: 10_000 })).not.toHaveLength(0);

        write(view, "SELECT *\nFROM products;");
        runKeys(content);
        expect(await screen.findByText(en["level.completed"], {}, { timeout: 15_000 })).toBeInTheDocument();
        expect(screen.getAllByText(en["level.objective.done"])).toHaveLength(2);
        // One error before the answer: two stars.
        expect(JSON.parse(localStorage.getItem(PROGRESS_KEY)!).levels["select-all"].stars).toBe(2);
        // The query stays in the editor, like in a database tool, and is kept for the next visit.
        expect(view.state.doc.toString()).toBe("SELECT *\nFROM products;");
        expect(localStorage.getItem("sql-mastery-draft:select-all")).toBe("SELECT *\nFROM products;");
    });

    it("grades only the selected statement when a selection runs (German page)", async () => {
        localStorage.setItem("sql-mastery-language", "de");
        localStorage.setItem("sql-mastery-language-explicit", "1");
        localStorage.setItem(
            PROGRESS_KEY,
            JSON.stringify({ version: 1, levels: { "select-all": { stars: 3, at: "2026-01-01T00:00:00Z" } } }),
        );
        render(
            <LanguageProvider>
                <LevelView levelId="pick-columns" />
            </LanguageProvider>,
        );
        const { view } = await openEditor(de["console.input"]);
        const script = "DELETE FROM products;\nSELECT name, price FROM products;";
        write(view, script);
        // Select the second line only: the DELETE must not run, or the answer would be empty.
        act(() => view.dispatch({ selection: { anchor: script.indexOf("SELECT"), head: script.length } }));
        fireEvent.click(screen.getByRole("button", { name: new RegExp(de["console.runSelection"]) }));
        expect(await screen.findByText(de["level.completed"], {}, { timeout: 15_000 })).toBeInTheDocument();
        const results = screen.getByRole("region", { name: de["console.label"] });
        expect(within(results).getAllByText("Retro Box").length).toBeGreaterThan(0);
    });

    it("writes a toolbox chip at the cursor", async () => {
        render(
            <LanguageProvider>
                <LevelView levelId="select-all" />
            </LanguageProvider>,
        );
        const { view } = await openEditor();
        write(view, "SELECT * ;");
        act(() => view.dispatch({ selection: { anchor: "SELECT * ".length } }));
        fireEvent.click(screen.getByRole("button", { name: /^Insert FROM/ }));
        // The template's hole is selected, so typing fills it.
        expect(view.state.doc.toString()).toBe("SELECT * FROM table;");
        const { from, to } = view.state.selection.main;
        expect(view.state.sliceDoc(from, to)).toBe("table");
        expect(view.hasFocus).toBe(true);
        act(() => view.dispatch(view.state.replaceSelection("products")));
        expect(view.state.doc.toString()).toBe("SELECT * FROM products;");
    });

    it("loads the builder's statement into the editor with Open in editor", async () => {
        localStorage.setItem(BUILDER_MODE_KEY, "builder");
        render(
            <LanguageProvider>
                <Playground />
            </LanguageProvider>,
        );
        const open = await screen.findByRole("button", { name: en["builder.openInConsole"] }, { timeout: 10_000 });
        await waitFor(() => expect(open).toBeEnabled());
        // The builder picks its first table once the schema is read; until then its preview has the
        // hole word ("table") and its statement is `FROM ?`.
        await waitFor(() => expect(screen.getAllByText(/^SELECT \* FROM (?!table;)\w+;$/).length).toBeGreaterThan(0), {
            timeout: 10_000,
        });
        fireEvent.click(open);
        const { view } = await openEditor();
        await waitFor(() => expect(view.state.doc.toString()).toMatch(/^SELECT \* FROM \w+;$/));
        expect(view.hasFocus).toBe(true);
        expect(view.state.selection.main.head).toBe(view.state.doc.length);
        expect(screen.getByRole("button", { name: en["builder.mode.console"], pressed: true })).toBeInTheDocument();
    });

    it("offers a table created a moment ago", async () => {
        render(
            <LanguageProvider>
                <Playground />
            </LanguageProvider>,
        );
        const { view, content } = await openEditor();
        write(view, "CREATE TABLE suppliers (id INTEGER PRIMARY KEY, name TEXT);");
        runKeys(content);
        // The run's status line: a CREATE changes no rows.
        await waitFor(() => expect(screen.getAllByText(/^Done · \d+ ms$/).length).toBeGreaterThan(0), {
            timeout: 10_000,
        });
        write(view, "");
        act(() => {
            for (const character of "SELECT * FROM sup") {
                const at = view.state.selection.main.head;
                view.dispatch({
                    changes: { from: at, insert: character },
                    selection: { anchor: at + 1 },
                    userEvent: "input.type",
                });
            }
        });
        await waitFor(() => expect(currentCompletions(view.state).map(option => option.label)).toContain("suppliers"));
    });
});
