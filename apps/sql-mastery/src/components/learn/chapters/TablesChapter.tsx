"use client";

import { Database, KeyRound, Table2 } from "lucide-react";
import { useId, useRef, useState, type KeyboardEvent } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { SAMPLE_TABLES, type SampleTable } from "~/lib/learn/sample";

import { LearnShell } from "../LearnShell";
import { Figure, P, Section, TryHint } from "../primitives";

type Cell = { row: number; column: number };

const numeric = (type: string) => type === "INTEGER" || type === "REAL";

/** The file and its three tables; picking one opens it in the table below. */
function DatabaseFile({ selected, onSelect }: { selected: number; onSelect: (index: number) => void }) {
    const { t } = useI18n();
    const name = useId();
    return (
        <Figure>
            <fieldset className="sheet">
                <legend className="sr-only">{t("learn.tables.switch")}</legend>
                <div className="sheet-head">
                    <span className="sheet-tab">
                        <Database className="h-3.5 w-3.5" aria-hidden="true" />
                        byte-shop.db
                    </span>
                    <span className="sheet-title" />
                    <span className="sheet-meta">{t("learn.tables.count")}</span>
                </div>
                <div className="grid gap-2 p-3 sm:grid-cols-3 sm:p-4">
                    {SAMPLE_TABLES.map((table, index) => {
                        const checked = index === selected;
                        return (
                            <label
                                key={table.name}
                                className={`has-[:focus-visible]:outline-gm-cyan flex cursor-pointer items-center gap-3 rounded-lg border-2 px-3 py-2.5 transition-colors duration-150 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 ${
                                    checked
                                        ? "border-gm-cyan bg-gm-cyan/10"
                                        : "border-gm-line bg-gm-void hover:border-gm-grape-hi"
                                }`}>
                                <input
                                    type="radio"
                                    name={name}
                                    checked={checked}
                                    onChange={() => onSelect(index)}
                                    className="sr-only"
                                />
                                <Table2
                                    className={`h-4 w-4 shrink-0 ${checked ? "text-gm-cyan" : "text-gm-ink-dim"}`}
                                    aria-hidden="true"
                                />
                                <span className="min-w-0">
                                    <span
                                        className={`block [font-family:var(--font-code)] text-sm font-semibold ${checked ? "text-gm-cyan" : "text-gm-ink"}`}>
                                        {table.name}
                                    </span>
                                    <span className="text-gm-ink-dim block text-xs">
                                        {t("learn.rows", { count: table.total })} ·{" "}
                                        {t("learn.tables.columns", { count: table.columns.length })}
                                    </span>
                                </span>
                            </label>
                        );
                    })}
                </div>
            </fieldset>
        </Figure>
    );
}

/**
 * A real excerpt of one table. Pointing at a cell (or moving there with the arrow keys) lights up
 * its row and its column, and the record below says what the cell is: which thing, which property,
 * which type, which value.
 */
