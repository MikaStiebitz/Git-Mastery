"use client";

import { Button } from "@mastery/ui/button";
import { isCompleteStatement } from "@mastery/sql-engine";
import {
    CheckCircle2,
    CornerDownLeft,
    HelpCircle,
    Lightbulb,
    Loader2,
    RotateCcw,
    RotateCw,
    TriangleAlert,
} from "lucide-react";
import { useEffect, useLayoutEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { tabComplete, type Completion } from "~/lib/completion";

import { ResultTable } from "./ResultTable";
import type { ConsoleEntry, SqlConsoleState } from "./useSqlConsole";

interface SqlConsoleProps {
    console: SqlConsoleState;
    /** Shown in the title bar, like a shell shows its working directory. */
    path: string;
    /** Placeholder for an empty input; a level can suggest how to start. */
    placeholder?: string;
    /** Rendered after the output, e.g. the level-complete banner. */
    footer?: ReactNode;
    onReset?: () => void;
    resetLabel?: string;
    className?: string;
    autoFocus?: boolean;
}

/** `sql>` on the first line, `...>` on the rest, like the sqlite3 shell. */
function PromptedInput({ text }: { text: string }) {
    return (
        <div className="flex flex-col">
            {text.split("\n").map((line, index) => (
                <div key={index} className="flex gap-2">
                    <span className="text-gm-lime shrink-0 font-bold select-none" aria-hidden="true">
                        {index === 0 ? "sql>" : "...>"}
                    </span>
                    <span className="text-gm-ink break-words whitespace-pre-wrap">{line}</span>
                </div>
            ))}
        </div>
    );
}

function EntryView({ entry }: { entry: ConsoleEntry }) {
    const { t } = useI18n();
    const outcome = entry.outcome;

    return (
        <div className="py-1.5">
            {entry.input !== undefined && <PromptedInput text={entry.input} />}

            {entry.lines?.map((line, index) => (
                <p
                    key={index}
                    className={`break-words whitespace-pre-wrap ${
                        entry.tone === "error"
                            ? "text-gm-coral"
                            : entry.tone === "success"
                              ? "text-gm-lime"
                              : "text-gm-ink-soft"
                    }`}>
                    {line}
                </p>
            ))}

            {outcome?.ok &&
                (outcome.results.length > 0 ? (
                    outcome.results.map((set, index) => <ResultTable key={index} set={set} />)
                ) : (
                    <p className="text-gm-ink-soft">
                        {t("console.done")}
                        {outcome.changes > 0 &&
                            ` · ${outcome.changes === 1 ? t("console.changedOne") : t("console.changed", { count: outcome.changes })}`}
                    </p>
                ))}

            {outcome && !outcome.ok && (
                <p className="text-gm-coral flex items-start gap-1.5 break-words">
                    <TriangleAlert className="mt-[0.2em] h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                        <span className="font-bold">{t("console.error")}:</span>{" "}
                        {outcome.timedOut ? t("console.timedOut") : outcome.error}
                    </span>
                </p>
            )}

            {entry.feedback && (
                <div
                    className={`mt-2 flex items-start gap-2 rounded-[0.85rem] border-2 px-3 py-2 font-sans text-sm ${
                        // Success stays outlined: the filled lime banner below is the celebration.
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
        </div>
    );
}

/**
 * The SQL console: the arcade terminal frame from Git Mastery, with a statement editor instead of a
 * one-line prompt. Enter runs a complete statement (one that ends with `;`), so a query can span
 * lines like in the sqlite3 shell; Ctrl/Cmd+Enter and the Run button run whatever is there.
 */
export function SqlConsole({
    console: sql,
    path,
    placeholder,
    footer,
    onReset,
    resetLabel,
    className = "",
    autoFocus = false,
}: SqlConsoleProps) {
    const { t } = useI18n();
    const [text, setText] = useState("");
    const [completion, setCompletion] = useState<Completion>();
    const [needsSemicolon, setNeedsSemicolon] = useState(false);
    const inputRef = useRef<HTMLTextAreaElement>(null);
    const outputRef = useRef<HTMLDivElement>(null);
    const history = useRef<string[]>([]);
    const historyIndex = useRef<number | null>(null);
    const draft = useRef("");
    /** Where the caret goes once React has written a programmatic change into the input. */
    const pendingCaret = useRef<number | null>(null);

    useLayoutEffect(() => {
        const input = inputRef.current;
        if (input && pendingCaret.current !== null) {
            input.selectionStart = input.selectionEnd = pendingCaret.current;
            pendingCaret.current = null;
        }
    }, [text]);

    const context = useMemo(
        () => ({
            tables: sql.schema.map(table => table.name),
            columns: [...new Set(sql.schema.flatMap(table => table.columns.map(column => column.name)))],
        }),
        [sql.schema],
    );

    // Follow the output, like a terminal.
    useEffect(() => {
        const output = outputRef.current;
        if (output) output.scrollTop = output.scrollHeight;
    }, [sql.entries, footer]);

    useEffect(() => {
        if (!autoFocus || sql.status !== "ready") return;
        // Not on touch screens: focusing would throw the keyboard over the task text.
        if (window.matchMedia("(pointer: coarse)").matches) return;
        inputRef.current?.focus({ preventScroll: true });
    }, [autoFocus, sql.status]);

    const submit = () => {
        if (!text.trim() || sql.busy || sql.status !== "ready") return;
        const entry = text.trim();
        if (history.current[history.current.length - 1] !== entry) history.current.push(entry);
        historyIndex.current = null;
        setText("");
        setCompletion(undefined);
        setNeedsSemicolon(false);
        void sql.run(entry);
    };

    /**
     * Puts `value` in the input with the caret at `caret`. When the text does not change, React skips
     * the render, so the caret is placed right away instead of waiting for one: a caret left pending
     * would jump back on the next keystroke and scramble what the learner types.
     */
    const replaceText = (value: string, caret = value.length) => {
        const input = inputRef.current;
        if (value === text) {
            if (input) input.selectionStart = input.selectionEnd = caret;
            return;
        }
        setText(value);
        pendingCaret.current = caret;
    };

    const browseHistory = (direction: -1 | 1) => {
        const entries = history.current;
        if (entries.length === 0) return false;
        if (historyIndex.current === null) {
            if (direction === 1) return false;
            draft.current = text;
            historyIndex.current = entries.length;
        }
        const next = historyIndex.current + direction;
        if (next < 0) return true;
        if (next >= entries.length) {
            historyIndex.current = null;
            replaceText(draft.current);
            return true;
        }
        historyIndex.current = next;
        replaceText(entries[next]!);
        return true;
    };

    const onKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>) => {
        if (event.nativeEvent.isComposing) return;
        const input = event.currentTarget;
        const caret = input.selectionStart;
        const collapsed = input.selectionStart === input.selectionEnd;

        if (event.key === "Enter" && !event.shiftKey) {
            const trimmed = text.trim();
            if (event.ctrlKey || event.metaKey || trimmed.startsWith(".") || isCompleteStatement(text)) {
                event.preventDefault();
                submit();
            } else if (trimmed) {
                // An unfinished statement continues on the next line, like in the sqlite3 shell.
                setNeedsSemicolon(true);
            } else {
                event.preventDefault();
            }
            return;
        }
        if (event.key === "ArrowUp" && collapsed && !text.slice(0, caret).includes("\n")) {
            if (browseHistory(-1)) event.preventDefault();
            return;
        }
        if (event.key === "ArrowDown" && collapsed && !text.slice(caret).includes("\n")) {
            if (browseHistory(1)) event.preventDefault();
            return;
        }
        if (event.key === "Tab" && !event.shiftKey && collapsed && text.trim()) {
            const action = tabComplete(text, caret, context, completion);
            // With nothing (more) to complete, Tab keeps its usual job of moving focus on.
            if (action.kind === "pass") return;
            event.preventDefault();
            if (action.kind === "insert") replaceText(action.text, action.caret);
            setCompletion(action.completion);
            return;
        }
        if (event.key === "Escape") setCompletion(undefined);
    };

    const loading = sql.status === "loading";

    return (
        <section
            aria-label={t("console.label")}
            className={`gm-panel flex w-full min-w-0 flex-col overflow-hidden shadow-[0_6px_0_var(--color-gm-line)] ${className}`}>
            {/* Title bar: a live LED and the database you are in, like Git Mastery's terminal. */}
            <div className="border-gm-line flex items-center justify-between gap-2 border-b-2 bg-[color-mix(in_oklab,var(--color-gm-line)_28%,var(--color-gm-night))] px-3 py-1.5">
                <div className="flex min-w-0 items-center gap-2.5">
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
                    <span className="text-gm-ink truncate [font-family:var(--font-code)] text-xs" title={path}>
                        {path}
                    </span>
                </div>
                <div className="flex shrink-0 items-center gap-0.5">
                    <Button
                        variant="ghost"
                        size="icon"
                        className="h-9 w-9 disabled:border-transparent"
                        // Straight to the console: what the learner is typing stays in the input.
                        onClick={() => void sql.run(".help")}
                        disabled={sql.status !== "ready"}
                        title=".help"
                        aria-label=".help">
                        <HelpCircle className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    {onReset && (
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-9 w-9 disabled:border-transparent"
                            onClick={onReset}
                            disabled={sql.status !== "ready" || sql.busy}
                            title={resetLabel}
                            aria-label={resetLabel}>
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        </Button>
                    )}
                </div>
            </div>

            <div
                ref={outputRef}
                role="log"
                aria-live="polite"
                aria-busy={loading || sql.busy}
                className="gm-scroll min-h-0 flex-1 overflow-auto px-3 py-2 [font-family:var(--font-code)] text-[13px] leading-[1.6] sm:px-4">
                {loading && (
                    <p className="text-gm-ink-dim flex items-center gap-2 py-1.5">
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
                {sql.entries.map(entry => (
                    <EntryView key={entry.id} entry={entry} />
                ))}
                {footer}
            </div>

            <div className="border-gm-line border-t-2">
                {completion && (
                    <div
                        className="border-gm-line text-gm-ink-dim flex flex-wrap items-center gap-x-3 gap-y-1 border-b px-3 py-1.5 [font-family:var(--font-code)] text-xs"
                        aria-label={t("console.completions")}>
                        {completion.candidates.slice(0, 12).map(candidate => (
                            <span key={candidate} className="text-gm-cyan">
                                {candidate}
                            </span>
                        ))}
                    </div>
                )}
                <form
                    className="flex items-start gap-2 px-3 py-2"
                    onSubmit={event => {
                        event.preventDefault();
                        submit();
                    }}>
                    <span
                        className="text-gm-lime mt-[0.6rem] shrink-0 [font-family:var(--font-code)] text-sm font-bold select-none"
                        aria-hidden="true">
                        sql&gt;
                    </span>
                    <textarea
                        ref={inputRef}
                        value={text}
                        rows={1}
                        onChange={event => {
                            setText(event.target.value);
                            setCompletion(undefined);
                            if (isCompleteStatement(event.target.value)) setNeedsSemicolon(false);
                        }}
                        onKeyDown={onKeyDown}
                        disabled={sql.status !== "ready"}
                        placeholder={placeholder ?? t("console.placeholder")}
                        aria-label={t("console.input")}
                        aria-describedby="sql-console-hint"
                        spellCheck={false}
                        autoCapitalize="off"
                        autoCorrect="off"
                        autoComplete="off"
                        enterKeyHint="send"
                        className="sql-input text-gm-ink placeholder:text-gm-ink-dim caret-gm-lime min-w-0 flex-1 resize-none bg-transparent py-2 [font-family:var(--font-code)] text-sm leading-[1.6] outline-none disabled:opacity-60"
                    />
                    <Button
                        type="submit"
                        size="sm"
                        disabled={!text.trim() || sql.busy || sql.status !== "ready"}
                        className="mt-0.5 shrink-0">
                        {sql.busy ? (
                            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        ) : (
                            <CornerDownLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                        )}
                        <span className="hidden sm:inline">{t("console.run")}</span>
                        <span className="sr-only sm:hidden">{t("console.run")}</span>
                    </Button>
                </form>
                <p
                    id="sql-console-hint"
                    className={`px-3 pb-2 text-xs ${needsSemicolon ? "text-gm-cyan" : "text-gm-ink-dim hidden sm:block"}`}>
                    {needsSemicolon ? t("console.needsSemicolon") : t("console.runHint")}
                </p>
            </div>
        </section>
    );
}
