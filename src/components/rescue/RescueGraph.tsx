"use client";

import { ArrowDown, ArrowRight } from "lucide-react";
import { useLanguage } from "~/contexts/LanguageContext";
import type { GraphChange, GraphCommit, GraphRef, GraphSnapshot } from "~/lib/rescue/types";

/**
 * Before and after, as two small commit graphs in the game's own vocabulary: the same nodes,
 * lane colours, branch pills and lime HEAD ring as the hero demo and the level visualiser.
 * Both snapshots share one coordinate system, so a commit that stays put stays put and the eye
 * only has to find what moved.
 */

const COL = 58;
const LANE_H = 58;
const NODE_R = 13;
const PAD_X = 28;
const PILL_H = 19;
const PILL_GAP = 5;
const PILL_CHAR = 6.4;
const HEAD_RING = 19;

const LANE_STROKE = ["var(--color-gm-grape-hi)", "var(--color-gm-cyan)", "var(--color-gm-coral)"] as const;

interface PlacedPill {
    key: string;
    label: string;
    kind: "branch-main" | "branch" | "remote-main" | "remote" | "tag" | "head";
    width: number;
}

function isMainName(name: string) {
    const short = name.split("/").pop();
    return short === "main" || short === "master";
}

function pillWidth(label: string) {
    return Math.round(label.length * PILL_CHAR + 16);
}

/** Where a row of pills starts: centred under its commit, but never cut off by the left edge. */
const PILL_EDGE = 2;
function pillRowStart(cx: number, rowWidth: number) {
    return Math.max(PILL_EDGE, cx - rowWidth / 2);
}

interface Layout {
    width: number;
    top: number;
    height: number;
    laneY: (lane: number) => number;
    x: (col: number) => number;
}

export function computeLayout(change: GraphChange): Layout {
    const all = [...change.before.commits, ...change.after.commits];
    const maxCol = Math.max(0, ...all.map(c => c.col));
    const maxLane = Math.max(0, ...all.map(c => c.lane));
    const laneY = (lane: number) => (maxLane - lane) * LANE_H;
    const x = (col: number) => PAD_X + col * COL;

    // Pills stack outward from the node: up for branch lanes, down for the main line.
    const extent = (snapshot: GraphSnapshot) => {
        let min = laneY(maxLane) - HEAD_RING - 4;
        let max = laneY(0) + HEAD_RING + 4;
        for (const commit of snapshot.commits) {
            const count = pillsAt(snapshot, commit.id).length;
            if (count === 0) continue;
            const reach = NODE_R + 8 + count * (PILL_H + PILL_GAP);
            if (commit.lane === 0) max = Math.max(max, laneY(0) + reach);
            else min = Math.min(min, laneY(commit.lane) - reach);
        }
        return { min, max };
    };
    const a = extent(change.before);
    const b = extent(change.after);
    const top = Math.min(a.min, b.min) - 4;
    const bottom = Math.max(a.max, b.max) + 4;

    // The widest pill row can poke past the last column.
    const widest = Math.max(
        0,
        ...[change.before, change.after].flatMap(s => placeRows(s, x).map(row => row.start + row.width)),
    );
    const width = Math.max(x(maxCol) + PAD_X, widest + PILL_EDGE);

    return { width, top, height: bottom - top, laneY, x };
}

/**
 * The pills that sit on a commit, closest first. An attached HEAD shares its branch's row as a
 * lime "HEAD" chip followed by the branch, which is how `git log --decorate` prints it:
 * `HEAD -> main`.
 */
