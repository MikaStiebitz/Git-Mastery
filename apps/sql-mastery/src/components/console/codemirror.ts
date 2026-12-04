import {
    acceptCompletion,
    autocompletion,
    closeBrackets,
    closeBracketsKeymap,
    completionKeymap,
    completionStatus,
    selectedCompletionIndex,
    setSelectedCompletion,
    type CompletionContext,
    type CompletionResult,
} from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap } from "@codemirror/commands";
import { sql, SQLite } from "@codemirror/lang-sql";
import { bracketMatching, HighlightStyle, indentOnInput, syntaxHighlighting } from "@codemirror/language";
import { Compartment, EditorState, Prec, type Extension } from "@codemirror/state";
import {
    type Command,
    drawSelection,
    EditorView,
    highlightActiveLine,
    highlightActiveLineGutter,
    keymap,
    lineNumbers,
    placeholder,
} from "@codemirror/view";
import { tags } from "@lezer/highlight";

import { sqlCompletions, type SchemaTable, type SqlOptionType } from "~/lib/completion";

/**
 * The SQL editor's CodeMirror setup: SQLite highlighting in the Tiefsee palette, line numbers,
 * bracket matching, auto-indent, closing brackets and quotes, undo, and autocomplete from
 * `lib/completion.ts`. Kept apart from the React component so the whole editor loads as one lazy
 * chunk.
 *
 * Keys: Ctrl/Cmd+Enter runs (the selection when there is one), Ctrl/Cmd+↑/↓ walk the history, Tab
 * takes a suggestion while the list is open (the first one, or the one picked with ↑/↓) and
 * otherwise leaves the editor like any field, Esc closes the list. Enter takes a suggestion only
 * after ↑/↓ picked one: a list that opened by itself never eats the Enter that ends a line, e.g.
 * after the alias in `FROM orders o`, where `o` would otherwise become `order_items`.
 */

const v = (token: string) => `var(--color-gm-${token})`;

/**
 * Syntax colours, all from the theme's roles, each at least 4.5:1 on the editor's void background
 * (see theme.css): keywords amber like everywhere in the app, strings and numbers gold like the
 * Basics' SQL, functions and types light cobalt, NULL coral like NULL cells, comments dim.
 */
const highlight = HighlightStyle.define([
    { tag: tags.keyword, color: v("cyan"), fontWeight: "600" },
    { tag: [tags.operatorKeyword, tags.modifier, tags.controlKeyword], color: v("cyan"), fontWeight: "600" },
    { tag: [tags.string, tags.special(tags.string)], color: v("gold") },
    { tag: [tags.number, tags.bool], color: v("gold") },
    { tag: tags.null, color: v("coral"), fontStyle: "italic" },
    { tag: [tags.typeName, tags.standard(tags.name), tags.function(tags.variableName)], color: v("grape-hi") },
    { tag: [tags.lineComment, tags.blockComment, tags.comment], color: v("ink-dim"), fontStyle: "italic" },
    { tag: [tags.operator, tags.punctuation, tags.paren, tags.squareBracket, tags.brace], color: v("ink-soft") },
    { tag: [tags.name, tags.variableName, tags.propertyName, tags.special(tags.name)], color: v("ink") },
    { tag: tags.invalid, color: v("coral"), textDecoration: "underline wavy" },
]);

