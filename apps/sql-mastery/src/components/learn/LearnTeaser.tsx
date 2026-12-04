"use client";

import { ArrowRight, GraduationCap } from "lucide-react";
import Link from "next/link";

import { useI18n } from "~/contexts/LanguageContext";
import { CHAPTER_SLUGS } from "~/lib/learn/chapters";

import { useReadTicks } from "./LearnShell";

/** A slim sheet under the course map that points beginners to the Basics. */
export function LearnTeaser() {
    const { t } = useI18n();
    const { count } = useReadTicks();
    return (
        <aside className="sheet mt-14 overflow-hidden shadow-[8px_8px_0_var(--color-gm-grape-edge)] sm:mt-20">
            <div className="sheet-head">
                <span className="sheet-tab">
                    <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("learn.tab")}
                </span>
                <span className="sheet-title" />
                <span className="sheet-meta">{t("learn.toc.read", { read: count, total: CHAPTER_SLUGS.length })}</span>
            </div>
            <div className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:gap-8">
                <div className="min-w-0">
                    <h3 className="text-gm-ink text-lg font-semibold">{t("learn.teaser.title")}</h3>
                    <p className="text-gm-ink-soft mt-1 max-w-[56ch] text-[0.9375rem] leading-relaxed">
                        {t("learn.teaser.body")}
                    </p>
                </div>
                <Link href="/learn/" className="btn-arcade btn-arcade-sm btn-arcade-cyan shrink-0">
                    {t("learn.teaser.link")}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
            </div>
        </aside>
    );
}
