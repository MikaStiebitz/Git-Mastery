"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import {
    ArrowDown,
    ChevronDown,
    FilePen,
    GitBranch,
    GitMerge,
    Globe,
    ListTree,
    Tag,
    Unlink,
    type LucideIcon,
} from "lucide-react";
import { Button } from "~/components/ui/button";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { isRightToLeft } from "~/lib/languages";
import type { GitRepository } from "~/models/GitRepository";
import {
    describeGraph,
    type BranchRole,
    type GraphLine,
    type GraphLineKind,
    type GraphTextPart,
} from "~/lib/describeGraph";
import { cn } from "~/lib/utils";

/**
 * The id of the whole description as one plain-text node, which the box around the `graph` it is
 * given points its `aria-describedby` at. A page with two graphs gives each its own id through the
 * `id` prop.
 */
export const GRAPH_TEXT_DESCRIPTION_ID = "graph-text-description";

/**
 * Whether the player keeps the text open: one remembered preference for every graph in the game,
 * so a player who reads the graph as text does not have to open it again on every level.
 */
const OPEN_KEY = "gitgud-graph-text-open";

// Where the preference lives when storage is blocked (private mode): it then lasts for the visit.
let openWithoutStorage = false;
// Every mounted description follows the one preference, so a toggle here is heard there too.
const openListeners = new Set<() => void>();

const readOpen = (): boolean => {
    try {
        return localStorage.getItem(OPEN_KEY) === "1";
    } catch {
        return openWithoutStorage;
    }
};

const writeOpen = (open: boolean) => {
    openWithoutStorage = open;
    try {
        if (open) localStorage.setItem(OPEN_KEY, "1");
        else localStorage.removeItem(OPEN_KEY);
    } catch {
        // Storage unavailable: openWithoutStorage carries the choice.
    }
    openListeners.forEach(listener => listener());
};

// A toggle in this tab, or another tab changing the preference.
const subscribeToOpen = (onChange: () => void) => {
    openListeners.add(onChange);
    window.addEventListener("storage", onChange);
    return () => {
        openListeners.delete(onChange);
        window.removeEventListener("storage", onChange);
    };
};

// Branch pills keep the Git legend: grape `main`, cyan feature, coral fix. Ink on grape, void on
// the light accents, the same pairings the terminal's branch pill was checked with.
const BRANCH_PILL: Record<BranchRole, string> = {
    main: "border-gm-grape-edge bg-gm-grape text-gm-ink",
    feature: "border-gm-cyan-edge bg-gm-cyan text-gm-void",
    fix: "border-gm-coral-edge bg-gm-coral text-gm-void",
};

// A remote-tracking branch is a copy of a branch, not a line of history of its own: the same
// role colour as an outline instead of a fill, so the shape says "remote" and the hue still says
// which branch it mirrors.
const REMOTE_PILL: Record<BranchRole, string> = {
    main: "border-gm-grape-hi text-gm-ink",
    feature: "border-gm-cyan text-gm-ink",
    fix: "border-gm-coral text-gm-ink",
};

const ROLE_ICON: Record<BranchRole, string> = {
    main: "text-gm-grape-hi",
    feature: "text-gm-cyan",
    fix: "text-gm-coral",
};

const KIND_ICON: Partial<Record<GraphLineKind, LucideIcon>> = {
    branch: GitBranch,
    detached: Unlink,
    merge: GitMerge,
    tag: Tag,
    remote: Globe,
    worktree: FilePen,
};

// Every token is an inline box, not an inline-flex one, so a long branch name wraps with the
// sentence on a phone instead of pushing the panel sideways; box-decoration-break keeps the pill
// drawn on both halves.
const TOKEN =
    "border-2 px-1.5 [box-decoration-break:clone] [font-family:var(--font-code)] text-[11px] font-bold [overflow-wrap:anywhere] [-webkit-box-decoration-break:clone]";

