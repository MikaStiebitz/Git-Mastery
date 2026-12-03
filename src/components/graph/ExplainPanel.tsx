"use client";

import { Fragment, useEffect, useState, type ReactNode } from "react";
import {
    Archive,
    ArchiveRestore,
    ArrowRight,
    ArrowRightLeft,
    CircleX,
    Cloud,
    CloudDownload,
    Copy,
    Download,
    Eraser,
    Eye,
    FastForward,
    FilePen,
    FilePlus,
    FolderGit2,
    GitBranch,
    GitBranchPlus,
    GitCommitHorizontal,
    GitCompareArrows,
    GitMerge,
    Ghost,
    Inbox,
    ListOrdered,
    MousePointerClick,
    MoveRight,
    OctagonX,
    PenLine,
    Play,
    Plus,
    RotateCcw,
    Sparkles,
    Tag,
    Trash2,
    TriangleAlert,
    Undo2,
    Unlink,
    Upload,
    type LucideIcon,
} from "lucide-react";
import { Cherry } from "lucide-react";
import type {
    ExplainChip,
    ExplainKind,
    ExplainTone,
    ExplainToken,
    Explanation,
    HeadRef,
    LaneRole,
    RefMove,
} from "~/lib/graph/types";
import { branchRole } from "~/lib/graph/legend";
import { ROLE_STYLE } from "./GraphCanvas";

/**
 * "Was ist passiert?" — the explain card above the graph. One sentence tells the story of the last
 * command; the chips under it list every change, and hovering one points at it in the graph. The
 * before/after switch and the replay button run the graph's own transition again.
 */

const KIND_ICON: Record<ExplainKind, LucideIcon> = {
    init: FolderGit2,
    clone: Copy,
    failed: CircleX,
    conflict: TriangleAlert,
    initialCommit: GitCommitHorizontal,
    commit: GitCommitHorizontal,
    detachedCommit: GitCommitHorizontal,
    amend: PenLine,
    merge: GitMerge,
    fastForward: FastForward,
    rebase: GitCompareArrows,
    rebaseTodo: ListOrdered,
    cherryPick: Cherry,
    revert: Undo2,
    reset: RotateCcw,
    branchForce: MoveRight,
    pull: Download,
    fetch: CloudDownload,
    push: Upload,
    createSwitch: GitBranchPlus,
    branchCreate: GitBranchPlus,
    switch: ArrowRightLeft,
    detach: Unlink,
    branchDelete: Trash2,
    branchRename: PenLine,
    tagCreate: Tag,
    tagDelete: Tag,
    stashPush: Archive,
    stashPop: ArchiveRestore,
    abort: OctagonX,
    stage: Inbox,
    unstage: Undo2,
    discard: Eraser,
    worktree: FilePen,
    readOnly: Eye,
    other: Sparkles,
};

/** The keycap colour of a story, from the Git legend. */
const TONE_KEYCAP: Record<ExplainTone, string> = {
    success: "border-gm-lime-edge bg-gm-lime text-gm-void shadow-[0_3px_0_var(--color-gm-lime-edge)]",
    info: "border-gm-grape-edge bg-gm-grape text-gm-ink shadow-[0_3px_0_var(--color-gm-grape-edge)]",
    danger: "border-gm-coral-edge bg-gm-coral text-gm-void shadow-[0_3px_0_var(--color-gm-coral-edge)]",
    neutral: "border-gm-line bg-gm-deep text-gm-ink-soft shadow-[0_3px_0_var(--color-gm-line)]",
};

export interface ExplainLookup {
    /** `C4` for a commit id, from whichever snapshot knows it. */
    label: (id: string) => string;
    /** Lane role of a commit, for the colour of its token. */
    role: (id: string) => LaneRole;
}

// ── Tokens ───────────────────────────────────────────────────────────────────────────────────

