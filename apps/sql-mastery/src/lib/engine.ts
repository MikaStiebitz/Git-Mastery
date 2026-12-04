import { SqlWorkerEngine } from "@mastery/sql-engine/client";
import { useSyncExternalStore } from "react";

/**
 * One SQLite worker for the whole tab. Pages open their own databases in it (the console, the
 * untouched copy the table view compares against, the grader's scratch copies) and close them when
 * they unmount; the WASM module loads once.
 */
let engine: SqlWorkerEngine | undefined;

export function getEngine(): SqlWorkerEngine {
    engine ??= new SqlWorkerEngine();
    return engine;
}

const READY_EVENT = "sql-mastery-engine-ready";

/** Tells listeners (the footer) that SQLite has loaded and its version is known. */
export function announceEngineReady() {
    window.dispatchEvent(new Event(READY_EVENT));
}

const subscribe = (onChange: () => void) => {
    window.addEventListener(READY_EVENT, onChange);
    return () => window.removeEventListener(READY_EVENT, onChange);
};

/** SQLite's version once a page has started it, otherwise null. */
export function useEngineVersion(): string | null {
    return useSyncExternalStore(
        subscribe,
        () => engine?.version ?? null,
        () => null,
    );
}
