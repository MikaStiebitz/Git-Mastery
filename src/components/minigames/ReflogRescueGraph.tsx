"use client";

import type { GraphRescue, GraphSpec, GraphTone } from "~/lib/reflogRescue";

/**
 * The lost commit, drawn. A few commits sit on a branch; the lost one dangles beside it as a
 * dashed coral ghost, still pointing at its real parent (which is exactly why the reflog can find
 * it), but with nothing pointing at it. The rescue is drawn the way the real command behaves (see
 * `GraphRescue`):
 *
 * - `extend` (`reset --hard`): the ghost snaps onto the tip, and the branch and HEAD move up to it.
 * - `move` (`reset --soft`): the ghost is the tip's sibling. It solidifies where it is, the branch
 *   and HEAD move sideways onto it, and the old tip is left dangling in its place.
 * - `copy` (`cherry-pick`): a new commit with a new hash lands on the tip and the branch and HEAD
 *   move to it. The original never moves: it stays a ghost, dimmed, because cherry-pick copies.
 * - `branch` (`git branch`): the ghost, and any lost commits below it, snap into a lane of their
 *   own under a new branch label. HEAD does not move, because `git branch` never moves it.
 *
 * Motion is CSS transitions on state the markup already holds, so the rendered state is always
 * the true one: with `prefers-reduced-motion` every transition is off and the rescued graph
 * simply appears, finished. Remount it per round (key it) so one round's end state never
 * animates into the next round's start.
 */

export type GraphState = "lost" | "found" | "rescued" | "missed";

interface ReflogRescueGraphProps {
    graph: GraphSpec;
    lostHash: string;
    state: GraphState;
    /** Screen-reader sentence describing the current state. The drawing itself is decorative. */
    description: string;
    className?: string;
}

const LINE_Y = 92;
const LANE_Y = 44;
const X0 = 36;
const STEP = 64;
const NODE_R = 11;
/** Centre of a branch pill hanging under a commit on the line. */
const PILL_Y = LINE_Y + 29;

/**
 * Drawing size. Fixed rather than fitted, so every round's graph is drawn at the same scale; the
 * columns that hold it are about this wide, so its 12-unit labels render at about 12px.
 */
const VIEW_WIDTH = 310;
const VIEW_HEIGHT = 136;

const TONES: Record<GraphTone, { stroke: string; fill: string; ink: string }> = {
    grape: { stroke: "var(--color-gm-grape-hi)", fill: "var(--color-gm-grape)", ink: "var(--color-gm-ink)" },
    cyan: { stroke: "var(--color-gm-cyan)", fill: "var(--color-gm-cyan)", ink: "var(--color-gm-void)" },
    coral: { stroke: "var(--color-gm-coral)", fill: "var(--color-gm-coral)", ink: "var(--color-gm-void)" },
};

const CORAL = "var(--color-gm-coral)";
const LIME = "var(--color-gm-lime)";
const DIM = "var(--color-gm-ink-dim)";
const MONO = { fontFamily: "var(--font-code)" } as const;
const LABEL_SIZE = 12;

/** The system's own motion curve: fast off the mark, then settles, so the commit lands decisively. */
const SNAP = "ease-[var(--ease-out-expo)]";
/** Every transition here switches off under reduced motion, delays included. */
const CALM = "motion-reduce:transition-none motion-reduce:delay-0";

/** Geist Mono advances 0.6em per character. */
const pillWidth = (label: string) => label.length * LABEL_SIZE * 0.6 + 16;

interface Point {
    x: number;
    y: number;
}

const translate = ({ x, y }: Point) => ({ transform: `translate(${x}px, ${y}px)` });
const plus = (a: Point, dx: number, dy: number): Point => ({ x: a.x + dx, y: a.y + dy });
/** A branch-off edge: leaves its parent level, then rises (or falls) into the target lane. */
const curve = (from: Point, to: Point) =>
    `M${from.x} ${from.y} C${from.x + 36} ${from.y} ${to.x - 36} ${to.y} ${to.x} ${to.y}`;