function CommitToken({ id, lookup, strike = false }: { id: string; lookup: ExplainLookup; strike?: boolean }) {
    const role = ROLE_STYLE[lookup.role(id)];
    return (
        <span
            className={`bg-gm-night text-gm-ink inline-flex h-[18px] items-center rounded-full border-2 px-1.5 align-[-3px] [font-family:var(--font-code)] text-[10px] leading-none font-bold ${
                strike ? "line-through opacity-70" : ""
            }`}
            style={{ borderColor: role.stroke }}>
            {lookup.label(id)}
        </span>
    );
}

function RefToken({
    kind,
    name,
    strike = false,
}: {
    kind: "branch" | "remote" | "tag" | "head";
    name: string;
    strike?: boolean;
}) {
    if (kind === "head") {
        return (
            <span className="bg-gm-lime text-gm-void border-gm-lime-edge inline-flex h-[18px] items-center rounded-full border-2 px-1.5 align-[-3px] [font-family:var(--font-code)] text-[10px] leading-none font-bold">
                HEAD
            </span>
        );
    }
    const role = ROLE_STYLE[kind === "tag" ? "detached" : branchRole(name)];
    const Icon = kind === "branch" ? GitBranch : kind === "tag" ? Tag : Cloud;
    const style =
        kind === "branch"
            ? { borderColor: role.edge, background: role.fill, color: role.ink }
            : kind === "remote"
              ? { borderColor: role.stroke, color: "var(--color-gm-ink-soft)" }
              : { borderColor: "var(--color-gm-ink-dim)", color: "var(--color-gm-ink)" };
    // A name longer than the line is cut, and the full name is one hover away.
    return (
        <span
            title={name}
            className={`inline-flex h-[18px] max-w-full min-w-0 items-center gap-1 border-2 px-1.5 align-[-3px] [font-family:var(--font-code)] text-[10px] leading-none font-semibold ${
                kind === "tag" ? "bg-gm-deep rounded-[5px]" : "rounded-full"
            } ${kind === "remote" ? "bg-gm-void border-dashed" : ""}`}
            style={style}>
            <Icon className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />
            <span className={`truncate ${strike ? "line-through" : ""}`}>{name}</span>
        </span>
    );
}

function Token({ token, lookup }: { token: ExplainToken; lookup: ExplainLookup }) {
    switch (token.type) {
        case "commit":
            return <CommitToken id={token.id} lookup={lookup} />;
        case "branch":
            return <RefToken kind="branch" name={token.name} />;
        case "remote":
            return <RefToken kind="remote" name={token.name} />;
        case "tag":
            return <RefToken kind="tag" name={token.name} />;
        case "file":
            return <span className="text-gm-ink [font-family:var(--font-code)] text-[12px]">{token.path}</span>;
        case "count":
            return <span className="text-gm-ink font-semibold tabular-nums">{token.value}</span>;
        case "code":
            return (
                <code className="bg-gm-deep text-gm-ink rounded-[5px] px-1 [font-family:var(--font-code)] text-[12px]">
                    {token.value}
                </code>
            );
    }
}

/** A translated sentence with `{placeholders}` replaced by rendered tokens. */
export function renderSentence(
    template: string,
    params: Record<string, ExplainToken>,
    lookup: ExplainLookup,
): ReactNode[] {
    const out: ReactNode[] = [];
    let last = 0;
    const re = /\{(\w+)\}/g;
    let match: RegExpExecArray | null;
    let index = 0;
    while ((match = re.exec(template)) !== null) {
        if (match.index > last) out.push(<Fragment key={`s${index}`}>{template.slice(last, match.index)}</Fragment>);
        const token = params[match[1]!];
        out.push(
            token ? (
                <Token key={`t${index}`} token={token} lookup={lookup} />
            ) : (
                <Fragment key={`t${index}`}>{match[0]}</Fragment>
            ),
        );
        last = match.index + match[0].length;
        index++;
    }
    if (last < template.length) out.push(<Fragment key="end">{template.slice(last)}</Fragment>);
    return out;
}

// ── Chips ────────────────────────────────────────────────────────────────────────────────────

