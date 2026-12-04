"use client";

import { ArrowRight, Check, Database, FlaskConical, Play, Star, Trophy } from "lucide-react";
import Link from "next/link";
import { Suspense } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { courseLevels, levelCode, levelPath } from "~/content";
import { currentCourse, EMPTY_PROGRESS, nextOpenLevel, summary, useHydrated, useProgress } from "~/lib/progress";

import { ClassBanner } from "../classroom/ClassBanner";
import { LearnTeaser } from "../learn/LearnTeaser";
import { PageLayout } from "../layout/PageLayout";
import { CourseMap, CourseMapFromUrl } from "./CourseMap";
import { Features } from "./Features";
import { SchemaHero } from "./SchemaHero";

const TICKER = [
    "SELECT",
    "FROM",
    "WHERE",
    "ORDER BY",
    "LIMIT",
    "DISTINCT",
    "LIKE",
    "IS NULL",
    "GROUP BY",
    "JOIN",
    "HAVING",
    "CASE",
    "UNION",
    "INSERT",
    "UPDATE",
    "DELETE",
    "CREATE TABLE",
];

function Ticker({ className = "" }: { className?: string }) {
    return (
        <div className="animate-marquee flex w-max motion-reduce:animate-none">
            {[0, 1].map(copy => (
                <ul key={copy} className={`flex shrink-0 items-center ${className}`} aria-hidden={copy === 1}>
                    {TICKER.map(word => (
                        <li key={word} className="flex items-center whitespace-nowrap">
                            {word}
                            <Star className="mx-6 h-[0.7em] w-[0.7em] fill-current" aria-hidden="true" />
                        </li>
                    ))}
                </ul>
            ))}
        </div>
    );
}

