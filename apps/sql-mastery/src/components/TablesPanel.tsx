"use client";

import type { ExecOutcome, ResultSet } from "@mastery/sql-engine";
import { Crosshair, KeyRound, Table2 } from "lucide-react";
import { useEffect, useId, useRef, useState, type KeyboardEvent } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { getEngine } from "~/lib/engine";
import { isNumericType } from "~/lib/sqlText";
import { diffTable, ROWID_COLUMN, type TableDiff } from "~/lib/tableDiff";

import { quoteIdentifier, type TableInfo } from "./console/useSqlConsole";

const ROW_LIMIT = 200;

/** The sign in the gutter for each kind of change: the meaning never rests on colour alone. */
const MARK_SIGN = { added: "+", changed: "~", removed: "−" } as const;

interface TablesPanelProps {
    /** The live database of the console. */
    dbId: number | undefined;
    /** The seed the level started from; the panel keeps an untouched copy to compare with. */
    seed: string;
    schema: TableInfo[];
    /** Changes whenever the live data may have changed. */
    dataVersion: number;
    initialTable?: string;
    /** While the builder waits for a table: a click on a table tab also picks that table. */
    onPickTable?: (table: string) => void;
    /** While the builder waits for a column: column headers become buttons that pick their column. */
    onPickColumn?: (table: string, column: string) => void;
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

// Numbers sit on the right, as in the console's result grid.
export { isNumericType };

/** The names of the columns an UPDATE changed in at least one row, in table order. */
export function changedColumnNames(diff: TableDiff): string[] {
    const changed = new Set<number>();
    for (const row of diff.rows) for (const index of row.changedColumns) changed.add(index);
    return diff.columns.filter((_, index) => changed.has(index));
}

interface Box {
    left: number;
    right: number;
    top: number;
    bottom: number;
}

const REVEAL_MARGIN = 24;

/**
 * How far a scroll frame has to move so that `target` is inside its visible area, which starts
 * below a sticky header of height `header`. Zero on an axis where the target is already visible.
 */
export function revealOffset(frame: Box, target: Box, header = 0): { x: number; y: number } {
    const axis = (start: number, end: number, from: number, to: number) => {
        if (from >= start && to <= end) return 0;
        // Too wide or tall to fit, or before the visible part: line its start up with the frame's.
        if (to - from > end - start || from < start) return from - start - REVEAL_MARGIN;
        return to - end + REVEAL_MARGIN;
    };
    return {
        x: axis(frame.left, frame.right, target.left, target.right),
        y: axis(frame.top + header, frame.bottom, target.top, target.bottom),
    };
}

/**
 * The data, as it is right now, next to how it was when the level started. Rows an INSERT added
 * are marked, cells an UPDATE changed show "old → new", and rows a DELETE removed stay visible,
 * struck through, so every change can be seen and not just trusted. Every mark is a sign in the
 * gutter (+ ~ −) as well as a colour; the gutter only appears once something changed.
 */
export function TablesPanel({
    dbId,
    seed,
    schema,
    dataVersion,
    initialTable,
    onPickTable,
    onPickColumn,
}: TablesPanelProps) {
    const { t } = useI18n();
    const baseId = useId();
    const frameRef = useRef<HTMLDivElement>(null);
    const revealed = useRef("");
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

    // After a change, bring the first changed cell or row into view inside the frame. On a phone the
    // changed column is often off to the side, and the panel is there to show the change.
    useEffect(() => {
        const frame = frameRef.current;
        if (!frame || !view) return;
        const signature = `${view.table}|${view.diff.rows
            .filter(row => row.state !== "same")
            .map(row => `${row.key}:${row.state}:${[...row.changedColumns].join(",")}`)
            .join(";")}`;
        if (signature === revealed.current) return;
        revealed.current = signature;
        const target = frame.querySelector<HTMLElement>("[data-change]");
        if (!target) return;
        const box = frame.getBoundingClientRect();
        const visible = {
            left: box.left + frame.clientLeft,
            right: box.left + frame.clientLeft + frame.clientWidth,
            top: box.top + frame.clientTop,
            bottom: box.top + frame.clientTop + frame.clientHeight,
        };
        const header = frame.querySelector("thead")?.getBoundingClientRect().height ?? 0;
        const { x, y } = revealOffset(visible, target.getBoundingClientRect(), header);
        frame.scrollLeft += x;
        frame.scrollTop += y;
    }, [view]);

    // By position: a table name can hold characters an id reference cannot.
    const tabId = (name: string) => `${baseId}-tab-${tables.indexOf(name)}`;
    const panelId = `${baseId}-panel`;

    // Arrow keys move between tables, as in any tab list; only the active tab is a Tab stop.
    const onTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
        const current = tables.indexOf(active ?? "");
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const step = { ArrowRight: rtl ? -1 : 1, ArrowLeft: rtl ? 1 : -1 }[event.key];
        let next: number | undefined;
        if (step !== undefined) next = (current + step + tables.length) % tables.length;
        else if (event.key === "Home") next = 0;
        else if (event.key === "End") next = tables.length - 1;
        if (next === undefined) return;
        event.preventDefault();
        const name = tables[next]!;
        setSelected(name);
        document.getElementById(tabId(name))?.focus();
    };

