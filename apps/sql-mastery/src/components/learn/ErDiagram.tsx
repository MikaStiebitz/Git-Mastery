"use client";

import { ArrowRight } from "lucide-react";
import { useState } from "react";

import { RichText } from "~/components/RichText";
import { useI18n } from "~/contexts/LanguageContext";
import {
    BYTE_SHOP_ENTITIES,
    drawRelationships,
    HEAD_HEIGHT,
    NARROW_LAYOUT,
    ROW_HEIGHT,
    WIDE_LAYOUT,
    type EntityName,
    type ErLayout,
    type Relationship,
} from "~/lib/learn/erLayout";
import type { Notation } from "~/lib/learn/progress";

import { EndMark } from "./EndMark";
import { NotationToggle, useNotation } from "./NotationToggle";
import { Figure } from "./primitives";

type RelId = Relationship["id"];

const COLOR = {
    line: "var(--color-gm-grape-hi)",
    active: "var(--color-gm-cyan)",
    quiet: "color-mix(in oklab, var(--color-gm-grape-hi) 45%, var(--color-gm-void))",
};

function Entity({ layout, name, highlight }: { layout: ErLayout; name: EntityName; highlight: Set<string> }) {
    const box = layout.boxes[name];
    const entity = BYTE_SHOP_ENTITIES[name];
    return (
        <g>
            <rect
                x={box.x}
                y={box.y}
                width={box.width}
                height={box.height}
                rx={8}
                style={{ fill: "var(--color-gm-night)", stroke: "var(--color-gm-line)" }}
                strokeWidth={2}
            />
            <path
                d={`M${box.x + 1},${box.y + HEAD_HEIGHT}V${box.y + 9}a8,8 0 0 1 8,-8H${box.x + box.width - 9}a8,8 0 0 1 8,8V${box.y + HEAD_HEIGHT}Z`}
                style={{ fill: "var(--color-gm-deep)" }}
            />
            <line
                x1={box.x}
                x2={box.x + box.width}
                y1={box.y + HEAD_HEIGHT}
                y2={box.y + HEAD_HEIGHT}
                style={{ stroke: "var(--color-gm-line)" }}
                strokeWidth={2}
            />
            <text
                x={box.x + 14}
                y={box.y + 25}
                style={{ fill: "var(--color-gm-cyan)", fontFamily: "var(--font-code)", fontWeight: 600, fontSize: 14 }}>
                {entity.name}
            </text>
            {entity.columns.map((column, index) => {
                const top = box.y + HEAD_HEIGHT + index * ROW_HEIGHT;
                const lit = highlight.has(`${name}.${column.name}`);
                return (
                    <g key={column.name}>
                        {lit && (
                            <rect
                                x={box.x + 1}
                                y={top + 1}
                                width={box.width - 2}
                                height={ROW_HEIGHT - 1}
                                style={{ fill: "color-mix(in oklab, var(--color-gm-cyan) 16%, transparent)" }}
                            />
                        )}
                        {index > 0 && (
                            <line
                                x1={box.x + 2}
                                x2={box.x + box.width - 2}
                                y1={top}
                                y2={top}
                                style={{ stroke: "var(--color-gm-rule)" }}
                            />
                        )}
                        <line
                            x1={box.x + 30}
                            x2={box.x + 30}
                            y1={top}
                            y2={top + ROW_HEIGHT}
                            style={{ stroke: "var(--color-gm-rule)" }}
                        />
                        {column.key && (
                            <text
                                x={box.x + 15}
                                y={top + 18}
                                textAnchor="middle"
                                style={{
                                    fill: column.key === "pk" ? "var(--color-gm-cyan)" : "var(--color-gm-grape-hi)",
                                    fontFamily: "var(--font-code)",
                                    fontWeight: 700,
                                    fontSize: 10,
                                }}>
                                {column.key.toUpperCase()}
                            </text>
                        )}
                        <text
                            x={box.x + 40}
                            y={top + 18}
                            style={{
                                fill: lit ? "var(--color-gm-ink)" : "var(--color-gm-ink-soft)",
                                fontFamily: "var(--font-code)",
                                fontSize: 13,
                                fontWeight: lit ? 600 : 400,
                            }}>
                            {column.name}
                        </text>
                        <text
                            x={box.x + box.width - 12}
                            y={top + 18}
                            textAnchor="end"
                            style={{ fill: "var(--color-gm-ink-dim)", fontFamily: "var(--font-code)", fontSize: 10.5 }}>
                            {column.type}
                        </text>
                    </g>
                );
            })}
        </g>
    );
}

