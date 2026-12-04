"use client";

import { ArrowRight, BookOpen, Check, Play } from "lucide-react";
import Link from "next/link";

import { useI18n } from "~/contexts/LanguageContext";
import { CHAPTER_SLUGS, chapterLabel, chapterNumber, chapterPath } from "~/lib/learn/chapters";

import { PageLayout } from "../layout/PageLayout";
import { ErDiagram } from "./ErDiagram";
import { CHAPTER_ICON, useReadTicks } from "./LearnShell";

/** /learn/: what the Basics are, the six chapters as one sheet, and where to start. */
export function LearnIndex() {
    const { t } = useI18n();
    const { isRead, count } = useReadTicks();
    const firstUnread = CHAPTER_SLUGS.find(slug => !isRead(slug));
    const startSlug = firstUnread ?? CHAPTER_SLUGS[0];
    const startLabel =
        count === 0
            ? t("learn.index.start")
            : firstUnread
              ? t("learn.index.continue", { number: chapterNumber(firstUnread) })
              : t("learn.index.again");

    return (
        <PageLayout>
            <div className="overflow-x-clip">
                <section className="relative isolate">
                    <div
                        className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(var(--color-gm-deep)_1.5px,transparent_1.6px)] [background-size:22px_22px] opacity-60"
                        aria-hidden="true"
                    />
                    <div className="container mx-auto grid items-center gap-12 px-4 pt-12 pb-16 sm:pt-16 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)] lg:gap-14 lg:pb-20">
                        <div className="max-w-[38rem]">
                            <p className="text-gm-cyan flex items-center gap-2 [font-family:var(--font-code)] text-sm">
                                <BookOpen className="h-4 w-4" aria-hidden="true" />
                                {t("learn.tab")}
                            </p>
                            <h1 className="font-display text-gm-ink mt-4 text-[clamp(2.1rem,6vw,4.25rem)] leading-[0.98] tracking-[0.01em] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                                {t("learn.index.title")}
                            </h1>
                            <p className="text-gm-ink-soft mt-6 text-lg leading-relaxed text-pretty sm:text-xl">
                                {t("learn.index.lede")}
                            </p>
                            <div className="mt-8 flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                                <Link href={chapterPath(startSlug)} className="btn-arcade btn-arcade-lime group">
                                    <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                                    {startLabel}
                                </Link>
                                <Link href="/#course" className="btn-arcade btn-arcade-sm btn-arcade-night">
                                    {t("learn.index.course")}
                                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                                </Link>
                            </div>
                            <p className="text-gm-ink-dim mt-5 text-sm">{t("learn.index.optional")}</p>
                        </div>
                        <div className="min-w-0">
                            <ErDiagram compact />
                        </div>
                    </div>
                </section>

                <section className="container mx-auto px-4 pb-24">
                    <nav
                        aria-label={t("learn.toc.label")}
                        className="sheet overflow-hidden shadow-[0_6px_0_var(--color-gm-line)]">
                        <div className="sheet-head">
                            <span className="sheet-tab">{t("learn.tab")}</span>
                            <span className="sheet-title">{t("learn.toc.label")}</span>
                            <span className="sheet-meta">
                                {t("learn.toc.read", { read: count, total: CHAPTER_SLUGS.length })}
                            </span>
                        </div>
                        <div
                            className="bg-gm-deep/50 border-gm-line text-gm-ink-dim hidden grid-cols-[3.5rem_minmax(0,1fr)_13rem] border-b-2 text-xs font-semibold sm:grid"
                            aria-hidden="true">
                            <span className="border-gm-line border-e px-4 py-2 text-end [font-family:var(--font-code)]">
                                {t("learn.toc.number")}
                            </span>
                            <span className="px-4 py-2">{t("learn.toc.chapter")}</span>
                            <span className="border-gm-rule border-s px-4 py-2">{t("learn.toc.state")}</span>
                        </div>
                        <ol>
                            {CHAPTER_SLUGS.map(slug => {
                                const Icon = CHAPTER_ICON[slug];
                                const read = isRead(slug);
                                return (
                                    <li key={slug} className="border-gm-rule border-b last:border-b-0">
                                        <Link
                                            href={chapterPath(slug)}
                                            className="group hover:bg-gm-deep/50 focus-visible:outline-gm-cyan grid grid-cols-[3rem_minmax(0,1fr)] transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-3 sm:grid-cols-[3.5rem_minmax(0,1fr)_13rem]">
                                            <span className="bg-gm-gutter border-gm-line text-gm-ink-dim group-hover:text-gm-cyan row-span-2 border-e px-3 pt-5 text-end [font-family:var(--font-code)] text-sm sm:row-span-1 sm:px-4">
                                                {chapterLabel(slug)}
                                            </span>
                                            <span className="min-w-0 px-4 py-4 sm:py-5">
                                                <span className="text-gm-ink flex items-center gap-2.5 text-lg font-semibold">
                                                    <Icon
                                                        className="text-gm-cyan h-4.5 w-4.5 shrink-0"
                                                        aria-hidden="true"
                                                    />
                                                    {t(`learn.chapter.${slug}.title`)}
                                                </span>
                                                <span className="text-gm-ink-soft mt-1 block max-w-[60ch] text-[0.9375rem] leading-relaxed">
                                                    {t(`learn.chapter.${slug}.summary`)}
                                                </span>
                                            </span>
                                            <span
                                                className={`sm:border-gm-rule flex items-center gap-2 px-4 pb-4 text-sm whitespace-nowrap sm:border-s sm:pb-0 ${read ? "text-gm-lime" : "text-gm-ink-dim"}`}>
                                                <span
                                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border-2 ${read ? "border-gm-lime-edge bg-gm-lime text-gm-void" : "border-gm-line bg-gm-void"}`}
                                                    aria-hidden="true">
                                                    {read && <Check className="h-3 w-3" strokeWidth={4} />}
                                                </span>
                                                {read ? t("learn.state.read") : t("learn.state.unread")}
                                            </span>
                                        </Link>
                                    </li>
                                );
                            })}
                        </ol>
                    </nav>
                </section>
            </div>
        </PageLayout>
    );
}
