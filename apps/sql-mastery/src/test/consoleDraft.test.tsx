import { act, fireEvent, render, renderHook, screen, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";

import { SqlConsole } from "~/components/console/SqlConsole";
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

/** A console whose draft the test can write into from outside, like the toolbox does. */
function SharedDraftConsole({ onReady }: { onReady: (draft: ReturnType<typeof useConsoleDraft>) => void }) {
    const draft = useConsoleDraft();
    onReady(draft);
    const state: SqlConsoleState = {
        status: "ready",
        entries: [],
        schema: [],
        busy: false,
        dataVersion: 0,
        dbId: 1,
        run: vi.fn(async () => {}),
        reset: vi.fn(async () => {}),
        draft,
    };
    return <SqlConsole console={state} path="shop.db" />;
}

describe("the console's shared draft", () => {
    it("inserts a template at the caret and selects its first hole", () => {
        let draft!: ReturnType<typeof useConsoleDraft>;
        render(
            <LanguageProvider>
                <SharedDraftConsole onReady={value => (draft = value)} />
            </LanguageProvider>,
        );
        const input = screen.getByRole("textbox") as HTMLTextAreaElement;
        fireEvent.change(input, { target: { value: "SELECT * FROM products;" } });
        input.setSelectionRange(22, 22);

        act(() =>
            draft.insertAtCaret((text, start, end) =>
                insertSnippet(
                    text,
                    start,
                    end,
                    expandTemplate("WHERE {condition}", () => "condition"),
                ),
            ),
        );
        expect(input.value).toBe("SELECT * FROM products WHERE condition;");
        expect(input.value.slice(input.selectionStart, input.selectionEnd)).toBe("condition");
        expect(input).toHaveFocus();
    });

    it("takes a whole statement from outside and puts the caret at its end", () => {
        let draft!: ReturnType<typeof useConsoleDraft>;
        render(
            <LanguageProvider>
                <SharedDraftConsole onReady={value => (draft = value)} />
            </LanguageProvider>,
        );
        act(() => draft.setDraft("SELECT name FROM products;"));
        const input = screen.getByRole("textbox") as HTMLTextAreaElement;
        expect(input.value).toBe("SELECT name FROM products;");
        expect(input.selectionStart).toBe(input.value.length);
        // Typing goes on where the caret is.
        fireEvent.change(input, { target: { value: "SELECT name FROM products; --" } });
        expect(draft.text).toBe("SELECT name FROM products; --");
    });

    it("hides the input but keeps the output when the builder writes the statements", () => {
        render(
            <LanguageProvider>
                <SqlConsole
                    console={{
                        status: "ready",
                        entries: [{ id: 1, kind: "info", lines: ["hello"] }],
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