function Diagram({
    layout,
    notation,
    selected,
    onSelect,
    interactive,
    className,
}: {
    layout: ErLayout;
    notation: Notation;
    selected: RelId | null;
    onSelect: (id: RelId) => void;
    interactive: boolean;
    className: string;
}) {
    const { t } = useI18n();
    const drawn = drawRelationships(layout);
    const highlight = new Set<string>();
    for (const { relationship } of drawn) {
        if (relationship.id !== selected) continue;
        highlight.add(`${relationship.one.entity}.${relationship.one.column}`);
        highlight.add(`${relationship.many.entity}.${relationship.many.column}`);
    }

    return (
        <div className={`relative ${className}`} dir="ltr">
            <svg
                viewBox={`0 0 ${layout.width} ${layout.height}`}
                className="block h-auto w-full"
                role="img"
                aria-hidden="true"
                focusable="false">
                {(Object.keys(layout.boxes) as EntityName[]).map(name => (
                    <Entity key={name} layout={layout} name={name} highlight={highlight} />
                ))}
                {drawn.map(({ relationship, one, many, path }) => {
                    const active = relationship.id === selected;
                    const stroke = active ? COLOR.active : selected ? COLOR.quiet : COLOR.line;
                    return (
                        <g key={relationship.id}>
                            <path
                                d={path}
                                fill="none"
                                className="diagram-ease"
                                style={{ stroke }}
                                strokeWidth={active ? 3 : 2}
                            />
                            <EndMark at={one} end={relationship.one.end} notation={notation} stroke={stroke} />
                            <EndMark at={many} end={relationship.many.end} notation={notation} stroke={stroke} />
                            {interactive && (
                                <path
                                    d={path}
                                    fill="none"
                                    stroke="transparent"
                                    strokeWidth={18}
                                    className="cursor-pointer"
                                    style={{ pointerEvents: "stroke" }}
                                    onClick={() => onSelect(relationship.id)}
                                />
                            )}
                        </g>
                    );
                })}
            </svg>
            {interactive &&
                drawn.map(({ relationship, mid }) => {
                    const active = relationship.id === selected;
                    return (
                        <button
                            key={relationship.id}
                            type="button"
                            aria-pressed={active}
                            aria-label={t(`learn.er.rel.${relationship.id}`)}
                            onClick={() => onSelect(relationship.id)}
                            style={{
                                left: `${(mid.x / layout.width) * 100}%`,
                                top: `${(mid.y / layout.height) * 100}%`,
                            }}
                            className={`focus-visible:outline-gm-cyan absolute flex h-7 -translate-x-1/2 -translate-y-1/2 cursor-pointer items-center rounded-full border-2 px-2 [font-family:var(--font-code)] text-xs font-bold whitespace-nowrap transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 ${
                                active
                                    ? "border-gm-cyan-edge bg-gm-cyan text-gm-void"
                                    : "border-gm-grape-hi bg-gm-void text-gm-ink hover:bg-gm-deep"
                            }`}>
                            1:n
                        </button>
                    );
                })}
        </div>
    );
}

/**
 * The Byte Shop as an ER diagram, from fixed layouts: side by side in a wide frame, stacked on a
 * phone. Interactive by default: the relationship chips (and the lines) select a relationship,
 * which lights up its key rows and is read out as a sentence. `compact` draws the picture only.
 */
export function ErDiagram({ compact = false }: { compact?: boolean }) {
    const { t } = useI18n();
    const notation = useNotation();
    const [selected, setSelected] = useState<RelId | null>(compact ? null : "customer-orders");
    const current = selected ? drawRelationships(WIDE_LAYOUT).find(d => d.relationship.id === selected) : undefined;

    const frame = (
        <div className="sheet overflow-hidden">
            <div className="sheet-head">
                <span className="sheet-tab">byte-shop.db</span>
                <span className="sheet-title" />
                {/* On a phone the words do not fit next to the tab: the marks stay, both of them. */}
                <span className="sheet-meta">
                    <span className="text-gm-cyan font-bold">PK</span>
                    <span className="max-sm:sr-only">{t("learn.er.pk")}</span>
                </span>
                <span className="sheet-meta">
                    <span className="text-gm-grape-hi font-bold">FK</span>
                    <span className="max-sm:sr-only">{t("learn.er.fk")}</span>
                </span>
            </div>
            <div className="bg-gm-void @container relative [background-image:radial-gradient(var(--color-gm-deep)_1px,transparent_1.2px)] [background-size:18px_18px] px-3 py-5 sm:px-5">
                <Diagram
                    layout={WIDE_LAYOUT}
                    notation={notation}
                    selected={selected}
                    onSelect={setSelected}
                    interactive={!compact}
                    className="mx-auto hidden max-w-[52rem] @min-[34rem]:block"
                />
                <Diagram
                    layout={NARROW_LAYOUT}
                    notation={notation}
                    selected={selected}
                    onSelect={setSelected}
                    interactive={!compact}
                    className="mx-auto max-w-[21rem] @min-[34rem]:hidden"
                />
            </div>
            {!compact && (
                <div
                    className="border-gm-line grid border-t-2 sm:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]"
                    aria-live="polite">
                    {current ? (
                        <>
                            <div className="bg-gm-gutter border-gm-line text-gm-ink-soft flex flex-wrap items-center gap-x-2 gap-y-1 border-b px-4 py-3 [font-family:var(--font-code)] text-xs sm:border-e sm:border-b-0">
                                <span className="text-gm-ink-dim">{t("learn.er.via")}</span>
                                <span className="text-gm-grape-hi">
                                    {current.relationship.many.entity}.{current.relationship.many.column}
                                </span>
                                <ArrowRight className="text-gm-ink-dim h-3 w-3" aria-hidden="true" />
                                <span className="text-gm-cyan">
                                    {current.relationship.one.entity}.{current.relationship.one.column}
                                </span>
                            </div>
                            <p className="text-gm-ink px-4 py-3 text-[0.9375rem] leading-relaxed">
                                <RichText text={t(`learn.er.sentence.${current.relationship.id}`)} />
                            </p>
                        </>
                    ) : (
                        <p className="text-gm-ink-dim px-4 py-3 text-sm sm:col-span-2">{t("learn.er.pick")}</p>
                    )}
                </div>
            )}
        </div>
    );

    if (compact) {
        return (
            <figure className="rounded-[10px] shadow-[12px_12px_0_var(--color-gm-grape)]">
                {frame}
                <figcaption className="sr-only">{t("learn.er.alt")}</figcaption>
            </figure>
        );
    }

    return (
        <Figure caption={t("learn.er.alt")}>
            <div className="mb-3 flex justify-end">
                <NotationToggle />
            </div>
            {frame}
        </Figure>
    );
}
