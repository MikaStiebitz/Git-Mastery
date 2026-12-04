"use client";

import {
    ArrowLeft,
    ArrowRight,
    Check,
    ChevronDown,
    KeyRound,
    Link2,
    Merge,
    Network,
    Play,
    Table2,
    type LucideIcon,
} from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import {
    CHAPTER_SLUGS,
    chapterLabel,
    chapterNumber,
    chapterPath,
    neighbours,
    type ChapterSlug,
} from "~/lib/learn/chapters";
import { setChapterRead, useLearnState } from "~/lib/learn/progress";
import { useHydrated } from "~/lib/progress";

import { PageLayout } from "../layout/PageLayout";

export const CHAPTER_ICON: Record<ChapterSlug, LucideIcon> = {
    tables: Table2,
    keys: KeyRound,
    relationships: Link2,
    "er-diagrams": Network,
    joins: Merge,
    "next-steps": Play,
};

/** Read ticks, but only after hydration, so the static HTML never depends on this device. */
export function useReadTicks() {
    const state = useLearnState();
    const hydrated = useHydrated();
    const isRead = (slug: ChapterSlug) => hydrated && Boolean(state.read[slug]);
    const count = CHAPTER_SLUGS.filter(isRead).length;
    return { isRead, count };
}

function ReadMark({ read, className = "" }: { read: boolean; className?: string }) {
    const { t } = useI18n();
    return (
        <span
            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[5px] border-2 ${
                read ? "border-gm-lime-edge bg-gm-lime text-gm-void" : "border-gm-line bg-gm-void"
            } ${className}`}>
            {read && <Check className="h-3 w-3" strokeWidth={4} aria-hidden="true" />}
            <span className="sr-only">{read ? t("learn.state.read") : t("learn.state.unread")}</span>
        </span>
    );
}

/** The chapter list in the sidebar: one row per chapter, the open one marked in the gutter. */
function Toc({ current }: { current: ChapterSlug }) {
    const { t } = useI18n();
    const { isRead, count } = useReadTicks();
    return (
        <nav aria-label={t("learn.toc.label")} className="sheet overflow-hidden">
            <div className="sheet-head">
                <Link
                    href="/learn/"
                    className="sheet-tab hover:text-gm-ink focus-visible:outline-gm-cyan focus-visible:-outline-offset-4">
                    {t("learn.tab")}
                </Link>
                <span className="sheet-title" />
                <span className="sheet-meta" title={t("learn.toc.read", { read: count, total: CHAPTER_SLUGS.length })}>
                    <span aria-hidden="true">
                        {count}/{CHAPTER_SLUGS.length}
                    </span>
                    <span className="sr-only">{t("learn.toc.read", { read: count, total: CHAPTER_SLUGS.length })}</span>
                </span>
            </div>
            <ol>
                {CHAPTER_SLUGS.map(slug => {
                    const active = slug === current;
                    return (
                        <li key={slug} className="border-gm-rule border-b last:border-b-0">
                            <Link
                                href={chapterPath(slug)}
                                aria-current={active ? "page" : undefined}
                                className={`group focus-visible:outline-gm-cyan grid grid-cols-[2.5rem_minmax(0,1fr)_auto] items-center gap-x-3 py-2.5 pe-3 text-sm transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-3 ${
                                    active
                                        ? "mark-amber text-gm-ink"
                                        : "text-gm-ink-soft hover:bg-gm-deep/60 hover:text-gm-ink"
                                }`}>
                                <span
                                    className={`border-gm-line self-stretch border-e pe-2.5 pt-0.5 text-end [font-family:var(--font-code)] text-xs ${active ? "text-gm-cyan" : "text-gm-ink-dim"}`}>
                                    {chapterLabel(slug)}
                                </span>
                                <span className={`leading-snug ${active ? "font-semibold" : ""}`}>
                                    {t(`learn.chapter.${slug}.title`)}
                                </span>
                                <ReadMark read={isRead(slug)} />
                            </Link>
                        </li>
                    );
                })}
            </ol>
        </nav>
    );
}

/** On phones: a slim bar under the navigation with the chapter, a list and the two neighbours. */
function MobileBar({ current }: { current: ChapterSlug }) {
    const { t } = useI18n();
    const { isRead } = useReadTicks();
    const { previous, next } = neighbours(current);
    const step =
        "focus-visible:outline-gm-cyan text-gm-ink-soft hover:text-gm-ink flex h-10 w-10 shrink-0 items-center justify-center rounded-lg focus-visible:outline-3 focus-visible:-outline-offset-2";

    return (
        <nav
            aria-label={t("learn.pager.label")}
            className="border-gm-line bg-gm-void sticky top-[calc(4rem+2px)] z-(--z-sticky) -mx-4 border-b-2 px-2 lg:hidden">
            <div className="flex items-center gap-1">
                {previous ? (
                    <Link
                        href={chapterPath(previous)}
                        className={step}
                        aria-label={`${t("learn.pager.previous")}: ${t(`learn.chapter.${previous}.title`)}`}>
                        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                ) : (
                    <span className="h-10 w-10 shrink-0" />
                )}
                <details className="group relative min-w-0 flex-1">
                    <summary className="focus-visible:outline-gm-cyan flex h-11 cursor-pointer list-none items-center justify-center gap-2 rounded-lg px-2 text-sm focus-visible:outline-3 focus-visible:-outline-offset-2 [&::-webkit-details-marker]:hidden">
                        <span className="text-gm-cyan [font-family:var(--font-code)] text-xs">
                            {chapterLabel(current)}/{String(CHAPTER_SLUGS.length).padStart(2, "0")}
                        </span>
                        <span className="text-gm-ink truncate font-semibold">
                            {t(`learn.chapter.${current}.title`)}
                        </span>
                        <ChevronDown
                            className="text-gm-ink-dim h-4 w-4 shrink-0 transition-transform group-open:rotate-180 motion-reduce:transition-none"
                            aria-hidden="true"
                        />
                        <span className="sr-only">{t("learn.pager.menu")}</span>
                    </summary>
                    <ol className="sheet bg-gm-night absolute inset-x-0 top-full z-(--z-dropdown) mt-1 overflow-hidden shadow-[0_6px_0_var(--color-gm-line)]">
                        {CHAPTER_SLUGS.map(slug => (
                            <li key={slug} className="border-gm-rule border-b last:border-b-0">
                                <Link
                                    href={chapterPath(slug)}
                                    aria-current={slug === current ? "page" : undefined}
                                    className={`focus-visible:outline-gm-cyan flex min-h-11 items-center gap-3 px-3 py-2 text-sm focus-visible:outline-3 focus-visible:-outline-offset-3 ${slug === current ? "mark-amber text-gm-ink font-semibold" : "text-gm-ink-soft"}`}>
                                    <span className="text-gm-ink-dim w-5 [font-family:var(--font-code)] text-xs">
                                        {chapterLabel(slug)}
                                    </span>
                                    <span className="flex-1">{t(`learn.chapter.${slug}.title`)}</span>
                                    <ReadMark read={isRead(slug)} />
                                </Link>
                            </li>
                        ))}
                    </ol>
                </details>
                {next ? (
                    <Link
                        href={chapterPath(next)}
                        className={step}
                        aria-label={`${t("learn.pager.next")}: ${t(`learn.chapter.${next}.title`)}`}>
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                ) : (
                    <span className="h-10 w-10 shrink-0" />
                )}
            </div>
        </nav>
    );
}

function ReadToggle({ slug }: { slug: ChapterSlug }) {
    const { t } = useI18n();
    const { isRead } = useReadTicks();
    const read = isRead(slug);
    return (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
            <button
                type="button"
                aria-pressed={read}
                onClick={() => setChapterRead(slug, !read)}
                className={`btn-arcade btn-arcade-sm ${read ? "btn-arcade-lime" : "btn-arcade-night"}`}>
                <span
                    className={`flex h-5 w-5 items-center justify-center rounded-[5px] border-2 ${read ? "border-gm-void/40" : "border-gm-line bg-gm-void"}`}
                    aria-hidden="true">
                    {read && <Check className="h-3 w-3" strokeWidth={4} />}
                </span>
                {read ? t("learn.isRead") : t("learn.markRead")}
            </button>
            <p className="text-gm-ink-dim text-xs">{t("learn.markHint")}</p>
        </div>
    );
}

function Pager({ slug }: { slug: ChapterSlug }) {
    const { t } = useI18n();
    const { previous, next } = neighbours(slug);
    const card =
        "sheet group focus-visible:outline-gm-cyan flex min-h-20 flex-col justify-center gap-1 px-4 py-3 transition-colors duration-150 hover:border-gm-grape-hi focus-visible:outline-3 focus-visible:outline-offset-2";
    return (
        <nav aria-label={t("learn.pager.label")} className="mt-8 grid gap-3 sm:grid-cols-2">
            {previous ? (
                <Link href={chapterPath(previous)} rel="prev" className={card}>
                    <span className="text-gm-ink-dim flex items-center gap-1.5 text-xs font-semibold">
                        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                        {t("learn.pager.previous")}
                    </span>
                    <span className="text-gm-ink font-semibold">
                        <span className="text-gm-cyan me-2 [font-family:var(--font-code)] text-sm">
                            {chapterLabel(previous)}
                        </span>
                        {t(`learn.chapter.${previous}.title`)}
                    </span>
                </Link>
            ) : (
                <Link href="/learn/" className={card}>
                    <span className="text-gm-ink-dim flex items-center gap-1.5 text-xs font-semibold">
                        <ArrowLeft className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                        {t("learn.pager.all")}
                    </span>
                    <span className="text-gm-ink font-semibold">{t("learn.index.title")}</span>
                </Link>
            )}
            {next ? (
                <Link href={chapterPath(next)} rel="next" className={`${card} sm:items-end sm:text-end`}>
                    <span className="text-gm-ink-dim flex items-center gap-1.5 text-xs font-semibold">
                        {t("learn.pager.next")}
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                    </span>
                    <span className="text-gm-ink font-semibold">
                        <span className="text-gm-cyan me-2 [font-family:var(--font-code)] text-sm">
                            {chapterLabel(next)}
                        </span>
                        {t(`learn.chapter.${next}.title`)}
                    </span>
                </Link>
            ) : (
                <Link href="/learn/" className={`${card} sm:items-end sm:text-end`}>
                    <span className="text-gm-ink-dim flex items-center gap-1.5 text-xs font-semibold">
                        {t("learn.pager.all")}
                        <ArrowRight className="h-3.5 w-3.5 rtl:rotate-180" aria-hidden="true" />
                    </span>
                    <span className="text-gm-ink font-semibold">{t("learn.index.title")}</span>
                </Link>
            )}
        </nav>
    );
}

/** One chapter page: the sidebar (or the phone bar), the chapter's head, its body and the pager. */
export function LearnShell({ slug, lede, children }: { slug: ChapterSlug; lede: string; children: ReactNode }) {
    const { t } = useI18n();
    const Icon = CHAPTER_ICON[slug];
    return (
        <PageLayout>
            <div className="container mx-auto px-4">
                <MobileBar current={slug} />
                <div className="pt-8 pb-20 sm:pt-12 lg:grid lg:grid-cols-[15.5rem_minmax(0,1fr)] lg:gap-12 xl:gap-16">
                    <aside className="hidden lg:block">
                        <div className="sticky top-24">
                            <Toc current={slug} />
                        </div>
                    </aside>
                    <article className="max-w-[52rem] min-w-0">
                        <header className="mb-12">
                            <p className="text-gm-ink-dim flex items-center gap-2 [font-family:var(--font-code)] text-sm">
                                <Icon className="text-gm-cyan h-4 w-4" aria-hidden="true" />
                                <Link
                                    href="/learn/"
                                    className="hover:text-gm-ink rounded underline-offset-4 hover:underline">
                                    {t("learn.tab")}
                                </Link>
                                <span aria-hidden="true">/</span>
                                <span>{chapterLabel(slug)}</span>
                                <span className="sr-only">
                                    {t("learn.chapterOf", { number: chapterNumber(slug), total: CHAPTER_SLUGS.length })}
                                </span>
                            </p>
                            <h1 className="font-display text-gm-ink mt-3 text-[clamp(1.75rem,5.4vw,3rem)] leading-[1.02] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                                {t(`learn.chapter.${slug}.title`)}
                            </h1>
                            <p className="text-gm-ink-soft mt-5 max-w-[56ch] text-lg leading-relaxed text-pretty sm:text-xl">
                                {lede}
                            </p>
                        </header>

                        {children}

                        <footer className="border-gm-line mt-16 border-t-2 pt-8">
                            <ReadToggle slug={slug} />
                            <Pager slug={slug} />
                        </footer>
                    </article>
                </div>
            </div>
        </PageLayout>
    );
}