const theme = EditorView.theme(
    {
        "&": {
            height: "100%",
            backgroundColor: v("void"),
            color: v("ink"),
            fontSize: "0.875rem",
        },
        "&.cm-focused": { outline: "none" },
        ".cm-scroller": {
            fontFamily: "var(--font-code)",
            lineHeight: "1.6",
            overflow: "auto",
        },
        ".cm-content": {
            padding: "0.5rem 0",
            caretColor: v("lime"),
            // Every character must look like the key that makes it: no `<=` ligatures.
            fontVariantLigatures: "none",
            fontFeatureSettings: '"liga" 0, "calt" 0',
        },
        ".cm-line": { padding: "0 0.75rem" },
        ".cm-cursor, .cm-dropCursor": { borderLeft: `2px solid ${v("lime")}` },
        // Reduced motion: a steady cursor instead of a blinking one.
        "@media (prefers-reduced-motion: reduce)": {
            ".cm-cursorLayer": { animation: "none !important" },
        },
        ".cm-gutters": {
            backgroundColor: v("gutter"),
            color: v("ink-dim"),
            borderRight: `1px solid ${v("line")}`,
            fontFamily: "var(--font-code)",
        },
        ".cm-lineNumbers .cm-gutterElement": { padding: "0 0.5rem 0 0.75rem", minWidth: "2.25rem" },
        ".cm-activeLineGutter": { backgroundColor: v("deep"), color: v("ink") },
        ".cm-activeLine": { backgroundColor: `color-mix(in oklab, ${v("deep")} 55%, transparent)` },
        "&.cm-focused > .cm-scroller > .cm-selectionLayer .cm-selectionBackground, .cm-selectionBackground, .cm-content ::selection":
            { backgroundColor: `color-mix(in oklab, ${v("grape")} 55%, ${v("void")})` },
        ".cm-matchingBracket": {
            backgroundColor: `color-mix(in oklab, ${v("cyan")} 22%, transparent)`,
            outline: `1px solid ${v("cyan")}`,
            color: v("ink"),
        },
        ".cm-nonmatchingBracket": { outline: `1px solid ${v("coral")}`, color: v("coral") },
        // A starter is a hint, not code: dim and slanted, so it never reads as something typed.
        ".cm-placeholder": { color: v("ink-dim"), fontStyle: "italic" },

        // The suggestion list: a small sheet, the chosen row in cobalt.
        ".cm-tooltip": {
            backgroundColor: v("deep"),
            border: `2px solid ${v("line")}`,
            borderRadius: "8px",
            overflow: "hidden",
        },
        ".cm-tooltip.cm-tooltip-autocomplete > ul": {
            fontFamily: "var(--font-code)",
            fontSize: "0.8125rem",
            maxHeight: "13rem",
            minWidth: "12rem",
        },
        ".cm-tooltip.cm-tooltip-autocomplete > ul > li": {
            padding: "0.3rem 0.75rem 0.3rem 0.5rem",
            lineHeight: "1.4",
            color: v("ink"),
        },
        // Nothing picked yet: the first row is what Tab takes, so it carries a cobalt edge.
        ".cm-tooltip-autocomplete ul:not(:has(li[aria-selected])) li:first-child": {
            boxShadow: `inset 3px 0 0 ${v("grape-hi")}`,
        },
        ".cm-tooltip-autocomplete ul li[aria-selected]": {
            backgroundColor: v("grape"),
            color: v("ink"),
        },
        ".cm-completionDetail": { color: v("ink-dim"), fontStyle: "normal", marginLeft: "0.75rem" },
        // ink-soft would be 4.1:1 on cobalt, below AA for this small text; ink is 5.8:1.
        ".cm-tooltip-autocomplete ul li[aria-selected] .cm-completionDetail": { color: v("ink") },
        ".cm-completionIcon": { width: "1.25rem", opacity: "1", color: v("ink-dim") },
        ".cm-completionIcon-keyword:after": { content: '"K"', color: v("cyan") },
        ".cm-completionIcon-function:after": { content: '"ƒ"', color: v("grape-hi") },
        ".cm-completionIcon-table:after": { content: '"▦"', color: v("lime") },
        ".cm-completionIcon-column:after": { content: '"│"', color: v("lime") },
        ".cm-completionIcon-command:after": { content: '"."', color: v("gold") },
        ".cm-tooltip-autocomplete ul li[aria-selected] .cm-completionIcon:after": { color: v("ink") },
    },
    { dark: true },
);

export interface EditorCallbacks {
    /** The tables of the live database, read at each suggestion so they follow CREATE and ALTER. */
    tables: () => readonly SchemaTable[];
    /** What each kind of suggestion is called, shown next to it. */
    kindLabel: (type: SqlOptionType) => string;
    /** Run this text (the selection, or everything). False when nothing could run. */
    run: (text: string) => boolean;
    /** Step through earlier queries; false when there is nothing there. */
    history: (direction: -1 | 1) => boolean;
    /** The document changed. */
    change: (text: string) => void;
    /** Whether the selection is empty changed. */
    selection: (hasSelection: boolean) => void;
}

