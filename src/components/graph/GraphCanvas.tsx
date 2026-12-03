"use client";

import type { CSSProperties, DragEvent, PointerEvent as ReactPointerEvent } from "react";
import { Cloud, FilePen, GitBranch, Ghost, Plus, Tag } from "lucide-react";
import type { DragSource, DropKey } from "~/lib/graph/drop";
import type { LaneRole, WorkState } from "~/lib/graph/types";
import { NODE_R, PILL_H, arrowPath, edgePath, type SceneNode, type ScenePill } from "./scene";
import { GHOST_EDGE_OPACITY, restingStyle, type MotionRegistry, type RenderedScene } from "./useSceneMotion";

/**
 * Draws a scene: edges and ref-move arrows in one SVG layer, commits, ref pills and row texts as
 * real HTML elements on top (buttons a keyboard can reach, text that truncates). Every positioned
 * element registers with the motion engine, which moves it between scenes.
 */

/** The Git legend per lane role: ring/stroke colour, the pressed edge under it, ink on a fill. */
export const ROLE_STYLE: Record<LaneRole, { stroke: string; edge: string; fill: string; ink: string }> = {
    main: {
        stroke: "var(--color-gm-grape-hi)",
        edge: "var(--color-gm-grape-edge)",
        fill: "var(--color-gm-grape)",
        ink: "var(--color-gm-ink)",
    },
    feature: {
        stroke: "var(--color-gm-cyan)",
        edge: "var(--color-gm-cyan-edge)",
        fill: "var(--color-gm-cyan)",
        ink: "var(--color-gm-void)",
    },
    fix: {
        stroke: "var(--color-gm-coral)",
        edge: "var(--color-gm-coral-edge)",
        fill: "var(--color-gm-coral)",
        ink: "var(--color-gm-void)",
    },
    detached: {
        stroke: "var(--color-gm-ink-dim)",
        edge: "var(--color-gm-line)",
        fill: "var(--color-gm-deep)",
        ink: "var(--color-gm-ink)",
    },
    ghost: {
        stroke: "var(--color-gm-ink-dim)",
        edge: "transparent",
        fill: "transparent",
        ink: "var(--color-gm-ink-dim)",
    },
};

export type { DragSource, DropKey };

export interface CanvasInteraction {
    /** A card in visual mode waits for a commit and/or a branch. */
    pick: { commits: boolean; branches: boolean } | null;
    /** Targets a running drag may land on, and the one under the pointer. */
    drag: { source: DragSource; valid: ReadonlySet<DropKey>; over: DropKey | null } | null;
    selectedCommit: string | null;
    /** Commits on the highlighted branch's history; everything else is dimmed. */
    highlight: ReadonlySet<string> | null;
    /** An element the explanation points at (hovering a change chip). */
    focus: string | null;
    /** HEAD, branch labels and commits can be picked up (off while the graph is read-only). */
    canDrag: boolean;
}

/** How the working-directory node reads for one state of the files. */
export interface DraftText {
    title: string;
    detail: string;
    /** Something is staged: the node is the next commit, not just edits. */
    ready: boolean;
}

export interface CanvasLabels {
    commit: (node: SceneNode) => string;
    pill: (pill: ScenePill) => string;
    /** The working-directory node's text, for the files the node itself carries. */
    draft: (work: WorkState) => DraftText;
    unreachable: string;
    copyOf: (label: string) => string;
    newMark: string;
}

interface GraphCanvasProps {
    scene: RenderedScene;
    registry: MotionRegistry;
    interaction: CanvasInteraction;
    labels: CanvasLabels;
    /** C-label of any commit in the scene, for "copy of C3". */
    labelOf: (id: string) => string;
    onCommit: (id: string) => void;
    onPill: (pill: ScenePill) => void;
    onDraft: () => void;
    onDragStart: (source: DragSource, event: ReactPointerEvent) => void;
    /** HTML5 drop of a visual-mode card onto a commit or a branch. */
    cardDrop: (target: { type: "commit"; id: string } | { type: "branch"; name: string }) => object;
    /** Changes when the explain marks should fade in again (a replay remounts them). */
    markEpoch: string;
}