/** A branch label, drawn centred on (0, 0) so it can be moved by its centre. */
function Pill({ label, tone }: { label: string; tone: GraphTone }) {
    const width = pillWidth(label);
    return (
        <>
            <rect x={-width / 2} y={-11} width={width} height={22} rx={11} fill={TONES[tone].fill} />
            <text
                y={4.5}
                textAnchor="middle"
                fontSize={LABEL_SIZE}
                fontWeight="700"
                fill={TONES[tone].ink}
                style={MONO}>
                {label}
            </text>
        </>
    );
}

/** A commit hash above a node. */
function HashLabel({ hash, color }: { hash: string; color: string }) {
    return (
        <text y={-21} textAnchor="middle" fontSize={LABEL_SIZE} fontWeight="700" fill={color} style={MONO}>
            {hash}
        </text>
    );
}

/** A real commit: ringed in its branch's colour. */
function Solid({ tone }: { tone: string }) {
    return (
        <>
            <circle r={NODE_R} fill="var(--color-gm-night)" stroke={tone} strokeWidth="4" />
            <circle r="4" fill={tone} />
        </>
    );
}

/** A commit nothing points at: dashed, hollow. */
function Ghost({ stroke = CORAL, mark = false }: { stroke?: string; mark?: boolean }) {
    return (
        <>
            <circle r={NODE_R} fill="var(--color-gm-void)" stroke={stroke} strokeWidth="2.5" strokeDasharray="4 3" />
            {mark && (
                <text y="4.5" textAnchor="middle" fontSize="12" fontWeight="700" fill={stroke} style={MONO}>
                    ?
                </text>
            )}
        </>
    );
}

/** Opacity that crossfades with the rescue, optionally after the commit has landed. */
function fade(visible: boolean, delay: "none" | "landed" = "none") {
    return {
        className: `transition-opacity duration-300 ${delay === "landed" ? "delay-300" : ""} ${CALM}`,
        style: { opacity: visible ? 1 : 0 },
    };
}

/** Where everything sits, before and after the rescue. */
interface Layout {
    nodes: Point[];
    tip: Point;
    rescue: GraphRescue;
    /** The lost commit: where it floats while lost, where it lands, and what it points at. */
    lost: { adrift: Point; slot: Point; parent: Point };
    head: { before: Point; after: Point };
    /** Centre of the scenario branch's label. */
    pill: { before: Point; after: Point };
    /** Right edge of everything drawn, in either state, labels included. */
    right: number;
    /** `copy`: where the cherry-picked copy lands. */
    copy?: Point;
    /** `branch`: the lost commits' lane, how far the lane drifts while lost, and the new label. */
    chain?: Point[];
    drift?: Point;
    newPill?: Point;
}