/** The graph element a chip points at, in the canvas's focus vocabulary. */
export function chipFocusKey(chip: ExplainChip): string | null {
    switch (chip.type) {
        case "newCommit":
        case "lostCommit":
            return `commit:${chip.id}`;
        case "branch":
            return `branch:${chip.move.name}`;
        case "remote":
            return `remote:${chip.move.name}`;
        case "tag":
            return `tag:${chip.move.name}`;
        case "renamed":
            return `branch:${chip.to}`;
        case "head":
            return "head";
        // Files point at the working-directory node above HEAD (its id is "draft").
        case "staged":
        case "unstaged":
        case "worktree":
        case "created":
        case "conflict":
            return "commit:draft";
        default:
            return null;
    }
}

function HeadEnd({ head, lookup }: { head: HeadRef; lookup: ExplainLookup }) {
    if (head.kind === "branch") return <RefToken kind="branch" name={head.name} />;
    return <CommitToken id={head.id} lookup={lookup} />;
}

function MoveText({ move, lookup }: { move: RefMove; lookup: ExplainLookup }) {
    if (move.kind === "created" && move.to) {
        return (
            <>
                <Plus className="text-gm-lime h-3 w-3" aria-hidden="true" />
                <CommitToken id={move.to} lookup={lookup} />
            </>
        );
    }
    if (move.kind === "deleted") return <Trash2 className="text-gm-coral h-3 w-3" aria-hidden="true" />;
    return (
        <>
            {move.from && <CommitToken id={move.from} lookup={lookup} />}
            <ArrowRight className="text-gm-ink-dim h-3 w-3 rtl:rotate-180" aria-hidden="true" />
            {move.to && <CommitToken id={move.to} lookup={lookup} />}
        </>
    );
}

interface ChipProps {
    chip: ExplainChip;
    lookup: ExplainLookup;
    t: (key: string) => string;
}

function ChipBody({ chip, lookup, t }: ChipProps) {
    // Long paths are cut; the count of the files not named always shows.
    const files = (paths: string[], key: string) => (
        <>
            <span className="text-gm-ink-soft">{t(key)}</span>
            <span
                title={paths.join(", ")}
                className="text-gm-ink max-w-[22ch] truncate [font-family:var(--font-code)] text-[11px]">
                {paths.slice(0, 2).join(", ")}
            </span>
            {paths.length > 2 && (
                <span className="text-gm-ink shrink-0 [font-family:var(--font-code)] text-[11px] tabular-nums">
                    +{paths.length - 2}
                </span>
            )}
        </>
    );
    switch (chip.type) {
        case "newCommit":
            return (
                <>
                    <Plus className="text-gm-lime h-3 w-3" aria-hidden="true" />
                    <CommitToken id={chip.id} lookup={lookup} />
                    {chip.copyOf && (
                        <span className="text-gm-ink-dim">
                            {t("graph.chip.copyOf")} <CommitToken id={chip.copyOf} lookup={lookup} strike />
                        </span>
                    )}
                </>
            );
        case "lostCommit":
            return (
                <>
                    <Ghost className="text-gm-ink-dim h-3 w-3" aria-hidden="true" />
                    <CommitToken id={chip.id} lookup={lookup} strike />
                    <span className="text-gm-ink-dim">{t("graph.chip.unreachable")}</span>
                </>
            );
        case "branch":
        case "remote":
        case "tag":
            return (
                <>
                    <RefToken kind={chip.type} name={chip.move.name} strike={chip.move.kind === "deleted"} />
                    <MoveText move={chip.move} lookup={lookup} />
                </>
            );
        case "renamed":
            return (
                <>
                    <RefToken kind="branch" name={chip.from} strike />
                    <ArrowRight className="text-gm-ink-dim h-3 w-3 rtl:rotate-180" aria-hidden="true" />
                    <RefToken kind="branch" name={chip.to} />
                </>
            );
        case "head":
            return (
                <>
                    <RefToken kind="head" name="HEAD" />
                    <HeadEnd head={chip.from} lookup={lookup} />
                    <ArrowRight className="text-gm-ink-dim h-3 w-3 rtl:rotate-180" aria-hidden="true" />
                    <HeadEnd head={chip.to} lookup={lookup} />
                </>
            );
        case "staged":
            return (
                <>
                    <Inbox className="text-gm-lime h-3 w-3" aria-hidden="true" />
                    {files(chip.paths, "graph.chip.staged")}
                </>
            );
        case "unstaged":
            return (
                <>
                    <Undo2 className="text-gm-ink-dim h-3 w-3" aria-hidden="true" />
                    {files(chip.paths, "graph.chip.unstaged")}
                </>
            );
        case "worktree":
            return (
                <>
                    <FilePen className="text-gm-grape-hi h-3 w-3" aria-hidden="true" />
                    {files(chip.paths, "graph.chip.worktree")}
                </>
            );
        case "created":
            return (
                <>
                    <FilePlus className="text-gm-cyan h-3 w-3" aria-hidden="true" />
                    {files(chip.paths, "graph.chip.created")}
                </>
            );
        case "stash":
            return (
                <>
                    <Archive className="text-gm-grape-hi h-3 w-3" aria-hidden="true" />
                    <span className="text-gm-ink-soft">
                        {t("graph.chip.stash")} {chip.delta > 0 ? `+${chip.delta}` : chip.delta}
                    </span>
                </>
            );
        case "conflict":
            return (
                <>
                    <TriangleAlert className="text-gm-coral h-3 w-3" aria-hidden="true" />
                    {files(chip.paths, "graph.chip.conflict")}
                </>
            );
    }
}