// Persian reads right to left. The page around the panel does not flip yet, so the panel's text
// sets its own direction (`isRightToLeft`): without it a Persian sentence that holds a branch name
// or a commit label comes out in the wrong order. The toggle stays in the page's direction, in line
// with the other controls of the card. Git names inside keep `dir="ltr"`, the way a terminal prints
// them.

/**
 * Where the open text goes once the host has a fixed height (the level card from `lg`, the visual
 * board from `md`): into the graph's place, instead of squeezing in under it and leaving both too
 * small to read. Spelled out per breakpoint so Tailwind sees every class.
 */
const SWAP = {
    md: { graph: "md:invisible", panel: "md:row-start-1 md:mt-0" },
    lg: { graph: "lg:invisible", panel: "lg:row-start-1 lg:mt-0" },
} as const;

const isCommitPart = (part: GraphTextPart): part is Extract<GraphTextPart, { type: "commit" }> =>
    part.type === "commit";

/** One run of a sentence: plain text, or a Git object drawn the way the rest of the game draws it. */
function Token({ part }: { part: GraphTextPart }) {
    switch (part.type) {
        case "text":
            return <>{part.text}</>;
        case "branch":
            return (
                <span
                    dir="ltr"
                    data-branch={part.name}
                    data-role={part.role}
                    className={cn(TOKEN, "rounded-full", BRANCH_PILL[part.role])}>
                    {part.name}
                </span>
            );
        case "remote":
            return (
                <span
                    dir="ltr"
                    data-remote={part.name}
                    data-role={part.role}
                    className={cn(TOKEN, "rounded-full bg-transparent", REMOTE_PILL[part.role])}>
                    {part.name}
                </span>
            );
        case "commit":
            // The label the graph prints in the node, on the same deep fill as a graph badge.
            return (
                <span dir="ltr" className={cn(TOKEN, "bg-gm-deep text-gm-ink rounded-[0.4rem] border-transparent")}>
                    {part.label}
                </span>
            );
        case "tag":
            // Square-cornered and colourless, like the tag badges in the graph: a label on a
            // commit, never a line of history.
            return (
                <span
                    dir="ltr"
                    className={cn(TOKEN, "border-gm-ink-dim bg-gm-deep text-gm-ink rounded-[0.4rem] font-semibold")}>
                    {part.name}
                </span>
            );
        case "head":
            return (
                <span dir="ltr" className={cn(TOKEN, "border-gm-lime-edge bg-gm-lime text-gm-void rounded-[0.5rem]")}>
                    HEAD
                </span>
            );
        case "message":
            return <>{part.text}</>;
        case "hash":
            return (
                <span dir="ltr" className="[font-family:var(--font-code)]">
                    {part.text}
                </span>
            );
    }
}

/** A fact about the graph: an icon naming what it is about, then the sentence. */
function FactLine({ line }: { line: GraphLine }) {
    const Icon = line.more ? null : KIND_ICON[line.kind];
    const firstBranch = line.parts.find(part => part.type === "branch");
    const iconColor =
        line.kind === "branch" && firstBranch?.type === "branch" ? ROLE_ICON[firstBranch.role] : "text-gm-ink-dim";
    return (
        <li className={cn("flex items-start gap-2.5", line.more && "text-gm-ink-dim")}>
            {/* An empty slot on a "more" line keeps its text in the column of the lines above. */}
            <span className="flex h-[1.4rem] w-4 shrink-0 items-center" aria-hidden="true">
                {Icon && <Icon className={cn("h-4 w-4", iconColor)} />}
            </span>
            <span className="min-w-0">
                {line.parts.map((part, i) => (
                    <Token key={i} part={part} />
                ))}
            </span>
        </li>
    );
}

/**
 * One commit of the log: label, subject and short id, like `git log --oneline` turned around so
 * the label the graph prints comes first. Every row is a subgrid of the list, so the subjects of
 * `C9` and `C12` start in one column. HEAD rides after its row's subject, where it moves nothing
 * else and costs the other rows no width. The columns are for the eye; a screen reader gets the
 * line's sentence ("C3 (HEAD): Add login form (a1b2c3d)."), because columns of separate elements
 * lose the punctuation and spaces that make it read as one thing. Both come from the same parts,
 * so they never say different things.
 */