function layout(graph: GraphSpec, lostHash: string): Layout {
    const nodes: Point[] = Array.from({ length: graph.nodes }, (_, i) => ({ x: X0 + i * STEP, y: LINE_Y }));
    const tip = nodes[nodes.length - 1] ?? { x: X0, y: LINE_Y };
    const beforeTip = nodes[nodes.length - 2] ?? { x: X0 - STEP, y: LINE_Y };
    const rescue: GraphRescue = graph.rescue;
    const branchPill = pillWidth(graph.branch);
    const hashHalf = pillWidth(lostHash) / 2;

    switch (rescue.kind) {
        case "extend": {
            const slot = { x: tip.x + STEP, y: LINE_Y };
            const adrift = plus(slot, 18, -46);
            return {
                nodes,
                tip,
                rescue,
                lost: { adrift, slot, parent: tip },
                // The branch and HEAD follow `reset --hard` up to the rescued commit.
                head: { before: tip, after: slot },
                pill: { before: { x: tip.x, y: PILL_Y }, after: { x: slot.x, y: PILL_Y } },
                right: Math.max(adrift.x + hashHalf, slot.x + Math.max(19, hashHalf, branchPill / 2)),
            };
        }
        case "move": {
            // A sibling of the tip: a second child of the commit before it, up in a lane.
            const slot = { x: beforeTip.x + STEP + 16, y: LANE_Y };
            const adrift = plus(slot, 22, -6);
            const pillAfter = { x: slot.x + 20 + branchPill / 2, y: LANE_Y };
            return {
                nodes,
                tip,
                rescue,
                lost: { adrift, slot, parent: beforeTip },
                head: { before: tip, after: slot },
                pill: { before: { x: tip.x, y: PILL_Y }, after: pillAfter },
                right: Math.max(adrift.x + hashHalf, pillAfter.x + branchPill / 2),
            };
        }
        case "copy": {
            // The original hangs off history the branch no longer has, so its pointer runs back
            // into the faded old history instead of to any commit on the line.
            const ghost = { x: X0 + 52, y: LANE_Y };
            const slot = { x: tip.x + STEP, y: LINE_Y };
            return {
                nodes,
                tip,
                rescue,
                lost: { adrift: ghost, slot: ghost, parent: { x: 12, y: LINE_Y } },
                copy: slot,
                head: { before: tip, after: slot },
                pill: { before: { x: tip.x, y: PILL_Y }, after: { x: slot.x, y: PILL_Y } },
                right: slot.x + Math.max(19, pillWidth(rescue.copy) / 2, branchPill / 2),
            };
        }
        case "branch": {
            const parent = nodes[rescue.from] ?? tip;
            const chain = Array.from({ length: rescue.commits }, (_, i) => ({
                x: parent.x + 68 + i * STEP,
                y: LANE_Y,
            }));
            const slot = chain[chain.length - 1] ?? { x: parent.x + 68, y: LANE_Y };
            const drift = { x: 22, y: -6 };
            const newPill = { x: slot.x + 20 + pillWidth(rescue.name) / 2, y: LANE_Y };
            return {
                nodes,
                tip,
                rescue,
                lost: { adrift: plus(slot, drift.x, drift.y), slot, parent },
                chain,
                drift,
                newPill,
                // `git branch` leaves HEAD and the current branch exactly where they were.
                head: { before: tip, after: tip },
                pill: { before: { x: tip.x, y: PILL_Y }, after: { x: tip.x, y: PILL_Y } },
                right: Math.max(
                    newPill.x + pillWidth(rescue.name) / 2,
                    slot.x + drift.x + hashHalf,
                    tip.x + Math.max(19, branchPill / 2),
                ),
            };
        }
    }
}

