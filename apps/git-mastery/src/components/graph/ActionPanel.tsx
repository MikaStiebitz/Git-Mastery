"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import {
    ArrowRightLeft,
    ClipboardList,
    CloudDownload,
    Combine,
    CornerDownLeft,
    Eraser,
    Eye,
    FastForward,
    FileDiff,
    FilePlus,
    FolderGit2,
    FolderInput,
    GitBranchPlus,
    GitCommitHorizontal,
    GitCompareArrows,
    GitMerge,
    History,
    ListChecks,
    ListOrdered,
    MoveRight,
    OctagonX,
    PackageMinus,
    PackagePlus,
    PenLine,
    RotateCcw,
    Sparkles,
    StepForward,
    Tag,
    Trash2,
    TriangleAlert,
    Undo2,
    Unlink,
    X,
    type LucideIcon,
} from "lucide-react";
import { Cherry } from "lucide-react";
import type { ActionTone, GraphAction } from "~/lib/graph/types";
import { fmt } from "./format";

/**
 * The sheet that rises out of the graph's floor: what a tapped commit, branch or HEAD can do, or
 * the choices a drop left open. Every row runs one real command, and shows it, so the gesture
 * teaches the command it stands for.
 */

export interface ActionMenu {
    /** Identity of the menu: a new key resets confirmations and typed names. */
    key: string;
    icon: LucideIcon;
    tone: ActionTone;
    title: ReactNode;
    subtitle?: ReactNode;
    /** Extra facts under the title (a commit's message, author, refs). */
    details?: ReactNode;
    actions: GraphAction[];
    /** Shown instead of the list when there are no actions (default: graph.menu.empty). */
    emptyText?: string;
}

export type NameKind = NonNullable<GraphAction["needs"]>;
export type NameProblem = "invalid" | "taken" | null;

/** What running an action needs from the host: the command runner and the name field's helpers. */
export interface ActionRunner {
    t: (key: string) => string;
    onRun: (action: GraphAction, command: string) => void;
    checkName: (kind: NameKind, name: string) => NameProblem;
    suggestions: (kind: NameKind) => string[];
    fillName: (action: GraphAction, name: string) => string;
}

interface ActionPanelProps extends ActionRunner {
    menu: ActionMenu;
    onClose: () => void;
}

/** Icons of the working-directory actions (workActions.ts), by id or id prefix. */
const WORK_ICONS: [string, LucideIcon][] = [
    ["init", FolderGit2],
    ["clone", CloudDownload],
    ["cd", FolderInput],
    ["status", ClipboardList],
    ["log", History],
    ["touch", FilePlus],
    ["add-all", PackagePlus],
    ["add-patch", ListChecks],
    ["mergetool", Combine],
    ["continue", StepForward],
    ["abort", OctagonX],
    ["add:", PackagePlus],
    ["unstage:", PackageMinus],
    ["discard:", Eraser],
    ["diff-staged", FileDiff],
    ["diff", FileDiff],
];

/** The icon of an action, read from its id so new ids fall into the right family. */
export function actionIcon(id: string): LucideIcon {
    const work = WORK_ICONS.find(([prefix]) => (prefix.endsWith(":") ? id.startsWith(prefix) : id === prefix));
    if (work) return work[1];
    const rules: [RegExp, LucideIcon][] = [
        [/rebase-i|interactive/, ListOrdered],
        [/rebase/, GitCompareArrows],
        [/cherry/, Cherry],
        [/revert/, Undo2],
        [/reset/, RotateCcw],
        [/ff|fast/, FastForward],
        [/merge/, GitMerge],
        [/detach/, Unlink],
        [/create|new|switch-c|checkout-b/, GitBranchPlus],
        [/rename/, PenLine],
        [/delete/, Trash2],
        [/force|move/, MoveRight],
        [/tag/, Tag],
        [/show/, Eye],
        [/commit/, GitCommitHorizontal],
        [/switch|checkout/, ArrowRightLeft],
    ];
    return rules.find(([re]) => re.test(id))?.[1] ?? Sparkles;
}

export const TONE_KEYCAP: Record<ActionTone, string> = {
    grape: "border-gm-grape-edge bg-gm-grape text-gm-ink",
    lime: "border-gm-lime-edge bg-gm-lime text-gm-void",
    cyan: "border-gm-cyan-edge bg-gm-cyan text-gm-void",
    coral: "border-gm-coral-edge bg-gm-coral text-gm-void",
};

