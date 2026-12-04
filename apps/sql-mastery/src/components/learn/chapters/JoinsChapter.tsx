"use client";

import { Info, Play } from "lucide-react";
import { useMemo, useState } from "react";

import { RichText } from "~/components/RichText";
import { useI18n } from "~/contexts/LanguageContext";
import { COURSES, visibleSeed } from "~/content";
import { SELF_JOIN_SQL } from "~/lib/learn/experiments";
import { JOIN_KEYWORD, JOIN_TYPES } from "~/lib/learn/joins";
import { useSqlRun } from "~/lib/learn/run";

import { JoinLab } from "../JoinLab";
import { LearnShell } from "../LearnShell";
import { Bullets, Figure, P, Section, SqlBlock, TryHint } from "../primitives";
import { VennIcon } from "../VennIcon";

/** The Venn sketches next to each other, with the list of why they are only a sketch. */
function VennNote() {
    const { t } = useI18n();
    return (
        <>
            <P text={t("learn.joins.venn.body")} />
            <Figure>
                <ul className="grid grid-cols-3 gap-2 sm:grid-cols-5" aria-hidden="true">
                    {JOIN_TYPES.map(type => (
                        <li key={type} className="sheet flex flex-col items-center gap-2 px-2 py-3">
                            <VennIcon type={type} className="h-9 w-14" />
                            <span className="text-gm-ink-soft [font-family:var(--font-code)] text-[0.6875rem] font-bold">
                                {JOIN_KEYWORD[type]}
                            </span>
                        </li>
                    ))}
                </ul>
            </Figure>
            <Bullets items={[t("learn.joins.venn.1"), t("learn.joins.venn.2"), t("learn.joins.venn.3")]} />
            <P text={t("learn.joins.venn.end")} className="text-gm-ink mt-5 font-semibold" />
        </>
    );
}

/** A self join on the whole Byte Shop, run on request. */
function SelfJoin() {
    const { t } = useI18n();
    const seed = useMemo(() => visibleSeed(COURSES[0]!), []);
    const [started, setStarted] = useState(false);
    const run = useSqlRun(seed, started ? SELF_JOIN_SQL : null);
    const set = run.status === "done" && run.outcome.ok ? run.outcome.results[0] : undefined;

    return (
        <Figure>
            <div className="sheet overflow-hidden">
                <div className="sheet-head">
                    <span className="sheet-tab">self-join.sql</span>
                    <span className="sheet-title" />
                    <span className="sheet-meta">byte-shop.db</span>
                </div>
                <SqlBlock code={SELF_JOIN_SQL} />
                <div className="border-gm-line border-t-2">
                    {set ? (
                        <div className="scroll-frame gm-scroll">
                            <table className="sql-grid w-full min-w-max">
                                <thead>
                                    <tr>
                                        {["a.name", "b.name", "a.city"].map((column, index) => (
                                            <th
                                                key={column}
                                                scope="col"
                                                className={`bg-gm-deep text-gm-cyan border-gm-line border-b-2 px-3 py-2 text-start font-semibold ${index > 0 ? "border-s border-s-[var(--color-gm-rule)]" : ""}`}>
                                                {column}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody>
                                    {set.display.map((row, rowIndex) => (
                                        <tr
                                            key={rowIndex}
                                            className="animate-row-in"
                                            style={{ animationDelay: `${rowIndex * 90}ms` }}>
                                            {row.map((cell, index) => (
                                                <td
                                                    key={index}
                                                    className={`text-gm-ink border-b border-b-[var(--color-gm-rule)] px-3 py-1.5 ${index > 0 ? "border-s border-s-[var(--color-gm-rule)]" : ""}`}>
                                                    {cell}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            <p className="sheet-caption px-4 py-2">{t("learn.rows", { count: set.rows.length })}</p>
                        </div>
                    ) : (
                        <div className="flex flex-wrap items-center gap-3 p-4">
                            <button
                                type="button"
                                onClick={() => setStarted(true)}
                                disabled={started}
                                className="btn-arcade btn-arcade-sm btn-arcade-grape">
                                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                                {t("learn.joins.self.run")}
                            </button>
                            {started && (
                                <span className="text-gm-ink-dim text-sm" role="status">
                                    {run.status === "failed" ? t("learn.failed") : t("learn.running")}
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </Figure>
    );
}

export function JoinsChapter() {
    const { t } = useI18n();
    return (
        <LearnShell slug="joins" lede={t("learn.joins.lede")}>
            <Section title={t("learn.joins.data.title")}>
                <P text={t("learn.joins.data.body")} />
            </Section>
            <Section title={t("learn.joins.lab.title")}>
                <TryHint text={t("learn.joins.lab.try")} />
                <Figure>
                    <JoinLab />
                </Figure>
                <p className="border-gm-grape-hi/60 text-gm-ink-soft mt-6 flex max-w-[62ch] gap-3 rounded-lg border-2 border-dashed px-4 py-3 text-sm leading-relaxed">
                    <Info className="text-gm-grape-hi mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    <span>
                        <RichText text={t("learn.joins.version")} />
                    </span>
                </p>
            </Section>
            <Section title={t("learn.joins.venn.title")}>
                <VennNote />
            </Section>
            <Section title={t("learn.joins.self.title")}>
                <P text={t("learn.joins.self.body")} />
                <SelfJoin />
            </Section>
        </LearnShell>
    );
}