export function TableExplorer({ table }: { table: SampleTable }) {
    const { t } = useI18n();
    const gridRef = useRef<HTMLTableElement>(null);
    const [focus, setFocus] = useState<Cell>({ row: 0, column: 1 });
    const [pointer, setPointer] = useState<Cell | null>(null);
    const [focused, setFocused] = useState(false);
    const active = pointer ?? (focused ? focus : null);
    const thing = t(`learn.tables.thing.${table.name}`);

    const moveTo = (cell: Cell) => {
        setFocus(cell);
        gridRef.current
            ?.querySelector<HTMLElement>(`[data-cell="${cell.row}-${cell.column}"]`)
            ?.focus({ preventScroll: false });
    };

    const onKeyDown = (event: KeyboardEvent<HTMLTableElement>) => {
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const step: Record<string, [number, number]> = {
            ArrowUp: [-1, 0],
            ArrowDown: [1, 0],
            ArrowLeft: [0, rtl ? 1 : -1],
            ArrowRight: [0, rtl ? -1 : 1],
        };
        const delta = step[event.key];
        let next: Cell | undefined;
        if (delta) {
            next = {
                row: Math.min(table.rows.length - 1, Math.max(0, focus.row + delta[0])),
                column: Math.min(table.columns.length - 1, Math.max(0, focus.column + delta[1])),
            };
        } else if (event.key === "Home") next = { row: focus.row, column: 0 };
        else if (event.key === "End") next = { row: focus.row, column: table.columns.length - 1 };
        if (!next) return;
        event.preventDefault();
        setPointer(null);
        moveTo(next);
    };

    const value = active ? table.rows[active.row]?.[active.column] : undefined;
    const column = active ? table.columns[active.column] : undefined;
    const id = active ? table.rows[active.row]?.[0] : undefined;

    const record: [string, React.ReactNode][] = active
        ? [
              [t("learn.tables.readout.row"), t("learn.tables.readout.rowValue", { thing, id: id ?? "" })],
              [t("learn.tables.readout.column"), t("learn.tables.readout.columnValue", { column: column!.name })],
              [
                  t("learn.tables.readout.type"),
                  <>
                      <span className="text-gm-ink [font-family:var(--font-code)]">{column!.type}</span>
                      <span className="text-gm-ink-soft"> · {t(`learn.tables.type.${column!.type}`)}</span>
                  </>,
              ],
              [
                  t("learn.tables.readout.value"),
                  value === null ? (
                      <span className="text-gm-coral italic">{t("learn.tables.readout.null")}</span>
                  ) : (
                      <span className="text-gm-ink [font-family:var(--font-code)]">{value}</span>
                  ),
              ],
          ]
        : [];

    return (
        <Figure>
            <div className="sheet overflow-hidden">
                <div className="sheet-head">
                    <span className="sheet-tab">{table.name}</span>
                    <span className="sheet-title" />
                    <span className="sheet-meta">
                        {t("learn.tables.caption", { shown: table.rows.length, total: table.total })}
                    </span>
                </div>
                <div className="scroll-frame gm-scroll" onMouseLeave={() => setPointer(null)}>
                    <table
                        ref={gridRef}
                        role="grid"
                        aria-label={t("learn.tables.alt", { table: table.name, thing })}
                        aria-readonly="true"
                        className="sql-grid w-full min-w-max"
                        onKeyDown={onKeyDown}
                        onFocus={() => setFocused(true)}
                        onBlur={event => {
                            if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setFocused(false);
                        }}>
                        <thead>
                            <tr>
                                {table.columns.map((col, index) => {
                                    const lit = active?.column === index;
                                    return (
                                        <th
                                            key={col.name}
                                            scope="col"
                                            className={`border-gm-line border-b-2 px-3 py-2 text-start align-bottom font-semibold whitespace-nowrap transition-colors duration-150 ${index > 0 ? "border-s border-s-[var(--color-gm-rule)]" : ""} ${numeric(col.type) ? "text-end" : ""} ${lit ? "bg-gm-cyan/20" : "bg-gm-deep"}`}>
                                            <span className="text-gm-cyan inline-flex items-center gap-1.5">
                                                {col.primaryKey && <KeyRound className="h-3 w-3" aria-hidden="true" />}
                                                {col.name}
                                            </span>
                                            <span className="type-tag block font-normal">{col.type}</span>
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {table.rows.map((row, rowIndex) => (
                                <tr key={rowIndex}>
                                    {row.map((cell, columnIndex) => {
                                        const inRow = active?.row === rowIndex;
                                        const inColumn = active?.column === columnIndex;
                                        const here = inRow && inColumn;
                                        const isFocusStop = focus.row === rowIndex && focus.column === columnIndex;
                                        return (
                                            <td
                                                key={columnIndex}
                                                data-cell={`${rowIndex}-${columnIndex}`}
                                                tabIndex={isFocusStop ? 0 : -1}
                                                onMouseEnter={() => setPointer({ row: rowIndex, column: columnIndex })}
                                                onFocus={() => setFocus({ row: rowIndex, column: columnIndex })}
                                                onClick={() => moveTo({ row: rowIndex, column: columnIndex })}
                                                className={`focus-visible:outline-gm-cyan border-b border-b-[var(--color-gm-rule)] px-3 py-2 whitespace-nowrap transition-colors duration-100 focus-visible:outline-3 focus-visible:-outline-offset-3 motion-reduce:transition-none ${columnIndex > 0 ? "border-s border-s-[var(--color-gm-rule)]" : ""} ${numeric(table.columns[columnIndex]!.type) ? "text-end" : ""} ${
                                                    here
                                                        ? "bg-gm-cyan text-gm-void font-semibold"
                                                        : inRow || inColumn
                                                          ? "bg-gm-cyan/12"
                                                          : ""
                                                } ${cell === null && !here ? "null-cell" : here ? "" : "text-gm-ink"}`}>
                                                {cell ?? "NULL"}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
                <dl
                    className="border-gm-line grid grid-cols-[5.5rem_minmax(0,1fr)] border-t-2 text-sm sm:grid-cols-[7rem_minmax(0,1fr)]"
                    aria-live="polite">
                    {active ? (
                        record.map(([label, content]) => (
                            <div
                                key={label}
                                className="border-gm-rule col-span-2 grid grid-cols-subgrid border-b last:border-b-0">
                                <dt className="bg-gm-gutter border-gm-line text-gm-ink-dim border-e px-3 py-2 [font-family:var(--font-code)] text-xs leading-5">
                                    {label}
                                </dt>
                                <dd className="text-gm-ink px-3 py-2 leading-5">{content}</dd>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-2 grid grid-cols-subgrid">
                            <dt className="bg-gm-gutter border-gm-line border-e" />
                            <dd className="text-gm-ink-dim px-3 py-3 text-sm">{t("learn.tables.readout.idle")}</dd>
                        </div>
                    )}
                </dl>
            </div>
        </Figure>
    );
}

const TYPE_EXAMPLES: { type: "INTEGER" | "REAL" | "TEXT" | "NULL"; example: string }[] = [
    { type: "INTEGER", example: "14" },
    { type: "REAL", example: "29.99" },
    { type: "TEXT", example: "'Super Comet'" },
    { type: "NULL", example: "NULL" },
];

function TypeSheet() {
    const { t } = useI18n();
    return (
        <Figure>
            <div className="sheet overflow-hidden">
                <div className="sheet-head">
                    <span className="sheet-tab">{t("learn.tables.typesTab")}</span>
                    <span className="sheet-title" />
                </div>
                <ul>
                    {TYPE_EXAMPLES.map(({ type, example }) => (
                        <li
                            key={type}
                            className="border-gm-rule grid grid-cols-[5.5rem_minmax(0,1fr)] border-b last:border-b-0 sm:grid-cols-[6.5rem_8rem_minmax(0,1fr)]">
                            <span
                                className={`bg-gm-gutter border-gm-line border-e px-3 py-3 [font-family:var(--font-code)] text-xs font-semibold ${type === "NULL" ? "text-gm-coral" : "text-gm-cyan"}`}>
                                {type}
                            </span>
                            <span
                                className={`border-gm-rule hidden border-e px-3 py-3 [font-family:var(--font-code)] text-xs sm:block ${type === "NULL" ? "null-cell" : "text-gm-ink"}`}>
                                {example}
                            </span>
                            <span className="text-gm-ink-soft px-3 py-2.5 text-sm leading-relaxed">
                                {t(`learn.tables.type.${type}`)}
                            </span>
                        </li>
                    ))}
                </ul>
            </div>
        </Figure>
    );
}

export function TablesChapter() {
    const { t } = useI18n();
    const [table, setTable] = useState(0);
    return (
        <LearnShell slug="tables" lede={t("learn.tables.lede")}>
            <Section title={t("learn.tables.db.title")}>
                <P text={t("learn.tables.db.body")} />
                <DatabaseFile selected={table} onSelect={setTable} />
            </Section>
            <Section title={t("learn.tables.grid.title")}>
                <P text={t("learn.tables.grid.body")} />
                <TryHint text={t("learn.tables.grid.try")} />
                {/* A fresh explorer per table: the focused cell of a wider table may not exist in the next one. */}
                <TableExplorer key={SAMPLE_TABLES[table]!.name} table={SAMPLE_TABLES[table]!} />
            </Section>
            <Section title={t("learn.tables.types.title")}>
                <P text={t("learn.tables.types.body")} />
                <TypeSheet />
                <P text={t("learn.tables.types.why")} className="mt-6" />
            </Section>
        </LearnShell>
    );
}