function CommitRow({ line }: { line: GraphLine }) {
    if (line.more) {
        return <li className="text-gm-ink-dim col-span-full pt-1 text-[13px]">{line.text}</li>;
    }
    const label = line.parts.find(isCommitPart);
    const head = line.parts.find(part => part.type === "head");
    const message = line.parts.find(part => part.type === "message");
    const hash = line.parts.find(part => part.type === "hash");
    return (
        <li className="col-span-full grid grid-cols-subgrid">
            <span className="sr-only">{line.text}</span>
            <span aria-hidden="true" className="col-span-full grid grid-cols-subgrid items-center py-1">
                <span>{label && <Token part={label} />}</span>
                <span className="flex min-w-0 items-center gap-2">
                    <span className="text-gm-ink-soft truncate">{message && <Token part={message} />}</span>
                    {head && (
                        <span className="shrink-0 leading-none">
                            <Token part={head} />
                        </span>
                    )}
                </span>
                <span dir="ltr" className="text-gm-ink-dim [font-family:var(--font-code)] text-[11px]">
                    {hash && <Token part={hash} />}
                </span>
            </span>
        </li>
    );
}

/** Whether the open panel scrolls, and whether some of it is still below the fold. */
interface PanelScroll {
    scrollable: boolean;
    moreBelow: boolean;
}

const NO_SCROLL: PanelScroll = { scrollable: false, moreBelow: false };

interface GraphTextDescriptionProps {
    /**
     * The id of the description, for the graph's `aria-describedby`. The visible panel is
     * `${id}-panel` (the button's `aria-controls`) and the button `${id}-toggle`. Give every graph
     * on a page its own.
     */
    id?: string;
    className?: string;
    /**
     * The graph this text describes. Given, the two are laid out together: the toggle sits under
     * the graph and the open text follows it, or takes its place from `swapFrom` up. The graph is
     * rendered as it is, inside one box that sizes it and, as a named group, is described by the
     * text.
     */
    graph?: ReactNode;
    /** Classes for the box that holds the graph, such as its minimum height on a phone. */
    graphClassName?: string;
    /**
     * The breakpoint from which the host has a fixed height. From there the open text replaces
     * the graph instead of sharing that height with it; below it, the text follows the graph.
     */
    swapFrom?: keyof typeof SWAP;
    /**
     * Keeps the graph in view and the text closed while something needs the graph itself, such
     * as a card in visual mode that waits for a commit or a branch to be picked on it.
     */
    holdGraph?: boolean;
    /**
     * "inset" inside a panel (the level card, the visual board); "panel" on the bare page (the
     * playground), so a raised surface never sits inside another one.
     */
    surface?: "inset" | "panel";
    /**
     * Describe this repository instead of the game's current level, as `LevelVisualizer`'s prop of
     * the same name draws it (the final exam passes its task's repository). `refreshKey` must change
     * whenever the repository may have changed.
     */
    source?: { gitRepository: GitRepository; refreshKey: string };
}

/**
 * The commit graph as text, mounted next to the graph.
 *
 * One description, told twice from the same `describeGraph` result:
 *  - for the `aria-describedby` of the group around the graph, a hidden element holding the whole
 *    text as one plain string. Hidden content counts when it is referenced directly, and as a single text node it
 *    comes out whole: Chrome walks a hidden subtree of pills and rows without layout, so it spaces
 *    it wrongly ("C4 .") and gives up partway, which cut the commit list off in testing;
 *  - for everyone, the panel the button opens: the same sentences as a readable list, with
 *    branch pills, for players who want words instead of circles, which on a phone, where the
 *    graph is small, is most of them. Closed, it is `hidden`, so the button's "collapsed" is
 *    true for a screen reader as well.
 *
 * It follows the repository through the same signal the graph uses — the terminal output
 * changing after every command — and deliberately announces nothing: the terminal already tells
 * a player what a command did, and the description waits until it is asked for.
 */
