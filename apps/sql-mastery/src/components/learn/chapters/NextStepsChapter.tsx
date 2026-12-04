"use client";

import { ArrowRight, BookOpen, Check, Copy, FlaskConical } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { PLAYGROUND_QUERIES } from "~/lib/learn/experiments";

import { LearnShell } from "../LearnShell";
import { Figure, P, Section, SqlBlock } from "../primitives";

type CopyState = "idle" | "copied" | "failed";

function CopyQuery({ id, sql }: { id: keyof typeof PLAYGROUND_QUERIES; sql: string }) {
    const { t } = useI18n();
    const [state, setState] = useState<CopyState>("idle");
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(sql);
            setState("copied");
        } catch {
            setState("failed");
        }
    };
    return (
        <div className="sheet overflow-hidden">
            <div className="sheet-head">
                <span className="sheet-tab">{id === "left" ? "left-join.sql" : "n-m.sql"}</span>
                <span className="sheet-title">{t(`learn.next.query.${id}`)}</span>
                <button
                    type="button"
                    onClick={() => void copy()}
                    className="sheet-meta text-gm-ink hover:bg-gm-night focus-visible:outline-gm-cyan cursor-pointer font-semibold focus-visible:outline-3 focus-visible:-outline-offset-3">
                    {state === "copied" ? (
                        <Check className="text-gm-lime h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                    ) : (
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span aria-live="polite">
                        {state === "copied"
                            ? t("learn.next.copied")
                            : state === "failed"
                              ? t("learn.next.copyFailed")
                              : t("learn.next.copy")}
                    </span>
                </button>
            </div>
            <SqlBlock code={sql} />
        </div>
    );
}

export function NextStepsChapter() {
    const { t } = useI18n();
    return (
        <LearnShell slug="next-steps" lede={t("learn.next.lede")}>
            <Section title={t("learn.next.course.title")}>
                <P text={t("learn.next.course.body")} />
                <Link href="/#course" className="btn-arcade btn-arcade-lime mt-5">
                    <BookOpen className="h-4 w-4" aria-hidden="true" />
                    {t("learn.next.course.button")}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
            </Section>
            <Section title={t("learn.next.playground.title")}>
                <P text={t("learn.next.playground.body")} />
                <Figure className="grid gap-4">
                    <CopyQuery id="left" sql={PLAYGROUND_QUERIES.left} />
                    <CopyQuery id="nm" sql={PLAYGROUND_QUERIES.nm} />
                </Figure>
                <Link href="/playground/" className="btn-arcade btn-arcade-grape mt-6">
                    <FlaskConical className="h-4 w-4" aria-hidden="true" />
                    {t("learn.next.playground.button")}
                </Link>
            </Section>
            <Section title={t("learn.next.recap.title")}>
                <ol className="sheet mt-2 overflow-hidden">
                    {([1, 2, 3, 4, 5] as const).map(n => (
                        <li
                            key={n}
                            className="border-gm-rule grid grid-cols-[2.5rem_minmax(0,1fr)] border-b last:border-b-0">
                            <span className="bg-gm-gutter border-gm-line text-gm-cyan flex justify-end border-e px-2.5 pt-3.5 [font-family:var(--font-code)] text-xs">
                                {String(n).padStart(2, "0")}
                            </span>
                            <p className="text-gm-ink-soft px-4 py-3 text-[0.9375rem] leading-relaxed">
                                {t(`learn.next.recap.${n}`)}
                            </p>
                        </li>
                    ))}
                </ol>
            </Section>
        </LearnShell>
    );
}