const dropKeyOfPill = (pill: ScenePill): DropKey | null =>
    pill.ghost ? null : pill.kind === "head" ? "head" : pill.kind === "branch" ? `branch:${pill.name}` : null;

/** A branch with no commits yet rides on the draft row: there is nothing to do with it until then. */
const isUnborn = (pill: ScenePill): boolean => pill.kind === "branch" && pill.commitId === "draft";

export function GraphCanvas({
    scene,
    registry,
    interaction,
    labels,
    labelOf,
    onCommit,
    onPill,
    onDraft,
    onDragStart,
    cardDrop,
    markEpoch,
}: GraphCanvasProps) {
    const { pick, drag, selectedCommit, highlight, focus, canDrag } = interaction;
    const ghostRefs = new Set([...scene.pills.values()].filter(p => p.ghost).map(p => p.ref));

    const targetState = (key: DropKey | null): "none" | "valid" | "over" => {
        if (!drag || !key) return "none";
        if (drag.over === key && drag.valid.has(key)) return "over";
        return drag.valid.has(key) ? "valid" : "none";
    };

    return (
        <div className="relative" style={{ width: scene.width, height: scene.height }} dir="ltr">
            <svg
                width={scene.width}
                height={scene.height}
                className="pointer-events-none absolute top-0 left-0 overflow-visible"
                aria-hidden="true">
                <defs>
                    <marker
                        id="gm-graph-arrow"
                        viewBox="0 0 10 10"
                        refX="7"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse">
                        <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--color-gm-ink-soft)" />
                    </marker>
                    <marker
                        id="gm-graph-arrow-head"
                        viewBox="0 0 10 10"
                        refX="7"
                        refY="5"
                        markerWidth="6"
                        markerHeight="6"
                        orient="auto-start-reverse">
                        <path d="M 0 1 L 9 5 L 0 9 z" fill="var(--color-gm-lime)" />
                    </marker>
                </defs>
                {[...scene.edges.values()].map(edge => {
                    const child = scene.nodes.get(`n:${edge.child}`);
                    const parent = scene.nodes.get(`n:${edge.parent}`);
                    if (!child || !parent) return null;
                    const dimmed = highlight && !(highlight.has(edge.child) && highlight.has(edge.parent));
                    return (
                        <path
                            key={edge.key}
                            ref={registry.edge(edge.key)}
                            d={edgePath(parent, child, edge.merge)}
                            fill="none"
                            stroke={ROLE_STYLE[edge.role].stroke}
                            strokeWidth={3}
                            strokeLinecap="round"
                            strokeDasharray={edge.ghost || edge.draft ? "2 6" : undefined}
                            className={`transition-[stroke-opacity] duration-300 ${dimmed ? "[stroke-opacity:0.15]" : ""}`}
                            style={{ opacity: edge.ghost ? GHOST_EDGE_OPACITY : 1 }}
                        />
                    );
                })}
                {scene.arrows.map(arrow => (
                    <path
                        key={`${arrow.key}@${markEpoch}`}
                        d={arrowPath(arrow.from, arrow.to)}
                        fill="none"
                        stroke={arrow.head ? "var(--color-gm-lime)" : "var(--color-gm-ink-soft)"}
                        strokeWidth={2}
                        strokeDasharray="3 4"
                        strokeLinecap="round"
                        markerEnd={`url(#${arrow.head ? "gm-graph-arrow-head" : "gm-graph-arrow"})`}
                        className="gm-graph-late"
                    />
                ))}
            </svg>

            {/* Row texts: hash and message, after the pills. */}
            {[...scene.texts.values()].map(text => {
                const node = scene.nodes.get(`n:${text.id}`);
                if (!node) return null;
                const dimmed = highlight && !highlight.has(text.id);
                const draft = node.work ? labels.draft(node.work) : null;
                const draftText = draft && (
                    <>
                        <span className={`font-semibold ${draft.ready ? "text-gm-lime" : "text-gm-ink"}`}>
                            {draft.title}
                        </span>
                        <span className="text-gm-ink-soft">{draft.detail}</span>
                    </>
                );
                return (
                    <div
                        key={text.key}
                        ref={registry.element(text.key)}
                        className="absolute top-0 left-0 will-change-transform"
                        style={restingStyle(text.key, scene)}>
                        <div
                            className={`flex h-5 -translate-y-1/2 items-center gap-2 whitespace-nowrap transition-opacity duration-300 ${
                                dimmed ? "opacity-20" : ""
                            }`}>
                            {draftText && scene.exiting.has(text.key) ? (
                                <span className="flex items-center gap-1.5 text-[12px]">{draftText}</span>
                            ) : draftText ? (
                                <button
                                    type="button"
                                    onClick={e => {
                                        e.stopPropagation();
                                        onDraft();
                                    }}
                                    className="focus-visible:outline-gm-cyan flex cursor-pointer items-center gap-1.5 rounded-md text-[12px] focus-visible:outline-3 focus-visible:outline-offset-2">
                                    {draftText}
                                </button>
                            ) : (
                                <>
                                    <span className="text-gm-ink-dim [font-family:var(--font-code)] text-[11px]">
                                        {node.commit?.shortId}
                                    </span>
                                    <span
                                        className={`max-w-[36ch] truncate text-[12px] ${
                                            node.ghost ? "text-gm-ink-dim" : "text-gm-ink-soft"
                                        }`}>
                                        {node.commit?.message}
                                    </span>
                                    {node.ghost && (
                                        <span className="gm-chip border-gm-line text-gm-ink-dim border-dashed py-0 text-[10px]">
                                            <Ghost className="h-3 w-3" aria-hidden="true" />
                                            {labels.unreachable}
                                        </span>
                                    )}
                                    {node.copyOf && !node.ghost && (
                                        <span className="gm-chip border-gm-line text-gm-ink-soft py-0 text-[10px]">
                                            {labels.copyOf(labelOf(node.copyOf))}
                                        </span>
                                    )}
                                </>
                            )}
                        </div>
                    </div>
                );
            })}

            {/* Ref pills: where a ref used to be first, so the live pills paint over them. */}
            {[...scene.pills.values()]
                .sort((a, b) => Number(b.ghost) - Number(a.ghost))
                .map(pill => {
                    const dropKey = dropKeyOfPill(pill);
                    const state = targetState(dropKey);
                    const interactive =
                        !pill.ghost &&
                        !scene.exiting.has(pill.key) &&
                        !isUnborn(pill) &&
                        (pill.kind === "branch" || pill.kind === "head");
                    const pickable = !!pick && pick.branches && interactive && pill.kind === "branch";
                    const draggable = canDrag && !pick && interactive;
                    const created = pill.changed && !pill.ghost && !ghostRefs.has(pill.ref);
                    const focused = focus === pill.ref;
                    const dragging =
                        drag &&
                        ((drag.source.type === "head" && pill.kind === "head" && !pill.ghost) ||
                            (drag.source.type === "branch" &&
                                pill.kind === "branch" &&
                                !pill.ghost &&
                                drag.source.name === pill.name));
                    return (
                        <div
                            key={pill.key}
                            ref={registry.element(pill.key)}
                            className="absolute top-0 left-0 will-change-transform"
                            style={restingStyle(pill.key, scene)}>
                            <PillFace
                                pill={pill}
                                label={labels.pill(pill)}
                                interactive={interactive}
                                draggable={draggable}
                                pickable={pickable}
                                dropState={state}
                                created={created}
                                createdLabel={labels.newMark}
                                markEpoch={markEpoch}
                                focused={focused}
                                lifted={!!dragging}
                                dropKey={dropKey}
                                onActivate={() => onPill(pill)}
                                onPointerDown={
                                    draggable
                                        ? e =>
                                              onDragStart(
                                                  pill.kind === "head"
                                                      ? { type: "head" }
                                                      : { type: "branch", name: pill.name },
                                                  e,
                                              )
                                        : undefined
                                }
                                cardDrop={pickable ? cardDrop({ type: "branch", name: pill.name }) : {}}
                            />
                        </div>
                    );
                })}

            {/* Commit nodes last, so they paint on top and a drag can always find them. */}
            {[...scene.nodes.values()].map(node => {
                const interactive = !node.ghost && !scene.exiting.has(node.key);
                const dropKey: DropKey | null = node.kind === "commit" && interactive ? `commit:${node.id}` : null;
                const state = targetState(dropKey);
                const pickable = !!pick && pick.commits && node.kind === "commit" && interactive;
                const dimmed = highlight && !highlight.has(node.id);
                return (
                    <div
                        key={node.key}
                        ref={registry.element(node.key)}
                        className="absolute top-0 left-0 will-change-transform"
                        style={{ ...restingStyle(node.key, scene), width: NODE_R * 2, height: NODE_R * 2 }}>
                        <NodeFace
                            node={node}
                            label={labels.commit(node)}
                            interactive={interactive}
                            selected={selectedCommit === node.id}
                            dimmed={!!dimmed}
                            pickable={pickable}
                            dropState={state}
                            focused={focus === `commit:${node.id}`}
                            lifted={!!drag && drag.source.type === "commit" && drag.source.id === node.id}
                            draggable={canDrag && !pick && node.kind === "commit" && interactive}
                            draftReady={node.work ? labels.draft(node.work).ready : false}
                            newLabel={labels.newMark}
                            markEpoch={markEpoch}
                            onActivate={() => (node.kind === "draft" ? onDraft() : onCommit(node.id))}
                            onPointerDown={e => onDragStart({ type: "commit", id: node.id }, e)}
                            cardDrop={pickable ? cardDrop({ type: "commit", id: node.id }) : {}}
                        />
                    </div>
                );
            })}
        </div>
    );
}

