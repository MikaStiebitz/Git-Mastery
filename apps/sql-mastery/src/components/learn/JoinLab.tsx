"use client";

import type { ResultSet } from "@mastery/sql-engine";
import { Check, ChevronLeft, ChevronRight, CircleSlash, Minus, RotateCcw, X } from "lucide-react";
import { useId, useState, type ReactNode } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { useEngineVersion } from "~/lib/engine";
import {
    fates,
    JOIN_KEYWORD,
    JOIN_TYPES,
    joinSql,
    links,
    pairOf,
    RESULT_COLUMNS,
    SLICE_CUSTOMERS,
    SLICE_ORDERS,
    SLICE_SEED,
    type JoinPair,
    type JoinType,
    type RowFate,
} from "~/lib/learn/joins";
import { useSqlRun } from "~/lib/learn/run";

import { LinkedTables, type LinkedLine, type LinkedRow, type RowTone } from "./LinkedTables";
import { Sql } from "./primitives";
import { VennIcon } from "./VennIcon";

const FATE_TONE: Record<RowFate, RowTone> = { matched: "mint", kept: "coral", dropped: "dim", every: "cobalt" };

const FATE_MARK: Record<RowFate, ReactNode> = {
    matched: <Check className="text-gm-lime h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />,
    kept: <CircleSlash className="text-gm-coral h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />,
    dropped: <Minus className="text-gm-ink-dim h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />,
    every: <X className="text-gm-grape-hi h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />,
};

/** Which result row is "active": the one under the pointer, or the one stepped to. */
function useActiveRow() {
    const [hovered, setHovered] = useState<number | null>(null);
    const [step, setStep] = useState<number | null>(null);
    return { active: hovered ?? step, hovered, setHovered, step, setStep };
}

function Switcher({ value, onChange }: { value: JoinType; onChange: (type: JoinType) => void }) {
    const { t } = useI18n();
    const name = useId();
    return (
        <fieldset>
            <legend className="text-gm-ink-dim mb-2 text-xs font-semibold">{t("learn.joins.type")}</legend>
            <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {JOIN_TYPES.map(type => {
                    const checked = type === value;
                    return (
                        <label
                            key={type}
                            className={`has-[:focus-visible]:outline-gm-cyan flex min-h-[4.25rem] cursor-pointer flex-col items-center justify-center gap-1.5 rounded-lg border-2 px-1.5 py-2 text-center transition-colors duration-150 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 ${
                                checked
                                    ? "border-gm-cyan bg-gm-cyan/10 text-gm-ink"
                                    : "border-gm-line bg-gm-void text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink"
                            }`}>
                            <input
                                type="radio"
                                name={name}
                                value={type}
                                checked={checked}
                                onChange={() => onChange(type)}
                                className="sr-only"
                            />
                            <VennIcon type={type} className="h-6 w-10" />
                            <span
                                className={`[font-family:var(--font-code)] text-[0.6875rem] leading-tight font-bold sm:text-xs ${checked ? "text-gm-cyan" : ""}`}>
                                {JOIN_KEYWORD[type]}
                            </span>
                        </label>
                    );
                })}
            </div>
        </fieldset>
    );
}

function ResultGrid({
    set,
    type,
    run,
    active,
    onHover,
}: {
    set: ResultSet;
    type: JoinType;
    run: number;
    active: number | null;
    onHover: (row: number | null) => void;
}) {
    const { t } = useI18n();
    // Rows arrive one after the other; on a long CROSS JOIN they come faster.
    const delay = type === "cross" ? 35 : 110;
    return (
        <div className="scroll-frame gm-scroll">
            <table className="sql-grid w-full min-w-max max-sm:text-xs" onMouseLeave={() => onHover(null)}>
                <thead>
                    <tr>
                        <th
                            scope="col"
                            className="bg-gm-deep border-gm-line w-6 border-e border-b-2 sm:w-7"
                            aria-hidden="true"
                        />
                        {RESULT_COLUMNS.map((column, index) => (
                            <th
                                key={column}
                                scope="col"
                                className={`bg-gm-deep border-gm-line border-b-2 px-2 py-2 text-start font-semibold whitespace-nowrap sm:px-3 ${index > 0 ? "border-gm-rule border-s" : ""} ${index === 2 ? "!border-gm-line border-s-2" : ""}`}>
                                <span className="text-gm-cyan">{column}</span>
                                <span className="type-tag hidden font-normal sm:block">
                                    {column.startsWith("c.") ? "customers" : "orders"}
                                </span>
                            </th>
                        ))}
                    </tr>
                </thead>
                <tbody>
                    {set.display.map((row, rowIndex) => {
                        const isActive = rowIndex === active;
                        return (
                            <tr
                                key={`${type}-${run}-${rowIndex}`}
                                onMouseEnter={() => onHover(rowIndex)}
                                className={`animate-row-in border-gm-rule ${isActive ? "mark-amber" : ""}`}
                                style={{ animationDelay: `${rowIndex * delay}ms` }}>
                                <td className="bg-gm-gutter border-gm-line text-gm-ink-dim border-e border-b border-b-[var(--color-gm-rule)] px-1.5 text-center text-[0.6875rem]">
                                    {rowIndex + 1}
                                </td>
                                {row.map((cell, column) => {
                                    const isNull = set.types[rowIndex]?.[column] === "null";
                                    return (
                                        <td
                                            key={column}
                                            className={`border-b border-b-[var(--color-gm-rule)] px-2 py-1.5 whitespace-nowrap sm:px-3 ${column > 0 ? "border-s border-s-[var(--color-gm-rule)]" : ""} ${column === 2 ? "!border-s-2 !border-s-[var(--color-gm-line)]" : ""} ${column === 0 || column >= 2 ? "text-end" : ""} ${isNull ? "null-cell" : "text-gm-ink"}`}>
                                            {isNull ? t("learn.null") : cell}
                                        </td>
                                    );
                                })}
                            </tr>
                        );
                    })}
                </tbody>
            </table>
        </div>
    );
}

