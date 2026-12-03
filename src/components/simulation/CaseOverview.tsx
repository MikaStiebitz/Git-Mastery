"use client";

import Link from "next/link";
import { ArrowRight, Check, Coffee, Lightbulb, MessageCircleQuestion, MessagesSquare, Route, Star } from "lucide-react";
import { PageLayout } from "~/components/layout/PageLayout";
import { cn } from "~/lib/utils";
import { SCENARIOS } from "~/simulation/scenarios";
import type { Scenario } from "~/simulation/types";
import type { DifficultyLevel } from "~/types";
import { ChatText } from "./ChatText";
import { ColleagueAvatar } from "./ColleagueAvatar";
import { useSimProgress } from "./useSimProgress";
import { useSimT } from "./useSimT";

const GROUPS: DifficultyLevel[] = ["beginner", "advanced", "pro"];

/** Three small stars: filled for the ones earned, outlined for the rest, so the count reads without colour. */
function Stars({ count, className }: { count: number; className?: string }) {
    return (
        <span className={cn("flex items-center gap-0.5", className)} aria-hidden="true">
            {[0, 1, 2].map(i => (
                <Star
                    key={i}
                    className={cn("h-4 w-4", i < count ? "fill-gm-gold text-gm-gold-edge" : "text-gm-line")}
                    strokeWidth={2.25}
                />
            ))}
        </span>
    );
}

/**
 * One case as a message waiting for you: who is asking, their problem in their own words, and
 * where it stands. The whole row is the link, so the call to action is drawn, not a second control.
 * Waiting cases sit quiet in neutral; solved ones carry lime, the colour of things that worked.
 */
function CaseRow({ scenario, stars }: { scenario: Scenario; stars: number }) {
    const t = useSimT();
    const { colleague } = scenario;
    const solved = stars > 0;

    return (
        <li>
            <Link
                href={`/simulation/${scenario.id}`}
                className={cn(
                    "group bg-gm-night focus-visible:outline-gm-cyan flex flex-col gap-3 rounded-2xl border-2 p-4 transition-[transform,box-shadow,filter,border-color] duration-150 ease-[var(--ease-out-expo)] hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-4 active:translate-y-[3px] motion-reduce:transition-[filter,border-color] motion-reduce:hover:translate-y-0 sm:flex-row sm:items-center sm:gap-5 sm:p-5",
                    solved
                        ? "border-gm-lime-edge shadow-[0_5px_0_var(--color-gm-lime-edge)] hover:shadow-[0_7px_0_var(--color-gm-lime-edge)] active:shadow-[0_1px_0_var(--color-gm-lime-edge)] motion-reduce:hover:shadow-[0_5px_0_var(--color-gm-lime-edge)]"
                        : "border-gm-line hover:border-gm-grape-hi shadow-[0_5px_0_var(--color-gm-line)] hover:shadow-[0_7px_0_var(--color-gm-line)] active:shadow-[0_1px_0_var(--color-gm-line)] motion-reduce:hover:shadow-[0_5px_0_var(--color-gm-line)]",
                )}>
                <span className="flex min-w-0 flex-1 items-start gap-3 sm:gap-4">
                    <span className="relative shrink-0">
                        <ColleagueAvatar initials={colleague.initials} size="lg" className="hidden sm:inline-flex" />
                        <ColleagueAvatar initials={colleague.initials} className="sm:hidden" />
                        {solved && (
                            <span
                                aria-hidden="true"
                                className="border-gm-night bg-gm-lime text-gm-void absolute -end-1.5 -bottom-1.5 flex h-6 w-6 items-center justify-center rounded-full border-2">
                                <Check className="h-3.5 w-3.5" strokeWidth={3.5} />
                            </span>
                        )}
                    </span>
                    <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                            <span className="text-gm-ink text-base leading-tight font-bold">{colleague.name}</span>
                            <span className="text-gm-ink-dim text-xs">{t(colleague.roleKey)}</span>
                        </span>
                        <span className="text-gm-ink mt-1 block text-sm leading-snug font-semibold [text-wrap:balance]">
                            {t(scenario.titleKey)}
                        </span>
                        {/* Their problem, as the message they sent you. */}
                        <span className="border-gm-line bg-gm-deep text-gm-ink-soft mt-2.5 block rounded-[1rem] rounded-ss-[0.35rem] border-2 px-3.5 py-2 text-sm leading-relaxed [overflow-wrap:anywhere]">
                            <ChatText text={t(scenario.teaserKey)} />
                        </span>
                    </span>
                </span>

                <span className="border-gm-line flex shrink-0 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t-2 pt-3 sm:w-40 sm:flex-col sm:items-end sm:justify-center sm:gap-2.5 sm:border-t-0 sm:pt-0">
                    <span dir="ltr" className="text-gm-ink-dim [font-family:var(--font-code)] text-xs">
                        ~/{scenario.repoName}
                    </span>
                    <span className="flex items-center gap-3 sm:flex-col sm:items-end sm:gap-2.5">
                        <Stars count={stars} />
                        <span className="sr-only">
                            {solved ? `${t("sim.solvedChip")}, ` : ""}
                            {t("sim.starsOutOf").replace("{n}", String(stars))}
                        </span>
                        <span className="text-gm-ink flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap">
                            {solved ? t("sim.helpAgain") : t("sim.help").replace("{name}", colleague.name)}
                            <ArrowRight
                                className="text-gm-lime h-4 w-4 transition-transform duration-150 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                                aria-hidden="true"
                            />
                        </span>
                    </span>
                </span>
            </Link>
        </li>
    );
}

