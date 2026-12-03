"use client";

import { useEffect, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";

/**
 * The title-screen attract mode: a query types itself, then its rows appear. The rows are the real
 * answer from the Byte Shop data, so the demo is a promise the first levels keep. With reduced
 * motion every query is shown complete and nothing moves.
 */

interface Demo {
    query: string;
    columns: string[];
    rows: string[][];
    numeric: boolean[];
}

const DEMOS: Demo[] = [
    {
        query: "SELECT name, price\nFROM products\nWHERE price < 20;",
        columns: ["name", "price"],
        rows: [
            ["Memory Card", "9.99"],
            ["Space Lords", "14.99"],
            ["Pixel Puzzle", "12.49"],
        ],
        numeric: [false, true],
    },
    {
        query: "SELECT DISTINCT category\nFROM products;",
        columns: ["category"],
        rows: [["Game"], ["Console"], ["Accessory"]],
        numeric: [false],
    },
    {
        query: "SELECT name, city\nFROM customers\nWHERE email IS NULL;",
        columns: ["name", "city"],
        rows: [
            ["Ben Okafor", "Hamburg"],
            ["Emil Novak", "Berlin"],
            ["Hana Sato", "Leipzig"],
        ],
        numeric: [false, false],
    },
];

const TYPE_MS = 45;
const HOLD_MS = 3800;

export function HeroDemo() {
    const { t } = useI18n();
    const [demoIndex, setDemoIndex] = useState(0);
    // Characters typed so far; the full query on the server and for reduced motion.
    const [typed, setTyped] = useState(Number.POSITIVE_INFINITY);
    const demo = DEMOS[demoIndex]!;
    const done = typed >= demo.query.length;

    useEffect(() => {
        if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        let timer: number;
        let index = 0;
        let position = 0;
        setTyped(0);
        const step = () => {
            const query = DEMOS[index]!.query;
            if (position < query.length) {
                position++;
                setTyped(position);
                timer = window.setTimeout(step, query[position - 1] === "\n" ? TYPE_MS * 4 : TYPE_MS);
                return;
            }
            timer = window.setTimeout(() => {
                index = (index + 1) % DEMOS.length;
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
        <figure
            aria-label={t("home.demoLabel")}
            className="gm-panel overflow-hidden shadow-[10px_10px_0_0_var(--color-gm-cyan)] rtl:shadow-[-10px_10px_0_0_var(--color-gm-cyan)]">
            <div className="border-gm-line flex items-center gap-2.5 border-b-2 bg-[color-mix(in_oklab,var(--color-gm-line)_28%,var(--color-gm-night))] px-3 py-1.5">
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                    <span className="bg-gm-cyan absolute inset-0 animate-pulse rounded-full opacity-35 motion-reduce:animate-none" />
                    <span className="bg-gm-cyan absolute inset-[3px] rounded-full" />
                </span>
                <span className="text-gm-ink [font-family:var(--font-code)] text-xs">{t("home.demoPath")}</span>
            </div>
            <div
                className="min-h-[19rem] px-4 py-4 [font-family:var(--font-code)] text-[13px] leading-[1.7] sm:text-sm"
                aria-hidden="true">
                {shown.split("\n").map((line, index, lines) => (
                    <div key={index} className="flex gap-2">
                        <span className="text-gm-lime shrink-0 font-bold">{index === 0 ? "sql>" : "...>"}</span>
                        <span className="text-gm-ink whitespace-pre">
                            {line}
                            {index === lines.length - 1 && !done && (
                                <span className="bg-gm-lime animate-caret ms-px inline-block h-[1.1em] w-[0.55em] translate-y-[0.2em]" />
                            )}
                        </span>
                    </div>
                ))}
                {done && (
                    <div className="border-gm-line mt-3 overflow-hidden rounded-[0.7rem] border-2">
                        <table className="sql-grid w-full">
                            <thead>
                                <tr>
                                    {demo.columns.map((column, index) => (
                                        <th
                                            key={column}
                                            className={`bg-gm-deep text-gm-cyan border-gm-line border-b-2 px-3 py-1.5 font-semibold [&:not(:first-child)]:border-s ${
                                                demo.numeric[index] ? "text-end" : "text-start"
                                            }`}>
                                            {column}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {demo.rows.map((row, rowIndex) => (
                                    <tr key={rowIndex} className="odd:bg-gm-void/40">
                                        {row.map((cell, index) => (
                                            <td
                                                key={index}
                                                className={`border-gm-line/60 text-gm-ink px-3 py-1 [&:not(:first-child)]:border-s ${
                                                    demo.numeric[index] ? "text-end" : "text-start"
                                                }`}>
                                                {cell}
                                            </td>
                                        ))}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <p className="text-gm-ink-dim bg-gm-void px-3 py-1 text-xs">
                            {t("console.rows", { count: demo.rows.length })}
                        </p>
                    </div>
                )}
            </div>
        </figure>
    );
}
