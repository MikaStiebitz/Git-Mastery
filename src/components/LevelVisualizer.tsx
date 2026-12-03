"use client";

import { useEffect, useMemo, useRef, useState, type DragEvent } from "react";
import { gsap } from "gsap";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { buildCommitGraph, type GraphNode } from "~/lib/buildCommitGraph";
import { branchRole, laneRoles, type BranchRole } from "~/lib/describeGraph";
import type { GitRepository } from "~/models/GitRepository";
import { Badge } from "~/components/ui/badge";
import { Button } from "~/components/ui/button";
import { ScrollRow } from "~/components/ui/ScrollRow";
import { cn } from "~/lib/utils";
import { GitBranch, GitCommit, ZoomIn, ZoomOut, Maximize2, X, Sparkles } from "lucide-react";

// ── Layout constants ────────────────────────────────────────────────────────
const ROW_H = 72;
const COL_W = 58;
const R = 14;
const PAD_TOP = 44;
const PAD_LEFT = 40;
const PAD_BOTTOM = 36;
const BADGE_W_CHAR = 7.2;
const BADGE_H = 22;

// Lane palette straight out of the Git legend, so a lane's colour always means the same thing
// here, in the graph's text twin and on the terminal's branch pill: `main` grape, a fix coral, any
// other line of history cyan. A lane wears the role of the branch it belongs to (`laneRoles`), never
// its column. Lime stays HEAD's and gold stays the points'; neither shows up as a lane.
const ROLE_COLORS: Record<BranchRole, string> = {
    main: "var(--color-gm-grape-hi)",
    feature: "var(--color-gm-cyan)",
    fix: "var(--color-gm-coral)",
};
const ROLES = Object.keys(ROLE_COLORS) as BranchRole[];

const pseudoAuthors = ["Sam", "Alex", "Taylor", "Lee"];
const getPseudoAuthor = (id: string) =>
    pseudoAuthors[Math.abs(id.charCodeAt(0) || 0) % pseudoAuthors.length] ?? "Unknown";

/** Something on the graph a card can be played onto. */
export type GraphPick = { type: "commit"; id: string } | { type: "branch"; name: string };

/**
 * While a card in visual mode waits for a commit or a branch, the graph turns into a target:
 * the things that can be picked get a dashed cyan ring, and tapping or dropping a card on one
 * hands it to `onPick` instead of opening the detail panel.
 */
export interface GraphPickTargets {
    commits: boolean;
    branches: boolean;
    onPick: (target: GraphPick) => void;
}

interface LevelVisualizerProps {
    /** Optional height cap for the scrollable graph area */
    className?: string;
    /** Turns commits and/or branches into card targets; null for the normal, browsable graph. */
    pickTargets?: GraphPickTargets | null;
    /** Drops the "tap a commit" footer, for hosts that explain the interaction themselves. */
    hideHint?: boolean;
    /** Show who really wrote each commit, for repositories with a cast of real authors. */
    realAuthors?: boolean;
    /** Label remote-tracking refs (`origin/main`) too, for when what the server has matters. */
    showRemoteRefs?: boolean;
    /** Keep HEAD in view as the graph grows, for long histories where it would sit below the fold. */
    followHead?: boolean;
    /** Branches in one row that scrolls sideways, next to the zoom controls, for a short panel. */
    compactToolbar?: boolean;
    /**
     * Draw this repository instead of the game's current level. `refreshKey` must change whenever
     * the repository may have changed (the exam passes its task id plus a revision counter).
     */
    source?: { gitRepository: GitRepository; refreshKey: string };
}

/** Drag-and-drop props for a pick target: accept the dragged card, and pick on drop. */
function dropProps(enabled: boolean, onDrop: () => void) {
    if (!enabled) return {};
    return {
        onDragOver: (e: DragEvent) => {
            e.preventDefault();
            e.dataTransfer.dropEffect = "copy";
        },
        onDrop: (e: DragEvent) => {
            e.preventDefault();
            e.stopPropagation();
            onDrop();
        },
    };
}