// ── Faces ────────────────────────────────────────────────────────────────────────────────────

interface FaceProps {
    label: string;
    pickable: boolean;
    dropState: "none" | "valid" | "over";
    focused: boolean;
    lifted: boolean;
    onActivate: () => void;
    onPointerDown?: (e: ReactPointerEvent) => void;
    cardDrop: object;
}

/** Outline that marks something as a target: dashed while it can take a drop, solid when hovered. */
function targetOutline(pickable: boolean, dropState: FaceProps["dropState"], focused: boolean): string {
    if (dropState === "over") return "outline-gm-cyan outline-3 outline-offset-3 outline-solid";
    if (dropState === "valid" || pickable) return "outline-gm-cyan outline-2 outline-offset-3 outline-dashed";
    if (focused) return "outline-gm-lime outline-2 outline-offset-3 outline-solid";
    return "";
}

/**
 * A selected commit is filled with its lane colour. Main's ring colour (grape-hi) is too light to
 * carry text, so main takes its grape fill and light ink instead.
 */
function selectedFace(role: LaneRole): CSSProperties {
    const style = ROLE_STYLE[role];
    return role === "main"
        ? { background: style.fill, color: style.ink }
        : { background: style.stroke, color: "var(--color-gm-void)" };
}

function NodeFace({
    node,
    label,
    interactive,
    selected,
    dimmed,
    pickable,
    dropState,
    focused,
    lifted,
    draggable,
    newLabel,
    markEpoch,
    draftReady,
    onActivate,
    onPointerDown,
    cardDrop,
}: FaceProps & {
    node: SceneNode;
    /** Off for a ghost and for a node on its way out: there is nothing left to do with them. */
    interactive: boolean;
    selected: boolean;
    dimmed: boolean;
    draggable: boolean;
    newLabel: string;
    markEpoch: string;
    draftReady: boolean;
}) {
    const role = ROLE_STYLE[node.ghost ? "ghost" : node.role];
    const isDraft = node.kind === "draft";
    const rings: string[] = [];
    if (node.head) rings.push("0 0 0 3px var(--color-gm-void)", "0 0 0 5.5px var(--color-gm-lime)");
    if (node.merge && !node.ghost)
        rings.push(`inset 0 0 0 2px var(--color-gm-night)`, `inset 0 0 0 4.5px ${role.stroke}`);
    if (!node.head && !node.ghost && !isDraft) rings.push(`0 3px 0 ${role.edge}`);
    // The working directory: lime once something is staged (the next commit), quiet before.
    const draftInk = draftReady ? "var(--color-gm-lime)" : "var(--color-gm-ink-soft)";
    const style: CSSProperties = {
        borderColor: isDraft ? draftInk : role.stroke,
        background: isDraft || node.ghost ? "var(--color-gm-void)" : "var(--color-gm-night)",
        color: isDraft ? draftInk : node.ghost ? "var(--color-gm-ink-dim)" : "var(--color-gm-ink)",
        boxShadow: rings.join(", ") || undefined,
        ...(selected ? selectedFace(node.role) : {}),
    };
    const className = `relative flex h-full w-full items-center justify-center rounded-full border-[3px] [font-family:var(--font-code)] text-[10px] leading-none font-bold transition-[transform,opacity,filter] duration-200 ease-[var(--ease-out-expo)] select-none motion-reduce:transition-none ${
        node.ghost || isDraft ? "border-dashed" : ""
    } ${dimmed ? "opacity-20" : ""} ${targetOutline(pickable, dropState, focused)}`;
    const face = isDraft ? (
        draftReady ? (
            <Plus className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={3} />
        ) : (
            <FilePen className="h-3.5 w-3.5" aria-hidden="true" strokeWidth={2.5} />
        )
    ) : (
        node.label
    );
    if (!interactive) {
        return (
            <span role="img" aria-label={label} style={style} className={className}>
                {face}
            </span>
        );
    }
    return (
        <>
            <button
                type="button"
                data-drop={!isDraft ? `commit:${node.id}` : undefined}
                aria-label={label}
                aria-pressed={pickable || isDraft ? undefined : selected}
                onClick={e => {
                    e.stopPropagation();
                    onActivate();
                }}
                onPointerDown={draggable ? onPointerDown : undefined}
                {...cardDrop}
                style={style}
                className={`${className} focus-visible:outline-gm-cyan cursor-pointer hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:hover:translate-y-0 ${
                    draggable ? "touch-none" : ""
                } ${lifted ? "scale-90 opacity-40" : dropState === "over" ? "scale-110" : ""}`}>
                {face}
            </button>
            {node.isNew && (
                <span
                    key={markEpoch}
                    role="img"
                    aria-label={newLabel}
                    className="bg-gm-lime text-gm-void gm-graph-late pointer-events-none absolute -end-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full">
                    <Plus className="h-2.5 w-2.5" aria-hidden="true" strokeWidth={3.5} />
                </span>
            )}
        </>
    );
}

