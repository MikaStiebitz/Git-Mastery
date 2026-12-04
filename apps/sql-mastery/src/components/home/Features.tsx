"use client";

import { Check, X } from "lucide-react";
import type { ReactNode } from "react";

import { useI18n } from "~/contexts/LanguageContext";

/**
 * "What makes it different", shown instead of told: each claim comes with the console moment that
 * proves it. The rows are the real Byte Shop data (visible and hidden variant), so every example
 * here is one a learner can reproduce in the playground.
 */

const code = "[font-family:var(--font-code)]";

/** A bare console line: the prompt and what was typed. */
function Prompt({ children }: { children: ReactNode }) {
    return (
        <div className="flex gap-2">
            <span className="text-gm-lime shrink-0 font-bold" aria-hidden="true">
                sql&gt;
            </span>
            <code className="text-gm-ink break-words whitespace-pre-wrap">{children}</code>
        </div>
    );
}

/** A pass or fail stamp with a word for screen readers and for everyone else. */
function Verdict({ pass, children }: { pass: boolean; children: ReactNode }) {
    const Icon = pass ? Check : X;
    return (
        <span
            className={`inline-flex items-center gap-1 rounded-[5px] px-1.5 py-0.5 text-xs font-bold ${
                pass ? "bg-gm-lime text-gm-void" : "bg-gm-coral text-gm-void"
            }`}>
            <Icon className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
            {children}
        </span>
    );
}