function pillsAt(snapshot: GraphSnapshot, commitId: string): { pills: PlacedPill[]; width: number }[] {
    const refs = snapshot.refs.filter(ref => ref.at === commitId);
    const order = (ref: GraphRef) => (ref.kind === "remote" ? 1 : ref.kind === "tag" ? 2 : 0);
    refs.sort((a, b) => order(a) - order(b));

    const rows: { pills: PlacedPill[]; width: number }[] = [];
    const detachedHere = snapshot.head === commitId;
    if (detachedHere) {
        const w = pillWidth("HEAD");
        rows.push({ pills: [{ key: "HEAD", label: "HEAD", kind: "head", width: w }], width: w });
    }
    for (const ref of refs) {
        const kind: PlacedPill["kind"] =
            ref.kind === "tag"
                ? "tag"
                : ref.kind === "remote"
                  ? isMainName(ref.name)
                      ? "remote-main"
                      : "remote"
                  : isMainName(ref.name)
                    ? "branch-main"
                    : "branch";
        const pill: PlacedPill = { key: ref.name, label: ref.name, kind, width: pillWidth(ref.name) };
        if (snapshot.head === ref.name) {
            const head: PlacedPill = { key: "HEAD", label: "HEAD", kind: "head", width: pillWidth("HEAD") };
            rows.push({ pills: [head, pill], width: head.width + 3 + pill.width });
        } else {
            rows.push({ pills: [pill], width: pill.width });
        }
    }
    return rows;
}

export interface PlacedRow {
    commit: string;
    /** 0 is the row closest to the commit. */
    level: number;
    start: number;
    width: number;
    pills: PlacedPill[];
}

const ROW_GAP = 10;

/**
 * Where every pill row of a snapshot goes. Each row is centred under its commit, but an attached
 * HEAD row is wider than a column, so rows on neighbouring commits of one lane can meet. When they
 * do, both give way by half the overlap (the earlier one only as far as its own left neighbour
 * allows), so each row still sits under its own commit.
 */
export function placeRows(snapshot: GraphSnapshot, x: (col: number) => number): PlacedRow[] {
    const placed: PlacedRow[] = [];
    const last = new Map<string, { row: PlacedRow; floor: number }>();
    const commits = [...snapshot.commits].sort((a, b) => a.lane - b.lane || a.col - b.col);
    for (const commit of commits) {
        pillsAt(snapshot, commit.id).forEach((pills, level) => {
            const row: PlacedRow = {
                commit: commit.id,
                level,
                start: pillRowStart(x(commit.col), pills.width),
                width: pills.width,
                pills: pills.pills,
            };
            const track = `${commit.lane}:${level}`;
            const previous = last.get(track);
            if (previous) {
                const overlap = previous.row.start + previous.row.width + ROW_GAP - row.start;
                if (overlap > 0) {
                    const back = Math.max(0, Math.min(overlap / 2, previous.row.start - previous.floor));
                    previous.row.start -= back;
                    row.start += overlap - back;
                }
            }
            last.set(track, { row, floor: previous ? previous.row.start + previous.row.width + ROW_GAP : PILL_EDGE });
            placed.push(row);
        });
    }
    return placed;
}

function resolveHead(snapshot: GraphSnapshot): string | undefined {
    const branch = snapshot.refs.find(ref => ref.name === snapshot.head && ref.kind !== "remote" && ref.kind !== "tag");
    if (branch) return branch.at;
    return snapshot.commits.some(c => c.id === snapshot.head) ? snapshot.head : undefined;
}

const PILL_STYLE: Record<PlacedPill["kind"], { fill: string; stroke: string; ink: string; rx: number }> = {
    "branch-main": {
        fill: "var(--color-gm-grape)",
        stroke: "var(--color-gm-grape)",
        ink: "var(--color-gm-ink)",
        rx: 9.5,
    },
    branch: { fill: "var(--color-gm-cyan)", stroke: "var(--color-gm-cyan)", ink: "var(--color-gm-void)", rx: 9.5 },
    "remote-main": {
        fill: "var(--color-gm-void)",
        stroke: "var(--color-gm-grape-hi)",
        ink: "var(--color-gm-ink-soft)",
        rx: 9.5,
    },
    remote: { fill: "var(--color-gm-void)", stroke: "var(--color-gm-cyan)", ink: "var(--color-gm-ink-soft)", rx: 9.5 },
    tag: { fill: "var(--color-gm-ink)", stroke: "var(--color-gm-ink)", ink: "var(--color-gm-void)", rx: 3 },
    head: { fill: "var(--color-gm-lime)", stroke: "var(--color-gm-lime)", ink: "var(--color-gm-void)", rx: 9.5 },
};

