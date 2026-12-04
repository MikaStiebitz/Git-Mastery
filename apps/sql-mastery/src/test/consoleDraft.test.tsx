import { EditorView } from "@codemirror/view";
import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { SqlEditor } from "~/components/console/SqlEditor";
import { useConsoleDraft } from "~/components/console/useConsoleDraft";
import { useSqlConsole, type SqlConsoleState } from "~/components/console/useSqlConsole";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { expandTemplate, insertSnippet } from "~/lib/toolbox";
import { en } from "~/translations/en";

const fakeEngine = {
    version: "3.50.0",
    restarts: 0,
    open: vi.fn(async () => 1),
    close: vi.fn(async () => {}),
    exec: vi.fn(async () => ({ ok: true, results: [], changes: 0, ms: 0 })),
};

vi.mock("~/lib/engine", () => ({
    getEngine: () => fakeEngine,
    announceEngineReady: () => {},
    useEngineVersion: () => null,
}));

const wrapper = ({ children }: { children: ReactNode }) => <LanguageProvider>{children}</LanguageProvider>;

/** An editor whose draft the test can write into from outside, like the toolbox does. */
function SharedDraftEditor({
    onReady,
    storageKey,
}: {
    onReady: (draft: ReturnType<typeof useConsoleDraft>) => void;
    storageKey?: string;
}) {
    const draft = useConsoleDraft(storageKey);
    onReady(draft);
    const state: SqlConsoleState = {
        status: "ready",
        entries: [],
        history: [],
        schema: [],
        busy: false,
        dataVersion: 0,
        dbId: 1,
        run: vi.fn(async () => {}),
        reset: vi.fn(async () => {}),
        draft,
    };
    return <SqlEditor console={state} path="shop.db" />;
}

async function renderShared(storageKey?: string) {
    let draft!: ReturnType<typeof useConsoleDraft>;
    const utils = render(
        <LanguageProvider>
            <SharedDraftEditor onReady={value => (draft = value)} storageKey={storageKey} />
        </LanguageProvider>,
    );
    const content = await screen.findByRole("textbox", { name: en["console.input"] });
    return { ...utils, draft: () => draft, view: EditorView.findFromDOM(content)!, content };
}

afterEach(() => localStorage.clear());

describe("the editor's shared draft", () => {
    it("inserts a template at the cursor, selects its first hole and focuses the editor", async () => {
        const { draft, view } = await renderShared();
        act(() => draft().setDraft("SELECT * FROM products;", 22));
        expect(view.state.selection.main.head).toBe(22);

        act(() =>
            draft().insertAtCaret((text, start, end) =>
                insertSnippet(
                    text,
                    start,
                    end,
                    expandTemplate("WHERE {condition}", () => "condition"),
                ),
            ),
        );
        expect(view.state.doc.toString()).toBe("SELECT * FROM products WHERE condition;");
        const { from, to } = view.state.selection.main;
        expect(view.state.sliceDoc(from, to)).toBe("condition");
        expect(view.hasFocus).toBe(true);
        expect(draft().text).toBe("SELECT * FROM products WHERE condition;");
    });

    it("replaces a selection with the snippet, and undo takes the insert back in one step", async () => {
        const { draft, view, content } = await renderShared();
        act(() => draft().setDraft("SELECT name FROM products;", 7, 11));
        act(() =>
            draft().insertAtCaret((text, start, end) =>
                insertSnippet(
                    text,
                    start,
                    end,
                    expandTemplate("COUNT(*)", () => ""),
                ),
            ),
        );
        expect(view.state.doc.toString()).toBe("SELECT COUNT(*) FROM products;");
        fireEvent.keyDown(content, { key: "z", ctrlKey: true });
        expect(view.state.doc.toString()).toBe("SELECT name FROM products;");
    });

    it("takes a whole statement from outside and puts the cursor at its end", async () => {
        const { draft, view } = await renderShared();
        act(() => draft().setDraft("SELECT name FROM products;"));
        expect(view.state.doc.toString()).toBe("SELECT name FROM products;");
        expect(view.state.selection.main.head).toBe("SELECT name FROM products;".length);
        // What the learner types reaches the draft.
        act(() => view.dispatch({ changes: { from: view.state.doc.length, insert: " --" }, userEvent: "input.type" }));
        expect(draft().text).toBe("SELECT name FROM products; --");
    });

    it("keeps a level's text on this device and brings it back", async () => {
        const first = await renderShared("sql-mastery-draft:where");
        act(() => first.draft().setDraft("SELECT * FROM products\nWHERE price < 20;"));
        expect(localStorage.getItem("sql-mastery-draft:where")).toBe("SELECT * FROM products\nWHERE price < 20;");
        first.unmount();

        const again = await renderShared("sql-mastery-draft:where");
        expect(again.view.state.doc.toString()).toBe("SELECT * FROM products\nWHERE price < 20;");
        // An emptied editor leaves nothing behind.
        act(() => again.draft().setDraft(""));
        expect(localStorage.getItem("sql-mastery-draft:where")).toBeNull();
    });

    it("works when storage is blocked", () => {
        const spy = vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("blocked");
        });
        const set = vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("blocked");
        });
        const { result } = renderHook(() => useConsoleDraft("sql-mastery-draft:x"));
        expect(result.current.text).toBe("");
        act(() => result.current.setDraft("SELECT 1;"));
        expect(result.current.text).toBe("SELECT 1;");
        spy.mockRestore();
        set.mockRestore();
    });

    it("hides the editor but keeps the results when the builder writes the statements", async () => {
        render(
            <LanguageProvider>
                <SqlEditor
                    console={{
                        status: "ready",
                        entries: [{ id: 1, run: 0, kind: "info", lines: ["hello"] }],
                        history: [],
                        schema: [],
                        busy: false,
                        dataVersion: 0,
                        dbId: 1,
                        run: vi.fn(async () => {}),
                        reset: vi.fn(async () => {}),
                    }}
                    path="shop.db"
                    inputHidden
                />
            </LanguageProvider>,
        );
        expect(screen.getByText("hello")).toBeVisible();
        expect(screen.queryByRole("textbox")).toBeNull();
        expect(screen.queryByRole("button", { name: /Run query/ })).toBeNull();
    });
});

