import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

import type { SqlConsoleState } from "~/components/console/useSqlConsole";
import { SqlConsole } from "~/components/console/SqlConsole";
import { LanguageProvider } from "~/contexts/LanguageContext";
import { tabComplete } from "~/lib/completion";

const schema = [
    {
        name: "products",
        columns: ["id", "name", "price", "stock"].map(name => ({ name, type: "TEXT", primaryKey: name === "id" })),
    },
];

function fakeConsole(overrides: Partial<SqlConsoleState> = {}): SqlConsoleState {
    return {
        status: "ready",
        entries: [],
        schema,
        busy: false,
        dataVersion: 0,
        dbId: 1,
        run: vi.fn(async () => {}),
        reset: vi.fn(async () => {}),
        ...overrides,
    };
}

function setup(state = fakeConsole()) {
    render(
        <LanguageProvider>
            <SqlConsole console={state} path="shop.db" />
        </LanguageProvider>,
    );
    const input = screen.getByRole("textbox") as HTMLTextAreaElement;
    input.focus();
    return { input, state };
}

/** Types like a browser: the character goes in at the caret, which then sits right after it. */
function type(input: HTMLTextAreaElement, characters: string) {
    for (const character of characters) {
        const caret = input.selectionStart;
        const value = input.value.slice(0, caret) + character + input.value.slice(input.selectionEnd);
        // The browser has moved the caret before React hears about the change.
        Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, "value")!.set!.call(input, value);
        input.setSelectionRange(caret + 1, caret + 1);
        fireEvent.input(input);
    }
}

/** Presses Tab and says whether the console kept it (true) or let focus move on (false). */
const pressTab = (input: HTMLTextAreaElement) => !fireEvent.keyDown(input, { key: "Tab" });

describe("SqlConsole", () => {
    it("keeps the caret where the learner types after Tab found nothing to insert", () => {
        const { input } = setup();
        type(input, "SELECT * FROM products WHERE s");
        expect(pressTab(input)).toBe(true);
        expect(input.value).toBe("SELECT * FROM products WHERE s");
        expect(screen.getByLabelText(/completion|ergänz/i)).toHaveTextContent("stock");

        // Nothing may pull the caret back: the next character must land after the previous one.
        type(input, "t");
        expect(input.selectionStart).toBe(input.value.length);
        type(input, "ock");
        expect(input.value).toBe("SELECT * FROM products WHERE stock");
    });

    it("keeps the caret in step when history brings back the text that is already there", () => {
        const { input } = setup();
        type(input, "SELECT 1;");
        fireEvent.keyDown(input, { key: "Enter" });
        type(input, "SELECT 1;");
        input.setSelectionRange(0, 0);
        fireEvent.keyDown(input, { key: "ArrowUp" });
        expect(input.selectionStart).toBe("SELECT 1;".length);
        type(input, " --");
        expect(input.value).toBe("SELECT 1; --");
    });

    it("lets Tab move focus on once the candidates are showing and nothing more can be inserted", () => {
        const { input } = setup();
        type(input, "SELECT * FROM p");
        expect(pressTab(input)).toBe(true);
        expect(input.value).toBe("SELECT * FROM pr");
        expect(pressTab(input)).toBe(false);
        expect(pressTab(input)).toBe(false);
        expect(input.value).toBe("SELECT * FROM pr");
    });

    it("runs .help from the title bar without wiping what the learner was typing", () => {
        const { input, state } = setup();
        type(input, "SELECT name FROM prod");
        fireEvent.click(screen.getByRole("button", { name: ".help" }));
        expect(state.run).toHaveBeenCalledWith(".help");
        expect(input.value).toBe("SELECT name FROM prod");
    });
});

describe("tabComplete", () => {
    const context = { tables: ["products"], columns: ["price", "stock", "name"] };

    it("inserts what all candidates share and shows them", () => {
        const result = tabComplete("SELECT * FROM p", 15, context);
        expect(result).toMatchObject({ kind: "insert", text: "SELECT * FROM pr", caret: 16 });
        expect(result.kind === "insert" && result.completion?.candidates).toEqual(["products", "price", "primary"]);
    });

    it("only shows the candidates when there is nothing to insert", () => {
        const result = tabComplete("WHERE s", 7, context);
        expect(result.kind).toBe("show");
    });

    it("passes Tab on when the same candidates are already showing", () => {
        const shown = tabComplete("WHERE s", 7, context);
        expect(shown.kind).toBe("show");
        const again = tabComplete("WHERE s", 7, context, shown.kind === "show" ? shown.completion : undefined);
        expect(again).toEqual({ kind: "pass" });
    });

    it("passes Tab on when nothing fits", () => {
        expect(tabComplete("SELECT zzz", 10, context)).toEqual({ kind: "pass" });
    });
});
