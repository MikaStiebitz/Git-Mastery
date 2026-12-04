"use client";

import type { ExecOutcome } from "@mastery/sql-engine";
import { useEffect, useState } from "react";

import { announceEngineReady, getEngine } from "~/lib/engine";

/**
 * Runs SQL for the Basics pages in the same SQLite the console uses. Every run gets a fresh
 * database from its seed, so an experiment (a failing INSERT, say) never leaves anything behind,
 * and the same statement always gives the same answer. Answers are kept per seed and statement.
 */

const cache = new Map<string, Promise<ExecOutcome>>();

export function runOnFreshDatabase(seed: string, sql: string): Promise<ExecOutcome> {
    const key = `${seed}\u0000${sql}`;
    let pending = cache.get(key);
    if (!pending) {
        pending = (async () => {
            const engine = getEngine();
            const id = await engine.open(seed);
            announceEngineReady();
            try {
                return await engine.exec(id, sql);
            } finally {
                void engine.close(id);
            }
        })();
        // A failure to start SQLite is not an answer: let the next call try again.
        pending.catch(() => cache.delete(key));
        cache.set(key, pending);
    }
    return pending;
}

/** Forgets every kept answer. For tests. */
export function clearRunCache() {
    cache.clear();
}

export type RunState =
    | { status: "idle" }
    | { status: "loading" }
    | { status: "done"; outcome: ExecOutcome }
    | { status: "failed" };

/** Runs `sql` (when it is not null) and follows its answer. A new statement replaces the old one. */
export function useSqlRun(seed: string, sql: string | null): RunState {
    const [state, setState] = useState<{ sql: string | null; run: RunState }>({ sql: null, run: { status: "idle" } });

    useEffect(() => {
        if (sql === null) return;
        let cancelled = false;
        runOnFreshDatabase(seed, sql).then(
            outcome => {
                if (!cancelled) setState({ sql, run: { status: "done", outcome } });
            },
            () => {
                if (!cancelled) setState({ sql, run: { status: "failed" } });
            },
        );
        return () => {
            cancelled = true;
        };
    }, [seed, sql]);

    if (sql === null) return { status: "idle" };
    return state.sql === sql ? state.run : { status: "loading" };
}