describe("runs", () => {
    async function readyConsole() {
        const { result } = renderHook(() => useSqlConsole({ seed: "" }), { wrapper });
        await waitFor(() => expect(result.current.status).toBe("ready"));
        return result;
    }

    it("groups what one run shows, and keeps a history of what ran", async () => {
        const sql = await readyConsole();
        await act(() => sql.current.run(".tables\nSELECT 1;"));
        const last = sql.current.entries.slice(-2);
        expect(last.map(entry => entry.input)).toEqual([".tables", "SELECT 1;"]);
        expect(last[0]!.run).toBe(last[1]!.run);
        expect(last[0]!.run).toBeGreaterThan(0);
        // The SQL after the dot command ran as SQL, on its own.
        expect(fakeEngine.exec).toHaveBeenLastCalledWith(1, expect.stringContaining("sqlite_schema"));
        expect(fakeEngine.exec).toHaveBeenCalledWith(1, "SELECT 1;");

        await act(() => sql.current.run("SELECT 2;"));
        await act(() => sql.current.run("SELECT 2;"));
        expect(sql.current.history).toEqual([".tables\nSELECT 1;", "SELECT 2;"]);
    });
});

describe(".help with a keyword", () => {
    async function readyConsole() {
        const { result } = renderHook(() => useSqlConsole({ seed: "" }), { wrapper });
        await waitFor(() => expect(result.current.status).toBe("ready"));
        return result;
    }

    it("explains one keyword and shows its pattern", async () => {
        const sql = await readyConsole();
        await act(() => sql.current.run(".help order by"));
        const entry = sql.current.entries[sql.current.entries.length - 1]!;
        expect(entry.lines).toEqual([
            `ORDER BY: ${en["toolbox.kw.ORDER BY"]}`,
            `${en["toolbox.pattern"]}: ORDER BY column`,
        ]);
        expect(entry.tone).toBe("info");
    });

    it("lists the known keywords for one it does not know, and still shows the general help", async () => {
        const sql = await readyConsole();
        await act(() => sql.current.run(".help MERGE"));
        const unknown = sql.current.entries[sql.current.entries.length - 1]!;
        expect(unknown.tone).toBe("error");
        expect(unknown.lines?.[0]).toContain("MERGE");
        expect(unknown.lines?.[0]).toContain("ORDER BY");

        await act(() => sql.current.run(".help"));
        const general = sql.current.entries[sql.current.entries.length - 1]!;
        expect(general.lines).toEqual([en["console.help"], en["toolbox.helpUsage"]]);
    });
});
