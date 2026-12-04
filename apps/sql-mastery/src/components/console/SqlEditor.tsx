"use client";

import { Button } from "@mastery/ui/button";
import {
    ArrowUpToLine,
    CheckCircle2,
    ChevronRight,
    HelpCircle,
    History,
    Lightbulb,
    Loader2,
    Play,
    RotateCcw,
    RotateCw,
    TriangleAlert,
} from "lucide-react";
import {
    lazy,
    Suspense,
    useCallback,
    useEffect,
    useId,
    useMemo,
    useRef,
    useState,
    useSyncExternalStore,
    type ReactNode,
} from "react";

import { useI18n, type Translate } from "~/contexts/LanguageContext";
import type { SqlOptionType } from "~/lib/completion";

import { ResultTable } from "./ResultTable";
import { ShortcutsHint } from "./ShortcutsHint";
import { useConsoleDraft } from "./useConsoleDraft";
import type { ConsoleEntry, SqlConsoleState } from "./useSqlConsole";

/** CodeMirror is the biggest part of the page: it loads after the rest, behind a quiet placeholder. */
const CodeEditor = lazy(() => import("./CodeEditor"));

export interface SqlEditorProps {
    console: SqlConsoleState;
    /** The database file, shown as the sheet's tab. */
    path: string;
    /** Placeholder for an empty editor; a level can suggest how to start. */
    placeholder?: string;
    /** Rendered right after the latest result, e.g. the level-complete banner. */
    footer?: ReactNode;
    /** Rendered right above the editor, e.g. the toolbox. */
    toolbar?: ReactNode;
    /** Only the results: while the builder writes the statements, the editor would compete with it. */
    inputHidden?: boolean;
    onReset?: () => void;
    resetLabel?: string;
    className?: string;
    autoFocus?: boolean;
}

/** One press of Run: its entries, in order. */
interface RunGroup {
    run: number;
    entries: ConsoleEntry[];
}

function groupRuns(entries: ConsoleEntry[]): RunGroup[] {
    const groups: RunGroup[] = [];
    for (const entry of entries) {
        const last = groups[groups.length - 1];
        if (last && last.run === entry.run) last.entries.push(entry);
        else groups.push({ run: entry.run, entries: [entry] });
    }
    return groups;
}

const ranText = (group: RunGroup) =>
    group.entries
        .map(entry => entry.input)
        .filter(Boolean)
        .join("\n");

/** A run in one line of words, for the screen reader's announcement and the history list. */
function summarize(group: RunGroup, t: Translate): { text: string; tone: "ok" | "error" | "success" } {
    const parts: string[] = [];
    let tone: "ok" | "error" | "success" = "ok";
    for (const entry of group.entries) {
        const outcome = entry.outcome;
        if (outcome?.ok) {
            parts.push(outcomeStatus(outcome, t));
        } else if (outcome) {
            tone = "error";
            parts.push(`${t("console.error")}: ${outcome.timedOut ? t("console.timedOut") : outcome.error}`);
        } else if (entry.lines) {
            if (entry.tone === "error") tone = "error";
            parts.push(...entry.lines);
        }
        if (entry.feedback) {
            if (entry.feedback.tone === "success" && tone !== "error") tone = "success";
            parts.push(entry.feedback.title);
        }
    }
    return { text: parts.join(" · "), tone };
}

/** What was run, as code: a few lines, the rest one click away in the editor. */
function RanSql({ text }: { text: string }) {
    return (
        <pre className="text-gm-ink-soft border-gm-rule mb-1 line-clamp-4 border-s-2 ps-2 [font-family:var(--font-code)] text-xs leading-[1.55] break-words whitespace-pre-wrap">
            {text}
        </pre>
    );
}

/** What a statement did, in one status line like a database tool's: rows or changes, and the time. */
function outcomeStatus(outcome: Extract<ConsoleEntry["outcome"], { ok: true }>, t: Translate): string {
    const counts =
        outcome.results.length > 0
            ? outcome.results.map(set => {
                  const count = set.rows.length;
                  return count === 0
                      ? t("console.noRows")
                      : count === 1
                        ? t("console.row")
                        : t("console.rows", { count });
              })
            : [
                  outcome.changes === 1
                      ? t("console.changedOne")
                      : outcome.changes > 0
                        ? t("console.changed", { count: outcome.changes })
                        : t("console.done"),
              ];
    return [...counts, t("console.time", { ms: Math.max(0, Math.round(outcome.ms)) })].join(" · ");
}

