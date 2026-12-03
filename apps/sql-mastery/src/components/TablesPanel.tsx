"use client";

import type { ExecOutcome, ResultSet } from "@mastery/sql-engine";
import { KeyRound, Minus, Plus, Table2 } from "lucide-react";
import { useEffect, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { getEngine } from "~/lib/engine";
import { diffTable, ROWID_COLUMN, type TableDiff } from "~/lib/tableDiff";

import { quoteIdentifier, type TableInfo } from "./console/useSqlConsole";

const ROW_LIMIT = 200;

interface TablesPanelProps {
    /** The live database of the console. */
    dbId: number | undefined;
    /** The seed the level started from; the panel keeps an untouched copy to compare with. */
    seed: string;
    schema: TableInfo[];
    /** Changes whenever the live data may have changed. */
    dataVersion: number;
    initialTable?: string;
}

const firstSet = (outcome: ExecOutcome): ResultSet | undefined => (outcome.ok ? outcome.results[0] : undefined);

async function readTable(dbId: number, table: string) {
    const engine = getEngine();
    const name = quoteIdentifier(table);
    let rows = firstSet(
        await engine.exec(dbId, `SELECT rowid AS ${ROWID_COLUMN}, * FROM ${name} ORDER BY rowid LIMIT ${ROW_LIMIT};`),
    );
    // A WITHOUT ROWID table has no rowid; show it without change tracking.
    rows ??= firstSet(await engine.exec(dbId, `SELECT * FROM ${name} LIMIT ${ROW_LIMIT};`));
    const count = firstSet(await engine.exec(dbId, `SELECT count(*) FROM ${name};`))?.rows[0]?.[0];
    return { rows, count: Number(count ?? 0) };
}

/**
 * The data, as it is right now, next to how it was when the level started. Rows an INSERT added
 * are marked, cells an UPDATE changed light up, and rows a DELETE removed stay visible, struck
 * through, so every change can be seen and not just trusted.
 */
export function TablesPanel({ dbId, seed, schema, dataVersion, initialTable }: TablesPanelProps) {
    const { t } = useI18n();
    const [selected, setSelected] = useState(initialTable);
    const [baseline, setBaseline] = useState<number>();
    const [view, setView] = useState<{ table: string; diff: TableDiff; count: number }>();

    const tables = schema.map(table => table.name);
    const active = selected && tables.includes(selected) ? selected : tables[0];
    const info = schema.find(table => table.name === active);

    // An untouched copy of the level's data to compare against.
    useEffect(() => {
        let cancelled = false;
        let id: number | undefined;
        getEngine()
            .open(seed)
            .then(opened => {
                id = opened;
                if (cancelled) void getEngine().close(opened);
                else setBaseline(opened);
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
            setBaseline(undefined);
            if (id !== undefined) void getEngine().close(id);
        };
    }, [seed]);

    useEffect(() => {
        if (dbId === undefined || baseline === undefined || !active) return;
        let cancelled = false;
        void (async () => {
            const now = await readTable(dbId, active);
            const then = await readTable(baseline, active);
            if (cancelled || !now.rows) return;
            setView({ table: active, diff: diffTable(then.rows, now.rows), count: now.count });
        })();
        return () => {
            cancelled = true;
        };
    }, [dbId, baseline, active, dataVersion]);

    if (tables.length === 0) {
        return <p className="text-gm-ink-soft text-sm">{t("tables.none")}</p>;
    }

    const diff = view && view.table === active ? view.diff : undefined;
    const changed = diff ? diff.counts.added + diff.counts.changed + diff.counts.removed > 0 : false;
    const shown = diff?.rows.filter(row => row.state !== "removed").length ?? 0;

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-3">
            <div
                role="tablist"
                aria-label={t("tables.label")}
                className="gm-inset flex flex-wrap items-center gap-1 p-1">
                {tables.map(name => (
                    <button
                        key={name}
                        type="button"
                        role="tab"
                        aria-selected={name === active}
                        onClick={() => setSelected(name)}
                        className={`focus-visible:outline-gm-cyan flex min-h-10 cursor-pointer items-center gap-1.5 rounded-[0.7rem] px-3 [font-family:var(--font-code)] text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 ${
                            name === active
                                ? "bg-gm-cyan text-gm-void"
                                : "text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink active:bg-gm-deep"
                        }`}>
                        <Table2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {name}
                    </button>
                ))}
            </div>

            {changed && diff && (
                <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs" aria-label={t("tables.legendLabel")}>
                    {diff.counts.added > 0 && (
                        <span className="text-gm-cyan flex items-center gap-1 font-semibold">
                            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                            {diff.counts.added} {t("tables.legend.added")}
                        </span>
                    )}
                    {diff.counts.changed > 0 && (
                        <span className="text-gm-lime flex items-center gap-1 font-semibold">
                            <span
                                className="bg-gm-lime/25 border-gm-lime-edge h-3 w-3 rounded-sm border"
                                aria-hidden="true"
                            />
                            {diff.counts.changed} {t("tables.legend.changed")}
                        </span>
                    )}
                    {diff.counts.removed > 0 && (
                        <span className="text-gm-coral flex items-center gap-1 font-semibold">
                            <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                            {diff.counts.removed} {t("tables.legend.removed")}
                        </span>
                    )}
                </p>
            )}

            <div className="border-gm-line gm-scroll min-h-0 flex-1 overflow-auto rounded-[0.85rem] border-2">
                {diff && (
                    <table className="sql-grid w-max min-w-full">
                        <thead className="sticky top-0 z-10">
                            <tr>
                                <th
                                    scope="col"
                                    className="bg-gm-deep border-gm-line w-6 border-b-2 px-1"
                                    aria-hidden="true"
                                />
                                {diff.columns.map(column => {
                                    const meta = info?.columns.find(entry => entry.name === column);
                                    return (
                                        <th
                                            key={column}
                                            scope="col"
                                            className="bg-gm-deep border-gm-line border-s border-b-2 px-3 py-1.5 text-start align-bottom whitespace-nowrap">
                                            <span className="text-gm-cyan flex items-center gap-1 font-semibold">
                                                {meta?.primaryKey && (
                                                    <KeyRound
                                                        className="text-gm-gold h-3 w-3 shrink-0"
                                                        aria-label={t("tables.primaryKey")}
                                                    />
                                                )}
                                                {column}
                                            </span>
                                            {meta?.type && (
                                                <span className="text-gm-ink-dim block text-[11px] font-normal">
                                                    {meta.type.toLowerCase()}
                                                </span>
                                            )}
                                        </th>
                                    );
                                })}
                            </tr>
                        </thead>
                        <tbody>
                            {diff.rows.map(row => (
                                <tr
                                    key={row.key}
                                    className={
                                        row.state === "added"
                                            ? "bg-gm-cyan/10 animate-row-flash"
                                            : row.state === "removed"
                                              ? "bg-gm-coral/10 text-gm-ink-dim decoration-gm-coral line-through"
                                              : "odd:bg-gm-void/40"
                                    }>
                                    <td
                                        className={`w-6 px-1 text-center font-bold ${
                                            row.state === "added"
                                                ? "text-gm-cyan"
                                                : row.state === "removed"
                                                  ? "text-gm-coral"
                                                  : row.state === "changed"
                                                    ? "text-gm-lime"
                                                    : "text-transparent"
                                        }`}>
                                        <span aria-hidden="true">
                                            {row.state === "added"
                                                ? "+"
                                                : row.state === "removed"
                                                  ? "−"
                                                  : row.state === "changed"
                                                    ? "~"
                                                    : ""}
                                        </span>
                                        {row.state !== "same" && (
                                            <span className="sr-only">{t(`tables.legend.${row.state}`)}</span>
                                        )}
                                    </td>
                                    {row.cells.map((cell, index) => {
                                        const changedCell = row.changedColumns.has(index);
                                        return (
                                            <td
                                                key={index}
                                                className={`border-gm-line/60 border-s px-3 py-1 whitespace-pre ${
                                                    cell === "NULL"
                                                        ? "text-gm-ink-dim italic"
                                                        : row.state === "removed"
                                                          ? ""
                                                          : "text-gm-ink"
                                                } ${changedCell ? "bg-gm-lime/20 text-gm-lime animate-row-flash font-semibold" : ""}`}>
                                                {cell}
                                            </td>
                                        );
                                    })}
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
                {diff && diff.rows.length === 0 && <p className="text-gm-ink-soft p-3 text-sm">{t("tables.empty")}</p>}
            </div>

            {view && view.table === active && (
                <p className="text-gm-ink-dim text-xs">
                    {view.count === 1 ? t("tables.row") : t("tables.rows", { count: view.count })}
                    {view.count > shown && shown > 0 ? ` · ${t("tables.more", { count: view.count - shown })}` : ""}
                </p>
            )}
        </div>
    );
}
