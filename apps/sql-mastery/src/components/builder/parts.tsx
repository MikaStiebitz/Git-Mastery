"use client";

import { Button } from "@mastery/ui/button";
import { Crosshair, Plus, X } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { getEngine } from "~/lib/engine";
import { suggestionSql } from "~/lib/queryBuilder";

/**
 * One field style for every slot: the shared field's look (gm-field), written out because gm-field
 * also sets a full width, and a slot is only as wide as what goes in it.
 */
export const SLOT_FIELD =
    "bg-gm-void border-gm-line text-gm-ink placeholder:text-gm-ink-dim hover:border-gm-grape-hi focus-visible:border-gm-cyan focus-visible:outline-gm-cyan min-h-11 max-w-full rounded-[0.85rem] border-2 px-3 py-1.5 [font-family:var(--font-code)] text-sm leading-tight transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-55 motion-reduce:transition-none";

/** A clause: its keyword on the left (above, on a phone), its slots on the right. */
export function ClauseRow({ keyword, children }: { keyword: ReactNode; children: ReactNode }) {
    return (
        <div className="grid grid-cols-1 items-start gap-1.5 sm:grid-cols-[6.25rem_minmax(0,1fr)] sm:gap-3">
            <span className="text-gm-cyan pt-0 [font-family:var(--font-code)] text-sm font-bold sm:pt-3">
                {keyword}
            </span>
            <div className="flex min-w-0 flex-col gap-2">{children}</div>
        </div>
    );
}

/** A slot that can wait for a click in the table view gets a dashed outline while it waits. */
export function Armable({ armed, children }: { armed: boolean; children: ReactNode }) {
    return (
        <span
            className={`flex max-w-full min-w-0 items-center gap-1 rounded-[0.95rem] ${
                armed ? "outline-gm-cyan outline-2 outline-offset-2 outline-dashed" : ""
            }`}>
            {children}
        </span>
    );
}

export function PickButton({ armed, label, onClick }: { armed: boolean; label: string; onClick: () => void }) {
    return (
        <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-pressed={armed}
            aria-label={label}
            title={label}
            onClick={onClick}
            className={armed ? "text-gm-cyan bg-gm-deep" : ""}>
            <Crosshair className="h-4 w-4" aria-hidden="true" />
        </Button>
    );
}

export function RemoveButton({ label, onClick }: { label: string; onClick: () => void }) {
    return (
        <Button type="button" variant="ghost" size="icon" aria-label={label} title={label} onClick={onClick}>
            <X className="h-4 w-4" aria-hidden="true" />
        </Button>
    );
}

export function AddButton({ label, onClick, disabled }: { label: string; onClick: () => void; disabled?: boolean }) {
    return (
        <button
            type="button"
            onClick={onClick}
            disabled={disabled}
            className="border-gm-line text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink focus-visible:outline-gm-cyan flex min-h-11 w-fit cursor-pointer items-center gap-1.5 rounded-[0.85rem] border-2 border-dashed px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-60 motion-reduce:transition-none">
            <Plus className="h-4 w-4" aria-hidden="true" />
            {label}
        </button>
    );
}

/** A choice of names (tables or columns), with an empty first option while nothing is chosen. */
export function NameSelect({
    value,
    names,
    placeholder,
    label,
    onChange,
    disabled,
}: {
    value: string;
    names: readonly string[];
    placeholder: string;
    label: string;
    onChange: (name: string) => void;
    disabled?: boolean;
}) {
    const options = value && !names.includes(value) ? [value, ...names] : names;
    return (
        <select
            value={value}
            aria-label={label}
            disabled={disabled}
            onChange={event => onChange(event.target.value)}
            className={`${SLOT_FIELD} min-w-0`}>
            {!value && (
                <option value="" disabled>
                    {placeholder}
                </option>
            )}
            {options.map(name => (
                <option key={name} value={name}>
                    {name}
                </option>
            ))}
        </select>
    );
}

/** A value slot: plain text, quoted for SQL by the builder. */
export function ValueInput({
    value,
    label,
    numeric,
    onChange,
    onFocus,
    disabled,
}: {
    value: string;
    label: string;
    numeric?: boolean;
    onChange: (value: string) => void;
    onFocus?: () => void;
    disabled?: boolean;
}) {
    return (
        <input
            type="text"
            value={value}
            aria-label={label}
            inputMode={numeric ? "decimal" : "text"}
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            autoComplete="off"
            disabled={disabled}
            onFocus={onFocus}
            onChange={event => onChange(event.target.value)}
            className={`${SLOT_FIELD} w-32 min-w-0`}
        />
    );
}

/**
 * Up to eight values that a column really holds, read from the live data outside the graded console.
 * Values are fine here (unlike in the toolbox): the table view shows them anyway.
 */
export function useValueSuggestions(
    dbId: number | undefined,
    dataVersion: number,
    table: string | undefined,
    column: string | undefined,
): string[] {
    const [found, setFound] = useState<{ key: string; values: string[] }>();
    const key = `${dbId}|${dataVersion}|${table}|${column}`;
    useEffect(() => {
        if (dbId === undefined || !table || !column) return;
        let cancelled = false;
        getEngine()
            .exec(dbId, suggestionSql(table, column))
            .then(outcome => {
                if (cancelled || !outcome.ok) return;
                const rows = outcome.results[0]?.rows ?? [];
                setFound({ key, values: rows.map(row => String(row[0])) });
            })
            .catch(() => undefined);
        return () => {
            cancelled = true;
        };
    }, [dbId, table, column, key]);
    return found?.key === key ? found.values : [];
}

export function ValueSuggestions({
    values,
    onUse,
    id,
}: {
    values: readonly string[];
    onUse: (value: string) => void;
    id: string;
}) {
    const { t } = useI18n();
    if (values.length === 0) return null;
    return (
        <div role="group" aria-labelledby={id} className="flex flex-wrap items-center gap-1.5">
            <span id={id} className="text-gm-ink-dim text-xs">
                {t("builder.suggestions")}
            </span>
            {values.map(value => (
                <button
                    key={value}
                    type="button"
                    onClick={() => onUse(value)}
                    aria-label={t("builder.useValue", { value })}
                    className="bg-gm-deep text-gm-ink hover:bg-gm-line focus-visible:outline-gm-cyan flex min-h-11 max-w-[14rem] cursor-pointer items-center truncate rounded-[0.7rem] px-2.5 [font-family:var(--font-code)] text-xs transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 motion-reduce:transition-none">
                    <span className="truncate">{value}</span>
                </button>
            ))}
        </div>
    );
}