    if (tables.length === 0) {
        return <p className="text-gm-ink-soft text-sm">{t("tables.none")}</p>;
    }

    const diff = view && view.table === active ? view.diff : undefined;
    const changed = diff ? diff.counts.added + diff.counts.changed + diff.counts.removed > 0 : false;
    const shown = diff?.rows.filter(row => row.state !== "removed").length ?? 0;
    const changedNames = diff ? changedColumnNames(diff) : [];
    const numeric = diff
        ? diff.columns.map(column => isNumericType(info?.columns.find(entry => entry.name === column)?.type))
        : [];

    return (
        <div className="flex min-h-0 flex-1 flex-col gap-2.5">
            {(onPickTable || onPickColumn) && (
                <p
                    role="status"
                    className="border-gm-cyan bg-gm-deep text-gm-ink flex items-start gap-2 rounded-[8px] border-2 border-dashed px-3 py-2 text-sm">
                    <Crosshair className="text-gm-cyan mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {t("builder.picking")}
                </p>
            )}

            <div className="border-gm-line flex min-h-0 flex-1 flex-col overflow-hidden rounded-[8px] border-2">
                {/* The tables of the database as tabs on the grid's top edge. On a phone the strip
                    scrolls sideways, and its end fades out while there is more. */}
                <div
                    role="tablist"
                    aria-label={t("tables.label")}
                    onKeyDown={onTabKey}
                    className="tab-strip scroll-frame shrink-0">
                    {tables.map(name => (
                        <button
                            key={name}
                            type="button"
                            role="tab"
                            id={tabId(name)}
                            aria-selected={name === active}
                            aria-controls={panelId}
                            tabIndex={name === active ? 0 : -1}
                            onClick={() => {
                                setSelected(name);
                                onPickTable?.(name);
                            }}>
                            <Table2 className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {name}
                        </button>
                    ))}
                </div>

                <div
                    ref={frameRef}
                    role="tabpanel"
                    id={panelId}
                    aria-labelledby={active ? tabId(active) : undefined}
                    tabIndex={0}
                    className="bg-gm-night gm-scroll focus-visible:outline-gm-cyan relative min-h-0 flex-1 overflow-auto focus-visible:outline-3 focus-visible:-outline-offset-3">
                    {diff && (
                        <table className="data-grid">
                            <thead className="sticky top-0 z-10">
                                <tr>
                                    {/* The gutter only exists while a row has a mark to show. Its header is named,
                                        not hidden: a hidden header cell would shift every column header one
                                        place against the body cells, and a screen reader would read "1" as a
                                        name. */}
                                    {changed && (
                                        <th scope="col" className="grid-gutter">
                                            <span className="sr-only">{t("tables.markColumn")}</span>
                                        </th>
                                    )}
                                    {diff.columns.map((column, index) => {
                                        const meta = info?.columns.find(entry => entry.name === column);
                                        const heading = (
                                            <>
                                                <span
                                                    className={`flex items-center gap-1 ${numeric[index] && !onPickColumn ? "justify-end" : ""}`}>
                                                    {meta?.primaryKey && (
                                                        <KeyRound
                                                            className="text-gm-gold h-3 w-3 shrink-0"
                                                            aria-label={t("tables.primaryKey")}
                                                        />
                                                    )}
                                                    {column}
                                                </span>
                                                {meta?.type && (
                                                    <span className="type-tag block font-normal">
                                                        {meta.type.toLowerCase()}
                                                    </span>
                                                )}
                                            </>
                                        );
                                        return (
                                            <th
                                                key={column}
                                                scope="col"
                                                className={`${numeric[index] && !onPickColumn ? "text-end" : "text-start"} ${onPickColumn && active ? "p-1!" : ""}`}>
                                                {onPickColumn && active ? (
                                                    <button
                                                        type="button"
                                                        onClick={() => onPickColumn(active, column)}
                                                        aria-label={t("builder.pickColumn", { column })}
                                                        className="border-gm-cyan hover:bg-gm-night focus-visible:outline-gm-cyan block min-h-11 w-full cursor-pointer rounded-[6px] border-2 border-dashed px-2 py-1 text-start focus-visible:outline-3 focus-visible:outline-offset-2">
                                                        {heading}
                                                    </button>
                                                ) : (
                                                    heading
                                                )}
                                            </th>
                                        );
                                    })}
                                </tr>
                            </thead>
                            <tbody>
                                {diff.rows.map(row => {
                                    const mark = row.state === "same" ? undefined : row.state;
                                    return (
                                        <tr
                                            key={row.key}
                                            data-mark={mark}
                                            className={
                                                row.state === "added"
                                                    ? "animate-row-flash"
                                                    : row.state === "removed"
                                                      ? "decoration-gm-coral line-through"
                                                      : ""
                                            }>
                                            {changed && (
                                                <td
                                                    className="grid-gutter"
                                                    data-mark={mark}
                                                    data-change={
                                                        row.state === "added" || row.state === "removed"
                                                            ? ""
                                                            : undefined
                                                    }>
                                                    <span aria-hidden="true">{mark ? MARK_SIGN[mark] : ""}</span>
                                                    {mark && (
                                                        <span className="sr-only">{t(`tables.legend.${mark}`)}</span>
                                                    )}
                                                </td>
                                            )}
                                            {row.cells.map((cell, index) => {
                                                const changedCell = row.changedColumns.has(index);
                                                const before = row.before?.[index];
                                                return (
                                                    <td
                                                        key={index}
                                                        data-change={changedCell ? "" : undefined}
                                                        className={`${numeric[index] ? "text-end" : "text-start"} ${
                                                            cell === "NULL"
                                                                ? "text-gm-ink-dim italic"
                                                                : row.state === "removed"
                                                                  ? "text-gm-ink-dim"
                                                                  : ""
                                                        } ${changedCell ? "animate-row-flash" : ""}`}>
                                                        {changedCell && before !== undefined ? (
                                                            <>
                                                                <span aria-hidden="true">
                                                                    <span className="text-gm-ink-dim">{before}</span>
                                                                    <span className="text-gm-ink-dim mx-1.5 inline-block rtl:-scale-x-100">
                                                                        →
                                                                    </span>
                                                                    <span className="text-gm-lime font-semibold">
                                                                        {cell}
                                                                    </span>
                                                                </span>
                                                                <span className="sr-only">
                                                                    {t("tables.was", { before, after: cell })}
                                                                </span>
                                                            </>
                                                        ) : (
                                                            cell
                                                        )}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                    {diff && diff.rows.length === 0 && (
                        <p className="text-gm-ink-soft p-3 text-sm">{t("tables.empty")}</p>
                    )}
                </div>
            </div>

            {view && view.table === active && (
                <p className="sheet-caption flex flex-wrap gap-x-3 gap-y-0.5">
                    <span>
                        {view.count === 1 ? t("tables.row") : t("tables.rows", { count: view.count })}
                        {view.count > shown && shown > 0 ? ` · ${t("tables.more", { count: view.count - shown })}` : ""}
                    </span>
                    {changed && diff && (
                        <>
                            <span className="sr-only">{t("tables.legendLabel")}:</span>
                            {diff.counts.changed > 0 && (
                                <span className="text-gm-lime">
                                    <span aria-hidden="true">{MARK_SIGN.changed} </span>
                                    {changedNames.length > 0
                                        ? t("tables.changedIn", {
                                              count: diff.counts.changed,
                                              columns: changedNames.join(", "),
                                          })
                                        : `${diff.counts.changed} ${t("tables.legend.changed")}`}
                                </span>
                            )}
                            {diff.counts.added > 0 && (
                                <span className="text-gm-cyan">
                                    <span aria-hidden="true">{MARK_SIGN.added} </span>
                                    {t("tables.addedCount", { count: diff.counts.added })}
                                </span>
                            )}
                            {diff.counts.removed > 0 && (
                                <span className="text-gm-coral">
                                    <span aria-hidden="true">{MARK_SIGN.removed} </span>
                                    {t("tables.removedCount", { count: diff.counts.removed })}
                                </span>
                            )}
                        </>
                    )}
                </p>
            )}
        </div>
    );
}
