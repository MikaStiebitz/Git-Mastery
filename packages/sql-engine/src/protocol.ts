/** Messages between the page (SqlWorkerEngine) and the Web Worker that owns the databases. */
import type { DeterminismOptions, ExecOptions } from "./sandbox";
import type { ExecOutcome } from "./types";

export type ToWorker =
    | { type: "open"; requestId: number; dbId: number; seed: string; determinism: DeterminismOptions }
    | { type: "exec"; requestId: number; dbId: number; sql: string; options: ExecOptions }
    | { type: "close"; requestId: number; dbId: number };

export type FromWorker =
    /** Sent once, unprompted, when SQLite has loaded: from then on the worker answers promptly. */
    | { type: "ready"; version: string }
    | { type: "opened"; requestId: number; version: string }
    | { type: "outcome"; requestId: number; outcome: ExecOutcome }
    | { type: "closed"; requestId: number }
    | { type: "failed"; requestId: number; error: string };