const ARM_TIMEOUT_MS = 4000;
/** A confirming press this soon after arming is the second click of a double-click: it does not count. */
const CONFIRM_DELAY_MS = 500;

/** What the warning icon of a destructive row says it puts at risk. */
const dangerKey = (action: GraphAction): string =>
    action.id.startsWith("discard:") ? "graph.menu.dangerEdits" : "graph.menu.danger";

export function ActionPanel({ menu, onClose, ...runner }: ActionPanelProps) {
    const { t } = runner;
    const closeButton = useRef<HTMLButtonElement>(null);
    const titleId = useId();
    const empty = menu.actions.length === 0;

    // A menu with nothing to run still takes the focus, on its close button.
    useEffect(() => {
        if (empty) closeButton.current?.focus({ preventScroll: true });
    }, [menu.key, empty]);

    const Icon = menu.icon;

    return (
        <section
            role="dialog"
            aria-modal="false"
            aria-labelledby={titleId}
            onKeyDown={e => {
                if (e.key === "Escape") {
                    e.stopPropagation();
                    onClose();
                }
            }}
            onClick={e => e.stopPropagation()}
            onPointerDown={e => e.stopPropagation()}
            className="gm-panel gm-sheet-in gm-scroll flex max-h-full min-h-0 flex-col overflow-y-auto shadow-[0_5px_0_var(--color-gm-line)]"
            data-testid="graph-actions">
            <header className="flex items-start gap-3 p-3 pb-2">
                <span
                    aria-hidden="true"
                    className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.7rem] border-2 ${TONE_KEYCAP[menu.tone]}`}>
                    <Icon className="h-[18px] w-[18px]" />
                </span>
                <div className="min-w-0 flex-1">
                    <h3
                        id={titleId}
                        className="text-gm-ink flex min-w-0 flex-wrap items-center gap-1.5 text-sm font-semibold">
                        {menu.title}
                    </h3>
                    {menu.subtitle && <p className="text-gm-ink-soft mt-0.5 text-xs">{menu.subtitle}</p>}
                    {menu.details}
                </div>
                <button
                    ref={closeButton}
                    type="button"
                    onClick={onClose}
                    aria-label={t("graph.menu.close")}
                    className="text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink focus-visible:outline-gm-cyan -me-1 -mt-1 flex h-10 w-10 shrink-0 cursor-pointer items-center justify-center rounded-[0.8rem] transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                    <X className="h-4 w-4" aria-hidden="true" />
                </button>
            </header>

            {empty ? (
                <p className="text-gm-ink-dim px-3 pb-3 text-xs">{menu.emptyText ?? t("graph.menu.empty")}</p>
            ) : (
                <ActionList actions={menu.actions} resetKey={menu.key} autoFocus className="px-2 pb-2" {...runner} />
            )}
        </section>
    );
}

interface ActionListProps extends ActionRunner {
    actions: GraphAction[];
    /** A new key forgets a pending confirmation or a half-typed name. */
    resetKey: string;
    /** Put the focus on the first row whenever the key changes (a menu that just opened). */
    autoFocus?: boolean;
    className?: string;
    /** Accessible name of the list, when no heading names it. */
    label?: string;
}

/**
 * The rows of a menu: each one a pressable keycap with what it does, what happens, and the real
 * command. A destructive row wants a second press; a row that needs a name opens a field first.
 */
export function ActionList({
    actions,
    resetKey,
    autoFocus = false,
    className = "",
    label,
    t,
    onRun,
    checkName,
    suggestions,
    fillName,
}: ActionListProps) {
    const [armed, setArmed] = useState<string | null>(null);
    const armedAt = useRef(0);
    const [naming, setNaming] = useState<string | null>(null);
    const [name, setName] = useState("");
    // Read out by screen readers: a destructive row waiting for its second press, or letting go.
    const [status, setStatus] = useState("");
    const rows = useRef(new Map<string, HTMLButtonElement>());
    const labelOf = (action: GraphAction) => fmt(t(action.labelKey), action.params);

    // A new menu starts clean and takes the focus, so the keyboard lands where the choice is.
    useEffect(() => {
        setArmed(null);
        setNaming(null);
        setName("");
        setStatus("");
        if (autoFocus && actions[0]) rows.current.get(actions[0].id)?.focus({ preventScroll: true });
        // Only a new list takes the focus; switching autoFocus on alone must not move it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [resetKey]);

    // A destructive action waits a moment for its confirming second press, then disarms, and says so.
    useEffect(() => {
        const action = actions.find(candidate => candidate.id === armed);
        if (!action) return;
        const timer = window.setTimeout(() => {
            setArmed(null);
            setStatus(fmt(t("graph.menu.disarmed"), { action: labelOf(action) }));
        }, ARM_TIMEOUT_MS);
        return () => window.clearTimeout(timer);
        // Only arming starts the clock; a re-render of the same list must not restart it.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [armed]);

    const press = (action: GraphAction) => {
        if (action.needs) {
            setNaming(naming === action.id ? null : action.id);
            setName("");
            setArmed(null);
            return;
        }
        if (action.danger && armed !== action.id) {
            setArmed(action.id);
            armedAt.current = Date.now();
            setStatus(fmt(t("graph.menu.armed"), { action: labelOf(action) }));
            return;
        }
        if (action.danger && Date.now() - armedAt.current < CONFIRM_DELAY_MS) return;
        onRun(action, action.command);
    };

    // Escape in a name field closes the field and hands the focus back to its row.
    const cancelNaming = (action: GraphAction) => {
        rows.current.get(action.id)?.focus({ preventScroll: true });
        setNaming(null);
    };

    return (
        <>
            <ul aria-label={label} className={`flex flex-col gap-1.5 ${className}`}>
                {actions.map(action => {
                    const ActionIcon = actionIcon(action.id);
                    const isArmed = armed === action.id;
                    const isNaming = naming === action.id;
                    const placeholder = action.needs ? `<${t(`graph.menu.${action.needs}`)}>` : "";
                    const preview = isNaming
                        ? fillName(action, name.trim() || placeholder)
                        : action.needs
                          ? action.command.split("{name}").join(placeholder)
                          : action.command;
                    return (
                        <li key={action.id}>
                            <button
                                ref={el => {
                                    if (el) rows.current.set(action.id, el);
                                    else rows.current.delete(action.id);
                                }}
                                type="button"
                                aria-expanded={action.needs ? isNaming : undefined}
                                onClick={() => press(action)}
                                className={`group focus-visible:outline-gm-cyan flex w-full cursor-pointer items-start gap-2.5 rounded-[0.9rem] border-2 p-2 text-start transition-[transform,box-shadow,border-color,background-color] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 active:translate-y-[2px] motion-reduce:transition-none motion-reduce:active:translate-y-0 ${
                                    isArmed
                                        ? "border-gm-coral bg-gm-deep shadow-[0_3px_0_var(--color-gm-coral-edge)] active:shadow-[0_1px_0_var(--color-gm-coral-edge)]"
                                        : isNaming
                                          ? "border-gm-grape-hi bg-gm-deep shadow-[0_3px_0_var(--color-gm-line)]"
                                          : "border-gm-line bg-gm-void hover:border-gm-grape-hi shadow-[0_3px_0_var(--color-gm-line)] hover:-translate-y-0.5 active:shadow-[0_1px_0_var(--color-gm-line)] motion-reduce:hover:translate-y-0"
                                }`}>
                                <span
                                    aria-hidden="true"
                                    className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-[0.55rem] border-2 ${TONE_KEYCAP[action.tone]}`}>
                                    <ActionIcon className="h-3.5 w-3.5" />
                                </span>
                                <span className="min-w-0 flex-1">
                                    <span className="flex items-center gap-1.5">
                                        <span
                                            className={`text-[13px] font-semibold ${isArmed ? "text-gm-coral" : "text-gm-ink"}`}>
                                            {isArmed ? t("graph.menu.confirm") : labelOf(action)}
                                        </span>
                                        {action.danger && !isArmed && (
                                            <TriangleAlert
                                                className="text-gm-coral h-3.5 w-3.5 shrink-0"
                                                aria-label={t(dangerKey(action))}
                                            />
                                        )}
                                    </span>
                                    <span className="text-gm-ink-soft mt-0.5 block text-xs leading-snug">
                                        {fmt(t(action.hintKey), action.params)}
                                    </span>
                                    <code className="text-gm-ink-dim mt-1 block truncate [font-family:var(--font-code)] text-[11px]">
                                        $ {preview}
                                    </code>
                                </span>
                                <CornerDownLeft
                                    className="text-gm-ink-dim group-hover:text-gm-ink-soft mt-1 h-3.5 w-3.5 shrink-0 rtl:-scale-x-100"
                                    aria-hidden="true"
                                />
                            </button>
                            {isNaming && action.needs && (
                                <NameForm
                                    kind={action.needs}
                                    value={name}
                                    onChange={setName}
                                    problem={name.trim() ? checkName(action.needs, name.trim()) : null}
                                    suggestions={suggestions(action.needs)}
                                    t={t}
                                    onSubmit={() => onRun(action, fillName(action, name.trim()))}
                                    onCancel={() => cancelNaming(action)}
                                />
                            )}
                        </li>
                    );
                })}
            </ul>
            <p aria-live="polite" className="sr-only">
                {status}
            </p>
        </>
    );
}

