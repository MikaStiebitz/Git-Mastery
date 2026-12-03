"use client";

import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Skeleton } from "~/components/ui/skeleton";
import { TerminalSkeleton } from "~/components/ui/TerminalSkeleton";
import { cn } from "~/lib/utils";
import type { Scenario } from "~/simulation/types";
import { useSimT } from "./useSimT";

/**
 * The parts of a case page that exist before the case does: its header, and the shapes the desk
 * will fill. Kept apart from the case view, which loads in the browser only, so the static page
 * already carries the real title and nothing moves when the case arrives.
 */

/** Terminal and laptop share one height side by side: tall enough for both, never taller than the screen. */
export const CASE_GRID =
    "grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2 lg:[--case-h:clamp(30rem,calc(100svh-11.5rem),46rem)]";
/** Stacked on a phone, the laptop card fills most of a screen, so the chat is readable without scrolling inside it. */
export const CASE_CARD_HEIGHT = "h-[clamp(27rem,calc(100svh-8.5rem),38rem)] lg:h-(--case-h)";
/** Stacked, the terminal fits below the navigation bar and the chat line riding along, so its prompt and its output fit together. */
export const CASE_TERMINAL_HEIGHT = "h-[min(28rem,calc(100svh-10rem))] lg:h-(--case-h)";

export function CaseHeader({ scenario }: { scenario: Scenario }) {
    const t = useSimT();
    return (
        <header className="mb-3 flex items-center gap-3 sm:mb-4">
            <Link
                href="/simulation"
                aria-label={t("sim.allCases")}
                title={t("sim.allCases")}
                className="border-gm-line bg-gm-night text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink focus-visible:outline-gm-cyan inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[0.85rem] border-2 transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                <ArrowLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
            </Link>
            <div className="min-w-0">
                <p className="text-gm-ink-dim truncate [font-family:var(--font-code)] text-xs">
                    {t("sim.caseNumber").replace("{n}", String(scenario.number).padStart(2, "0"))} ·{" "}
                    {t(`difficulty.${scenario.difficulty}`)} · <span dir="ltr">~/{scenario.repoName}</span>
                </p>
                <h1 className="font-display text-gm-ink text-[1.35rem] leading-[1.1] [text-wrap:balance] [overflow-wrap:anywhere] sm:text-2xl sm:[overflow-wrap:normal]">
                    {t(scenario.titleKey)}
                </h1>
            </div>
        </header>
    );
}

/** What shows for the moment the case's code is loading: the real header, the desk's outline. */
export function CaseSkeleton({ scenario }: { scenario: Scenario }) {
    return (
        <div className="container mx-auto p-3 sm:p-4" aria-busy="true">
            <CaseHeader scenario={scenario} />
            <div className={CASE_GRID} aria-hidden="true">
                <div
                    className={cn(
                        "gm-panel order-1 flex min-w-0 flex-col gap-2.5 p-3 sm:p-4 lg:order-2",
                        CASE_CARD_HEIGHT,
                    )}>
                    <div className="flex items-center gap-3">
                        <Skeleton className="h-11 w-11 rounded-[0.8rem]" />
                        <div className="flex-1 space-y-1.5">
                            <Skeleton className="h-4 w-24 rounded-full" />
                            <Skeleton className="h-3 w-36 rounded-full" />
                        </div>
                    </div>
                    <Skeleton className="h-11 w-full rounded-[0.9rem]" />
                    <Skeleton className="h-12 w-full rounded-[0.9rem]" />
                    <div className="flex-1" />
                </div>
                <div className={cn("order-3 min-w-0 lg:order-1", CASE_TERMINAL_HEIGHT)}>
                    <TerminalSkeleton className="h-full" />
                </div>
            </div>
        </div>
    );
}
