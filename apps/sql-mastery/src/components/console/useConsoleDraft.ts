"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";

/**
 * What the editor needs to offer the draft: its selection, and a way to write into it. The editor
 * (CodeMirror, loaded lazily) registers one while it is mounted, so the draft itself stays free of
 * editor code.
 */
export interface EditorHandle {
    /** The main selection as [from, to]; a caret when they are equal. */
    getSelection: () => [number, number];
    /** Makes the document `text` with [start, end) selected, as one undoable change. */
    replace: (text: string, start: number, end: number) => void;
    focus: () => void;
}

/**
 * What is written in the SQL editor. It lives outside the editor so that other parts of the page
 * can write into it: a toolbox chip inserts a keyword at the cursor, the builder hands over a
 * finished statement, the history brings back an earlier one. With a `storageKey`, the text is kept
 * on this device, so a level's query is still there after a reload.
 */
export interface ConsoleDraft {
    text: string;
    /** The editor while it is mounted. */
    editorRef: RefObject<EditorHandle | null>;
    /** The learner typed: the editor already shows it. */
    type: (value: string) => void;
    /** Replaces the text and selects [start, end); a caret when they are equal. Defaults to the end. */
    setDraft: (value: string, start?: number, end?: number) => void;
    /**
     * Writes what `place` returns in place of the selection, or at the end when the editor is not
     * there, and selects what `place` says. Focuses the editor.
     */
    insertAtCaret: (
        place: (text: string, start: number, end: number) => { text: string; selection: [number, number] },
    ) => void;
    focus: () => void;
}

function readStored(key: string | undefined): string {
    if (!key) return "";
    try {
        return localStorage.getItem(key) ?? "";
    } catch {
        return "";
    }
}

export function useConsoleDraft(storageKey?: string): ConsoleDraft {
    const [text, setText] = useState(() => readStored(storageKey));
    const editorRef = useRef<EditorHandle | null>(null);
    /** The latest text, for callbacks that run before React has re-rendered. */
    const textRef = useRef(text);
    textRef.current = text;

    useEffect(() => {
        if (!storageKey) return;
        try {
            if (text.trim()) localStorage.setItem(storageKey, text);
            else localStorage.removeItem(storageKey);
        } catch {
            // Storage blocked or full: the draft lasts for this page only.
        }
    }, [storageKey, text]);

    const setDraft = useCallback((value: string, start = value.length, end = start) => {
        textRef.current = value;
        setText(value);
        editorRef.current?.replace(value, start, end);
    }, []);

    const type = useCallback((value: string) => {
        textRef.current = value;
        setText(value);
    }, []);

    const focus = useCallback(() => editorRef.current?.focus(), []);

    const insertAtCaret = useCallback<ConsoleDraft["insertAtCaret"]>(
        place => {
            const current = textRef.current;
            const [start, end] = editorRef.current?.getSelection() ?? [current.length, current.length];
            const result = place(current, start, end);
            setDraft(result.text, ...result.selection);
            editorRef.current?.focus();
        },
        [setDraft],
    );

    return useMemo(
        () => ({ text, editorRef, type, setDraft, insertAtCaret, focus }),
        [text, type, setDraft, insertAtCaret, focus],
    );
}
