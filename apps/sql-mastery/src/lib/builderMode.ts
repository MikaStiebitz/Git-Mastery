"use client";

import { useCallback, useSyncExternalStore } from "react";

/**
 * How the learner writes SQL: typing in the console, or clicking statements together in the
 * builder. Remembered across levels and visits, like Git Mastery's visual mode.
 */
export type WriteMode = "console" | "builder";

export const BUILDER_MODE_KEY = "sql-mastery-builder-mode";
const CHANGE_EVENT = "sql-mastery-builder-mode";

export function readWriteMode(): WriteMode {
    try {
        return window.localStorage.getItem(BUILDER_MODE_KEY) === "builder" ? "builder" : "console";
    } catch {
        // Storage can be blocked (private windows, strict settings); the console is the default.
        return "console";
    }
}

function subscribe(onChange: () => void) {
    const onStorage = (event: StorageEvent) => {
        if (event.key === BUILDER_MODE_KEY) onChange();
    };
    window.addEventListener(CHANGE_EVENT, onChange);
    window.addEventListener("storage", onStorage);
    return () => {
        window.removeEventListener(CHANGE_EVENT, onChange);
        window.removeEventListener("storage", onStorage);
    };
}

/** The choice while storage refuses to keep it: the switch still works on this page. */
let fallback: WriteMode | undefined;

/** The current mode and a setter that remembers it. Every user of the hook follows a change. */
export function useWriteMode(): [WriteMode, (mode: WriteMode) => void] {
    const mode = useSyncExternalStore(
        subscribe,
        () => fallback ?? readWriteMode(),
        () => "console" as const,
    );
    const setMode = useCallback((next: WriteMode) => {
        try {
            window.localStorage.setItem(BUILDER_MODE_KEY, next);
            fallback = undefined;
        } catch {
            // Not remembered, but the switch still works for this page.
            fallback = next;
        }
        window.dispatchEvent(new Event(CHANGE_EVENT));
    }, []);
    return [mode, setMode];
}