function PillFace({
    pill,
    label,
    interactive,
    draggable,
    pickable,
    dropState,
    created,
    createdLabel,
    markEpoch,
    focused,
    lifted,
    dropKey,
    onActivate,
    onPointerDown,
    cardDrop,
}: FaceProps & {
    pill: ScenePill;
    interactive: boolean;
    draggable: boolean;
    created: boolean;
    createdLabel: string;
    markEpoch: string;
    dropKey: DropKey | null;
}) {
    const role = ROLE_STYLE[pill.role];
    let style: CSSProperties;
    let shape = "rounded-full";
    if (pill.ghost) {
        style = { borderColor: "var(--color-gm-ink-dim)", background: "transparent", color: "var(--color-gm-ink-dim)" };
    } else if (pill.kind === "head") {
        style = pill.detached
            ? { borderColor: "var(--color-gm-lime)", background: "var(--color-gm-void)", color: "var(--color-gm-lime)" }
            : {
                  borderColor: "var(--color-gm-lime-edge)",
                  background: "var(--color-gm-lime)",
                  color: "var(--color-gm-void)",
              };
    } else if (pill.kind === "branch") {
        style = { borderColor: role.edge, background: role.fill, color: role.ink };
    } else if (pill.kind === "remote") {
        style = { borderColor: role.stroke, background: "var(--color-gm-void)", color: "var(--color-gm-ink-soft)" };
    } else {
        shape = "rounded-[6px]";
        style = {
            borderColor: "var(--color-gm-ink-dim)",
            background: "var(--color-gm-deep)",
            color: "var(--color-gm-ink)",
        };
    }
    const dashed = pill.ghost || pill.kind === "remote" || (pill.kind === "head" && pill.detached);
    const Icon = pill.kind === "branch" ? GitBranch : pill.kind === "tag" ? Tag : pill.kind === "remote" ? Cloud : null;
    const body = (
        <>
            {Icon && <Icon className="h-3 w-3 shrink-0" aria-hidden="true" />}
            <span className={pill.deleted ? "line-through" : ""}>{pill.kind === "head" ? "HEAD" : pill.name}</span>
        </>
    );
    const className = `relative flex items-center gap-1 border-2 px-[7px] [font-family:var(--font-code)] text-[11px] leading-none font-semibold whitespace-nowrap select-none ${shape} ${
        dashed ? "border-dashed" : ""
    } ${targetOutline(pickable, dropState, focused)} ${lifted ? "opacity-40" : ""} ${
        dropState === "over" ? "scale-110" : ""
    } transition-[transform,opacity] duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none`;
    return (
        <div className="relative" style={{ height: PILL_H }}>
            {interactive ? (
                <button
                    type="button"
                    data-drop={dropKey ?? undefined}
                    aria-label={label}
                    onClick={e => {
                        e.stopPropagation();
                        onActivate();
                    }}
                    onPointerDown={draggable ? onPointerDown : undefined}
                    {...cardDrop}
                    style={{ ...style, height: PILL_H }}
                    className={`${className} focus-visible:outline-gm-cyan cursor-pointer hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-3 motion-reduce:hover:translate-y-0 ${
                        draggable ? "cursor-grab touch-none active:cursor-grabbing" : ""
                    }`}>
                    {body}
                </button>
            ) : (
                <span role="img" aria-label={label} style={{ ...style, height: PILL_H }} className={className}>
                    {body}
                </span>
            )}
            {/* HEAD attached to a branch points at it: a small lime tip bridging the gap. */}
            {pill.kind === "head" && !pill.detached && !pill.ghost && (
                <svg
                    width="7"
                    height="10"
                    viewBox="0 0 7 10"
                    aria-hidden="true"
                    className="pointer-events-none absolute top-1/2 -right-[6px] -translate-y-1/2">
                    <path d="M0 0 L6 5 L0 10 z" fill="var(--color-gm-lime)" />
                </svg>
            )}
            {created && (
                <span
                    key={markEpoch}
                    role="img"
                    aria-label={createdLabel}
                    className="bg-gm-lime text-gm-void gm-graph-late pointer-events-none absolute -end-1.5 -top-1.5 flex h-3.5 w-3.5 items-center justify-center rounded-full">
                    <Plus className="h-2.5 w-2.5" aria-hidden="true" strokeWidth={3.5} />
                </span>
            )}
        </div>
    );
}

/** Props for an HTML5 drop zone that takes a visual-mode card. */
export function cardDropProps(onDrop: () => void): object {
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
