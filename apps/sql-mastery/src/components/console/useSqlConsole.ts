"use client";

import type { ExecOutcome, ResultSet } from "@mastery/sql-engine";
import { useCallback, useEffect, useRef, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { announceEngineReady, getEngine } from "~/lib/engine";
import type { Feedback } from "~/lib/feedback";
import { expandTemplate, findTool, TOOL_CARDS, type HoleName } from "~/lib/toolbox";
import type { TranslationKey } from "~/translations/en";

import { useConsoleDraft, type ConsoleDraft } from "./useConsoleDraft";

/**
 * The state behind one SQL editor: a live database opened from a seed, what was run and what came
 * back, the schema for autocomplete and the table view, and the dot commands of the sqlite3 shell
 * that a beginner actually needs (.tables, .schema, .help, .clear).
 */

export interface ConsoleEntry {
    id: number;
    /**
     * Which run the entry belongs to: one press of Run can give several entries (a dot command and
     * the SQL after it, a notice). 0 for what the editor says on its own (welcome, reset).
     */
    run: number;
    kind: "sql" | "command" | "info";
    /** What was run (SQL or a dot command). */
    input?: string;
    outcome?: ExecOutcome;
    /** Plain lines for dot commands and notices. */
    lines?: string[];
    tone?: "info" | "error" | "success";
    /** The grader's verdict, attached once it is known. */
    feedback?: Feedback;
}

export interface ColumnInfo {
    name: string;
    type: string;
    primaryKey: boolean;
}

export interface TableInfo {
    name: string;
    columns: ColumnInfo[];
}

export type ConsoleStatus = "loading" | "ready" | "failed";

export interface UseSqlConsoleOptions {
    seed: string;
    /** Where the editor's text is kept on this device, e.g. per level. */
    draftKey?: string;
    /** Called after every SQL script; may return feedback to show under it. */
    onScript?: (script: string, outcome: ExecOutcome) => Promise<Feedback | undefined> | Feedback | undefined;
    /** Called after a reset, so the caller can forget its own per-attempt state. */
    onReset?: () => void;
}

/** Where an editor's text is kept on this device: the prefix, then the level id or "playground". */
export const DRAFT_KEY_PREFIX = "sql-mastery-draft:";

export const quoteIdentifier = (name: string) => `"${name.replaceAll('"', '""')}"`;
const quoteLiteral = (text: string) => `'${text.replaceAll("'", "''")}'`;

const SCHEMA_QUERY = `SELECT m.name, p.name, p.type, p.pk
FROM sqlite_schema AS m JOIN pragma_table_info(m.name) AS p
WHERE m.type = 'table' AND m.name NOT LIKE 'sqlite_%'
ORDER BY m.rowid, p.cid;`;

export function parseSchema(set: ResultSet | undefined): TableInfo[] {
    const tables: TableInfo[] = [];
    for (const [table, column, type, pk] of set?.rows ?? []) {
        const name = String(table);
        let info = tables[tables.length - 1];
        if (info?.name !== name) {
            info = { name, columns: [] };
            tables.push(info);
        }
        info.columns.push({ name: String(column), type: String(type ?? ""), primaryKey: Number(pk) > 0 });
    }
    return tables;
}

/** The explanation of a toolbox keyword, by its id. */
export const keywordKey = (id: string) => `toolbox.kw.${id}` as TranslationKey;
/** The word a template shows for a hole. */
export const holeKey = (hole: HoleName) => `toolbox.hole.${hole}` as const satisfies TranslationKey;

export function useSqlConsole({ seed, draftKey, onScript, onReset }: UseSqlConsoleOptions) {
    const { t } = useI18n();
    const draft = useConsoleDraft(draftKey);
    /** Every script and command that ran, oldest first, for Ctrl+↑/↓; one copy of repeats in a row. */
    const [history, setHistory] = useState<string[]>([]);
    const [status, setStatus] = useState<ConsoleStatus>("loading");
    const [entries, setEntries] = useState<ConsoleEntry[]>([]);
    const [schema, setSchema] = useState<TableInfo[]>([]);
    const [busy, setBusy] = useState(false);
    /** Bumped after anything that may have changed data, so views of the data re-read it. */
    const [dataVersion, setDataVersion] = useState(0);
    const [dbId, setDbId] = useState<number>();
    const dbRef = useRef<number | undefined>(undefined);
    const nextId = useRef(1);
    /** The run that new entries belong to. */
    const currentRun = useRef(0);
    // The latest callbacks, without re-opening the database when the caller re-renders.
    const callbacks = useRef({ onScript, onReset, t });
    callbacks.current = { onScript, onReset, t };

    const push = useCallback((entry: Omit<ConsoleEntry, "id" | "run">) => {
        const id = nextId.current++;
        const run = currentRun.current;
        setEntries(previous => [...previous, { ...entry, id, run }]);
        return id;
    }, []);

    const refreshSchema = useCallback(async (id: number) => {
        const outcome = await getEngine().exec(id, SCHEMA_QUERY);
        if (outcome.ok) setSchema(parseSchema(outcome.results[0]));
    }, []);

    const welcome = useCallback(
        (version: string | null): Omit<ConsoleEntry, "id"> => ({
            run: 0,
            kind: "info",
            tone: "info",
            lines: [callbacks.current.t("console.welcome", { version: version ?? "3" })],
        }),
        [],
    );

    // Open the database for this seed; close it when the seed changes or the console goes away.
    useEffect(() => {
        let cancelled = false;
        const engine = getEngine();
        setStatus("loading");
        setEntries([]);
        setSchema([]);
        engine.open(seed).then(
            async id => {
                if (cancelled) {
                    void engine.close(id);
                    return;
                }
                dbRef.current = id;
                setDbId(id);
                try {
                    await refreshSchema(id);
                } catch {
                    if (!cancelled) setStatus("failed");
                    return;
                }
                if (cancelled) return;
                setEntries([{ ...welcome(engine.version), id: nextId.current++ }]);
                setStatus("ready");
                announceEngineReady();
            },
            () => {
                if (!cancelled) setStatus("failed");
            },
        );
        return () => {
            cancelled = true;
            const id = dbRef.current;
            dbRef.current = undefined;
            setDbId(undefined);
            if (id !== undefined) void engine.close(id);
        };
    }, [seed, refreshSchema, welcome]);

    const runCommand = useCallback(
        async (input: string) => {
            const { t } = callbacks.current;
            const [command = "", ...args] = input.trim().split(/\s+/);
            const id = dbRef.current;
            switch (command.toLowerCase()) {
                case ".clear":
                    setEntries([]);
                    return;
                case ".help": {
                    const query = args.join(" ");
                    if (!query) {
                        push({
                            kind: "command",
                            input,
                            lines: [t("console.help"), t("toolbox.helpUsage")],
                            tone: "info",
                        });
                        return;
                    }
                    const card = findTool(query);
                    if (!card) {
                        const keywords = TOOL_CARDS.map(tool => tool.id).join(", ");
                        push({
                            kind: "command",
                            input,
                            lines: [t("toolbox.helpUnknown", { keyword: query, keywords })],
                            tone: "error",
                        });
                        return;
                    }
                    const pattern = expandTemplate(card.template, hole => t(holeKey(hole))).text;
                    push({
                        kind: "command",
                        input,
                        lines: [`${card.id}: ${t(keywordKey(card.id))}`, `${t("toolbox.pattern")}: ${pattern}`],
                        tone: "info",
                    });
                    return;
                }
                case ".tables": {
                    const names = schema.map(table => table.name);
                    push({
                        kind: "command",
                        input,
                        lines: [
                            names.length ? t("console.tables", { tables: names.join("  ") }) : t("console.noTables"),
                        ],
                        tone: "info",
                    });
                    return;
                }
                case ".schema": {
                    if (id === undefined) return;
                    const filter = args[0] ? ` AND name = ${quoteLiteral(args[0])} COLLATE NOCASE` : "";
                    const outcome = await getEngine().exec(
                        id,
                        `SELECT sql FROM sqlite_schema WHERE type = 'table' AND name NOT LIKE 'sqlite_%'${filter} ORDER BY rowid;`,
                    );
                    const sql = outcome.ok ? (outcome.results[0]?.rows ?? []).map(row => `${String(row[0])};`) : [];
                    push({
                        kind: "command",
                        input,
                        lines: sql.length
                            ? sql
                            : [args[0] ? t("console.noSuchTable", { table: args[0] }) : t("console.noTables")],
                        tone: sql.length ? "info" : "error",
                    });
                    return;
                }
                default:
                    push({ kind: "command", input, lines: [t("console.unknownCommand", { command })], tone: "error" });
            }
        },
        [push, schema],
    );

    const runSql = useCallback(
        async (input: string, id: number) => {
            let outcome: ExecOutcome;
            try {
                outcome = await getEngine().exec(id, input);
            } catch {
                // SQLite had to restart and could not come back (e.g. the connection dropped).
                // The script never ran; say so instead of spinning forever.
                push({ kind: "info", tone: "error", lines: [callbacks.current.t("console.loadFailed")] });
                return;
            }
            const entryId = push({ kind: "sql", input, outcome });
            // The script ran; a schema read or a grading run that fails afterwards (a worker that
            // cannot come back) must not turn into an unhandled rejection. The next run reports it.
            await refreshSchema(id).catch(() => undefined);
            setDataVersion(version => version + 1);
            const feedback = await Promise.resolve(callbacks.current.onScript?.(input, outcome)).catch(() => undefined);
            if (feedback) {
                setEntries(previous => previous.map(entry => (entry.id === entryId ? { ...entry, feedback } : entry)));
            }
        },
        [push, refreshSchema],
    );

    /**
     * Runs what the learner sent: SQL, or dot commands on lines of their own at the start (the rest
     * then runs as SQL). Everything it shows belongs to one run.
     */
    const run = useCallback(
        async (text: string) => {
            const input = text.trim();
            const id = dbRef.current;
            if (!input || id === undefined || busy) return;
            currentRun.current = nextId.current;
            setHistory(previous => (previous[previous.length - 1] === input ? previous : [...previous, input]));
            setBusy(true);
            try {
                const lines = input.split("\n");
                while (lines.length > 0 && lines[0]!.trim().startsWith(".")) {
                    await runCommand(lines.shift()!.trim());
                }
                const rest = lines.join("\n").trim();
                if (rest) await runSql(rest, id);
            } finally {
                setBusy(false);
            }
        },
        [busy, runCommand, runSql],
    );

    /** Back to the seed: a fresh database, an empty screen, no history for the grader. */
    const reset = useCallback(async () => {
        const engine = getEngine();
        const old = dbRef.current;
        setBusy(true);
        try {
            const id = await engine.open(seed);
            dbRef.current = id;
            setDbId(id);
            if (old !== undefined) void engine.close(old);
            await refreshSchema(id);
            callbacks.current.onReset?.();
            setEntries([
                { ...welcome(engine.version), id: nextId.current++ },
                {
                    run: 0,
                    kind: "info",
                    tone: "success",
                    lines: [callbacks.current.t("level.resetDone")],
                    id: nextId.current++,
                },
            ]);
            setDataVersion(version => version + 1);
        } catch {
            push({ kind: "info", tone: "error", lines: [callbacks.current.t("console.loadFailed")] });
        } finally {
            setBusy(false);
        }
    }, [seed, push, refreshSchema, welcome]);

    return { status, entries, history, schema, busy, dataVersion, dbId, run, reset, draft };
}

/**
 * What an editor shows and does. `draft` is optional: an editor on its own keeps what is written
 * to itself, a page that writes into it (toolbox, builder) shares one.
 */
export type SqlConsoleState = Omit<ReturnType<typeof useSqlConsole>, "draft"> & { draft?: ConsoleDraft };
