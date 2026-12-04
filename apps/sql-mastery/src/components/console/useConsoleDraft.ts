"use client";

import { useCallback, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";

/**
 * What is typed in the console's input but not run yet, with the caret. It lives outside the input
 * so that other parts of the page can write into it: a toolbox chip inserts a keyword at the caret,
 * the builder hands over a finished statement.
 */
export interface ConsoleDraft {
    text: string;
    /** The console's input; the draft reads the caret from it and puts the selection back. */
    inputRef: RefObject<HTMLTextAreaElement | null>;
    /** The learner typed: the browser has already placed the caret. */
    type: (value: string) => void;
    /** Replaces the text and selects [start, end); a caret when they are equal. Defaults to the end. */
    setDraft: (value: string, start?: number, end?: number) => void;
    /**
     * Writes `snippet` in place of the selection, or at the end when the input is not there, and
     * selects what `place` says (from the text before the selection). Focuses the input.
     */
    insertAtCaret: (
        place: (text: string, start: number, end: number) => { text: string; selection: [number, number] },
    ) => void;
}

export function useConsoleDraft(): ConsoleDraft {
    const [text, setText] = useState("");
    const inputRef = useRef<HTMLTextAreaElement>(null);
    /** The latest text, for callbacks that run before React has re-rendered. */
    const textRef = useRef(text);
    textRef.current = text;
    /** Where the selection goes once React has written a programmatic change into the input. */
    const pending = useRef<[number, number] | null>(null);

    useLayoutEffect(() => {
        const input = inputRef.current;
        if (input && pending.current) {
            [input.selectionStart, input.selectionEnd] = pending.current;
            pending.current = null;
        }
    }, [text]);

    /**
     * When the text does not change, React skips the render, so the selection is placed right away
     * instead of waiting for one: a selection left pending would jump back on the next keystroke and
     * scramble what the learner types.
     */
    const setDraft = useCallback((value: string, start = value.length, end = start) => {
        const input = inputRef.current;
        if (value === textRef.current) {
            if (input) [input.selectionStart, input.selectionEnd] = [start, end];
            return;
        }
        textRef.current = value;
        setText(value);
        pending.current = [start, end];
    }, []);

    const type = useCallback((value: string) => {
        textRef.current = value;
        setText(value);
    }, []);

    const insertAtCaret = useCallback<ConsoleDraft["insertAtCaret"]>(
        place => {
            const input = inputRef.current;
            const current = textRef.current;
            // A textarea keeps its selection after it loses focus, so a tap on a chip still knows it.
            const start = input ? input.selectionStart : current.length;
            const end = input ? input.selectionEnd : current.length;
            const result = place(current, start, end);
            input?.focus({ preventScroll: true });
            setDraft(result.text, ...result.selection);
        },
        [setDraft],
    );

    return useMemo(() => ({ text, inputRef, type, setDraft, insertAtCaret }), [text, type, setDraft, insertAtCaret]);
}
