"use client";

import type { ResultSet, SqlType } from "@mastery/sql-engine";

import { useI18n } from "~/contexts/LanguageContext";

/** Numbers sit on the right like in every spreadsheet, so digits line up. */
const alignEnd = (type: SqlType | undefined) => type === "integer" || type === "real";

/**
 * What a result column holds, read from its values: SQLite types values, not columns, so the first
 * value that is not NULL decides. A column of NULLs, or of mixed values, gets no tag.
 */
export function columnTypes(set: ResultSet): (SqlType | undefined)[] {
    return set.columns.map((_, column) => {
        const types = new Set(set.types.map(row => row[column]).filter(type => type && type !== "null"));
        return types.size === 1 ? [...types][0] : undefined;
    });
}

interface ResultTableProps {
    set: ResultSet;
    className?: string;
}

/**
 * One result set as a sheet grid, in the same grammar as the table view: amber column names with
 * their type in dim mono underneath, quiet rules, no row numbers (a result's rows have no identity
 * to mark). Cells show SQLite's own rendering (`3.0` stays `3.0`), NULL is dimmed and italic so it
 * never reads as the text "NULL", and a wide result scrolls sideways inside its frame.
 */
export function ResultTable({ set, className = "" }: ResultTableProps) {
    const { t } = useI18n();
    const count = set.rows.length;
    const types = columnTypes(set);

    return (
        <figure className={`my-2 max-w-full ${className}`}>
            <div className="data-frame gm-scroll">
                <table className="data-grid">
                    <thead>
                        <tr>
                            {set.columns.map((column, index) => (
                                <th
                                    key={index}
                                    scope="col"
                                    className={alignEnd(types[index]) ? "text-end" : "text-start"}>
                                    <span className="block">{column}</span>
                                    {types[index] && <span className="type-tag block font-normal">{types[index]}</span>}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {set.display.map((row, rowIndex) => (
                            <tr key={rowIndex}>
                                {row.map((cell, column) => {
                                    const type = set.types[rowIndex]?.[column];
                                    const isNull = type === "null";
                                    return (
                                        <td
                                            key={column}
                                            className={`${alignEnd(type) ? "text-end" : "text-start"} ${
                                                isNull ? "text-gm-ink-dim italic" : ""
                                            }`}>
                                            {isNull ? t("console.null") : cell}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <figcaption className="sheet-caption mt-1">
                {count === 0 ? t("console.noRows") : count === 1 ? t("console.row") : t("console.rows", { count })}
                {set.truncated ? ` · ${t("console.truncated", { count })}` : ""}
            </figcaption>
        </figure>
    );
}