/** A one-column result grid in the sheet grammar. Rows marked wrong are struck through in coral. */
function MiniGrid({ rows, wrong = [] }: { rows: string[]; wrong?: string[] }) {
    return (
        <div className="data-frame">
            <table className="data-grid">
                <thead>
                    <tr>
                        <th scope="col">
                            name
                            <span className="type-tag block font-normal">text</span>
                        </th>
                    </tr>
                </thead>
                <tbody>
                    {rows.map(row => (
                        <tr key={row} data-mark={wrong.includes(row) ? "removed" : undefined}>
                            <td
                                className={
                                    wrong.includes(row) ? "text-gm-coral! decoration-gm-coral line-through" : undefined
                                }>
                                {row}
                            </td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
}

/** A feature as a sheet: its number as the tab, a fact as the meta cell, then the claim and its proof. */
function Tile({
    number,
    meta,
    sticker,
    className = "",
    children,
}: {
    number: string;
    meta: string;
    sticker: string;
    className?: string;
    children: ReactNode;
}) {
    return (
        <article className={`sheet flex flex-col ${sticker} ${className}`}>
            <div className="sheet-head">
                <span className="sheet-tab">{number}</span>
                <span className="sheet-title" />
                <span className="sheet-meta">{meta}</span>
            </div>
            <div className="flex flex-1 flex-col gap-6 p-5 sm:p-6">{children}</div>
        </article>
    );
}

/** The console strip a tile proves its claim with: the gutter colour of the console's input row. */
const strip = `border-gm-line bg-gm-gutter rounded-[8px] border-2 px-4 py-3 text-[13px] leading-[1.7] ${code}`;

/**
 * What the three examples show. A test runs every query here against the Byte Shop data in real
 * SQLite, so the page cannot drift from what the console would answer.
 */
export const FEATURE_DEMO = {
    /** A typo, and SQLite's own message for it. */
    real: { query: "SELECT nme FROM products;", error: "no such column: nme" },
    /** Two ways to write "cheaper than 20" that return the same rows. */
    result: {
        queries: ["SELECT name FROM products\nWHERE price < 20;", "SELECT name FROM products\nWHERE NOT price >= 20;"],
        rows: ["Memory Card", "Space Lords", "Pixel Puzzle"],
    },
    /** Picking the sold-out products by id fits the visible rows and not the hidden ones. */
    hidden: {
        query: "SELECT name FROM products\nWHERE id IN (3, 5, 8);",
        visible: ["Arcade Stick", "Pocket Glow", "Space Lords"],
        hidden: ["Handheld Pro", "Link Cable", "Home Console X"],
        // In the hidden data only Link Cable (id 5) is sold out; the other two still have stock.
        wrong: ["Handheld Pro", "Home Console X"],
    },
};

export function Features() {
    const { t } = useI18n();

    return (
        <section className="container mx-auto px-4 py-24 sm:py-32" aria-labelledby="features-title">
            <h2
                id="features-title"
                className="font-display text-gm-ink max-w-3xl text-[clamp(1.8rem,4.6vw,3.6rem)] leading-[1.02] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                {t("home.features.title")}
            </h2>

            <div className="mt-12 grid gap-8 lg:grid-cols-12">
                {/* A real database: a typo gets SQLite's own answer. */}
                <Tile
                    number="01"
                    meta={t("home.features.real.meta")}
                    sticker="shadow-[8px_8px_0_var(--color-gm-cyan)] rtl:shadow-[-8px_8px_0_var(--color-gm-cyan)]"
                    className="lg:col-span-5">
                    <div>
                        <h3 className="font-display text-gm-ink text-xl leading-tight sm:text-2xl">
                            {t("home.features.real.title")}
                        </h3>
                        <p className="text-gm-ink-soft mt-3 leading-relaxed">{t("home.features.real.body")}</p>
                    </div>
                    <div className={`${strip} mt-auto`}>
                        <Prompt>{FEATURE_DEMO.real.query}</Prompt>
                        <p className="text-gm-coral mt-1 font-semibold">{FEATURE_DEMO.real.error}</p>
                    </div>
                </Tile>

                {/* Checked by result: two different queries, the same rows, both pass. */}
                <Tile
                    number="02"
                    meta={t("home.features.result.meta")}
                    sticker="shadow-[8px_8px_0_var(--color-gm-lime)] rtl:shadow-[-8px_8px_0_var(--color-gm-lime)]"
                    className="lg:col-span-7">
                    <div>
                        <h3 className="font-display text-gm-ink text-xl leading-tight sm:text-2xl">
                            {t("home.features.result.title")}
                        </h3>
                        <p className="text-gm-ink-soft mt-3 leading-relaxed">{t("home.features.result.body")}</p>
                    </div>
                    <div className="mt-auto grid gap-3 sm:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)] sm:items-center">
                        <ul className={`${strip} flex flex-col gap-2`}>
                            {FEATURE_DEMO.result.queries.map(query => (
                                <li key={query} className="flex flex-wrap items-start justify-between gap-x-3 gap-y-1">
                                    <Prompt>{query}</Prompt>
                                    <Verdict pass>{t("home.features.pass")}</Verdict>
                                </li>
                            ))}
                        </ul>
                        <div>
                            <MiniGrid rows={FEATURE_DEMO.result.rows} />
                            <p className="text-gm-lime mt-2 text-xs font-semibold">{t("home.features.result.same")}</p>
                        </div>
                    </div>
                </Tile>

                {/* No lucky guesses: picking ids fits the visible rows and fails on the hidden ones. */}
                <Tile
                    number="03"
                    meta={t("home.features.hidden.meta")}
                    sticker="shadow-[8px_8px_0_var(--color-gm-coral)] rtl:shadow-[-8px_8px_0_var(--color-gm-coral)]"
                    className="lg:col-span-12">
                    <div className="grid gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:items-center lg:gap-10">
                        <div>
                            <h3 className="font-display text-gm-ink text-xl leading-tight sm:text-2xl">
                                {t("home.features.hidden.title")}
                            </h3>
                            <p className="text-gm-ink-soft mt-3 leading-relaxed">{t("home.features.hidden.body")}</p>
                        </div>
                        <div className="flex min-w-0 flex-col gap-3">
                            <div className={strip}>
                                <p className="text-gm-ink-dim mb-1 font-sans text-xs">
                                    {t("home.features.hidden.task")}
                                </p>
                                <Prompt>{FEATURE_DEMO.hidden.query}</Prompt>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                                <div className="flex flex-col gap-2">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-gm-ink-soft text-sm font-semibold">
                                            {t("home.features.hidden.visible")}
                                        </span>
                                        <Verdict pass>{t("home.features.pass")}</Verdict>
                                    </div>
                                    <MiniGrid rows={FEATURE_DEMO.hidden.visible} />
                                </div>
                                <div className="flex flex-col gap-2">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-gm-ink-soft text-sm font-semibold">
                                            {t("home.features.hidden.hiddenData")}
                                        </span>
                                        <Verdict pass={false}>{t("home.features.fail")}</Verdict>
                                    </div>
                                    <MiniGrid rows={FEATURE_DEMO.hidden.hidden} wrong={FEATURE_DEMO.hidden.wrong} />
                                </div>
                            </div>
                        </div>
                    </div>
                </Tile>
            </div>
        </section>
    );
}