const CHIP_LIMIT = 4;

// ── Panel ────────────────────────────────────────────────────────────────────────────────────

interface ExplainPanelProps {
    explanation: Explanation | null;
    command: string | null;
    view: "before" | "after";
    lookup: ExplainLookup;
    t: (key: string) => string;
    onView: (view: "before" | "after") => void;
    onReplay: () => void;
    onFocus: (key: string | null) => void;
    /** Before/after and replay need a change to show, and a repository that existed before it. */
    canShowBefore: boolean;
    /**
     * Nothing to tell yet, in a graph with nothing to show: the card stays out of sight, but its
     * live region is already there, so the first story is read out when it arrives.
     */
    quiet?: boolean;
}

export function ExplainPanel({
    explanation,
    command,
    view,
    lookup,
    t,
    onView,
    onReplay,
    onFocus,
    canShowBefore,
    quiet = false,
}: ExplainPanelProps) {
    const Icon = explanation ? KIND_ICON[explanation.kind] : MousePointerClick;
    const keycap = explanation ? TONE_KEYCAP[explanation.tone] : TONE_KEYCAP.info;
    const hasStep = explanation !== null;

    const sentence = (() => {
        if (quiet) return null;
        if (!explanation) return t("graph.panel.empty");
        if (view === "before")
            return renderSentence(
                t("graph.panel.beforeNote"),
                command ? { command: { type: "code", value: command } } : {},
                lookup,
            );
        return renderSentence(t(explanation.key), explanation.params, lookup);
    })();

    // HEAD that rode along with its branch is already told by the branch's chip.
    const chips =
        view === "after" && explanation
            ? explanation.chips.filter(
                  chip =>
                      !(
                          chip.type === "head" &&
                          chip.from.kind === "branch" &&
                          chip.to.kind === "branch" &&
                          chip.from.name === chip.to.name
                      ),
              )
            : [];
    // A big rebase lists a dozen changes; the first few tell the story, the rest wait behind "+N".
    const [showAll, setShowAll] = useState(false);
    useEffect(() => setShowAll(false), [explanation]);
    const shown = showAll ? chips : chips.slice(0, CHIP_LIMIT);

    const controls = hasStep && canShowBefore && (
        <div className="ms-auto flex shrink-0 items-center gap-1.5">
            <div
                role="group"
                aria-label={t("graph.panel.viewLabel")}
                className="border-gm-line bg-gm-night flex items-center gap-0.5 rounded-[0.75rem] border-2 p-0.5">
                {(["before", "after"] as const).map(option => (
                    <button
                        key={option}
                        type="button"
                        aria-pressed={view === option}
                        onClick={() => onView(option)}
                        className={`focus-visible:outline-gm-cyan flex min-h-8 cursor-pointer items-center rounded-[0.55rem] px-2.5 text-xs font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 ${
                            view === option
                                ? "bg-gm-grape text-gm-ink"
                                : "text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink"
                        }`}>
                        {t(`graph.panel.${option}`)}
                    </button>
                ))}
            </div>
            <button
                type="button"
                onClick={onReplay}
                aria-label={t("graph.panel.replay")}
                title={t("graph.panel.replay")}
                className="border-gm-line bg-gm-night text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink focus-visible:outline-gm-cyan flex h-9 w-9 cursor-pointer items-center justify-center rounded-[0.75rem] border-2 shadow-[0_3px_0_var(--color-gm-line)] transition-[transform,box-shadow,border-color,color] duration-150 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-2 active:translate-y-[2px] active:shadow-[0_1px_0_var(--color-gm-line)] motion-reduce:transition-none motion-reduce:hover:translate-y-0">
                <Play className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
            </button>
        </div>
    );

    return (
        <section
            aria-labelledby={quiet ? undefined : "graph-explain-title"}
            className={
                quiet ? "sr-only" : "gm-inset gm-scroll flex max-h-full min-h-0 flex-col gap-1 overflow-y-auto p-3"
            }
            data-testid="graph-explain">
            {!quiet && (
                <div className="flex min-w-0 items-center gap-3">
                    <span
                        aria-hidden="true"
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.7rem] border-2 ${keycap}`}>
                        <Icon className="h-[18px] w-[18px]" />
                    </span>
                    <div className="flex min-h-9 min-w-0 flex-1 flex-wrap items-center gap-x-2 gap-y-1.5">
                        <h3 id="graph-explain-title" className="text-gm-ink shrink-0 text-sm font-semibold">
                            {t("graph.panel.title")}
                        </h3>
                        {command && (
                            <code className="text-gm-ink-dim max-w-full min-w-0 flex-1 basis-24 truncate [font-family:var(--font-code)] text-[11px]">
                                $ {command}
                            </code>
                        )}
                        {controls}
                    </div>
                </div>
            )}
            {/* The story reads under the title; on a phone it takes the whole width. */}
            <div className="min-w-0 sm:ps-12">
                <p aria-live="polite" className="text-gm-ink-soft mt-1 text-[13px] leading-[1.7] [text-wrap:pretty]">
                    {sentence}
                </p>
                {chips.length > 0 && (
                    <ul className="mt-2 flex flex-wrap gap-1.5" aria-label={t("graph.panel.changes")}>
                        {shown.map((chip, i) => {
                            const focusKey = chipFocusKey(chip);
                            return (
                                <li
                                    key={i}
                                    onPointerEnter={focusKey ? () => onFocus(focusKey) : undefined}
                                    onPointerLeave={focusKey ? () => onFocus(null) : undefined}
                                    className="border-gm-line bg-gm-night flex min-h-7 max-w-full min-w-0 items-center gap-1.5 rounded-full border-2 px-2 text-[11px] font-semibold">
                                    <ChipBody chip={chip} lookup={lookup} t={t} />
                                </li>
                            );
                        })}
                        {chips.length > shown.length && (
                            <li>
                                <button
                                    type="button"
                                    onClick={() => setShowAll(true)}
                                    className="border-gm-line text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink focus-visible:outline-gm-cyan flex min-h-7 cursor-pointer items-center rounded-full border-2 border-dashed px-2 text-[11px] font-semibold tabular-nums transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2"
                                    // The name starts with what the button shows, so "+2" is how a voice reaches it.
                                    aria-label={`+${chips.length - shown.length} ${t("graph.panel.moreChanges")}`}>
                                    +{chips.length - shown.length}
                                </button>
                            </li>
                        )}
                    </ul>
                )}
            </div>
        </section>
    );
}
