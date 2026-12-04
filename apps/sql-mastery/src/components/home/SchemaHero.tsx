"use client";

import { Database } from "lucide-react";
import { useEffect, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import {
    BYTE_SHOP_ENTITIES,
    drawRelationships,
    HERO_LAYOUT,
    HERO_NARROW_LAYOUT,
    type EntityName,
    type ErLayout,
    type Relationship,
} from "~/lib/learn/erLayout";

import { EndMark } from "../sheet/EndMark";
import { ErEntity } from "../sheet/ErEntity";

/**
 * The title screen's picture: the Byte Shop as an ER diagram, the database at first glance. Below
 * it, attract mode: a query types itself, and once it is complete the columns it reads light up in
 * the diagram (and, for a join, the line it follows), with the real row count. Every query here is
 * run against the Byte Shop data by a test. With reduced motion the first query is shown complete
 * and nothing moves.
 */

export interface HeroDemo {
    query: string;
    /** "table.column" names the query reads. */
    columns: string[];
    /** The relationship a join follows. */
    relationship?: Relationship["id"];
    /** How many rows the query returns on the data the learner sees. */
    rows: number;
}

export const HERO_DEMOS: readonly HeroDemo[] = [
    {
        query: "SELECT name, price\nFROM products\nWHERE price < 20;",
        columns: ["products.name", "products.price"],
        rows: 3,
    },
    {
        query: "SELECT DISTINCT category\nFROM products;",
        columns: ["products.category"],
        rows: 3,
    },
    {
        query: "SELECT name, quantity\nFROM orders JOIN products\n  ON products.id = product_id;",
        columns: ["products.name", "orders.quantity", "products.id", "orders.product_id"],
        relationship: "product-orders",
        rows: 14,
    },
];

const TYPE_MS = 45;
const HOLD_MS = 3800;

const LINE = "var(--color-gm-grape-hi)";
const LIT = "var(--color-gm-cyan)";

function Picture<E extends EntityName>({
    layout,
    demo,
    lit,
    className,
}: {
    layout: ErLayout<E>;
    demo: HeroDemo;
    lit: boolean;
    className: string;
}) {
    const highlight = new Set(lit ? demo.columns : []);
    const tables = new Set(lit ? demo.columns.map(column => column.split(".")[0]) : []);
    const boxes = Object.entries(layout.boxes) as [E, ErLayout<E>["boxes"][E]][];
    return (
        <div className={className} dir="ltr">
            <svg viewBox={`0 0 ${layout.width} ${layout.height}`} className="block h-auto w-full" focusable="false">
                {boxes.map(([name, box]) => (
                    <ErEntity
                        key={name}
                        box={box}
                        entity={BYTE_SHOP_ENTITIES[name]}
                        highlight={highlight}
                        active={tables.has(name)}
                    />
                ))}
                {drawRelationships(layout).map(({ relationship, one, many, path }) => {
                    const active = lit && relationship.id === demo.relationship;
                    const stroke = active ? LIT : LINE;
                    return (
                        <g key={relationship.id}>
                            <path
                                d={path}
                                fill="none"
                                className="diagram-ease"
                                style={{ stroke }}
                                strokeWidth={active ? 3 : 2}
                            />
                            <EndMark at={one} end={relationship.one.end} notation="crow" stroke={stroke} />
                            <EndMark at={many} end={relationship.many.end} notation="crow" stroke={stroke} />
                        </g>
                    );
                })}
            </svg>
        </div>
    );
}

export function SchemaHero() {
    const { t } = useI18n();
    const [demoIndex, setDemoIndex] = useState(0);
    // Characters typed so far; the full query on the server and for reduced motion.
    const [typed, setTyped] = useState(Number.POSITIVE_INFINITY);
    const demo = HERO_DEMOS[demoIndex]!;
    const done = typed >= demo.query.length;

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let timer: number;
        let index = 0;
        let position = 0;
        setTyped(0);
        const step = () => {
            const query = HERO_DEMOS[index]!.query;
            if (position < query.length) {
                position++;
                setTyped(position);
                timer = window.setTimeout(step, query[position - 1] === "\n" ? TYPE_MS * 4 : TYPE_MS);
                return;
            }
            timer = window.setTimeout(() => {
                index = (index + 1) % HERO_DEMOS.length;
                position = 0;
                setDemoIndex(index);
                setTyped(0);
                timer = window.setTimeout(step, 500);
            }, HOLD_MS);
        };
        timer = window.setTimeout(step, 700);
        return () => window.clearTimeout(timer);
    }, []);

    const shown = demo.query.slice(0, typed);

    return (
        <figure className="sheet overflow-hidden shadow-[10px_10px_0_0_var(--color-gm-cyan)] rtl:shadow-[-10px_10px_0_0_var(--color-gm-cyan)]">
            <div className="sheet-head">
                <span className="sheet-tab">
                    <Database className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("home.demoPath")}
                </span>
                <span className="sheet-title" />
                <span className="sheet-meta">{t("home.schema.tables", { count: 3 })}</span>
            </div>
            <div
                className="bg-gm-void @container [background-image:radial-gradient(var(--color-gm-deep)_1px,transparent_1.2px)] [background-size:18px_18px] px-3 py-4 sm:px-4"
                aria-hidden="true">
                <Picture layout={HERO_LAYOUT} demo={demo} lit={done} className="mx-auto hidden @min-[24rem]:block" />
                <Picture
                    layout={HERO_NARROW_LAYOUT}
                    demo={demo}
                    lit={done}
                    className="mx-auto max-w-[21rem] @min-[24rem]:hidden"
                />
            </div>
            {/* Attract mode, in the console's input colours. */}
            <div
                className="border-gm-line bg-gm-gutter min-h-[7.25rem] border-t-2 px-4 py-3 [font-family:var(--font-code)] text-[13px] leading-[1.7]"
                aria-hidden="true">
                {shown.split("\n").map((line, index, lines) => (
                    <div key={index} className="flex gap-2">
                        <span className="text-gm-lime shrink-0 font-bold">{index === 0 ? "sql>" : "...>"}</span>
                        <span className="text-gm-ink whitespace-pre-wrap">
                            {line}
                            {index === lines.length - 1 && !done && (
                                <span className="bg-gm-lime animate-caret ms-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em]" />
                            )}
                        </span>
                    </div>
                ))}
                {done && <p className="text-gm-lime">{t("console.rows", { count: demo.rows })}</p>}
            </div>
            <figcaption className="sr-only">{t("home.schema.label")}</figcaption>
        </figure>
    );
}
