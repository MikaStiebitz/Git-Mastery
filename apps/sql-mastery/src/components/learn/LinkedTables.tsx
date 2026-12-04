"use client";

import type { ReactNode } from "react";

/**
 * Two small tables side by side with lines between their rows: the foreign key demo and the join
 * lab. Header and row heights are fixed in rem, so the lines are drawn from the row positions alone
 * (an SVG in the gap whose units are rem), with nothing measured at runtime. The picture is pinned
 * left to right, like every diagram on these pages.
 */

/** Header row and body row heights, in rem. The SVG between the tables uses the same numbers. */
const HEAD_REM = 2.75;
const ROW_REM = 2.25;
const UNITS_PER_REM = 10;

export type RowTone = "mint" | "coral" | "amber" | "cobalt" | "dim" | null;
export type LineTone = "mint" | "cobalt" | "amber" | "quiet";

export interface LinkedColumn {
    name: string;
    type: string;
    numeric?: boolean;
}

export interface LinkedRow {
    key: string;
    cells: (string | null)[];
    tone?: RowTone;
    /** The gutter mark: an icon or a short sign. Colour is never the only signal. */
    mark?: ReactNode;
    /** Read out with the row, for what the mark says. */
    note?: string;
}

export interface LinkedSide {
    name: string;
    columns: LinkedColumn[];
    rows: LinkedRow[];
    /** Rows become a radio group: one of them is picked. */
    select?: {
        label: string;
        value: string | null;
        onChange: (key: string) => void;
        rowLabel: (row: LinkedRow) => string;
    };
}

export interface LinkedLine {
    from: number;
    to: number;
    tone: LineTone;
    strong?: boolean;
}

const TONE_CLASS: Record<Exclude<RowTone, null>, string> = {
    mint: "mark-mint",
    coral: "mark-coral",
    amber: "mark-amber",
    cobalt: "mark-cobalt",
    dim: "opacity-45 [&_.cell]:line-through [&_.cell]:decoration-gm-ink-dim",
};

const LINE_COLOR: Record<LineTone, string> = {
    mint: "var(--color-gm-lime)",
    cobalt: "var(--color-gm-grape-hi)",
    amber: "var(--color-gm-cyan)",
    quiet: "color-mix(in oklab, var(--color-gm-grape-hi) 40%, var(--color-gm-void))",
};

const rowY = (index: number) => (HEAD_REM + (index + 0.5) * ROW_REM) * UNITS_PER_REM;

function Table({ side, edge, linked }: { side: LinkedSide; edge: "end" | "start"; linked: Set<number> }) {
    const columns = `var(--gutter-w) repeat(${side.columns.length}, auto)`;
    const rowClass =
        "relative col-span-full grid grid-cols-subgrid items-center border-b border-gm-rule last:border-b-0 box-border";

    const cells = (row: LinkedRow) =>
        row.cells.map((cell, index) => (
            <span
                key={index}
                className={`cell px-1.5 whitespace-nowrap sm:px-2.5 ${side.columns[index]?.numeric ? "text-end tabular-nums" : ""} ${cell === null ? "text-gm-coral italic" : ""}`}>
                {cell ?? "NULL"}
            </span>
        ));

    const dot = (index: number) =>
        linked.has(index) ? (
            <span
                className={`bg-gm-grape-hi absolute top-1/2 h-2 w-2 -translate-y-1/2 rounded-full ${edge === "end" ? "-right-[5px]" : "-left-[5px]"}`}
                aria-hidden="true"
            />
        ) : null;

    const gutter = (row: LinkedRow, input?: ReactNode) => (
        <span className="bg-gm-gutter border-gm-line text-gm-ink-dim flex h-full items-center justify-center border-e text-xs">
            {input}
            {row.mark}
            {row.note && <span className="sr-only">{row.note}</span>}
        </span>
    );

    return (
        <div className="border-gm-line bg-gm-night rounded-lg border-2 [font-family:var(--font-code)] text-xs [--gutter-w:1.375rem] sm:text-[0.8125rem] sm:[--gutter-w:1.75rem]">
            <div className="grid" style={{ gridTemplateColumns: columns }}>
                <div
                    className="bg-gm-deep border-gm-line col-span-full box-border grid grid-cols-subgrid items-center rounded-t-[6px] border-b-2"
                    style={{ height: `${HEAD_REM}rem` }}
                    aria-hidden="true">
                    <span className="border-gm-line h-full border-e" />
                    {side.columns.map(column => (
                        <span
                            key={column.name}
                            className={`px-1.5 leading-tight sm:px-2.5 ${column.numeric ? "text-end" : ""}`}>
                            <span className="text-gm-cyan block font-semibold">{column.name}</span>
                            <span className="type-tag hidden sm:block">{column.type}</span>
                        </span>
                    ))}
                </div>
                {side.select ? (
                    <div
                        role="radiogroup"
                        aria-label={side.select.label}
                        className="col-span-full grid grid-cols-subgrid">
                        {side.rows.map((row, index) => (
                            <label
                                key={row.key}
                                className={`${rowClass} hover:bg-gm-deep/60 has-[:focus-visible]:outline-gm-cyan cursor-pointer has-[:focus-visible]:z-10 has-[:focus-visible]:outline-3 has-[:focus-visible]:-outline-offset-3 ${row.tone ? TONE_CLASS[row.tone] : ""}`}
                                style={{ height: `${ROW_REM}rem` }}>
                                {gutter(
                                    row,
                                    <input
                                        type="radio"
                                        name={side.select!.label}
                                        className="sr-only"
                                        checked={side.select!.value === row.key}
                                        onChange={() => side.select!.onChange(row.key)}
                                        aria-label={side.select!.rowLabel(row)}
                                    />,
                                )}
                                {cells(row)}
                                {dot(index)}
                            </label>
                        ))}
                    </div>
                ) : (
                    side.rows.map((row, index) => (
                        <div
                            key={row.key}
                            className={`${rowClass} ${row.tone ? TONE_CLASS[row.tone] : ""}`}
                            style={{ height: `${ROW_REM}rem` }}>
                            {gutter(row)}
                            {cells(row)}
                            {dot(index)}
                        </div>
                    ))
                )}
            </div>
        </div>
    );
}