export function ReflogRescueGraph({ graph, lostHash, state, description, className = "" }: ReflogRescueGraphProps) {
    const rescued = state === "rescued";
    const showHash = state !== "lost";
    const lineTone = TONES[graph.tone];
    const place = layout(graph, lostHash);
    const { nodes, tip, lost, head, pill } = place;
    const rescue = place.rescue;
    const rescuedTone = rescue.kind === "branch" ? TONES[rescue.tone] : lineTone;
    const ghostOpacity = state === "missed" ? 0.6 : 1;

    // Centre the drawing: split the spare width evenly, so a short history does not hug the left.
    const offset = Math.max(0, (VIEW_WIDTH - place.right) / 2);

    // `move` leaves the old tip dangling, so its last stretch of line has to be able to fade out.
    const splitLast = rescue.kind === "move";
    const solidLineEnd = splitLast ? (nodes[nodes.length - 2]?.x ?? X0) : tip.x;

    return (
        <div className={`gm-inset px-2 py-1.5 ${className}`} dir="ltr">
            <svg
                viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
                className="block h-auto w-full"
                fill="none"
                aria-hidden="true">
                <g transform={`translate(${offset} 0)`}>
                    {/* Older history fades out to the left, so the branch reads as part of a longer line. */}
                    <path
                        d={`M6 ${LINE_Y} H${X0}`}
                        stroke={lineTone.stroke}
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray="2 6"
                    />
                    <path
                        d={`M${X0} ${LINE_Y} H${solidLineEnd}`}
                        stroke={lineTone.stroke}
                        strokeWidth="4"
                        strokeLinecap="round"
                    />
                    {splitLast && (
                        <>
                            <path
                                d={`M${solidLineEnd} ${LINE_Y} H${tip.x}`}
                                stroke={lineTone.stroke}
                                strokeWidth="4"
                                strokeLinecap="round"
                                {...fade(!rescued)}
                            />
                            <path
                                d={`M${solidLineEnd} ${LINE_Y} H${tip.x}`}
                                stroke={DIM}
                                strokeWidth="2.5"
                                strokeDasharray="4 5"
                                strokeLinecap="round"
                                {...fade(rescued, "landed")}
                            />
                        </>
                    )}

                    {/* The parent pointer the lost commit still has: dashed, because no ref reaches it. */}
                    <path
                        d={
                            rescue.kind === "extend"
                                ? `M${lost.parent.x} ${lost.parent.y} L${lost.adrift.x} ${lost.adrift.y}`
                                : rescue.kind === "copy"
                                  ? `M${lost.parent.x} ${lost.parent.y} C${lost.parent.x} ${lost.parent.y - 28} ${lost.adrift.x - 36} ${lost.adrift.y} ${lost.adrift.x} ${lost.adrift.y}`
                                  : curve(lost.parent, place.chain?.[0] ? plus(place.chain[0], 22, -6) : lost.adrift)
                        }
                        stroke={CORAL}
                        strokeWidth="2.5"
                        strokeDasharray="4 5"
                        strokeLinecap="round"
                        className={`transition-opacity duration-300 ${CALM}`}
                        // A copy leaves the original exactly where it was, pointer and all.
                        style={{ opacity: rescued ? (rescue.kind === "copy" ? 0.35 : 0) : 0.7 }}
                    />

                    {/* The edge the rescue creates, drawn in once the commit lands. */}
                    <path
                        d={
                            rescue.kind === "extend" || rescue.kind === "copy"
                                ? `M${tip.x} ${LINE_Y} H${head.after.x}`
                                : curve(lost.parent, place.chain?.[0] ?? lost.slot)
                        }
                        pathLength={1}
                        stroke={rescuedTone.stroke}
                        strokeWidth="4"
                        strokeLinecap="round"
                        strokeDasharray="1 1"
                        className={`transition-[stroke-dashoffset] delay-300 duration-500 ease-out ${CALM}`}
                        style={{ strokeDashoffset: rescued ? 0 : 1 }}
                    />

                    {nodes.map((node, i) => {
                        const isOldTip = splitLast && i === nodes.length - 1;
                        return (
                            <g key={node.x} style={translate(node)}>
                                <g {...fade(!(isOldTip && rescued))}>
                                    <Solid tone={lineTone.stroke} />
                                </g>
                                {isOldTip && (
                                    <g {...fade(rescued, "landed")}>
                                        <Ghost stroke={DIM} />
                                    </g>
                                )}
                            </g>
                        );
                    })}

                    {/* HEAD: the lime dashed ring, as in the hero demo. */}
                    <g
                        className={`transition-transform delay-200 duration-500 ${SNAP} ${CALM}`}
                        style={translate(rescued ? head.after : head.before)}>
                        <circle r="17" stroke={LIME} strokeWidth="2.5" strokeDasharray="4 4" />
                    </g>

                    {/* The branch the scenario is on, which every rescue but `git branch` moves. */}
                    <g
                        className={`transition-transform delay-200 duration-500 ${SNAP} ${CALM}`}
                        style={translate(rescued ? pill.after : pill.before)}>
                        <Pill label={graph.branch} tone={graph.tone} />
                    </g>

                    {rescue.kind === "branch" && place.chain && place.drift && place.newPill && (
                        <>
                            {/* The new branch label `git branch` adds. */}
                            <g style={translate(place.newPill)}>
                                <g {...fade(rescued, "landed")}>
                                    <Pill label={rescue.name} tone={rescue.tone} />
                                </g>
                            </g>
                            {/* The lost commits, adrift until the new branch holds them. */}
                            <g
                                data-testid="rescue-commit"
                                data-state={state}
                                className={`transition-transform duration-700 ${SNAP} ${CALM}`}
                                style={translate(rescued ? { x: 0, y: 0 } : place.drift)}>
                                {place.chain.slice(1).map((node, i) => {
                                    const from = place.chain?.[i] ?? node;
                                    return (
                                        <g key={`edge-${node.x}`}>
                                            <path
                                                d={`M${from.x} ${from.y} H${node.x}`}
                                                stroke={CORAL}
                                                strokeWidth="2.5"
                                                strokeDasharray="4 5"
                                                {...fade(!rescued)}
                                            />
                                            <path
                                                d={`M${from.x} ${from.y} H${node.x}`}
                                                stroke={rescuedTone.stroke}
                                                strokeWidth="4"
                                                {...fade(rescued, "landed")}
                                            />
                                        </g>
                                    );
                                })}
                                {place.chain.map((node, i) => {
                                    const last = i === (place.chain?.length ?? 0) - 1;
                                    return (
                                        <g key={node.x} style={translate(node)}>
                                            <g
                                                className={`transition-opacity duration-300 ${CALM} ${
                                                    state === "lost" && last
                                                        ? "animate-pulse motion-reduce:animate-none"
                                                        : ""
                                                }`}
                                                style={{ opacity: rescued ? 0 : ghostOpacity }}>
                                                <Ghost mark={last && !showHash} />
                                            </g>
                                            <g {...fade(rescued, "landed")}>
                                                <Solid tone={rescuedTone.stroke} />
                                            </g>
                                            {last && showHash && (
                                                <HashLabel
                                                    hash={lostHash}
                                                    color={rescued ? "var(--color-gm-ink-soft)" : CORAL}
                                                />
                                            )}
                                        </g>
                                    );
                                })}
                            </g>
                        </>
                    )}

                    {rescue.kind === "copy" && place.copy && (
                        <>
                            {/* The original: cherry-pick copies it, so it never moves, it only dims. */}
                            <g data-testid="rescue-commit" data-state={state} style={translate(lost.adrift)}>
                                <g
                                    className={`transition-opacity duration-300 ${CALM} ${
                                        state === "lost" ? "animate-pulse motion-reduce:animate-none" : ""
                                    }`}
                                    style={{ opacity: rescued ? 0.45 : ghostOpacity }}>
                                    <Ghost mark={!showHash} />
                                    {showHash && <HashLabel hash={lostHash} color={CORAL} />}
                                </g>
                            </g>
                            {/* The copy: a new commit with a new hash, landing on the tip. */}
                            <g
                                data-testid="rescue-copy"
                                className={`transition-transform duration-700 ${SNAP} ${CALM}`}
                                style={translate(rescued ? place.copy : lost.adrift)}>
                                <g {...fade(rescued)}>
                                    <Solid tone={rescuedTone.stroke} />
                                    <HashLabel hash={rescue.copy} color="var(--color-gm-ink-soft)" />
                                </g>
                            </g>
                        </>
                    )}

                    {(rescue.kind === "extend" || rescue.kind === "move") && (
                        // The commit itself: a ghost while lost, a real node once rescued.
                        <g
                            data-testid="rescue-commit"
                            data-state={state}
                            className={`transition-transform duration-700 ${SNAP} ${CALM}`}
                            style={translate(rescued ? lost.slot : lost.adrift)}>
                            <g
                                className={`transition-opacity duration-300 ${CALM} ${
                                    state === "lost" ? "animate-pulse motion-reduce:animate-none" : ""
                                }`}
                                style={{ opacity: rescued ? 0 : ghostOpacity }}>
                                <Ghost mark={!showHash} />
                            </g>
                            <g {...fade(rescued, "landed")}>
                                <Solid tone={rescuedTone.stroke} />
                            </g>
                            {showHash && (
                                <HashLabel hash={lostHash} color={rescued ? "var(--color-gm-ink-soft)" : CORAL} />
                            )}
                        </g>
                    )}
                </g>
            </svg>
            <p className="sr-only">{description}</p>
        </div>
    );
}