function Snapshot({ snapshot, layout, label }: { snapshot: GraphSnapshot; layout: Layout; label: string }) {
    const byId = new Map(snapshot.commits.map(c => [c.id, c]));
    const pos = (c: GraphCommit) => ({ x: layout.x(c.col), y: layout.laneY(c.lane) });
    const headAt = resolveHead(snapshot);
    const headCommit = headAt ? byId.get(headAt) : undefined;

    const edges = snapshot.commits.flatMap(child =>
        (child.parents ?? []).flatMap(parentId => {
            const parent = byId.get(parentId);
            if (!parent) return [];
            const a = pos(parent);
            const b = pos(child);
            const d =
                a.y === b.y
                    ? `M${a.x} ${a.y} H${b.x}`
                    : `M${a.x} ${a.y} C${a.x + COL * 0.55} ${a.y} ${b.x - COL * 0.55} ${b.y} ${b.x} ${b.y}`;
            const ghost = child.state === "gone";
            // A merge edge takes the colour of the line it comes from, like the level graph.
            const from = parent.lane !== child.lane && child.parents && child.parents.length > 1 ? parent : child;
            const stroke = ghost ? "var(--color-gm-ink-dim)" : LANE_STROKE[from.tint ?? from.lane];
            return [{ key: `${parentId}-${child.id}`, d, ghost, stroke }];
        }),
    );

    return (
        <svg
            role="img"
            aria-label={label}
            viewBox={`0 ${layout.top} ${layout.width} ${layout.height}`}
            className="block h-auto w-full max-w-[26rem]"
            fill="none">
            {edges.map(edge => (
                <path
                    key={edge.key}
                    d={edge.d}
                    stroke={edge.stroke}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    strokeDasharray={edge.ghost ? "5 6" : undefined}
                    opacity={edge.ghost ? 0.55 : 1}
                />
            ))}

            {headCommit ? (
                <circle
                    cx={pos(headCommit).x}
                    cy={pos(headCommit).y}
                    r={HEAD_RING}
                    stroke="var(--color-gm-lime)"
                    strokeWidth="2.5"
                    strokeDasharray="4 4"
                />
            ) : null}

            {snapshot.commits.map(commit => {
                const p = pos(commit);
                const ghost = commit.state === "gone";
                const fresh = commit.state === "new";
                const stroke = fresh
                    ? "var(--color-gm-lime)"
                    : ghost
                      ? "var(--color-gm-ink-dim)"
                      : LANE_STROKE[commit.tint ?? commit.lane];
                return (
                    <g key={commit.id}>
                        {/* Opaque backing: a ghost is dimmed, but the line behind it must not show through. */}
                        <circle cx={p.x} cy={p.y} r={NODE_R + 1.75} fill="var(--color-gm-night)" />
                        <g opacity={ghost ? 0.55 : 1}>
                            <circle
                                cx={p.x}
                                cy={p.y}
                                r={NODE_R}
                                fill="var(--color-gm-night)"
                                stroke={stroke}
                                strokeWidth="3.5"
                                strokeDasharray={ghost ? "4 4" : undefined}
                            />
                            <text
                                x={p.x}
                                y={p.y + 4}
                                textAnchor="middle"
                                fontSize="11.5"
                                fontWeight="700"
                                fill={fresh ? "var(--color-gm-lime)" : "var(--color-gm-ink)"}
                                style={{ fontFamily: "var(--font-code)" }}>
                                {commit.id}
                            </text>
                        </g>
                    </g>
                );
            })}

            {placeRows(snapshot, layout.x).map(row => {
                const commit = byId.get(row.commit)!;
                const p = pos(commit);
                const step = row.level * (PILL_H + PILL_GAP);
                const cy =
                    commit.lane === 0 ? p.y + NODE_R + 8 + PILL_H / 2 + step : p.y - NODE_R - 8 - PILL_H / 2 - step;
                let cursor = row.start;
                return row.pills.map(pill => {
                    const style = PILL_STYLE[pill.kind];
                    const left = cursor;
                    cursor += pill.width + 3;
                    return (
                        <g key={`${row.commit}-${row.level}-${pill.key}`}>
                            <rect
                                x={left}
                                y={cy - PILL_H / 2}
                                width={pill.width}
                                height={PILL_H}
                                rx={style.rx}
                                fill={style.fill}
                                stroke={style.stroke}
                                strokeWidth="1.5"
                            />
                            <text
                                x={left + pill.width / 2}
                                y={cy + 3.8}
                                textAnchor="middle"
                                fontSize="10.5"
                                fontWeight="700"
                                fill={style.ink}
                                style={{ fontFamily: "var(--font-code)" }}>
                                {pill.label}
                            </text>
                        </g>
                    );
                });
            })}
        </svg>
    );
}