export function LinkedTables({
    left,
    right,
    lines,
    stubs = [],
    label,
}: {
    left: LinkedSide;
    right: LinkedSide;
    lines: LinkedLine[];
    /** Short dashed lines into the gap for rows that have no partner. */
    stubs?: { side: "left" | "right"; row: number }[];
    /** Text alternative for the picture as a whole. */
    label: string;
}) {
    const tallest = Math.max(left.rows.length, right.rows.length);
    const height = HEAD_REM + tallest * ROW_REM;
    const leftLinked = new Set(lines.map(line => line.from));
    const rightLinked = new Set(lines.map(line => line.to));
    // Quiet lines first, so a strong line is never drawn over.
    const ordered = [...lines].sort((a, b) => Number(Boolean(a.strong)) - Number(Boolean(b.strong)));

    return (
        <div className="scroll-frame gm-scroll -mx-1 px-1 pb-1" dir="ltr">
            <div className="grid w-full min-w-min grid-cols-[auto_minmax(1.75rem,7rem)_auto] items-start justify-center sm:grid-cols-[auto_minmax(2.75rem,7rem)_auto]">
                <p className="text-gm-cyan mb-1.5 ps-1 [font-family:var(--font-code)] text-xs font-semibold">
                    {left.name}
                </p>
                <span />
                <p className="text-gm-cyan mb-1.5 ps-1 [font-family:var(--font-code)] text-xs font-semibold">
                    {right.name}
                </p>

                <Table side={left} edge="end" linked={leftLinked} />
                <svg
                    className="mt-[2px] w-full overflow-visible"
                    style={{ height: `${height}rem` }}
                    viewBox={`0 0 100 ${height * UNITS_PER_REM}`}
                    preserveAspectRatio="none"
                    role="img"
                    aria-label={label}>
                    {ordered.map(line => {
                        const y1 = rowY(line.from);
                        const y2 = rowY(line.to);
                        return (
                            <path
                                key={`${line.from}-${line.to}`}
                                d={`M0,${y1} C50,${y1} 50,${y2} 100,${y2}`}
                                fill="none"
                                vectorEffect="non-scaling-stroke"
                                className="diagram-ease"
                                style={{ stroke: LINE_COLOR[line.tone] }}
                                strokeWidth={line.strong ? 3 : 1.75}
                            />
                        );
                    })}
                    {stubs.map(stub => {
                        const y = rowY(stub.row);
                        return (
                            <path
                                key={`${stub.side}-${stub.row}`}
                                d={stub.side === "left" ? `M0,${y} H45` : `M100,${y} H55`}
                                fill="none"
                                vectorEffect="non-scaling-stroke"
                                strokeDasharray="4 4"
                                style={{ stroke: "var(--color-gm-coral)" }}
                                strokeWidth={2}
                            />
                        );
                    })}
                </svg>
                <Table side={right} edge="start" linked={rightLinked} />
            </div>
        </div>
    );
}