export function completionSource(callbacks: Pick<EditorCallbacks, "tables" | "kindLabel">) {
    return (context: CompletionContext): CompletionResult | null => {
        const found = sqlCompletions(context.state.doc.toString(), context.pos, callbacks.tables(), context.explicit);
        if (!found) return null;
        return {
            from: found.from,
            // Already filtered and in the order that fits the spot; no validFor, so the source is
            // asked again at each keystroke and a word typed in full closes the list.
            filter: false,
            options: found.options.map(option => ({
                label: option.label,
                type: option.type,
                detail: option.detail
                    ? `${callbacks.kindLabel(option.type)} · ${option.detail}`
                    : callbacks.kindLabel(option.type),
            })),
        };
    };
}

/**
 * Tab while the list is open: takes the suggestion picked with ↑/↓, or else the first one. The Tab
 * is the list's even when it comes too soon after the list opened to take anything, so focus does
 * not jump away from a half-typed word.
 */
export const takeSuggestion: Command = view => {
    if (completionStatus(view.state) !== "active") return false;
    if (selectedCompletionIndex(view.state) === null) view.dispatch({ effects: setSelectedCompletion(0) });
    acceptCompletion(view);
    return true;
};

/** The text a run takes: the main selection when there is one, otherwise the whole document. */
export function textToRun(state: EditorState): string {
    const { from, to } = state.selection.main;
    return from === to ? state.doc.toString() : state.sliceDoc(from, to);
}

export interface EditorConfig {
    doc: string;
    callbacks: () => EditorCallbacks;
    /** Changes later through `reconfigure`. */
    placeholder: string;
    attributes: Record<string, string>;
    editable: boolean;
}

export const compartments = {
    placeholder: new Compartment(),
    attributes: new Compartment(),
    editable: new Compartment(),
};

export const placeholderExtension = (text: string) => placeholder(text);
export const attributesExtension = (attributes: Record<string, string>) =>
    EditorView.contentAttributes.of({
        autocapitalize: "off",
        autocorrect: "off",
        spellcheck: "false",
        ...attributes,
    });
export const editableExtension = (editable: boolean): Extension => [
    EditorView.editable.of(editable),
    EditorState.readOnly.of(!editable),
];

export function createState({ doc, callbacks, placeholder: hint, attributes, editable }: EditorConfig): EditorState {
    const keys = Prec.highest(
        keymap.of([
            {
                key: "Mod-Enter",
                preventDefault: true,
                run: view => {
                    callbacks().run(textToRun(view.state));
                    return true;
                },
            },
            { key: "Mod-ArrowUp", run: () => callbacks().history(-1) },
            { key: "Mod-ArrowDown", run: () => callbacks().history(1) },
            // Tab takes a suggestion while the list is open; otherwise it moves focus on as usual.
            { key: "Tab", run: takeSuggestion },
        ]),
    );

    return EditorState.create({
        doc,
        // The cursor waits at the end, ready to go on writing: after a reload with a kept draft, and
        // when a statement (the builder's, an earlier run's) arrived before the editor had loaded.
        selection: { anchor: doc.length },
        extensions: [
            keys,
            lineNumbers(),
            highlightActiveLineGutter(),
            highlightActiveLine(),
            history(),
            drawSelection(),
            indentOnInput(),
            bracketMatching(),
            closeBrackets(),
            EditorView.lineWrapping,
            sql({ dialect: SQLite }),
            syntaxHighlighting(highlight),
            autocompletion({
                override: [
                    completionSource({
                        tables: () => callbacks().tables(),
                        kindLabel: type => callbacks().kindLabel(type),
                    }),
                ],
                icons: true,
                activateOnTyping: true,
                // Nothing is picked until ↑/↓, so Enter stays a new line (see the keys above).
                selectOnOpen: false,
                closeOnBlur: true,
            }),
            keymap.of([...closeBracketsKeymap, ...completionKeymap, ...defaultKeymap, ...historyKeymap]),
            theme,
            compartments.placeholder.of(placeholderExtension(hint)),
            compartments.attributes.of(attributesExtension(attributes)),
            compartments.editable.of(editableExtension(editable)),
            EditorView.updateListener.of(update => {
                if (update.docChanged) callbacks().change(update.state.doc.toString());
                if (update.selectionSet || update.docChanged) {
                    const { from, to } = update.state.selection.main;
                    callbacks().selection(from !== to);
                }
            }),
        ],
    });
}

export { EditorView };
