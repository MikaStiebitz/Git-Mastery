"use client";

import type { ResultSet, SqlType } from "@mastery/sql-engine";

import { useI18n } from "~/contexts/LanguageContext";

/** Numbers sit on the right like in every spreadsheet, so digits line up. */
const alignEnd = (type: SqlType | undefined) => type === "integer" || type === "real";

interface ResultTableProps {
    set: ResultSet;
    className?: string;
}

/**
 * One result set as a grid. Cells show SQLite's own rendering (`3.0` stays `3.0`), NULL is dimmed
 * and italic so it never reads as the text "NULL", and a wide result scrolls sideways inside its
 * frame instead of stretching the console.
 */
export function ResultTable({ set, className = "" }: ResultTableProps) {
    const { t } = useI18n();
    const count = set.rows.length;

    return (
        <figure className={`my-2 max-w-full ${className}`}>
            <div className="border-gm-line gm-scroll max-w-full overflow-x-auto rounded-[0.7rem] border-2">
                <table className="sql-grid w-max min-w-full">
                    <thead>
                        <tr>
                            {set.columns.map((column, index) => (
                                <th
                                    key={index}
                                    scope="col"
                                    className="bg-gm-deep text-gm-cyan border-gm-line border-b-2 px-3 py-1.5 text-start font-semibold whitespace-nowrap [&:not(:first-child)]:border-s">
                                    {column}
                                </th>
                            ))}
                        </tr>
                    </thead>
                    <tbody>
                        {set.display.map((row, rowIndex) => (
                            <tr key={rowIndex} className="odd:bg-gm-void/40">
                                {row.map((cell, column) => {
                                    const type = set.types[rowIndex]?.[column];
                                    const isNull = type === "null";
                                    return (
                                        <td
                                            key={column}
                                            className={`border-gm-line/60 px-3 py-1 whitespace-pre [&:not(:first-child)]:border-s ${
                                                alignEnd(type) ? "text-end" : "text-start"
                                            } ${isNull ? "text-gm-ink-dim italic" : "text-gm-ink"}`}>
                                            {isNull ? t("console.null") : cell}
                                        </td>
                                    );
                                })}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
            <figcaption className="text-gm-ink-dim mt-1 text-xs">
                {count === 0 ? t("console.noRows") : count === 1 ? t("console.row") : t("console.rows", { count })}
                {set.truncated ? ` · ${t("console.truncated", { count })}` : ""}
            </figcaption>
        </figure>
    );
}
