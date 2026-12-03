"use client";

import { ArrowRight, Check, Database, EyeOff, FlaskConical, Lock, Play, Scale, Star, Trophy } from "lucide-react";
import Link from "next/link";

import { useI18n } from "~/contexts/LanguageContext";
import { ALL_LEVELS, COURSES, levelPath } from "~/content";
import { isUnlocked, nextOpenLevel, summary, useHydrated, useProgress } from "~/lib/progress";

import { PageLayout } from "../layout/PageLayout";
import { HeroDemo } from "./HeroDemo";

const TICKER = [
    "SELECT",
    "FROM",
    "WHERE",
    "ORDER BY",
    "LIMIT",
    "DISTINCT",
    "LIKE",
    "IS NULL",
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
    const { t, pick } = useI18n();
    const progress = useProgress();
    const hydrated = useHydrated();
    const stats = summary(progress);
    const next = nextOpenLevel(progress);
    const started = hydrated && stats.completed > 0;
    const course = COURSES[0]!;

    const continueHref = next ? levelPath(next.level.id) : levelPath(ALL_LEVELS[0]!.level.id);

    return (
        <PageLayout>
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

                        <div className="mx-auto w-full max-w-[30rem] lg:ms-auto lg:me-0">
                            <HeroDemo />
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
                <section className="container mx-auto px-4 pt-20 pb-24 sm:pt-24">
                    <div className="border-gm-line bg-gm-night flex flex-col overflow-hidden rounded-[1.4rem] border-2 shadow-[0_6px_0_var(--color-gm-line)] md:flex-row md:items-stretch">
                        <dl className="grid flex-1 grid-cols-2 md:grid-cols-4">
                            {[
                                {
                                    label: t("home.stats.xp"),
                                    value: hydrated ? String(stats.xp) : "0",
                                    icon: <Trophy className="h-5 w-5" />,
                                    tone: "text-gm-gold bg-gm-gold/12",
                                },
                                {
                                    label: t("home.stats.completed"),
                                    value: `${hydrated ? stats.completed : 0}/${stats.total}`,
                                    icon: <Check className="h-5 w-5" strokeWidth={3} />,
                                    tone: "text-gm-lime bg-gm-lime/12",
                                },
                                {
                                    label: t("home.stats.stars"),
                                    value: `${hydrated ? stats.stars : 0}/${stats.total * 3}`,
                                    icon: <Star className="h-5 w-5 fill-current" />,
                                    tone: "text-gm-gold bg-gm-gold/12",
                                },
                                {
                                    label: t("home.stats.next"),
                                    value:
                                        hydrated && !next
                                            ? t("home.stats.allDone")
                                            : pick((next ?? ALL_LEVELS[0]!).level.title),
                                    icon: <Database className="h-5 w-5" />,
                                    tone: "text-gm-cyan bg-gm-cyan/12",
                                    small: true,
                                },
                            ].map((stat, index) => (
                                <div
                                    key={stat.label}
                                    className={`border-gm-line flex min-w-0 items-center gap-3 px-5 py-5 ${index % 2 === 1 ? "border-s-2" : ""} ${index > 1 ? "border-t-2 md:border-t-0" : ""} ${index === 2 ? "md:border-s-2" : ""}`}>
                                    <span
                                        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${stat.tone}`}
                                        aria-hidden="true">
                                        {stat.icon}
                                    </span>
                                    <div className="min-w-0">
                                        <dt className="text-gm-ink-dim text-sm">{stat.label}</dt>
                                        <dd
                                            className={`text-gm-ink truncate tabular-nums ${stat.small ? "text-base font-semibold" : "font-display text-2xl"}`}
                                            title={stat.small ? stat.value : undefined}>
                                            {stat.value}
                                        </dd>
                                    </div>
                                </div>
                            ))}
                        </dl>
                        <div className="border-gm-line flex items-center border-t-2 p-4 md:border-s-2 md:border-t-0 md:px-6">
                            <Link
                                href={continueHref}
                                className="btn-arcade btn-arcade-lime group w-full whitespace-nowrap md:w-auto">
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
                        className="pointer-events-none absolute inset-0 [background-image:radial-gradient(var(--color-gm-grape-edge)_1.5px,transparent_1.6px)] [background-size:22px_22px] opacity-60"
                        aria-hidden="true"
                    />
                    <div className="relative container mx-auto px-4">
                        <div className="flex flex-wrap items-end justify-between gap-6">
                            <h2 className="font-display text-gm-ink max-w-3xl text-[clamp(1.8rem,4.6vw,3.6rem)] leading-[1.02] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                                {t("home.pathTitle")}
                            </h2>
                            <span className="bg-gm-void/40 text-gm-ink rounded-full px-3 py-1 text-sm font-semibold">
                                {pick(course.title)}
                            </span>
                        </div>
                        <p className="text-gm-ink-soft mt-4 text-sm">{t("home.pathLegend")}</p>

                        <ol className="relative mt-14 sm:mt-20">
                            <div
                                className="bg-gm-grape-edge absolute start-[26px] top-2 bottom-2 w-2 -translate-x-1/2 overflow-hidden rounded-full sm:start-[36px] rtl:translate-x-1/2"
                                aria-hidden="true">
                                <div
                                    className="bg-gm-lime w-full rounded-full transition-[height] duration-700 ease-[var(--ease-out-expo)]"
                                    style={{ height: `${hydrated ? (stats.completed / stats.total) * 100 : 0}%` }}
                                />
                            </div>

                            {course.stages.map((stage, index) => {
                                const done = stage.levels.filter(level => hydrated && progress.levels[level.id]).length;
                                const total = stage.levels.length;
                                const isDone = done === total;
                                const unlocked = isUnlocked(progress, stage.levels[0]!.id);
                                const isCurrent = hydrated && next !== undefined && next.stage.id === stage.id;

                                return (
                                    <li
                                        key={stage.id}
                                        className="relative grid grid-cols-[52px_minmax(0,1fr)] gap-x-5 py-7 sm:grid-cols-[72px_minmax(0,1fr)] sm:gap-x-9 sm:py-10">
                                        <div
                                            className={`font-display relative z-10 flex h-[52px] w-[52px] items-center justify-center rounded-full border-4 text-lg sm:h-[72px] sm:w-[72px] sm:text-2xl ${
                                                isDone
                                                    ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                                    : unlocked
                                                      ? "border-gm-ink bg-gm-night text-gm-ink"
                                                      : "border-gm-grape-edge bg-gm-grape text-gm-ink-soft"
                                            } ${isCurrent ? "outline-gm-lime outline-4 outline-offset-4" : ""}`}>
                                            {isDone ? (
                                                <Check
                                                    className="h-6 w-6 sm:h-8 sm:w-8"
                                                    strokeWidth={3}
                                                    aria-hidden="true"
                                                />
                                            ) : unlocked ? (
                                                index + 1
                                            ) : (
                                                <Lock className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                                            )}
                                        </div>

                                        <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-center lg:gap-12">
                                            <div className="min-w-0">
                                                <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                                    <span className="text-gm-ink-soft [font-family:var(--font-code)] text-sm tabular-nums">
                                                        {String(index + 1).padStart(2, "0")}
                                                    </span>
                                                    {isCurrent && (
                                                        <span className="bg-gm-lime text-gm-void rounded-md px-2 py-0.5 [font-family:var(--font-code)] text-xs font-bold">
                                                            {t("home.current")}
                                                        </span>
                                                    )}
                                                    <span
                                                        className={`ms-auto flex items-center gap-1.5 text-sm font-semibold tabular-nums lg:ms-0 ${isDone ? "text-gm-lime" : "text-gm-ink-soft"}`}>
                                                        <Trophy className="h-4 w-4" aria-hidden="true" />
                                                        {done}/{total}
                                                    </span>
                                                </div>
                                                <h3
                                                    className={`font-display mt-2 text-[clamp(1.3rem,5.4vw,2.5rem)] leading-[1.05] [overflow-wrap:anywhere] sm:[overflow-wrap:normal] ${unlocked ? "text-gm-ink" : "text-gm-ink-soft"}`}>
                                                    {pick(stage.title)}
                                                </h3>
                                                <p className="text-gm-ink-soft mt-3 max-w-[52ch] text-base leading-relaxed sm:text-lg">
                                                    {pick(stage.summary)}
                                                </p>
                                            </div>

                                            <ul className="flex flex-wrap gap-3">
                                                {stage.levels.map(level => {
                                                    const number = ALL_LEVELS.find(
                                                        entry => entry.level.id === level.id,
                                                    )!.number;
                                                    const record = hydrated ? progress.levels[level.id] : undefined;
                                                    const open = hydrated && isUnlocked(progress, level.id);
                                                    const state = record
                                                        ? t("home.levelState.completed", { stars: record.stars })
                                                        : open
                                                          ? t("home.levelState.open")
                                                          : t("home.levelState.locked");
                                                    const label = `${t("level.level")} ${number}, ${pick(level.title)}: ${state}`;
                                                    const face = `font-display focus-visible:outline-gm-cyan relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 text-xl transition-[transform,box-shadow] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-4 motion-reduce:transition-none`;

                                                    return (
                                                        <li key={level.id}>
                                                            {record || open ? (
                                                                <Link
                                                                    href={levelPath(level.id)}
                                                                    aria-label={label}
                                                                    title={pick(level.title)}
                                                                    className={`${face} ${
                                                                        record
                                                                            ? "border-gm-lime-edge bg-gm-lime text-gm-void shadow-[0_4px_0_var(--color-gm-lime-edge)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-gm-lime-edge)] active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-gm-lime-edge)]"
                                                                            : "border-gm-grape-edge bg-gm-ink text-gm-grape-edge shadow-[0_4px_0_var(--color-gm-grape-edge)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-gm-grape-edge)] active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-gm-grape-edge)]"
                                                                    }`}>
                                                                    {number}
                                                                    {record && (
                                                                        <>
                                                                            <span className="border-gm-lime-edge bg-gm-void text-gm-lime absolute -end-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2">
                                                                                <Check
                                                                                    className="h-3 w-3"
                                                                                    strokeWidth={4}
                                                                                    aria-hidden="true"
                                                                                />
                                                                            </span>
                                                                            <span
                                                                                className="border-gm-line bg-gm-void absolute start-1/2 -bottom-2 flex -translate-x-1/2 gap-px rounded-full border px-1 py-0.5 rtl:translate-x-1/2"
                                                                                aria-hidden="true">
                                                                                {[1, 2, 3].map(n => (
                                                                                    <Star
                                                                                        key={n}
                                                                                        className={`h-2.5 w-2.5 ${n <= record.stars ? "fill-gm-gold text-gm-gold" : "text-gm-ink-dim"}`}
                                                                                    />
                                                                                ))}
                                                                            </span>
                                                                        </>
                                                                    )}
                                                                </Link>
                                                            ) : (
                                                                <span
                                                                    role="img"
                                                                    aria-label={label}
                                                                    title={pick(level.title)}
                                                                    className={`${face} border-gm-grape-edge/70 bg-gm-grape-edge/50 text-gm-ink-soft cursor-not-allowed`}>
                                                                    <Lock className="h-4 w-4" aria-hidden="true" />
                                                                </span>
                                                            )}
                                                        </li>
                                                    );
                                                })}
                                            </ul>
                                        </div>
                                    </li>
                                );
                            })}
                        </ol>
                    </div>
                </section>

                {/* ── What makes it different ─────────────────────────────── */}
                <section className="container mx-auto px-4 py-24 sm:py-32">
                    <h2 className="font-display text-gm-ink max-w-3xl text-[clamp(1.8rem,4.6vw,3.6rem)] leading-[1.02] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                        {t("home.features.title")}
                    </h2>
                    <div className="mt-12 grid gap-5 md:grid-cols-3">
                        {[
                            {
                                key: "real",
                                icon: Database,
                                tone: "text-gm-cyan bg-gm-cyan/12",
                                edge: "var(--color-gm-cyan)",
                            },
                            {
                                key: "result",
                                icon: Scale,
                                tone: "text-gm-lime bg-gm-lime/12",
                                edge: "var(--color-gm-lime)",
                            },
                            {
                                key: "hidden",
                                icon: EyeOff,
                                tone: "text-gm-coral bg-gm-coral/12",
                                edge: "var(--color-gm-coral)",
                            },
                        ].map(({ key, icon: Icon, tone, edge }) => (
                            <article key={key} className="gm-panel p-6 sm:p-7" style={{ boxShadow: `0 6px 0 ${edge}` }}>
                                <span
                                    className={`flex h-12 w-12 items-center justify-center rounded-xl ${tone}`}
                                    aria-hidden="true">
                                    <Icon className="h-6 w-6" />
                                </span>
                                <h3 className="font-display text-gm-ink mt-5 text-xl leading-tight sm:text-2xl">
                                    {t(`home.features.${key as "real" | "result" | "hidden"}.title`)}
                                </h3>
                                <p className="text-gm-ink-soft mt-3 leading-relaxed">
                                    {t(`home.features.${key as "real" | "result" | "hidden"}.body`)}
                                </p>
                            </article>
                        ))}
                    </div>
                </section>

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