export function Home() {
    const { t, pick, language } = useI18n();
    const progress = useProgress();
    const hydrated = useHydrated();
    // XP, levels and stars count every course; "Continue" and "Up next" follow the current one.
    const stats = summary(progress);
    const course = currentCourse(hydrated ? progress : EMPTY_PROGRESS);
    const next = nextOpenLevel(progress, course);
    const started = hydrated && stats.completed > 0;
    const first = courseLevels(course)[0]!;

    const continueHref = levelPath((next ?? first).level.id);
    const nextEntry = next ?? first;

    return (
        <PageLayout>
            <ClassBanner className="container mx-auto px-4 pt-4" />
            <div className="overflow-x-clip">
                {/* ── Title screen ─────────────────────────────────────────── */}
                <section className="relative isolate overflow-hidden">
                    <div
                        className="pointer-events-none absolute inset-0 -z-10 [background-image:radial-gradient(var(--color-gm-deep)_1.5px,transparent_1.6px)] [background-size:22px_22px] opacity-70"
                        aria-hidden="true"
                    />
                    <div className="container mx-auto grid min-h-[calc(100svh-4rem)] items-center gap-12 px-4 pt-14 pb-24 sm:pt-20 lg:grid-cols-[1.05fr_0.95fr] lg:gap-10 lg:pb-28">
                        <div className="max-w-[40rem] text-center lg:text-start">
                            <h1 className="font-display text-gm-ink text-[clamp(2.5rem,6vw,5.25rem)] leading-[0.98] tracking-[0.01em] [text-wrap:balance] break-words">
                                {t("home.title")}
                                <span className="mt-[0.18em] block">
                                    <span className="bg-gm-cyan text-gm-void inline-block -rotate-3 rounded-[0.3em] px-[0.28em] pt-[0.14em] pb-[0.04em] text-[1.3em] shadow-[0_0.12em_0_var(--color-gm-cyan-edge)]">
                                        {t("home.title2")}
                                    </span>
                                </span>
                            </h1>

                            <p className="text-gm-ink-soft mx-auto mt-8 max-w-[34rem] text-lg leading-relaxed text-pretty sm:text-xl lg:mx-0">
                                {t("home.subtitle")}
                            </p>

                            <div className="mt-9 flex flex-col items-stretch justify-center gap-4 sm:flex-row sm:items-center lg:justify-start">
                                <Link
                                    href={continueHref}
                                    className="btn-arcade btn-arcade-lime group min-h-[3.75rem] px-7 text-lg">
                                    <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                                    {started ? t("home.continue") : t("home.start")}
                                    <ArrowRight
                                        className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none rtl:rotate-180"
                                        aria-hidden="true"
                                    />
                                </Link>
                                <Link
                                    href="/playground/"
                                    className="btn-arcade btn-arcade-grape min-h-[3.75rem] px-7 text-lg">
                                    <FlaskConical className="h-5 w-5" aria-hidden="true" />
                                    {t("home.playground")}
                                </Link>
                            </div>
                        </div>

                        <div className="mx-auto w-full max-w-[32rem] lg:ms-auto lg:me-0">
                            <SchemaHero />
                        </div>
                    </div>
                </section>

                {/* ── Keyword ticker ───────────────────────────────────────── */}
                <div
                    className="border-gm-cyan-edge bg-gm-cyan relative z-10 -mx-[5%] -mt-10 -rotate-2 overflow-hidden border-y-4 py-3.5 sm:py-4"
                    aria-hidden="true">
                    <Ticker className="font-display text-gm-void text-lg sm:text-2xl" />
                </div>

                {/* ── Player HUD ───────────────────────────────────────────── */}
                {/* One result row on a wide screen (labels as the header row); on a phone a list of
                    label and value lines, like sqlite's `.mode line`. */}
                <section className="container mx-auto px-4 pt-20 pb-24 sm:pt-24">
                    <div className="sheet overflow-hidden shadow-[0_6px_0_var(--color-gm-line)] lg:flex lg:items-stretch">
                        <dl className="lg:grid lg:flex-1 lg:grid-cols-[repeat(3,minmax(0,0.75fr))_minmax(0,1.5fr)]">
                            {[
                                {
                                    label: t("home.stats.xp"),
                                    value: hydrated ? String(stats.xp) : "0",
                                    icon: <Trophy className="text-gm-gold h-3.5 w-3.5" />,
                                },
                                {
                                    label: t("home.stats.completed"),
                                    value: String(hydrated ? stats.completed : 0),
                                    of: stats.total,
                                    icon: <Check className="text-gm-lime h-3.5 w-3.5" strokeWidth={3} />,
                                },
                                {
                                    label: t("home.stats.stars"),
                                    value: String(hydrated ? stats.stars : 0),
                                    of: stats.total * 3,
                                    icon: <Star className="text-gm-gold h-3.5 w-3.5 fill-current" />,
                                },
                                {
                                    label: t("home.stats.next"),
                                    value:
                                        hydrated && !next ? t("home.stats.allDone") : pick((next ?? first).level.title),
                                    meta:
                                        hydrated && !next
                                            ? undefined
                                            : t("home.stats.nextMeta", {
                                                  code: levelCode(nextEntry),
                                                  stage: pick(nextEntry.stage.title),
                                              }),
                                    icon: <Database className="text-gm-cyan h-3.5 w-3.5" />,
                                    small: true,
                                },
                            ].map(stat => (
                                <div
                                    key={stat.label}
                                    className="border-gm-rule lg:border-gm-line grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-x-4 border-t px-4 py-3 first:border-t-0 lg:flex lg:flex-col lg:border-s lg:border-t-0 lg:p-0 lg:first:border-s-0">
                                    <dt className="text-gm-ink-dim lg:border-gm-line lg:bg-gm-deep flex items-center gap-1.5 text-sm font-semibold lg:border-b-2 lg:px-4 lg:py-2.5">
                                        <span aria-hidden="true">{stat.icon}</span>
                                        {stat.label}
                                    </dt>
                                    {/* A level name wraps instead of being cut, so the next level is always readable. */}
                                    <dd
                                        lang={stat.small ? language : undefined}
                                        className={`text-gm-ink text-end tabular-nums lg:px-4 lg:pt-3.5 lg:text-start ${stat.small ? "line-clamp-3 text-base leading-snug font-semibold break-words hyphens-auto" : "font-display truncate text-xl lg:text-2xl"}`}
                                        title={stat.small ? stat.value : undefined}>
                                        {stat.value}
                                        {stat.of !== undefined && (
                                            <span className="text-gm-ink-dim ms-0.5 font-sans text-sm">/{stat.of}</span>
                                        )}
                                    </dd>
                                    {stat.meta && (
                                        <dd className="text-gm-ink-dim col-span-2 text-end [font-family:var(--font-code)] text-xs lg:px-4 lg:pt-1 lg:pb-3.5 lg:text-start">
                                            {stat.meta}
                                        </dd>
                                    )}
                                </div>
                            ))}
                        </dl>
                        <div className="border-gm-line flex items-center border-t-2 p-4 lg:border-s-2 lg:border-t-0 lg:px-6">
                            <Link
                                href={continueHref}
                                className="btn-arcade btn-arcade-lime group w-full whitespace-nowrap lg:w-auto">
                                <Play className="h-4 w-4 fill-current" aria-hidden="true" />
                                {started ? t("home.continue") : t("home.start")}
                            </Link>
                        </div>
                    </div>
                </section>

                {/* ── Stage map ────────────────────────────────────────────── */}
                <section
                    id="course"
                    className="bg-gm-grape relative scroll-mt-16 py-24 [clip-path:polygon(0_2.5vw,100%_0,100%_calc(100%-2.5vw),0_100%)] sm:py-32">
                    <div
                        className="pointer-events-none absolute inset-0 [background-image:linear-gradient(var(--color-gm-grape-edge)_1px,transparent_1px),linear-gradient(90deg,var(--color-gm-grape-edge)_1px,transparent_1px)] [background-size:40px_40px] opacity-45"
                        aria-hidden="true"
                    />
                    <div className="relative container mx-auto px-4">
                        <h2 className="font-display text-gm-ink max-w-3xl text-[clamp(1.8rem,4.6vw,3.6rem)] leading-[1.02] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                            {t("home.pathTitle")}
                        </h2>
                        {/* `?course=` picks the course; the static HTML shows the default one. */}
                        <Suspense fallback={<CourseMap courseParam={null} />}>
                            <CourseMapFromUrl />
                        </Suspense>

                        <LearnTeaser />
                    </div>
                </section>

                {/* ── What makes it different ─────────────────────────────── */}
                <Features />

                {/* ── Final call ───────────────────────────────────────────── */}
                <section className="border-gm-line bg-gm-night relative isolate overflow-hidden border-t-2 py-28 sm:py-36">
                    <div
                        className="pointer-events-none absolute inset-0 -z-10 flex flex-col justify-center gap-6 opacity-100"
                        aria-hidden="true">
                        <Ticker className="font-display text-gm-deep text-[clamp(3rem,9vw,7rem)]" />
                    </div>
                    <div className="container mx-auto flex flex-col items-center px-4 text-center">
                        <h2 className="font-display text-gm-ink max-w-4xl text-[clamp(1.8rem,6vw,4.25rem)] leading-[1] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                            {t("home.cta.title")}
                        </h2>
                        <Link
                            href={continueHref}
                            className="btn-arcade btn-arcade-lime group mt-10 min-h-[3.75rem] px-8 text-lg">
                            <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                            {started ? t("home.continue") : t("home.cta.button")}
                            <ArrowRight
                                className="h-5 w-5 transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none rtl:rotate-180"
                                aria-hidden="true"
                            />
                        </Link>
                    </div>
                </section>
            </div>
        </PageLayout>
    );
}