interface NameFormProps {
    kind: NameKind;
    value: string;
    onChange: (value: string) => void;
    problem: NameProblem;
    suggestions: string[];
    t: (key: string) => string;
    onSubmit: () => void;
    onCancel: () => void;
}

function NameForm({ kind, value, onChange, problem, suggestions, t, onSubmit, onCancel }: NameFormProps) {
    const form = useRef<HTMLFormElement>(null);
    const input = useRef<HTMLInputElement>(null);
    const errorId = useId();
    useEffect(() => {
        input.current?.focus({ preventScroll: true });
        // Opened from the last row of a scrolling list, the field would sit out of sight.
        form.current?.scrollIntoView({ block: "nearest" });
    }, []);
    const ready = value.trim().length > 0 && problem === null;
    return (
        <form
            ref={form}
            className="mt-1.5 flex flex-col gap-1.5 px-1 pb-1"
            onSubmit={e => {
                e.preventDefault();
                if (ready) onSubmit();
            }}
            onKeyDown={e => {
                if (e.key === "Escape") {
                    e.stopPropagation();
                    onCancel();
                }
            }}>
            <div className="flex items-center gap-1.5">
                <input
                    ref={input}
                    value={value}
                    onChange={e => onChange(e.target.value.replace(/\s/g, "-"))}
                    placeholder={t(`graph.menu.${kind}Placeholder`)}
                    aria-label={t(`graph.menu.${kind}`)}
                    aria-invalid={problem !== null}
                    aria-describedby={problem ? errorId : undefined}
                    autoCapitalize="off"
                    autoComplete="off"
                    autoCorrect="off"
                    spellCheck={false}
                    maxLength={60}
                    className={`gm-field min-w-0 flex-1 py-2 [font-family:var(--font-code)] text-[13px] ${
                        problem ? "border-gm-coral" : ""
                    }`}
                />
                <button
                    type="submit"
                    disabled={!ready}
                    className="border-gm-lime-edge bg-gm-lime text-gm-void focus-visible:outline-gm-cyan flex min-h-10 shrink-0 cursor-pointer items-center gap-1.5 rounded-[0.8rem] border-2 px-3 text-xs font-bold shadow-[0_3px_0_var(--color-gm-lime-edge)] transition-[transform,box-shadow,opacity] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-gm-lime-edge)] disabled:cursor-not-allowed disabled:opacity-45 disabled:active:translate-y-0 motion-reduce:transition-none">
                    <CornerDownLeft className="h-3.5 w-3.5 rtl:-scale-x-100" aria-hidden="true" />
                    {t("graph.menu.run")}
                </button>
            </div>
            {problem && (
                <p id={errorId} role="alert" className="text-gm-coral px-0.5 text-xs">
                    {t(`graph.menu.name.${problem}${kind === "fileName" ? "File" : ""}`)}
                </p>
            )}
            {suggestions.length > 0 && (
                <div className="flex flex-wrap items-center gap-1">
                    {suggestions.map(suggestion => (
                        <button
                            key={suggestion}
                            type="button"
                            onClick={() => onChange(suggestion)}
                            className="border-gm-line text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink focus-visible:outline-gm-cyan min-h-8 cursor-pointer rounded-full border-2 px-2.5 [font-family:var(--font-code)] text-[11px] transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                            {suggestion}
                        </button>
                    ))}
                </div>
            )}
        </form>
    );
}
