"use client";

import { Button } from "@mastery/ui/button";
import { Blocks, CornerDownLeft, Loader2, RotateCcw, SquareTerminal, TriangleAlert } from "lucide-react";
import { Fragment, useEffect, useId, useRef, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { getEngine } from "~/lib/engine";
import {
    BUILDER_KINDS,
    buildSegments,
    buildSql,
    CONDITION_OPS,
    countSql,
    joinSegments,
    modelProblems,
    newCondition,
    switchKind,
    valueCount,
    withOperator,
    withTable,
    type Assignment,
    type BuilderKind,
    type BuilderModel,
    type Condition,
    type HoleKind,
    type PickSlot,
    type Segment,
} from "~/lib/queryBuilder";
import { isNumericType } from "~/lib/sqlText";

import { holeKey } from "../console/useSqlConsole";
import type { TableInfo } from "../console/useSqlConsole";
import {
    AddButton,
    Armable,
    ClauseRow,
    NameSelect,
    PickButton,
    RemoveButton,
    SLOT_FIELD,
    useValueSuggestions,
    ValueInput,
    ValueSuggestions,
} from "./parts";

const KIND_KEYWORDS: Record<BuilderKind, string> = {
    select: "SELECT",
    insert: "INSERT",
    update: "UPDATE",
    delete: "DELETE",
};

const HOLE_WORDS: Record<HoleKind, Parameters<typeof holeKey>[0]> = {
    table: "table",
    column: "column",
    value: "value",
    number: "count",
};

/** Which value slot last had the focus, so its column's values are offered. */
interface ActiveValue {
    list: "where" | "set";
    index: number;
    valueIndex: number;
}

interface ConfirmState {
    sql: string;
    insert: boolean;
    /** Rows an UPDATE or DELETE would hit; absent for an INSERT, or when they could not be counted. */
    rows?: number;
    allRows: boolean;
}

export interface QueryBuilderProps {
    model: BuilderModel;
    onChange: (model: BuilderModel) => void;
    schema: TableInfo[];
    dbId: number | undefined;
    dataVersion: number;
    /** The database is not ready. */
    disabled: boolean;
    /** A statement is running. */
    busy: boolean;
    /** Runs the statement in the console, exactly like a typed one. */
    onRun: (sql: string) => void;
    onOpenInConsole: (sql: string) => void;
    onStartOver: () => void;
    armed: PickSlot | undefined;
    onArm: (slot: PickSlot | undefined) => void;
    className?: string;
}

function Preview({ segments }: { segments: Segment[] }) {
    const { t } = useI18n();
    const word = (kind: HoleKind) => t(holeKey(HOLE_WORDS[kind]));
    let previous: Segment | undefined;
    return (
        <>
            {segments.map((segment, index) => {
                const tight = segment.kind === "punct" && [",", ")", ";"].includes(segment.text);
                const space = index > 0 && !tight && previous?.text !== "(" ? " " : "";
                previous = segment;
                const className =
                    segment.kind === "keyword"
                        ? "text-gm-cyan font-semibold"
                        : segment.kind === "value"
                          ? "text-gm-lime"
                          : segment.kind === "hole"
                            ? "border-gm-cyan text-gm-ink-dim rounded-[0.4rem] border border-dashed px-1 italic"
                            : "text-gm-ink";
                return (
                    <Fragment key={index}>
                        {space}
                        <span className={className}>
                            {segment.kind === "hole" ? word(segment.hole ?? "value") : segment.text}
                        </span>
                    </Fragment>
                );
            })}
        </>
    );
}

/**
 * The query builder ("Baukasten"): a statement as clause rows with slots to fill, read top to bottom
 * like the SQL it makes. Every slot is a real button, select or input; a column slot can also be
 * filled by clicking a column header in the table view. Run sends the statement through the console,
 * so it is graded, counted and shown exactly like typed SQL.
 */
export function QueryBuilder({
    model,
    onChange,
    schema,
    dbId,
    dataVersion,
    disabled,
    busy,
    onRun,
    onOpenInConsole,
    onStartOver,
    armed,
    onArm,
    className = "",
}: QueryBuilderProps) {
    const { t } = useI18n();
    const baseId = useId();
    const [active, setActive] = useState<ActiveValue>();
    const [confirm, setConfirm] = useState<ConfirmState>();
    const confirmRef = useRef<HTMLButtonElement>(null);
    const runRef = useRef<HTMLButtonElement>(null);
    /** The confirmation closed: Run comes back in its place and takes the focus. */
    const returnFocus = useRef(false);

    const tables = schema.map(table => table.name);
    const info = schema.find(table => table.name === model.table);
    const columns = info?.columns.map(column => column.name) ?? [];
    const numeric = (column: string) => isNumericType(info?.columns.find(entry => entry.name === column)?.type);

    const segments = buildSegments(model, schema);
    const problems = modelProblems(model);
    const sql = buildSql(model, schema);
    const previewText = joinSegments(segments, kind => t(holeKey(HOLE_WORDS[kind])));

    // A statement that changes is a new question: an open confirmation was about the old one.
    useEffect(() => setConfirm(undefined), [sql]);
    useEffect(() => {
        if (confirm) {
            confirmRef.current?.focus();
            return;
        }
        // Only the closing pass clears the flag: an opening pass that runs late (its effect can
        // still be pending when Escape arrives) must not swallow the request to return the focus.
        if (returnFocus.current) {
            returnFocus.current = false;
            runRef.current?.focus();
        }
    }, [confirm]);

    const isArmed = (slot: PickSlot) =>
        armed?.kind === slot.kind && ("index" in slot ? "index" in armed && armed.index === slot.index : true);
    const toggleArm = (slot: PickSlot) => onArm(isArmed(slot) ? undefined : slot);

    const activeColumn =
        active?.list === "where" && "where" in model
            ? model.where[active.index]?.column
            : active?.list === "set" && model.kind === "update"
              ? model.set[active.index]?.column
              : undefined;
    const suggestions = useValueSuggestions(dbId, dataVersion, model.table || undefined, activeColumn);

    const setTable = (table: string) => {
        onChange(withTable(model, table));
        setActive(undefined);
    };

    /* ── WHERE ── */
    const setConditions = (where: Condition[]) => {
        if ("where" in model) onChange({ ...model, where } as BuilderModel);
    };
    const updateCondition = (index: number, patch: Partial<Condition>) => {
        if (!("where" in model)) return;
        setConditions(model.where.map((condition, at) => (at === index ? { ...condition, ...patch } : condition)));
    };

    const applySuggestion = (value: string) => {
        if (!active) return;
        if (active.list === "where" && "where" in model) {
            const condition = model.where[active.index];
            if (!condition) return;
            const values = [...condition.values];
            values[Math.min(active.valueIndex, Math.max(values.length - 1, 0))] = value;
            updateCondition(active.index, { values });
        } else if (active.list === "set" && model.kind === "update") {
            onChange({
                ...model,
                set: model.set.map((entry, at) => (at === active.index ? { ...entry, value } : entry)),
            });
        }
    };

    const conditionRows = "where" in model && (
        <ClauseRow keyword="WHERE">
            {model.where.map((condition, index) => {
                const number = index + 1;
                const count = valueCount(condition.op);
                const slot: PickSlot = { kind: "where", index };
                const suggestHere = active?.list === "where" && active.index === index;
                return (
                    <div
                        key={index}
                        role="group"
                        aria-label={t("builder.condition", { number })}
                        className="flex flex-col gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                            {index > 0 && (
                                <select
                                    value={condition.join}
                                    aria-label={t("builder.join", { number: index })}
                                    onChange={event =>
                                        updateCondition(index, { join: event.target.value as Condition["join"] })
                                    }
                                    className={`${SLOT_FIELD} text-gm-cyan font-semibold`}>
                                    <option value="AND">AND</option>
                                    <option value="OR">OR</option>
                                </select>
                            )}
                            <Armable armed={isArmed(slot)}>
                                <NameSelect
                                    value={condition.column}
                                    names={columns}
                                    placeholder={t("builder.chooseColumn")}
                                    label={`${t("builder.column")}, ${t("builder.condition", { number })}`}
                                    onChange={column => updateCondition(index, { column })}
                                />
                                <PickButton
                                    armed={isArmed(slot)}
                                    label={`${t("builder.pick")}: ${t("builder.condition", { number })}`}
                                    onClick={() => toggleArm(slot)}
                                />
                            </Armable>
                            <select
                                value={condition.op}
                                aria-label={`${t("builder.operator")}, ${t("builder.condition", { number })}`}
                                onChange={event =>
                                    setConditions(
                                        model.where.map((item, at) =>
                                            at === index
                                                ? withOperator(item, event.target.value as Condition["op"])
                                                : item,
                                        ),
                                    )
                                }
                                className={`${SLOT_FIELD} text-gm-cyan font-semibold`}>
                                {CONDITION_OPS.map(op => (
                                    <option key={op} value={op}>
                                        {op}
                                    </option>
                                ))}
                            </select>
                            {count !== "none" &&
                                condition.values.map((value, valueIndex) => (
                                    <span key={valueIndex} className="flex items-center gap-1">
                                        <ValueInput
                                            value={value}
                                            numeric={numeric(condition.column) && condition.op !== "LIKE"}
                                            label={`${
                                                count === "list"
                                                    ? t("builder.valueNumber", { number: valueIndex + 1 })
                                                    : t("builder.value")
                                            }, ${t("builder.condition", { number })}`}
                                            onFocus={() => setActive({ list: "where", index, valueIndex })}
                                            onChange={next =>
                                                updateCondition(index, {
                                                    values: condition.values.map((item, at) =>
                                                        at === valueIndex ? next : item,
                                                    ),
                                                })
                                            }
                                        />
                                        {count === "list" && condition.values.length > 1 && (
                                            <RemoveButton
                                                label={t("builder.removeValue", { number: valueIndex + 1 })}
                                                onClick={() =>
                                                    updateCondition(index, {
                                                        values: condition.values.filter((_, at) => at !== valueIndex),
                                                    })
                                                }
                                            />
                                        )}
                                    </span>
                                ))}
                            {count === "list" && (
                                <AddButton
                                    label={t("builder.addValue")}
                                    onClick={() => updateCondition(index, { values: [...condition.values, ""] })}
                                />
                            )}
                            <RemoveButton
                                label={t("builder.removeCondition", { number })}
                                onClick={() => {
                                    setConditions(model.where.filter((_, at) => at !== index));
                                    setActive(undefined);
                                    if (armed?.kind === "where") onArm(undefined);
                                }}
                            />
                        </div>
                        {suggestHere && count !== "none" && (
                            <ValueSuggestions
                                id={`${baseId}-where-${index}`}
                                values={suggestions}
                                onUse={applySuggestion}
                            />
                        )}
                    </div>
                );
            })}
            <AddButton
                label={t("builder.addCondition")}
                onClick={() => setConditions([...model.where, newCondition()])}
            />
        </ClauseRow>
    );

    const tableSlot = (
        <Armable armed={isArmed({ kind: "table" })}>
            <NameSelect
                value={model.table}
                names={tables}
                placeholder={t("builder.chooseTable")}
                label={t("builder.table")}
                onChange={setTable}
            />
            <PickButton
                armed={isArmed({ kind: "table" })}
                label={`${t("builder.pick")}: ${t("builder.table")}`}
                onClick={() => toggleArm({ kind: "table" })}
            />
        </Armable>
    );

    let clauses: React.ReactNode;
    switch (model.kind) {
        case "select": {
            const toggleColumn = (column: string) =>
                onChange({
                    ...model,
                    columns: model.columns.includes(column)
                        ? model.columns.filter(item => item !== column)
                        : [...model.columns, column],
                });
            clauses = (
                <>
                    <ClauseRow keyword="SELECT">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <label className="border-gm-line has-[:checked]:border-gm-cyan has-[:checked]:text-gm-cyan has-[:focus-visible]:outline-gm-cyan text-gm-ink-soft flex min-h-11 cursor-pointer items-center gap-2 rounded-[0.7rem] border-2 px-2.5 text-sm font-semibold has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2">
                                <input
                                    type="checkbox"
                                    checked={model.distinct}
                                    onChange={event => onChange({ ...model, distinct: event.target.checked })}
                                    className="accent-gm-cyan h-4 w-4 cursor-pointer"
                                />
                                <span className="[font-family:var(--font-code)]">DISTINCT</span>
                                <span className="text-gm-ink-dim hidden font-normal sm:inline">
                                    {t("builder.distinct")}
                                </span>
                            </label>
                        </div>
                        <div
                            role="group"
                            aria-label={t("builder.columns")}
                            className="flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                aria-pressed={model.columns.length === 0}
                                onClick={() => onChange({ ...model, columns: [] })}
                                className={columnChip(model.columns.length === 0)}>
                                <span className="[font-family:var(--font-code)]">*</span>
                                <span className="font-sans font-normal">{t("builder.allColumns")}</span>
                            </button>
                            {columns.map(column => {
                                const position = model.columns.indexOf(column);
                                const on = position >= 0;
                                return (
                                    <button
                                        key={column}
                                        type="button"
                                        aria-pressed={on}
                                        onClick={() => toggleColumn(column)}
                                        className={columnChip(on)}>
                                        {on && (
                                            <span
                                                className="bg-gm-cyan text-gm-void flex h-5 min-w-5 items-center justify-center rounded-full px-1 font-sans text-[11px] font-bold tabular-nums"
                                                aria-hidden="true">
                                                {position + 1}
                                            </span>
                                        )}
                                        {column}
                                    </button>
                                );
                            })}
                            <PickButton
                                armed={isArmed({ kind: "addColumn" })}
                                label={`${t("builder.pick")}: ${t("builder.addColumn")}`}
                                onClick={() => toggleArm({ kind: "addColumn" })}
                            />
                        </div>
                    </ClauseRow>
                    <ClauseRow keyword="FROM">{tableSlot}</ClauseRow>
                    {conditionRows}
                    <ClauseRow keyword="ORDER BY">
                        {model.orderBy.map((term, index) => {
                            const number = index + 1;
                            const slot: PickSlot = { kind: "order", index };
                            const update = (patch: Partial<typeof term>) =>
                                onChange({
                                    ...model,
                                    orderBy: model.orderBy.map((item, at) =>
                                        at === index ? { ...item, ...patch } : item,
                                    ),
                                });
                            return (
                                <div
                                    key={index}
                                    role="group"
                                    aria-label={t("builder.order", { number })}
                                    className="flex flex-wrap items-center gap-2">
                                    <Armable armed={isArmed(slot)}>
                                        <NameSelect
                                            value={term.column}
                                            names={columns}
                                            placeholder={t("builder.chooseColumn")}
                                            label={`${t("builder.column")}, ${t("builder.order", { number })}`}
                                            onChange={column => update({ column })}
                                        />
                                        <PickButton
                                            armed={isArmed(slot)}
                                            label={`${t("builder.pick")}: ${t("builder.order", { number })}`}
                                            onClick={() => toggleArm(slot)}
                                        />
                                    </Armable>
                                    <select
                                        value={term.direction}
                                        aria-label={`${t("builder.direction")}, ${t("builder.order", { number })}`}
                                        onChange={event =>
                                            update({ direction: event.target.value as typeof term.direction })
                                        }
                                        className={`${SLOT_FIELD} text-gm-cyan font-semibold`}>
                                        <option value="ASC">{t("builder.asc")}</option>
                                        <option value="DESC">{t("builder.desc")}</option>
                                    </select>
                                    <RemoveButton
                                        label={t("builder.removeOrder", { number })}
                                        onClick={() => {
                                            onChange({
                                                ...model,
                                                orderBy: model.orderBy.filter((_, at) => at !== index),
                                            });
                                            if (armed?.kind === "order") onArm(undefined);
                                        }}
                                    />
                                </div>
                            );
                        })}
                        <AddButton
                            label={t("builder.addOrder")}
                            onClick={() =>
                                onChange({ ...model, orderBy: [...model.orderBy, { column: "", direction: "ASC" }] })
                            }
                        />
                    </ClauseRow>
                    <ClauseRow keyword="LIMIT">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="text-gm-ink-soft flex items-center gap-2 text-sm">
                                <span aria-hidden="true">{t("builder.limit")}</span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    aria-label={`LIMIT, ${t("builder.limit")} ${t("builder.rows")}`}
                                    value={model.limit}
                                    onChange={event => onChange({ ...model, limit: event.target.value })}
                                    className={`${SLOT_FIELD} w-20`}
                                />
                                <span aria-hidden="true">{t("builder.rows")}</span>
                            </span>
                            <span className="text-gm-ink-soft flex items-center gap-2 text-sm">
                                <span
                                    className="text-gm-cyan [font-family:var(--font-code)] font-bold"
                                    aria-hidden="true">
                                    OFFSET
                                </span>
                                <input
                                    type="text"
                                    inputMode="numeric"
                                    aria-label={`OFFSET, ${t("builder.offset")} ${t("builder.rows")}`}
                                    value={model.offset}
                                    onChange={event => onChange({ ...model, offset: event.target.value })}
                                    className={`${SLOT_FIELD} w-20`}
                                />
                            </span>
                        </div>
                    </ClauseRow>
                </>
            );
            break;
        }
        case "insert": {
            const editable = info?.columns.filter(column => !(column.primaryKey && isNumericType(column.type))) ?? [];
            const valueOf = (column: string) => model.values.find(entry => entry.column === column)?.value ?? "";
            const setValue = (column: string, value: string) => {
                const others = model.values.filter(entry => entry.column !== column);
                const next: Assignment[] = value === "" ? others : [...others, { column, value }];
                // Keep the table's column order, so the SQL reads like the table.
                const order = info?.columns.map(entry => entry.name) ?? [];
                next.sort((a, b) => order.indexOf(a.column) - order.indexOf(b.column));
                onChange({ ...model, values: next });
            };
            clauses = (
                <>
                    <ClauseRow keyword="INSERT INTO">{tableSlot}</ClauseRow>
                    {info && (
                        <ClauseRow keyword="VALUES">
                            <p className="text-gm-ink-dim text-xs">{t("builder.insertHint")}</p>
                            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                                {editable.map(column => (
                                    <label key={column.name} className="flex min-w-0 flex-col gap-1">
                                        <span className="text-gm-ink-soft [font-family:var(--font-code)] text-xs font-semibold">
                                            {column.name}
                                            <span className="text-gm-ink-dim font-normal">
                                                {" "}
                                                {column.type.toLowerCase()}
                                            </span>
                                        </span>
                                        <input
                                            type="text"
                                            value={valueOf(column.name)}
                                            inputMode={isNumericType(column.type) ? "decimal" : "text"}
                                            spellCheck={false}
                                            autoComplete="off"
                                            onChange={event => setValue(column.name, event.target.value)}
                                            className={`${SLOT_FIELD} w-full`}
                                        />
                                    </label>
                                ))}
                            </div>
                        </ClauseRow>
                    )}
                </>
            );
            break;
        }
        case "update":
            clauses = (
                <>
                    <ClauseRow keyword="UPDATE">{tableSlot}</ClauseRow>
                    <ClauseRow keyword="SET">
                        {model.set.map((entry, index) => {
                            const slot: PickSlot = { kind: "set", index };
                            const update = (patch: Partial<Assignment>) =>
                                onChange({
                                    ...model,
                                    set: model.set.map((item, at) => (at === index ? { ...item, ...patch } : item)),
                                });
                            const label = entry.column || t("builder.column");
                            return (
                                <div key={index} className="flex flex-col gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <Armable armed={isArmed(slot)}>
                                            <NameSelect
                                                value={entry.column}
                                                names={columns}
                                                placeholder={t("builder.chooseColumn")}
                                                label={`${t("builder.column")} ${index + 1}`}
                                                onChange={column => update({ column })}
                                            />
                                            <PickButton
                                                armed={isArmed(slot)}
                                                label={`${t("builder.pick")}: ${t("builder.column")} ${index + 1}`}
                                                onClick={() => toggleArm(slot)}
                                            />
                                        </Armable>
                                        <span className="text-gm-cyan [font-family:var(--font-code)] font-bold">=</span>
                                        <ValueInput
                                            value={entry.value}
                                            numeric={numeric(entry.column)}
                                            label={t("builder.newValue", { column: label })}
                                            onFocus={() => setActive({ list: "set", index, valueIndex: 0 })}
                                            onChange={value => update({ value })}
                                        />
                                        <RemoveButton
                                            label={t("builder.removeColumn", { column: label })}
                                            onClick={() => {
                                                onChange({ ...model, set: model.set.filter((_, at) => at !== index) });
                                                setActive(undefined);
                                            }}
                                        />
                                    </div>
                                    {active?.list === "set" && active.index === index && (
                                        <ValueSuggestions
                                            id={`${baseId}-set-${index}`}
                                            values={suggestions}
                                            onUse={applySuggestion}
                                        />
                                    )}
                                </div>
                            );
                        })}
                        <AddButton
                            label={t("builder.addSet")}
                            onClick={() => onChange({ ...model, set: [...model.set, { column: "", value: "" }] })}
                        />
                    </ClauseRow>
                    {conditionRows}
                </>
            );
            break;
        case "delete":
            clauses = (
                <>
                    <ClauseRow keyword="DELETE FROM">{tableSlot}</ClauseRow>
                    {conditionRows}
                </>
            );
            break;
    }

    const problemId = `${baseId}-problem`;
    const canRun = problems.length === 0 && !disabled && !busy;

    const run = async () => {
        if (!canRun) return;
        if (model.kind === "select") {
            onRun(sql);
            return;
        }
        if (model.kind === "insert") {
            setConfirm({ sql, insert: true, allRows: false });
            return;
        }
        let rows: number | undefined;
        if (dbId !== undefined) {
            const outcome = await getEngine()
                .exec(dbId, countSql(model, schema))
                .catch(() => undefined);
            const value = outcome?.ok ? outcome.results[0]?.rows[0]?.[0] : undefined;
            if (value !== undefined) rows = Number(value);
        }
        setConfirm({ sql, insert: false, rows, allRows: model.where.length === 0 });
    };

    // Run is not rendered while the confirmation is open, so it can only take the focus back once
    // the confirmation is gone.
    const closeConfirm = () => {
        returnFocus.current = true;
        setConfirm(undefined);
    };

    return (
        <section
            aria-label={t("builder.label")}
            className={`sheet flex min-w-0 flex-col shadow-[0_6px_0_var(--color-gm-line)] ${className}`}>
            <div className="sheet-head">
                <span className="sheet-tab">
                    <Blocks className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("builder.label")}
                </span>
                <span className="sheet-title" />
            </div>
            <div className="flex flex-col gap-4 p-3 sm:p-4">
                <div
                    role="group"
                    aria-label={t("builder.kind.label")}
                    className="border-gm-line bg-gm-gutter flex w-fit max-w-full flex-wrap overflow-hidden rounded-[8px] border-2">
                    {BUILDER_KINDS.map(kind => {
                        const on = model.kind === kind;
                        return (
                            <button
                                key={kind}
                                type="button"
                                aria-pressed={on}
                                onClick={() => {
                                    onChange(switchKind(model, kind));
                                    setActive(undefined);
                                    onArm(undefined);
                                }}
                                className={`focus-visible:outline-gm-cyan border-gm-line flex min-h-11 cursor-pointer flex-col items-start justify-center px-3 py-1 text-start leading-tight transition-colors duration-150 ease-[var(--ease-out-expo)] not-first:border-s focus-visible:outline-3 focus-visible:-outline-offset-3 motion-reduce:transition-none ${
                                    on
                                        ? "bg-gm-grape text-gm-ink"
                                        : "text-gm-ink-soft hover:bg-gm-deep hover:text-gm-ink"
                                }`}>
                                <span className="[font-family:var(--font-code)] text-[13px] font-bold">
                                    {KIND_KEYWORDS[kind]}
                                </span>
                                <span className="text-[11px]">{t(`builder.kind.${kind}`)}</span>
                            </button>
                        );
                    })}
                </div>

                {armed && (
                    <div className="border-gm-cyan bg-gm-deep flex flex-wrap items-center justify-between gap-2 rounded-[8px] border-2 border-dashed px-3 py-2 text-sm">
                        <p className="text-gm-ink" role="status">
                            {t("builder.picking")}
                        </p>
                        <Button type="button" variant="ghost" size="sm" onClick={() => onArm(undefined)}>
                            {t("builder.pickCancel")}
                        </Button>
                    </div>
                )}

                {/* One clause per row, split by the sheet's quiet rules. */}
                <div className="[&>*+*]:border-gm-rule flex flex-col gap-4 [&>*+*]:border-t [&>*+*]:pt-4">
                    {clauses}
                </div>
            </div>

            {/* The statement so far, in the gutter colour like the console's input row. */}
            <div className="border-gm-line bg-gm-gutter border-y-2 px-3 py-2.5 sm:px-4">
                <p
                    id={`${baseId}-preview`}
                    className="text-gm-ink-dim mb-1 [font-family:var(--font-code)] text-xs font-semibold">
                    {t("builder.preview")}
                </p>
                <code
                    aria-labelledby={`${baseId}-preview`}
                    aria-live="polite"
                    className="block [font-family:var(--font-code)] text-[13px] leading-[1.6] break-words whitespace-pre-wrap">
                    <span className="sr-only">{previewText}</span>
                    <span aria-hidden="true">
                        <Preview segments={segments} />
                    </span>
                </code>
            </div>

            <div className="p-3 sm:p-4">
                {confirm ? (
                    <div
                        key="confirm"
                        role="group"
                        aria-labelledby={`${baseId}-confirm`}
                        onKeyDown={event => {
                            if (event.key === "Escape") closeConfirm();
                        }}
                        className="border-gm-coral-edge bg-gm-deep flex flex-col gap-3 rounded-[8px] border-2 p-3">
                        <div className="flex items-start gap-2">
                            <TriangleAlert className="text-gm-coral mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            <div className="min-w-0 text-sm">
                                <p id={`${baseId}-confirm`} className="text-gm-ink font-semibold">
                                    {t("builder.confirm.title")}
                                </p>
                                <p className="text-gm-ink-soft">
                                    {confirm.insert
                                        ? t("builder.confirm.insert")
                                        : confirm.rows === undefined
                                          ? t("builder.confirm.uncounted")
                                          : confirm.rows === 0
                                            ? t("builder.confirm.noRows")
                                            : confirm.rows === 1
                                              ? t("builder.confirm.oneRow")
                                              : t("builder.confirm.rows", { count: confirm.rows })}{" "}
                                    {confirm.allRows && confirm.rows !== 0 && t("builder.confirm.allRows")}
                                </p>
                                <p className="text-gm-ink-dim mt-1 text-xs">{t("builder.confirm.undo")}</p>
                            </div>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <Button
                                ref={confirmRef}
                                type="button"
                                variant="destructive"
                                disabled={!canRun}
                                onClick={() => {
                                    onRun(confirm.sql);
                                    closeConfirm();
                                }}>
                                {t("builder.confirm.run")}
                            </Button>
                            <Button type="button" variant="outline" onClick={closeConfirm}>
                                {t("builder.confirm.cancel")}
                            </Button>
                        </div>
                    </div>
                ) : (
                    <div key="actions" className="flex flex-col gap-2">
                        {problems.length > 0 && (
                            <p id={problemId} className="text-gm-ink-dim text-xs">
                                {t(`builder.problem.${problems[0]!}`)}
                            </p>
                        )}
                        <div className="flex flex-wrap gap-2">
                            <Button
                                ref={runRef}
                                type="button"
                                onClick={() => void run()}
                                // Only marked while a statement runs: a disabled button drops the focus,
                                // and a keyboard user would land at the top of the page after every run.
                                disabled={problems.length > 0 || disabled}
                                aria-disabled={busy || undefined}
                                aria-describedby={problems.length > 0 ? problemId : undefined}>
                                {busy ? (
                                    <Loader2
                                        className="h-4 w-4 animate-spin motion-reduce:animate-none"
                                        aria-hidden="true"
                                    />
                                ) : (
                                    <CornerDownLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden="true" />
                                )}
                                {t("builder.run")}
                            </Button>
                            <Button type="button" variant="outline" onClick={() => onOpenInConsole(sql)}>
                                <SquareTerminal className="h-4 w-4" aria-hidden="true" />
                                {t("builder.openInConsole")}
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                onClick={() => {
                                    onStartOver();
                                    setActive(undefined);
                                }}>
                                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                                {t("builder.startOver")}
                            </Button>
                        </div>
                    </div>
                )}
            </div>
        </section>
    );
}

const columnChip = (on: boolean) =>
    `focus-visible:outline-gm-cyan flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[6px] border-2 px-2.5 [font-family:var(--font-code)] text-[13px] font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 motion-reduce:transition-none ${
        on ? "border-gm-cyan bg-gm-cyan/10 text-gm-cyan" : "border-gm-line text-gm-ink-soft hover:border-gm-grape-hi"
    }`;