/**
 * The simulation's front door: colleagues who need you, listed like messages in your inbox and
 * grouped by how hard their problem is. Each one opens their desk. The star tally is the only score
 * here, and it lives in this browser.
 */
export function CaseOverview() {
    const t = useSimT();
    const progress = useSimProgress();
    // Before the browser's progress is read, every case shows as waiting (outlined stars), which is
    // also what a first visit looks like, so nothing jumps for most players.
    const starsOf = (scenario: Scenario) => progress?.[scenario.id]?.stars ?? 0;
    const earned = SCENARIOS.reduce((sum, scenario) => sum + starsOf(scenario), 0);
    const solved = SCENARIOS.filter(scenario => starsOf(scenario) > 0).length;

    const how = [
        { icon: MessageCircleQuestion, label: t("sim.how.ask"), tone: "text-gm-grape-hi" },
        { icon: Lightbulb, label: t("sim.how.hint"), tone: "text-gm-gold" },
        { icon: Route, label: t("sim.how.routes"), tone: "text-gm-lime" },
    ];

    return (
        <PageLayout>
            <section className="container mx-auto px-4 py-8 sm:py-12">
                <div className="mx-auto max-w-4xl">
                    <div className="mb-6 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
                        <div className="min-w-0">
                            <h1 className="font-display text-gm-ink flex items-center gap-3 text-2xl sm:text-3xl">
                                <MessagesSquare className="text-gm-grape-hi h-7 w-7 shrink-0" aria-hidden="true" />
                                <span className="[text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                                    {t("sim.title")}
                                </span>
                            </h1>
                            <p className="text-gm-ink-soft mt-3 max-w-2xl text-sm leading-relaxed sm:text-base">
                                {t("sim.subtitle")}
                            </p>
                        </div>
                        {/* Gold is points: the stars collected across all cases. */}
                        <p className="border-gm-gold-edge bg-gm-night flex min-h-11 shrink-0 items-center gap-2 rounded-full border-2 px-4 py-2 shadow-[0_4px_0_var(--color-gm-gold-edge)]">
                            <Star className="fill-gm-gold text-gm-gold-edge h-5 w-5" aria-hidden="true" />
                            <span className="text-gm-gold font-bold tabular-nums">
                                {earned}/{SCENARIOS.length * 3}
                            </span>
                            <span className="text-gm-ink-dim text-sm">{t("sim.stars")}</span>
                        </p>
                    </div>

                    <ul className="text-gm-ink-soft mb-8 flex flex-wrap gap-x-6 gap-y-2 text-sm">
                        {how.map(({ icon: Icon, label, tone }) => (
                            <li key={label} className="flex items-center gap-2">
                                <Icon className={cn("h-4 w-4 shrink-0", tone)} aria-hidden="true" />
                                {label}
                            </li>
                        ))}
                    </ul>

                    <div className="flex flex-col gap-8 sm:gap-10">
                        {GROUPS.map(difficulty => {
                            const cases = SCENARIOS.filter(scenario => scenario.difficulty === difficulty);
                            if (cases.length === 0) return null;
                            const done = cases.filter(scenario => starsOf(scenario) > 0).length;
                            return (
                                <section key={difficulty} aria-labelledby={`sim-group-${difficulty}`}>
                                    <div className="mb-3 flex items-baseline justify-between gap-3 sm:mb-4">
                                        <h2 id={`sim-group-${difficulty}`} className="text-gm-ink text-lg font-bold">
                                            {t(`difficulty.${difficulty}`)}
                                        </h2>
                                        <span className="text-gm-ink-dim text-xs tabular-nums">
                                            {t("sim.solvedCount")
                                                .replace("{n}", String(done))
                                                .replace("{total}", String(cases.length))}
                                        </span>
                                    </div>
                                    <ol className="flex flex-col gap-4 sm:gap-5">
                                        {cases.map(scenario => (
                                            <CaseRow key={scenario.id} scenario={scenario} stars={starsOf(scenario)} />
                                        ))}
                                    </ol>
                                </section>
                            );
                        })}
                    </div>

                    {solved === SCENARIOS.length && (
                        <p className="border-gm-lime-edge text-gm-ink mt-10 flex items-center gap-3 rounded-2xl border-2 px-4 py-3 text-sm font-semibold">
                            <Coffee className="text-gm-lime h-5 w-5 shrink-0" aria-hidden="true" />
                            {t("sim.allSolved")}
                        </p>
                    )}
                </div>
            </section>
        </PageLayout>
    );
}