/**
 * The join lab: pick a join type, see which source rows match (lines), which are kept with NULL
 * and which drop out, and the result SQLite really returns for the statement, built up row by row.
 * Stepping through the result (or pointing at a row) shows where each row comes from.
 */
export function JoinLab() {
    const { t } = useI18n();
    const version = useEngineVersion();
    const [type, setType] = useState<JoinType>("left");
    const [run, setRun] = useState(0);
    const { active, setHovered, step, setStep } = useActiveRow();
    const sql = joinSql(type);
    const result = useSqlRun(SLICE_SEED, sql);
    const set = result.status === "done" && result.outcome.ok ? result.outcome.results[0] : undefined;
    const rowCount = set?.rows.length ?? 0;

    const choose = (next: JoinType) => {
        setType(next);
        setStep(null);
        setHovered(null);
    };

    const pair: JoinPair | null = set && active !== null && set.rows[active] ? pairOf(set.rows[active]) : null;
    const rowFates = fates(type);
    const customerIndex = (id: number | null) => SLICE_CUSTOMERS.findIndex(c => c.id === id);
    const orderIndex = (id: number | null) => SLICE_ORDERS.findIndex(o => o.id === id);

    const customerRows: LinkedRow[] = SLICE_CUSTOMERS.map(c => {
        const fate = rowFates.customers.get(c.id)!;
        const lit = pair?.customerId === c.id;
        return {
            key: String(c.id),
            cells: [String(c.id), c.name],
            tone: lit ? "amber" : FATE_TONE[fate],
            mark: FATE_MARK[fate],
            note: t(`learn.joins.fate.${fate}`),
        };
    });
    const orderRows: LinkedRow[] = SLICE_ORDERS.map(o => {
        const fate = rowFates.orders.get(o.id)!;
        const lit = pair?.orderId === o.id;
        return {
            key: String(o.id),
            cells: [String(o.id), String(o.customerId)],
            tone: lit ? "amber" : FATE_TONE[fate],
            mark: FATE_MARK[fate],
            note: t(`learn.joins.fate.${fate}`),
        };
    });

    const lines: LinkedLine[] = links(type).map(link => {
        const lit = pair?.customerId === link.customerId && pair?.orderId === link.orderId;
        return {
            from: customerIndex(link.customerId),
            to: orderIndex(link.orderId),
            tone: lit ? "amber" : type === "cross" ? "quiet" : "mint",
            strong: lit,
        };
    });
    const stubs = [
        ...SLICE_CUSTOMERS.flatMap((c, row) =>
            rowFates.customers.get(c.id) === "kept" ? [{ side: "left" as const, row }] : [],
        ),
        ...SLICE_ORDERS.flatMap((o, row) =>
            rowFates.orders.get(o.id) === "kept" ? [{ side: "right" as const, row }] : [],
        ),
    ];

    const fatesShown = new Set<RowFate>([...rowFates.customers.values(), ...rowFates.orders.values()]);

    const stepText = (() => {
        if (!set || active === null || !pair) return t("learn.joins.step.idle");
        const customer = SLICE_CUSTOMERS.find(c => c.id === pair.customerId)?.name ?? "";
        const values = { number: active + 1, customer, order: pair.orderId ?? "" };
        if (pair.customerId === null) return t("learn.joins.step.rightOnly", values);
        if (pair.orderId === null) return t("learn.joins.step.leftOnly", values);
        return t(type === "cross" ? "learn.joins.step.cross" : "learn.joins.step.both", values);
    })();

    const move = (by: number) => {
        if (rowCount === 0) return;
        const from = step ?? (by > 0 ? -1 : rowCount);
        setStep(Math.min(rowCount - 1, Math.max(0, from + by)));
    };

    const stepButton =
        "focus-visible:outline-gm-cyan border-gm-line bg-gm-night text-gm-ink hover:border-gm-grape-hi flex h-10 items-center gap-1.5 rounded-lg border-2 px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-45";

    return (
        <div className="sheet overflow-hidden">
            <div className="sheet-head">
                <span className="sheet-tab">join-lab</span>
                <span className="sheet-title" />
                <span className="sheet-meta">{version ? `SQLite ${version}` : "SQLite"}</span>
            </div>

            <div className="border-gm-line border-b-2 p-4 sm:p-5">
                <Switcher value={type} onChange={choose} />
                <p className="text-gm-ink-soft mt-4 max-w-[60ch] text-[0.9375rem] leading-relaxed" aria-live="polite">
                    <span className="text-gm-cyan me-2 [font-family:var(--font-code)] text-sm font-bold">
                        {JOIN_KEYWORD[type]}
                    </span>
                    {t(`learn.joins.about.${type}`)}
                </p>
            </div>

            <div className="border-gm-line border-b-2 px-2 py-5 sm:px-5">
                <LinkedTables
                    left={{
                        name: "customers AS c",
                        columns: [
                            { name: "id", type: "INTEGER", numeric: true },
                            { name: "name", type: "TEXT" },
                        ],
                        rows: customerRows,
                    }}
                    right={{
                        name: "orders AS o",
                        columns: [
                            { name: "id", type: "INTEGER", numeric: true },
                            { name: "customer_id", type: "INTEGER", numeric: true },
                        ],
                        rows: orderRows,
                    }}
                    lines={lines}
                    stubs={stubs}
                    label={t(`learn.joins.result.${type}`)}
                />
                <ul className="mt-4 flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs font-semibold">
                    {(["matched", "kept", "dropped", "every"] as const)
                        .filter(fate => fatesShown.has(fate))
                        .map(fate => (
                            <li key={fate} className="text-gm-ink-soft flex items-center gap-1.5">
                                <span
                                    className={`flex h-5 w-5 items-center justify-center rounded-[4px] ${
                                        fate === "dropped"
                                            ? "bg-gm-deep"
                                            : `${{ matched: "mark-mint", kept: "mark-coral", every: "mark-cobalt" }[fate]}`
                                    }`}>
                                    {FATE_MARK[fate]}
                                </span>
                                {t(`learn.joins.fate.${fate}`)}
                            </li>
                        ))}
                </ul>
            </div>

            <div className="bg-gm-void border-gm-line border-b-2">
                <div className="text-gm-ink-dim flex items-center justify-between gap-3 px-4 pt-3 [font-family:var(--font-code)] text-xs">
                    <span className="text-gm-cyan font-semibold">query.sql</span>
                </div>
                <pre className="text-gm-ink gm-scroll overflow-x-auto px-4 pt-2 pb-4 [font-family:var(--font-code)] text-[0.8125rem] leading-relaxed">
                    <code>
                        <Sql code={sql} />
                    </code>
                </pre>
            </div>

            <div>
                <div className="bg-gm-deep border-gm-line flex flex-wrap items-center gap-x-4 gap-y-1 border-b-2 px-4 py-2 [font-family:var(--font-code)] text-xs">
                    <span className="text-gm-cyan font-semibold">result</span>
                    <span className="text-gm-ink-dim">
                        {set ? (rowCount === 1 ? t("learn.row") : t("learn.rows", { count: rowCount })) : ""}
                    </span>
                    {set && (
                        <span className="text-gm-lime ms-auto flex items-center gap-1.5">
                            <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                            {t("learn.realOutput")}
                        </span>
                    )}
                </div>

                {set ? (
                    <ResultGrid set={set} type={type} run={run} active={active} onHover={setHovered} />
                ) : (
                    <p className="text-gm-ink-dim px-4 py-6 text-sm" role="status">
                        {result.status === "failed" || (result.status === "done" && !result.outcome.ok)
                            ? t("learn.joins.failed")
                            : t("learn.running")}
                    </p>
                )}

                <div className="bg-gm-gutter border-gm-line border-t-2 px-4 py-3">
                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            className={stepButton}
                            onClick={() => move(-1)}
                            disabled={!set || step === 0}>
                            <ChevronLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                            <span className="sr-only sm:not-sr-only">{t("learn.joins.step.previous")}</span>
                        </button>
                        <button
                            type="button"
                            className={stepButton}
                            onClick={() => move(1)}
                            disabled={!set || step === rowCount - 1}>
                            <span className="sr-only sm:not-sr-only">{t("learn.joins.step.next")}</span>
                            <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                        </button>
                        <span className="text-gm-ink-dim min-w-[7rem] [font-family:var(--font-code)] text-xs">
                            {set && step !== null
                                ? t("learn.joins.step.position", { number: step + 1, total: rowCount })
                                : ""}
                        </span>
                        <button
                            type="button"
                            className={`${stepButton} ms-auto`}
                            onClick={() => {
                                setRun(value => value + 1);
                                setStep(null);
                            }}
                            disabled={!set}>
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            <span className="sr-only sm:not-sr-only">{t("learn.joins.replay")}</span>
                        </button>
                    </div>
                    <p className="text-gm-ink mt-3 min-h-[3em] text-sm leading-relaxed" aria-live="polite">
                        {stepText}
                    </p>
                </div>

                <p className="border-gm-line text-gm-ink-soft border-t px-4 py-3 text-sm leading-relaxed">
                    {t(`learn.joins.result.${type}`)}
                </p>
            </div>
        </div>
    );
}