/**
 * Interactive, animated commit-graph of the player's current repository state.
 * Renders live after every terminal command: new commits pop in, edges draw
 * themselves and HEAD keeps a ring around it. Nodes are tappable for details and
 * branch badges highlight their history — a visual path through the level.
 */
export function LevelVisualizer({
    className = "",
    pickTargets = null,
    hideHint = false,
    realAuthors = false,
    showRemoteRefs = false,
    followHead = false,
    compactToolbar = false,
    source,
}: LevelVisualizerProps) {
    const game = useGameContext();
    const gitRepository = source?.gitRepository ?? game.gitRepository;
    const { t } = useLanguage();

    const containerRef = useRef<HTMLDivElement>(null);
    const stageRef = useRef<HTMLDivElement>(null);
    const detailRef = useRef<HTMLDivElement>(null);
    const prevNodeIdsRef = useRef<Set<string>>(new Set());
    const [selected, setSelected] = useState<GraphNode | null>(null);
    const [highlightBranch, setHighlightBranch] = useState<string | null>(null);
    const [zoom, setZoom] = useState(1);

    // Rebuild the graph whenever a command ran or the level changed
    const refreshKey = source?.refreshKey ?? `${game.currentStage}-${game.currentLevel}-${game.terminalOutput.length}`;
    const { graph, roles, branchHeads, currentBranch, initialized, tagsByCommit } = useMemo(() => {
        const isInit = gitRepository.isInitialized();
        const tagMap: Record<string, string[]> = {};
        for (const [name, commitId] of gitRepository.getTags()) (tagMap[commitId] ??= []).push(name);
        const allCommits = gitRepository.getAllCommits();
        const heads = {
            ...gitRepository.getBranchHeads(),
            ...(showRemoteRefs ? gitRepository.getRemoteTrackingRefs() : {}),
        };
        const branch = gitRepository.getCurrentBranch();
        const enriched = Object.fromEntries(
            Object.entries(allCommits).map(([id, c]) => [
                id,
                { ...c, author: realAuthors ? c.author : getPseudoAuthor(id) },
            ]),
        );
        const built = buildCommitGraph(enriched, heads, branch);
        return {
            graph: built,
            roles: laneRoles(built),
            branchHeads: heads,
            currentBranch: branch,
            initialized: isInit,
            tagsByCommit: tagMap,
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [gitRepository, refreshKey, realAuthors, showRemoteRefs]);

    const rowCount = graph.nodes.length;
    const maxRow = rowCount - 1;
    const roleOf = (node: GraphNode): BranchRole => roles.get(node.id) ?? "feature";

    // Oldest commit at the top (like a growing tree), newest at the bottom
    const yOf = (node: GraphNode) => PAD_TOP + (maxRow - node.row) * ROW_H;
    const xOf = (node: GraphNode) => PAD_LEFT + node.col * COL_W;

    // Ancestor set for branch highlighting
    const highlightSet = useMemo(() => {
        if (!highlightBranch) return null;
        const headId = branchHeads[highlightBranch];
        if (!headId) return null;
        const byId = new Map(graph.nodes.map(n => [n.id, n]));
        const seen = new Set<string>();
        const queue = [headId];
        while (queue.length > 0) {
            const id = queue.pop()!;
            if (seen.has(id)) continue;
            seen.add(id);
            const node = byId.get(id);
            node?.parents.forEach(p => queue.push(p));
        }
        return seen;
    }, [highlightBranch, branchHeads, graph.nodes]);

    const svgWidth = PAD_LEFT + graph.colCount * COL_W + 230;
    const svgHeight = rowCount > 0 ? PAD_TOP + rowCount * ROW_H + PAD_BOTTOM : 0;

    // Clear selection when the level resets or commits disappear
    useEffect(() => {
        if (selected && !graph.nodes.some(n => n.id === selected.id)) setSelected(null);
        if (highlightBranch && !branchHeads[highlightBranch]) setHighlightBranch(null);
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [graph, branchHeads]);

    // ── Enter animations for new nodes / edges / badges ─────────────────────
    useEffect(() => {
        const container = stageRef.current;
        if (!container) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

        const prevIds = prevNodeIdsRef.current;
        const currentIds = new Set(graph.nodes.map(n => n.id));
        const newIds = graph.nodes.filter(n => !prevIds.has(n.id)).map(n => n.id);
        prevNodeIdsRef.current = currentIds;

        const ctx = gsap.context(() => {
            if (!reduced && newIds.length > 0) {
                const nodeEls = newIds
                    .map(id => container.querySelector(`[data-node-id="${CSS.escape(id)}"]`))
                    .filter(Boolean);
                if (nodeEls.length > 0) {
                    gsap.from(nodeEls, {
                        scale: 0,
                        transformOrigin: "center center",
                        ease: "power3.out",
                        duration: 0.45,
                        stagger: 0.07,
                    });
                }
                const edgeEls = Array.from(container.querySelectorAll<SVGPathElement>("path[data-edge-new='true']"));
                edgeEls.forEach(path => {
                    const len = path.getTotalLength();
                    gsap.fromTo(
                        path,
                        { strokeDasharray: len, strokeDashoffset: len },
                        { strokeDashoffset: 0, duration: 0.6, ease: "power2.out", delay: 0.1 },
                    );
                });
                const badgeEls = container.querySelectorAll("[data-badge]");
                gsap.from(badgeEls, { opacity: 0, x: -8, duration: 0.4, ease: "power2.out", stagger: 0.04 });
            }

            // The HEAD marker is a static ring, not a pulse: it says where the player is,
            // and a permanently throbbing halo is decoration the design system rules out.
            const halo = container.querySelector("[data-head-halo]");
            if (halo && !reduced) {
                gsap.from(halo, { scale: 0.75, opacity: 0, transformOrigin: "center center", duration: 0.4 });
            }
        }, container);

        return () => ctx.revert();
    }, [graph]);

    // Dim non-highlighted commits when a branch is selected
    useEffect(() => {
        const container = stageRef.current;
        if (!container) return;
        const groups = Array.from(container.querySelectorAll<SVGGElement>("[data-node-group]"));
        const edges = Array.from(container.querySelectorAll<SVGPathElement>("[data-edge]"));
        gsap.to(groups, {
            opacity: (i, el) => {
                const id = (el as SVGGElement).dataset.nodeGroup!;
                return !highlightSet || highlightSet.has(id) ? 1 : 0.18;
            },
            duration: 0.35,
        });
        gsap.to(edges, {
            opacity: (i, el) => {
                const from = (el as SVGPathElement).dataset.edgeFrom!;
                const to = (el as SVGPathElement).dataset.edgeTo!;
                return !highlightSet || (highlightSet.has(from) && highlightSet.has(to)) ? 0.8 : 0.1;
            },
            duration: 0.35,
        });
    }, [highlightSet]);

    // Slide-in for the detail panel
    useEffect(() => {
        if (!detailRef.current || !selected) return;
        const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (reduced) return;
        gsap.fromTo(detailRef.current, { y: 16, opacity: 0 }, { y: 0, opacity: 1, duration: 0.35, ease: "power3.out" });
    }, [selected]);

    const zoomedByHand = useRef(false);
    const applyZoom = (next: number) => {
        const clamped = Math.min(1.6, Math.max(0.45, next));
        zoomedByHand.current = true;
        setZoom(clamped);
    };

    // Auto-fit once when the graph outgrows the container
    const autoFittedRef = useRef(false);
    useEffect(() => {
        if (autoFittedRef.current) return;
        const el = containerRef.current;
        if (!el || svgWidth === 0) return;
        if (svgWidth > el.clientWidth) {
            autoFittedRef.current = true;
            setZoom(Math.min(1, Math.max(0.45, (el.clientWidth - 24) / svgWidth)));
        }
    }, [svgWidth]);

    // When a command changed the graph (and after the first fit), bring HEAD into view: just
    // enough to show it, and only inside the canvas, never by scrolling the page. A zoom by hand
    // leaves the view where the player put it.
    const followedGraph = useRef<typeof graph | null>(null);
    useEffect(() => {
        if (!followHead) return;
        if (followedGraph.current === graph && zoomedByHand.current) return;
        followedGraph.current = graph;
        const el = containerRef.current;
        const head = graph.nodes.find(node => node.isHead);
        if (!el || !head) return;
        const top = (yOf(head) - ROW_H * 0.75) * zoom;
        const bottom = (yOf(head) + ROW_H * 0.75) * zoom;
        if (top < el.scrollTop) el.scrollTop = Math.max(0, top);
        else if (bottom > el.scrollTop + el.clientHeight) el.scrollTop = bottom - el.clientHeight;
        const right = (xOf(head) + COL_W) * zoom;
        if (right > el.scrollLeft + el.clientWidth) el.scrollLeft = right - el.clientWidth;
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [graph, zoom, followHead]);

    const fitToView = () => {
        const el = containerRef.current;
        if (!el || svgWidth === 0) return;
        applyZoom(Math.min(1, (el.clientWidth - 24) / svgWidth));
    };

    const commitLabel = (node: GraphNode) => `C${maxRow - node.row}`;

    const pickCommits = pickTargets?.commits ?? false;
    const pickBranches = pickTargets?.branches ?? false;

    // A tap on a commit or a branch either feeds the card waiting for it, or does what it always
    // did: open the commit's details, or highlight the branch's history.
    const activateCommit = (node: GraphNode) => {
        if (pickCommits) {
            pickTargets?.onPick({ type: "commit", id: node.id });
            return;
        }
        setSelected(selected?.id === node.id ? null : node);
    };
    const activateBranch = (branch: string) => {
        if (pickBranches) {
            pickTargets?.onPick({ type: "branch", name: branch });
            return;
        }
        setHighlightBranch(highlightBranch === branch ? null : branch);
    };

    // A picking session is no time for an open detail panel or a dimmed graph.
    useEffect(() => {
        if (!pickCommits && !pickBranches) return;
        setSelected(null);
        setHighlightBranch(null);
    }, [pickCommits, pickBranches]);

    // ── Empty state ─────────────────────────────────────────────────────────
    if (!initialized || rowCount === 0) {
        return (
            <div
                className={`gm-inset flex h-full min-h-[280px] flex-col items-center justify-center p-6 text-center ${className}`}>
                <svg width="120" height="120" viewBox="0 0 120 120" className="mb-4" aria-hidden="true">
                    <path
                        d="M60 96 L60 62 M60 62 C60 40 40 48 40 28 M60 62 C60 40 80 48 80 28"
                        stroke="var(--color-gm-grape-edge)"
                        strokeWidth="2.5"
                        strokeDasharray="5 6"
                        fill="none"
                        strokeLinecap="round"
                    />
                    <circle
                        cx="60"
                        cy="96"
                        r="9"
                        fill="var(--color-gm-night)"
                        stroke="var(--color-gm-grape-hi)"
                        strokeWidth="2.5"
                    />
                    <circle
                        cx="40"
                        cy="28"
                        r="9"
                        fill="var(--color-gm-night)"
                        stroke="var(--color-gm-grape-edge)"
                        strokeWidth="2.5"
                        strokeDasharray="3 4"
                    />
                    <circle
                        cx="80"
                        cy="28"
                        r="9"
                        fill="var(--color-gm-night)"
                        stroke="var(--color-gm-grape-edge)"
                        strokeWidth="2.5"
                        strokeDasharray="3 4"
                    />
                </svg>
                <h3 className="text-gm-ink mb-1 text-base font-semibold">{t("visualizer.emptyTitle")}</h3>
                <p className="text-gm-ink-soft max-w-xs text-sm">
                    {initialized ? t("visualizer.emptyCommitHint") : t("visualizer.emptyInitHint")}
                </p>
            </div>
        );
    }

    const branchList = (
        <ul className={cn("flex items-center gap-1.5", compactToolbar ? "flex-nowrap" : "flex-wrap")}>
            {Object.keys(branchHeads).map(branch => {
                const isCurrent = branch === currentBranch;
                const isHighlighted = branch === highlightBranch;
                return (
                    <li key={branch} className="shrink-0">
                        {/* The branch HEAD sits on is lime, like every other "you are
                            here" marker in the game; an active filter reads as a
                            pressed keycap rather than as a second colour. */}
                        <button
                            type="button"
                            aria-pressed={pickBranches ? undefined : isHighlighted}
                            onClick={() => activateBranch(branch)}
                            {...dropProps(pickBranches, () => activateBranch(branch))}
                            className={`focus-visible:outline-gm-cyan flex min-h-11 cursor-pointer items-center gap-1.5 rounded-full border-2 px-3 [font-family:var(--font-code)] text-[11px] transition-[transform,box-shadow,border-color,color,filter] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-4 motion-reduce:transition-none ${
                                pickBranches ? "outline-gm-cyan outline-2 outline-offset-2 outline-dashed" : ""
                            } ${
                                isCurrent
                                    ? "border-gm-lime-edge bg-gm-lime text-gm-void hover:brightness-105"
                                    : "border-gm-line bg-gm-void text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink"
                            } ${
                                isHighlighted
                                    ? isCurrent
                                        ? "translate-y-[3px] shadow-[0_1px_0_var(--color-gm-lime-edge)]"
                                        : "translate-y-[3px] shadow-[0_1px_0_var(--color-gm-line)]"
                                    : isCurrent
                                      ? "shadow-[0_4px_0_var(--color-gm-lime-edge)]"
                                      : "shadow-[0_4px_0_var(--color-gm-line)]"
                            }`}
                            title={pickBranches ? t("visual.pickThis") : t("visualizer.branchFilterHint")}>
                            <GitBranch className="h-3 w-3 shrink-0" aria-hidden="true" />
                            {branch}
                            {isCurrent && <Sparkles className="h-2.5 w-2.5 shrink-0" aria-hidden="true" />}
                        </button>
                    </li>
                );
            })}
        </ul>
    );

    return (
        <div className={`flex h-full flex-col ${className}`}>
            {/* Toolbar: branch chips + zoom controls */}
            <div className={cn("mb-2 flex items-center gap-2", !compactToolbar && "flex-wrap")}>
                {compactToolbar ? (
                    // Room for the keycap shadow and the focus ring, which the scroll box would clip.
                    <ScrollRow className="-mx-2 -my-2 min-w-0 flex-1 px-2 pt-2 pb-2.5">{branchList}</ScrollRow>
                ) : (
                    branchList
                )}

                <div className="ms-auto flex items-center gap-1">
                    <span className="text-gm-ink-dim me-1 hidden items-center gap-1 [font-family:var(--font-code)] text-[11px] tabular-nums sm:flex">
                        <GitCommit className="h-3 w-3" aria-hidden="true" />
                        {rowCount}
                    </span>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => applyZoom(zoom - 0.15)}
                        disabled={zoom <= 0.45}
                        aria-label={t("visualizer.zoomOut")}>
                        <ZoomOut className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => applyZoom(zoom + 0.15)}
                        disabled={zoom >= 1.6}
                        aria-label={t("visualizer.zoomIn")}>
                        <ZoomIn className="h-4 w-4" aria-hidden="true" />
                    </Button>
                    <Button variant="ghost" size="icon" onClick={fitToView} aria-label={t("visualizer.fit")}>
                        <Maximize2 className="h-4 w-4" aria-hidden="true" />
                    </Button>
                </div>
            </div>

            {/* Graph canvas */}
            <div
                ref={containerRef}
                className="gm-inset gm-scroll relative flex-1 overflow-auto [background-image:radial-gradient(var(--color-gm-grape-edge)_1px,transparent_1.1px)] [background-size:22px_22px]"
                onClick={() => setSelected(null)}>
                <div
                    ref={stageRef}
                    style={{
                        transform: `scale(${zoom})`,
                        transformOrigin: "top left",
                        width: svgWidth,
                        height: svgHeight,
                    }}
                    className="transition-transform duration-300 ease-[var(--ease-out-expo)] motion-reduce:transition-none">
                    <svg width={svgWidth} height={svgHeight} className="overflow-visible select-none">
                        <defs>
                            {ROLES.map(role => (
                                <marker
                                    key={role}
                                    id={`gm-arrow-${role}`}
                                    viewBox="0 0 10 10"
                                    refX="8"
                                    refY="5"
                                    markerWidth="7"
                                    markerHeight="7"
                                    orient="auto-start-reverse">
                                    <path d="M 0 1 L 9 5 L 0 9 z" fill={ROLE_COLORS[role]} opacity="0.9" />
                                </marker>
                            ))}
                        </defs>

                        {/* Edges: child → parent, arrow pointing at the parent */}
                        {graph.edges.map(edge => {
                            const fromNode = graph.nodes.find(n => n.id === edge.fromId);
                            const toNode = graph.nodes.find(n => n.id === edge.toId);
                            if (!fromNode || !toNode) return null;
                            const x1 = xOf(fromNode);
                            const y1 = yOf(fromNode) - R - 3;
                            const x2 = xOf(toNode);
                            const y2 = yOf(toNode) + R + 5;
                            const role = roleOf(fromNode);
                            const isNew = !prevNodeIdsRef.current.has(edge.fromId);
                            const d =
                                x1 === x2
                                    ? `M ${x1} ${y1} L ${x2} ${y2}`
                                    : `M ${x1} ${y1} C ${x1} ${y1 - ROW_H * 0.45}, ${x2} ${y2 + ROW_H * 0.45}, ${x2} ${y2}`;
                            return (
                                <path
                                    key={`${edge.fromId}-${edge.toId}`}
                                    data-edge
                                    data-edge-from={edge.fromId}
                                    data-edge-to={edge.toId}
                                    data-edge-new={isNew ? "true" : undefined}
                                    d={d}
                                    stroke={ROLE_COLORS[role]}
                                    strokeWidth={2.25}
                                    fill="none"
                                    opacity={0.8}
                                    markerEnd={`url(#gm-arrow-${role})`}
                                />
                            );
                        })}

                        {/* Commit nodes */}
                        {graph.nodes.map(node => {
                            const x = xOf(node);
                            const y = yOf(node);
                            const color = ROLE_COLORS[roleOf(node)];
                            const isSelected = selected?.id === node.id;
                            return (
                                <g key={node.id} data-node-group={node.id}>
                                    {/* HEAD is lime everywhere in the game, so the ring that marks
                                        the player's position is lime rather than lane-coloured. */}
                                    {/* Pick ring: dashed, so "you can play the card here" never reads
                                        as the solid HEAD ring or a selection. */}
                                    {pickCommits && (
                                        <circle
                                            cx={x}
                                            cy={y}
                                            r={R + 8}
                                            fill="none"
                                            stroke="var(--color-gm-cyan)"
                                            strokeWidth={2}
                                            strokeDasharray="4 4"
                                            className="pointer-events-none"
                                        />
                                    )}
                                    {node.isHead && (
                                        <circle
                                            data-head-halo
                                            cx={x}
                                            cy={y}
                                            r={R + 4}
                                            fill="none"
                                            stroke="var(--color-gm-lime)"
                                            strokeWidth={2}
                                        />
                                    )}
                                    <g
                                        data-node-id={node.id}
                                        role="button"
                                        tabIndex={0}
                                        aria-label={`${commitLabel(node)} ${node.shortId}${node.isHead ? " (HEAD)" : ""}`}
                                        aria-pressed={pickCommits ? undefined : isSelected}
                                        className="focus-visible:outline-gm-cyan cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2"
                                        onClick={e => {
                                            e.stopPropagation();
                                            activateCommit(node);
                                        }}
                                        onKeyDown={e => {
                                            if (e.key !== "Enter" && e.key !== " ") return;
                                            e.preventDefault();
                                            e.stopPropagation();
                                            activateCommit(node);
                                        }}
                                        {...dropProps(pickCommits, () => activateCommit(node))}>
                                        {/* Invisible hit area: a dragged card has to land on
                                            the node, and the 14px circle alone is a small target. */}
                                        {pickCommits && <circle cx={x} cy={y} r={R + 10} fill="transparent" />}
                                        <circle
                                            cx={x}
                                            cy={y}
                                            r={R}
                                            fill={isSelected ? color : "var(--color-gm-night)"}
                                            stroke={color}
                                            strokeWidth={node.isMergeCommit ? 3.5 : 2.5}
                                            strokeDasharray={node.isMergeCommit ? "4 3" : undefined}
                                        />
                                        <text
                                            x={x}
                                            y={y + 3.5}
                                            textAnchor="middle"
                                            fontSize={10}
                                            fontWeight={700}
                                            fill={isSelected ? "var(--color-gm-void)" : "var(--color-gm-ink)"}
                                            className="pointer-events-none [font-family:var(--font-code)]">
                                            {commitLabel(node)}
                                        </text>
                                    </g>

                                    {/* Branch badges to the right of the node */}
                                    {node.branches.map((branch, bi) => {
                                        const isCurrentHead = node.isHead && branch === currentBranch;
                                        const label = isCurrentHead ? `${branch} ★` : branch;
                                        const w = label.length * BADGE_W_CHAR + 18;
                                        const bx = x + R + 12;
                                        const by = y - BADGE_H / 2 + bi * (BADGE_H + 4);
                                        return (
                                            <g
                                                key={branch}
                                                data-badge
                                                role="button"
                                                tabIndex={0}
                                                aria-label={branch}
                                                aria-pressed={pickBranches ? undefined : highlightBranch === branch}
                                                className="focus-visible:outline-gm-cyan cursor-pointer focus-visible:outline-3 focus-visible:outline-offset-2"
                                                onClick={e => {
                                                    e.stopPropagation();
                                                    activateBranch(branch);
                                                }}
                                                onKeyDown={e => {
                                                    if (e.key !== "Enter" && e.key !== " ") return;
                                                    e.preventDefault();
                                                    e.stopPropagation();
                                                    activateBranch(branch);
                                                }}
                                                {...dropProps(pickBranches, () => activateBranch(branch))}>
                                                <path
                                                    d={`M ${bx - 7} ${y} L ${bx} ${y - 5} L ${bx} ${y + 5} z`}
                                                    fill={
                                                        isCurrentHead ? "var(--color-gm-lime)" : "var(--color-gm-deep)"
                                                    }
                                                />
                                                <rect
                                                    x={bx}
                                                    y={by}
                                                    width={w}
                                                    height={BADGE_H}
                                                    rx={BADGE_H / 2}
                                                    fill={
                                                        isCurrentHead ? "var(--color-gm-lime)" : "var(--color-gm-deep)"
                                                    }
                                                    stroke={
                                                        pickBranches
                                                            ? "var(--color-gm-cyan)"
                                                            : isCurrentHead
                                                              ? "var(--color-gm-lime-edge)"
                                                              : ROLE_COLORS[branchRole(branch)]
                                                    }
                                                    strokeWidth={2}
                                                    strokeDasharray={pickBranches ? "4 3" : undefined}
                                                />
                                                <text
                                                    x={bx + w / 2}
                                                    y={by + BADGE_H / 2 + 3.5}
                                                    textAnchor="middle"
                                                    fontSize={11}
                                                    fontWeight={isCurrentHead ? 700 : 500}
                                                    fill={
                                                        isCurrentHead ? "var(--color-gm-void)" : "var(--color-gm-ink)"
                                                    }
                                                    className="pointer-events-none [font-family:var(--font-code)]">
                                                    {label}
                                                </text>
                                            </g>
                                        );
                                    })}
                                    {/* Tags sit under the branch badges. They are labels on a commit, not
                                        lines of history, so they are square-cornered and carry no lane
                                        colour: a different shape, never a different meaning for a hue. */}
                                    {(tagsByCommit[node.id] ?? []).map((tag, ti) => {
                                        const w = tag.length * BADGE_W_CHAR + 30;
                                        const bx = x + R + 12;
                                        const by = y - BADGE_H / 2 + (node.branches.length + ti) * (BADGE_H + 4);
                                        return (
                                            <g
                                                key={`tag-${tag}`}
                                                role="img"
                                                aria-label={`${t("visualizer.tag")} ${tag}`}>
                                                <rect
                                                    x={bx}
                                                    y={by}
                                                    width={w}
                                                    height={BADGE_H}
                                                    rx={5}
                                                    fill="var(--color-gm-deep)"
                                                    stroke="var(--color-gm-ink-dim)"
                                                    strokeWidth={2}
                                                />
                                                <path
                                                    d={`M ${bx + 9} ${by + BADGE_H / 2 - 5} L ${bx + 14} ${by + BADGE_H / 2} L ${bx + 9} ${by + BADGE_H / 2 + 5} L ${bx + 4} ${by + BADGE_H / 2} z`}
                                                    fill="var(--color-gm-ink-soft)"
                                                />
                                                <text
                                                    x={bx + 20 + (w - 26) / 2}
                                                    y={by + BADGE_H / 2 + 3.5}
                                                    textAnchor="middle"
                                                    fontSize={11}
                                                    fill="var(--color-gm-ink)"
                                                    className="pointer-events-none [font-family:var(--font-code)]">
                                                    {tag}
                                                </text>
                                            </g>
                                        );
                                    })}
                                </g>
                            );
                        })}
                    </svg>
                </div>

                {/* Detail panel for the selected commit */}
                {selected && (
                    <div
                        ref={detailRef}
                        onClick={e => e.stopPropagation()}
                        className="gm-panel sticky start-2 end-2 bottom-2 mx-2 mb-2 p-3 shadow-[0_4px_0_var(--color-gm-line)]">
                        <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <Badge
                                        variant="outline"
                                        className="border-2 [font-family:var(--font-code)] font-bold"
                                        style={{ borderColor: ROLE_COLORS[roleOf(selected)] }}>
                                        {commitLabel(selected)} · {selected.shortId}
                                    </Badge>
                                    {selected.isHead && (
                                        <Badge className="[font-family:var(--font-code)] font-bold">HEAD</Badge>
                                    )}
                                    {selected.isMergeCommit && (
                                        <Badge variant="info" className="[font-family:var(--font-code)]">
                                            {t("visualizer.mergeCommit")}
                                        </Badge>
                                    )}
                                </div>
                                <p className="text-gm-ink mt-1.5 truncate text-sm font-semibold">{selected.message}</p>
                                <p className="text-gm-ink-dim mt-0.5 text-xs">
                                    {selected.author} · {selected.timestamp.toLocaleString()}
                                </p>
                                {(tagsByCommit[selected.id] ?? []).length > 0 && (
                                    <p className="text-gm-ink-soft mt-1.5 [font-family:var(--font-code)] text-[11px]">
                                        {t("visualizer.tag")}: {(tagsByCommit[selected.id] ?? []).join(", ")}
                                    </p>
                                )}
                                {selected.branches.length > 0 && (
                                    <ul className="mt-1.5 flex flex-wrap gap-1">
                                        {selected.branches.map(b => (
                                            <li
                                                key={b}
                                                className="border-gm-line bg-gm-void text-gm-ink-soft flex items-center gap-1 rounded-full border-2 px-2 py-0.5 [font-family:var(--font-code)] text-[10px]">
                                                <GitBranch className="h-2.5 w-2.5" aria-hidden="true" />
                                                {b}
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => setSelected(null)}
                                aria-label={t("visualizer.close")}
                                className="shrink-0">
                                <X className="h-4 w-4" aria-hidden="true" />
                            </Button>
                        </div>
                    </div>
                )}
            </div>

            {!hideHint && (
                <p className="text-gm-ink-dim mt-2 text-center text-[11px]">{t("visualizer.interactHint")}</p>
            )}
        </div>
    );
}