/** A plain-language reading of a snapshot, for screen readers: refs, HEAD, new and lost commits. */
export function describeSnapshot(snapshot: GraphSnapshot, t: (key: string) => string): string {
    const parts: string[] = [];
    for (const ref of snapshot.refs) {
        parts.push(t("rescue.graph.points").replace("{ref}", ref.name).replace("{commit}", ref.at));
    }
    const attached = snapshot.refs.some(ref => ref.name === snapshot.head);
    parts.push(
        attached
            ? t("rescue.graph.headOn").replace("{branch}", snapshot.head)
            : t("rescue.graph.detached").replace("{commit}", snapshot.head),
    );
    const fresh = snapshot.commits.filter(c => c.state === "new").map(c => c.id);
    if (fresh.length) parts.push(t("rescue.graph.new").replace("{commits}", fresh.join(", ")));
    const gone = snapshot.commits.filter(c => c.state === "gone").map(c => c.id);
    if (gone.length) parts.push(t("rescue.graph.gone").replace("{commits}", gone.join(", ")));
    return parts.join(" ");
}

export function RescueGraph({ change, command }: { change: GraphChange; command?: string }) {
    const { t } = useLanguage();
    const layout = computeLayout(change);
    const before = `${t("rescue.graph.before")}: ${describeSnapshot(change.before, t)}`;
    const after = `${t("rescue.graph.after")}: ${describeSnapshot(change.after, t)}`;

    return (
        <figure className="gm-panel m-0 overflow-hidden">
            <figcaption className="border-gm-line bg-gm-deep text-gm-ink flex flex-col items-start gap-1 border-b-2 px-5 py-3 text-sm font-semibold sm:flex-row sm:items-center sm:justify-between sm:gap-3">
                {t("rescue.graph.title")}
                {command ? (
                    <code
                        dir="ltr"
                        className="text-gm-ink-soft max-w-full min-w-0 [font-family:var(--font-code)] text-xs font-normal [overflow-wrap:anywhere]">
                        {command}
                    </code>
                ) : null}
            </figcaption>
            <div className="grid items-center gap-2 px-4 py-5 sm:grid-cols-[1fr_auto_1fr] sm:gap-3 sm:px-5">
                <div className="flex min-w-0 flex-col items-center gap-2">
                    <span className="text-gm-ink-dim text-xs font-semibold">{t("rescue.graph.before")}</span>
                    <Snapshot snapshot={change.before} layout={layout} label={before} />
                </div>
                <div className="text-gm-ink-dim flex justify-center" aria-hidden="true">
                    <ArrowDown className="h-5 w-5 sm:hidden" />
                    <ArrowRight className="hidden h-5 w-5 sm:block rtl:rotate-180" />
                </div>
                <div className="flex min-w-0 flex-col items-center gap-2">
                    <span className="text-gm-lime text-xs font-semibold">{t("rescue.graph.after")}</span>
                    <Snapshot snapshot={change.after} layout={layout} label={after} />
                </div>
            </div>
        </figure>
    );
}
