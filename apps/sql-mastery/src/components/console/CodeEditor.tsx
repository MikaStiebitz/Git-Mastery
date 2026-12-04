"use client";

import { useEffect, useRef } from "react";

import type { SchemaTable, SqlOptionType } from "~/lib/completion";

import {
    attributesExtension,
    compartments,
    createState,
    editableExtension,
    EditorView,
    placeholderExtension,
    type EditorCallbacks,
} from "./codemirror";
import type { ConsoleDraft } from "./useConsoleDraft";

export interface CodeEditorProps {
    draft: ConsoleDraft;
    tables: readonly SchemaTable[];
    placeholder: string;
    /** The editor's accessible name. */
    label: string;
    /** The id of the text that explains the keys. */
    describedBy?: string;
    editable: boolean;
    autoFocus?: boolean;
    kindLabel: (type: SqlOptionType) => string;
    onRun: (text: string) => boolean;
    onHistory: (direction: -1 | 1) => boolean;
    onSelectionChange: (hasSelection: boolean) => void;
}

/**
 * The CodeMirror editor as a React component. It keeps its own document and reports changes to the
 * draft; the draft writes into it through the handle registered on `draft.editorRef`. This module
 * and CodeMirror load lazily, after the page.
 */
export default function CodeEditor(props: CodeEditorProps) {
    const host = useRef<HTMLDivElement>(null);
    const viewRef = useRef<EditorView | null>(null);
    const latest = useRef(props);
    latest.current = props;
    const { draft, placeholder, label, describedBy, editable, autoFocus } = props;

    useEffect(() => {
        const callbacks = (): EditorCallbacks => {
            const current = latest.current;
            return {
                tables: () => current.tables,
                kindLabel: current.kindLabel,
                run: current.onRun,
                history: current.onHistory,
                change: text => current.draft.type(text),
                selection: current.onSelectionChange,
            };
        };
        const { draft: initial } = latest.current;
        const view = new EditorView({
            parent: host.current!,
            state: createState({
                doc: initial.text,
                callbacks,
                placeholder: latest.current.placeholder,
                attributes: attributes(latest.current.label, latest.current.describedBy),
                editable: latest.current.editable,
            }),
        });
        viewRef.current = view;
        const editorRef = initial.editorRef;
        editorRef.current = {
            getSelection: () => {
                const { anchor, head } = view.state.selection.main;
                return [Math.min(anchor, head), Math.max(anchor, head)];
            },
            replace: (text, start, end) => {
                const old = view.state.doc.toString();
                // Only the part that differs changes, so undo and the cursor's surroundings stay calm.
                let prefix = 0;
                while (prefix < old.length && prefix < text.length && old[prefix] === text[prefix]) prefix++;
                let suffix = 0;
                while (
                    suffix < old.length - prefix &&
                    suffix < text.length - prefix &&
                    old[old.length - 1 - suffix] === text[text.length - 1 - suffix]
                ) {
                    suffix++;
                }
                const clamp = (position: number) => Math.max(0, Math.min(position, text.length));
                view.dispatch({
                    changes: {
                        from: prefix,
                        to: old.length - suffix,
                        insert: text.slice(prefix, text.length - suffix),
                    },
                    selection: { anchor: clamp(start), head: clamp(end) },
                    scrollIntoView: true,
                    userEvent: "input.replace",
                });
            },
            focus: () => view.focus(),
        };
        return () => {
            if (editorRef.current) editorRef.current = null;
            view.destroy();
            viewRef.current = null;
        };
    }, []);

    // The draft can change while the editor was not listening (e.g. before it loaded).
    useEffect(() => {
        const view = viewRef.current;
        if (view && view.state.doc.toString() !== draft.text) {
            draft.editorRef.current?.replace(draft.text, draft.text.length, draft.text.length);
        }
    }, [draft]);

    useEffect(() => {
        viewRef.current?.dispatch({
            effects: [
                compartments.placeholder.reconfigure(placeholderExtension(placeholder)),
                compartments.attributes.reconfigure(attributesExtension(attributes(label, describedBy))),
            ],
        });
    }, [placeholder, label, describedBy]);

    useEffect(() => {
        viewRef.current?.dispatch({ effects: compartments.editable.reconfigure(editableExtension(editable)) });
    }, [editable]);

    useEffect(() => {
        if (!autoFocus || !editable) return;
        // Not on touch screens: the keyboard would cover the task.
        if (window.matchMedia?.("(pointer: coarse)").matches) return;
        viewRef.current?.focus();
    }, [autoFocus, editable]);

    return <div ref={host} className="h-full min-h-0" />;
}

function attributes(label: string, describedBy: string | undefined): Record<string, string> {
    return describedBy ? { "aria-label": label, "aria-describedby": describedBy } : { "aria-label": label };
}