/** The words of an entry: notices, the status line, the error, the grader's verdict. */
function EntryStatus({ entry }: { entry: ConsoleEntry }) {
    const { t } = useI18n();
    const outcome = entry.outcome;

    return (
        <>
            {entry.lines?.map((line, index) => (
                <p
                    key={index}
                    className={`py-0.5 [font-family:var(--font-code)] text-[13px] leading-[1.6] break-words whitespace-pre-wrap ${
                        entry.tone === "error"
                            ? "text-gm-coral"
                            : entry.tone === "success"
                              ? "text-gm-lime"
                              : "text-gm-ink-soft"
                    }`}>
                    {line}
                </p>
            ))}

            {outcome?.ok && (
                <p className="text-gm-ink-soft flex items-center gap-1.5 py-0.5 [font-family:var(--font-code)] text-[13px]">
                    <CheckCircle2 className="text-gm-lime h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    {outcomeStatus(outcome, t)}
                </p>
            )}

            {outcome && !outcome.ok && (
                <p className="text-gm-coral flex items-start gap-1.5 py-0.5 [font-family:var(--font-code)] text-[13px] break-words">
                    <TriangleAlert className="mt-[0.2em] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                        <span className="font-bold">{t("console.error")}:</span>{" "}
                        {outcome.timedOut ? t("console.timedOut") : outcome.error}
                    </span>
                </p>
            )}

            {entry.feedback && (
                <div
                    className={`mt-2 flex items-start gap-2 rounded-[8px] border-2 px-3 py-2 text-sm ${
                        // Success stays outlined: the filled mint banner is the celebration.
                        entry.feedback.tone === "success"
                            ? "border-gm-lime-edge bg-gm-deep text-gm-lime"
                            : "border-gm-grape-hi/70 bg-gm-deep text-gm-ink"
                    }`}>
                    {entry.feedback.tone === "success" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    ) : (
                        <Lightbulb className="text-gm-grape-hi mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    )}
                    <p>
                        <span className="font-semibold">{entry.feedback.title}</span>
                        {entry.feedback.detail && <span className="text-gm-ink-soft"> {entry.feedback.detail}</span>}
                    </p>
                </div>
            )}
        </>
    );
}

/**
 * One run: what ran, then what it means (status, error, verdict, and `slot`, e.g. the success
 * banner), then the result grids. The verdict comes before the grids so it is seen without
 * scrolling past a long result.
 */
function GroupView({ group, slot }: { group: RunGroup; slot?: ReactNode }) {
    const ran = ranText(group);
    return (
        <div>
            {ran && <RanSql text={ran} />}
            {group.entries.map(entry => (
                <EntryStatus key={entry.id} entry={entry} />
            ))}
            {slot}
            {group.entries.flatMap(entry =>
                entry.outcome?.ok
                    ? entry.outcome.results.map((set, index) => <ResultTable key={`${entry.id}-${index}`} set={set} />)
                    : [],
            )}
        </div>
    );
}

/** Earlier runs, newest first: one line each, open for the full result, and back into the editor. */
function RunHistory({ groups, onLoad }: { groups: RunGroup[]; onLoad?: (text: string) => void }) {
    const { t } = useI18n();
    if (groups.length === 0) return null;
    return (
        <details className="group/history border-gm-line mt-3 border-t pt-2">
            <summary className="text-gm-ink-soft hover:text-gm-ink focus-visible:outline-gm-cyan flex min-h-11 cursor-pointer list-none items-center gap-2 rounded-[6px] px-1 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
                <ChevronRight
                    className="h-4 w-4 shrink-0 transition-transform duration-150 group-open/history:rotate-90 motion-reduce:transition-none rtl:-scale-x-100"
                    aria-hidden="true"
                />
                <History className="h-4 w-4 shrink-0" aria-hidden="true" />
                {t("console.history", { count: groups.length })}
            </summary>
            <ol className="border-gm-line mt-1 overflow-hidden rounded-[8px] border-2">
                {[...groups].reverse().map(group => {
                    const ran = ranText(group);
                    const summary = summarize(group, t);
                    return (
                        <li key={group.run} className="border-gm-rule flex items-start border-t first:border-t-0">
                            <details className="group/run min-w-0 flex-1">
                                <summary className="focus-visible:outline-gm-cyan flex min-h-11 cursor-pointer list-none flex-col justify-center gap-0.5 px-3 py-1.5 focus-visible:outline-3 focus-visible:-outline-offset-3 [&::-webkit-details-marker]:hidden">
                                    <code className="text-gm-ink truncate [font-family:var(--font-code)] text-xs">
                                        {ran.replace(/\s+/g, " ")}
                                    </code>
                                    <span
                                        className={`truncate text-xs ${
                                            summary.tone === "error"
                                                ? "text-gm-coral"
                                                : summary.tone === "success"
                                                  ? "text-gm-lime"
                                                  : "text-gm-ink-dim"
                                        }`}>
                                        {summary.text}
                                    </span>
                                </summary>
                                <div className="border-gm-rule border-t px-3 py-2">
                                    <GroupView group={group} />
                                </div>
                            </details>
                            {onLoad && ran && (
                                <button
                                    type="button"
                                    onClick={() => onLoad(ran)}
                                    aria-label={`${t("console.historyLoad")}: ${ran.replace(/\s+/g, " ").slice(0, 80)}`}
                                    title={t("console.historyLoad")}
                                    className="text-gm-ink-soft hover:text-gm-ink hover:bg-gm-deep focus-visible:outline-gm-cyan border-gm-rule flex h-11 w-11 shrink-0 cursor-pointer items-center justify-center border-s focus-visible:outline-3 focus-visible:-outline-offset-3">
                                    <ArrowUpToLine className="h-4 w-4" aria-hidden="true" />
                                </button>
                            )}
                        </li>
                    );
                })}
            </ol>
        </details>
    );
}

const subscribeNothing = () => () => {};
const isApple = () => /Mac|iPhone|iPad|iPod/.test(navigator.platform || navigator.userAgent);

/**
 * The SQL editor, like the SQL tab of a database tool: the database file as the sheet's tab, a code
 * editor with autocomplete, a Run query button (Ctrl/Cmd+Enter), and the latest result below it,
 * with earlier runs folded away underneath. When text is selected, only the selection runs, as in
 * DBeaver or TablePlus, and the button says so.
 */
export function SqlEditor({
    console: sql,
    path,
    placeholder,
    footer,
    toolbar,
    inputHidden = false,
    onReset,
    resetLabel,
    className = "",
    autoFocus = false,
}: SqlEditorProps) {
    const { t } = useI18n();
    // The page's draft when it shares one (toolbox, builder), otherwise the editor's own.
    const ownDraft = useConsoleDraft();
    const draft = sql.draft ?? ownDraft;
    const hintId = useId();
    const resultsRef = useRef<HTMLDivElement>(null);
    const [hasSelection, setHasSelection] = useState(false);
    const apple = useSyncExternalStore(subscribeNothing, isApple, () => false);
    const historyIndex = useRef<number | null>(null);
    /** What was written before browsing the history, to come back to. */
    const unsent = useRef("");

    const tables = useMemo(
        () => sql.schema.map(table => ({ name: table.name, columns: table.columns.map(column => column.name) })),
        [sql.schema],
    );

    const groups = useMemo(() => groupRuns(sql.entries), [sql.entries]);
    const latest = groups[groups.length - 1];
    const earlier = groups.slice(0, -1).filter(group => group.run > 0);
    const announcement = latest && latest.run > 0 ? summarize(latest, t).text : "";

    // A new run shows at the top of the results.
    useEffect(() => {
        if (resultsRef.current) resultsRef.current.scrollTop = 0;
    }, [latest?.run]);

    const ready = sql.status === "ready";

    const run = useCallback(
        (text: string) => {
            if (!text.trim() || sql.busy || !ready) return false;
            historyIndex.current = null;
            void sql.run(text);
            return true;
        },
        [sql, ready],
    );

    const runFromButton = () => {
        const [from, to] = draft.editorRef.current?.getSelection() ?? [0, 0];
        run(from === to ? draft.text : draft.text.slice(from, to));
    };

    const browseHistory = useCallback(
        (direction: -1 | 1) => {
            const entries = sql.history;
            if (entries.length === 0) return false;
            if (historyIndex.current === null) {
                if (direction === 1) return false;
                unsent.current = draft.text;
                historyIndex.current = entries.length;
            }
            let next = historyIndex.current + direction;
            // The query still in the editor is not a step back.
            while (direction === -1 && next > 0 && entries[next] === draft.text) next--;
            if (next < 0) return true;
            if (next >= entries.length) {
                historyIndex.current = null;
                draft.setDraft(unsent.current);
                return true;
            }
            historyIndex.current = next;
            draft.setDraft(entries[next]!);
            return true;
        },
        [sql.history, draft],
    );

    const kindLabel = useCallback((type: SqlOptionType) => t(`console.kind.${type}`), [t]);

    const loading = sql.status === "loading";
    const mod = apple ? "⌘" : t("console.ctrl");

    return (
        <section
            aria-label={t("console.label")}
            className={`sheet flex w-full min-w-0 flex-col overflow-hidden shadow-[0_6px_0_var(--color-gm-line)] ${className}`}>
            {/* The header row: the database as the sheet's tab with a live LED, help and reset as cells. */}
            <div className="sheet-head shrink-0">
                <span className="sheet-tab min-w-0 overflow-hidden" title={path}>
                    <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                        <span
                            className={`absolute inset-0 rounded-full opacity-35 ${
                                sql.status === "failed"
                                    ? "bg-gm-coral"
                                    : "bg-gm-cyan animate-pulse motion-reduce:animate-none"
                            }`}></span>
                        <span
                            className={`absolute inset-[3px] rounded-full ${sql.status === "failed" ? "bg-gm-coral" : "bg-gm-cyan"}`}></span>
                    </span>
                    <span className="truncate">{path}</span>
                </span>
                <span className="sheet-title" />
                <button
                    type="button"
                    className="sheet-action"
                    // Straight to the results: what the learner wrote stays in the editor.
                    onClick={() => void sql.run(".help")}
                    disabled={!ready}
                    title={t("console.helpButton")}
                    aria-label={t("console.helpButton")}>
                    <HelpCircle className="h-4 w-4" aria-hidden="true" />
                </button>
                {onReset && (
                    <button
                        type="button"
                        className="sheet-action"
                        onClick={onReset}
                        disabled={!ready || sql.busy}
                        title={resetLabel}
                        aria-label={resetLabel}>
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                )}
            </div>

            {/* Hidden, not unmounted, while the builder writes: the editor keeps its undo history. */}
            <div className="border-gm-line shrink-0 border-b-2" hidden={inputHidden}>
                {toolbar}
                {/* The editor: a fixed height of about six lines on a phone and eight above; longer
                        queries scroll inside it, so Run and the results stay where they are. */}
                <div className="sql-editor has-[.cm-focused]:outline-gm-cyan h-[var(--sql-editor-height-phone,9.5rem)] -outline-offset-3 has-[.cm-focused]:outline-3 sm:h-[var(--sql-editor-height,11.5rem)]">
                    <Suspense
                        fallback={
                            <p className="bg-gm-void text-gm-ink-dim flex h-full items-start gap-2 px-4 py-3 [font-family:var(--font-code)] text-sm">
                                <Loader2
                                    className="mt-0.5 h-4 w-4 animate-spin motion-reduce:animate-none"
                                    aria-hidden="true"
                                />
                                {t("console.editorLoading")}
                            </p>
                        }>
                        <CodeEditor
                            draft={draft}
                            tables={tables}
                            placeholder={placeholder ?? t("console.placeholder")}
                            label={t("console.input")}
                            describedBy={hintId}
                            editable={ready}
                            autoFocus={autoFocus && !inputHidden}
                            kindLabel={kindLabel}
                            onRun={run}
                            onHistory={browseHistory}
                            onSelectionChange={setHasSelection}
                        />
                    </Suspense>
                </div>
                {/* The editor's footer: the keys on the start side, Run on the end side. */}
                <div className="bg-gm-gutter border-gm-line flex items-center gap-3 border-t px-3 py-2">
                    {/* The editor's description for screen readers; sighted users get the popover. */}
                    <p id={hintId} className="sr-only">
                        {t("console.runHint")}
                    </p>
                    <ShortcutsHint mod={mod} />
                    <Button
                        type="button"
                        onClick={runFromButton}
                        disabled={!draft.text.trim() || sql.busy || !ready}
                        className="w-full shrink-0 sm:ms-auto sm:w-auto">
                        {sql.busy ? (
                            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        ) : (
                            <Play className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                        )}
                        {hasSelection ? t("console.runSelection") : t("console.run")}
                        <kbd
                            className="hidden rounded-[4px] border border-current/40 px-1 py-px [font-family:var(--font-code)] text-[11px] leading-none font-semibold opacity-80 md:inline"
                            aria-hidden="true">
                            {mod}+↵
                        </kbd>
                    </Button>
                </div>
            </div>

            {/* Results, like a database tool's result pane: the latest run first, earlier ones folded. */}
            <div
                ref={resultsRef}
                aria-busy={loading || sql.busy}
                className="gm-scroll min-h-0 flex-1 overflow-auto px-3 py-2 sm:px-4">
                <h2 className="sheet-caption mb-1 flex items-center gap-2">{t("console.result")}</h2>
                {loading && (
                    <p className="text-gm-ink-dim flex items-center gap-2 py-1.5 [font-family:var(--font-code)] text-[13px]">
                        <Loader2 className="h-3.5 w-3.5 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        {t("console.loading")}
                    </p>
                )}
                {sql.status === "failed" && (
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 py-1.5">
                        <p className="text-gm-coral">{t("console.loadFailed")}</p>
                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                            className="btn-arcade btn-arcade-sm btn-arcade-night">
                            <RotateCw className="h-4 w-4" aria-hidden="true" />
                            {t("console.reload")}
                        </button>
                    </div>
                )}
                {latest ? <GroupView key={latest.run} group={latest} slot={footer} /> : footer}
                <RunHistory
                    groups={earlier}
                    onLoad={
                        inputHidden
                            ? undefined
                            : text => {
                                  draft.setDraft(text);
                                  draft.focus();
                              }
                    }
                />
            </div>
            {/* What the latest run did, in words: the grids themselves are too much to read out. */}
            <p className="sr-only" role="status" aria-live="polite">
                {announcement}
            </p>
        </section>
    );
}