export function GraphTextDescription({
    id = GRAPH_TEXT_DESCRIPTION_ID,
    className,
    graph,
    graphClassName,
    swapFrom,
    holdGraph = false,
    surface = "inset",
    source,
}: GraphTextDescriptionProps) {
    const game = useGameContext();
    const gitRepository = source?.gitRepository ?? game.gitRepository;
    // What says "the repository may have moved on": the host's key for a repository of its own,
    // otherwise the terminal output changing after every command, and the level changing.
    const changed = source ? source.refreshKey : game.terminalOutput;
    const { t, language } = useLanguage();
    // The remembered preference, read as an external store so the server render (closed) and the
    // first client render agree.
    const preferred = useSyncExternalStore(subscribeToOpen, readOpen, () => false);
    const open = preferred && !holdGraph;

    // `t` is rebuilt on every render of the language provider, so the language stands in for it;
    // `changed`, stage and level are the "the repository may have moved on" signal.
    const description = useMemo(
        () => describeGraph(gitRepository, t),
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [gitRepository, changed, game.currentStage, game.currentLevel, language],
    );

    const facts = description.lines.filter(line => line.kind !== "log" && line.kind !== "commit");
    const log = description.lines.find(line => line.kind === "log");
    const commits = description.lines.filter(line => line.kind === "commit");

    // The panel only becomes a tab stop, and only shows its "more below" line, when the host's
    // height actually makes it scroll; a list that fits needs neither.
    const panelRef = useRef<HTMLDivElement>(null);
    const [measured, setScroll] = useState<PanelScroll>(NO_SCROLL);
    const scroll = open ? measured : NO_SCROLL;
    useEffect(() => {
        const panel = panelRef.current;
        if (!open || !panel) return;
        const measure = () => {
            const scrollable = panel.scrollHeight > panel.clientHeight + 1;
            const moreBelow = scrollable && panel.scrollTop + panel.clientHeight < panel.scrollHeight - 1;
            setScroll(previous =>
                previous.scrollable === scrollable && previous.moreBelow === moreBelow
                    ? previous
                    : { scrollable, moreBelow },
            );
        };
        measure();
        // The panel resizes with the window; its content with every command.
        const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
        observer?.observe(panel);
        if (panel.firstElementChild) observer?.observe(panel.firstElementChild);
        panel.addEventListener("scroll", measure, { passive: true });
        return () => {
            observer?.disconnect();
            panel.removeEventListener("scroll", measure);
            // Opened again, the panel starts from "fits" until it has been measured.
            setScroll(NO_SCROLL);
        };
    }, [open]);

    const toggleId = `${id}-toggle`;
    const panelId = `${id}-panel`;
    const swap = graph !== undefined && swapFrom ? SWAP[swapFrom] : null;
    const rightToLeft = isRightToLeft(language);

    const toggle = (
        <Button
            id={toggleId}
            type="button"
            variant="outline"
            aria-expanded={open}
            aria-controls={panelId}
            disabled={holdGraph}
            onClick={() => writeOpen(!open)}
            className="self-start">
            <ListTree className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
            {t("graphText.toggle")}
            <ChevronDown
                className={cn(
                    "h-4 w-4 shrink-0 transition-transform duration-150 ease-[var(--ease-out-expo)] motion-reduce:transition-none",
                    open && "rotate-180",
                )}
                aria-hidden="true"
            />
        </Button>
    );

    const panel = (
        <div
            dir={rightToLeft ? "rtl" : "ltr"}
            className={cn(
                graph !== undefined && "col-start-1 row-start-3",
                open && "relative mt-3 flex min-h-0 flex-col",
                open && swap?.panel,
            )}>
            {/*
              The panel is a region named by the button; it becomes a tab stop only where it
              scrolls, so a keyboard can scroll it.
            */}
            <div
                ref={panelRef}
                id={panelId}
                role="region"
                aria-labelledby={toggleId}
                hidden={!open}
                tabIndex={open && scroll.scrollable ? 0 : undefined}
                className={
                    open
                        ? cn(
                              "gm-scroll focus-visible:outline-gm-cyan min-h-0 flex-1 overflow-y-auto text-sm leading-relaxed focus-visible:outline-3 focus-visible:outline-offset-2",
                              surface === "panel"
                                  ? "gm-panel p-4 shadow-[0_6px_0_var(--color-gm-line)] sm:p-5"
                                  : "gm-inset p-3 sm:p-4",
                          )
                        : undefined
                }>
                <div>
                    <p className="text-gm-ink font-semibold [text-wrap:pretty]">
                        {description.summary.parts.map((part, i) => (
                            <Token key={i} part={part} />
                        ))}
                    </p>

                    {facts.length > 0 && (
                        <ul className="text-gm-ink-soft mt-3 space-y-1.5 [text-wrap:pretty]">
                            {facts.map((line, i) => (
                                <FactLine key={i} line={line} />
                            ))}
                        </ul>
                    )}

                    {log && commits.length > 0 && (
                        <div className="border-gm-deep mt-3 border-t-2 pt-3">
                            <p className="text-gm-ink-dim text-xs font-semibold">{log.text}</p>
                            {/* One grid for the whole log; every row is a subgrid of it. */}
                            <ol className="mt-1.5 grid grid-cols-[auto_minmax(0,1fr)_auto] gap-x-3">
                                {commits.map((line, i) => (
                                    <CommitRow key={i} line={line} />
                                ))}
                            </ol>
                        </div>
                    )}
                </div>
            </div>

            {/*
              Overlay scrollbars only show while scrolling, so a clipped list would look complete.
              This line says there is more until the end is reached. It is for the eye only: a
              screen reader reads the whole list regardless of what is scrolled into view.
            */}
            {open && scroll.moreBelow && (
                <div
                    aria-hidden="true"
                    data-more-below=""
                    className={cn(
                        "border-gm-line text-gm-ink-dim pointer-events-none absolute inset-x-0.5 bottom-0.5 flex items-center justify-center gap-1.5 border-t-2 py-1.5 text-xs font-semibold",
                        surface === "panel" ? "bg-gm-night rounded-b-[1.3rem]" : "bg-gm-void rounded-b-[0.875rem]",
                    )}>
                    <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("graphText.moreBelow")}
                </div>
            )}
        </div>
    );

    if (graph === undefined) {
        // No picture to describe (the playground draws its graph as text in the terminal): the
        // toggle and the panel are the whole description.
        return (
            <div lang={language} className={cn("flex flex-col", className)}>
                {toggle}
                {panel}
            </div>
        );
    }

    // Graph, toggle and text share one grid column. The graph fills the first row and the toggle
    // sits under it; the open text takes the third row, or from `swapFrom` up the graph's own
    // row, where the graph turns invisible but keeps its size, zoom and state for when it returns.
    //
    // The graph's box is a named group described by the hidden text below, so a screen reader that
    // moves into the graph hears the whole history in words before the first commit button, with
    // the panel closed as well as open. The text is the same sentences as one hidden text node.
    return (
        <div lang={language} className={cn("grid min-w-0 grid-cols-1 grid-rows-[minmax(0,1fr)_auto_auto]", className)}>
            <div
                role="group"
                aria-label={t("level.tab.graph")}
                aria-describedby={id}
                className={cn(
                    "col-start-1 row-start-1 flex min-h-0 min-w-0 flex-col",
                    graphClassName,
                    open && swap?.graph,
                )}>
                {graph}
            </div>
            <div className="col-start-1 row-start-2 mt-3 flex">{toggle}</div>
            {panel}
            <span id={id} dir={rightToLeft ? "rtl" : "ltr"} hidden>
                {description.text}
            </span>
        </div>
    );
}
