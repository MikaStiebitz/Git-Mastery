"use client";

import { useRef, type KeyboardEvent, type RefObject } from "react";
import Link from "next/link";
import { AlertTriangle, ArrowRight, Check, ChevronRight, LayoutList, RotateCcw, Star, X } from "lucide-react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { Button, buttonVariants } from "~/components/ui/button";
import { cn } from "~/lib/utils";
import { solutionCommand, type CommandRecord, type FailureInfo, type Scenario } from "~/simulation/types";
import { ChatText } from "./ChatText";
import type { SimulationResult } from "./useSimulation";
import { useSimT } from "./useSimT";

interface VerdictDialogProps {
    scenario: Scenario;
    open: boolean;
    onOpenChange: (open: boolean) => void;
    result: SimulationResult | null;
    failure: FailureInfo | null;
    /** What the player typed, for "your route". */
    next?: Scenario;
    onRestart: () => void;
    /** Where focus goes back to when the dialog closes (the banner's "see the debrief" button). */
    returnFocusRef?: RefObject<HTMLElement | null>;
}

/** Three stars as a row of glyphs; the missing ones stay outlined so the count reads without colour. */
function StarRow({ count }: { count: number }) {
    return (
        <span className="flex items-center gap-1" aria-hidden="true">
            {[0, 1, 2].map(i => (
                <Star
                    key={i}
                    className={cn(
                        "h-7 w-7 sm:h-8 sm:w-8",
                        i < count ? "fill-gm-gold text-gm-gold-edge" : "text-gm-line fill-transparent",
                    )}
                    strokeWidth={2.25}
                />
            ))}
        </span>
    );
}

/** A star's reason: earned (lime check) or missed (dim cross), always with the reason in words. */
function StarReason({ earned, label }: { earned: boolean; label: string }) {
    return (
        <li className="flex items-start gap-2.5">
            <span
                aria-hidden="true"
                className={cn(
                    "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-[0.4rem] border-2",
                    earned
                        ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                        : "border-gm-line bg-gm-void text-gm-ink-dim",
                )}>
                {earned ? <Check className="h-3.5 w-3.5" strokeWidth={3} /> : <X className="h-3 w-3" strokeWidth={3} />}
            </span>
            <span className={cn("text-sm leading-snug", earned ? "text-gm-ink" : "text-gm-ink-dim")}>
                <span className="sr-only">{earned ? "✓ " : "✗ "}</span>
                <ChatText text={label} />
            </span>
        </li>
    );
}

/** The footer stays in view while the debrief scrolls: what to do next is never below the fold. */
const STICKY_FOOTER =
    "border-gm-line bg-gm-night sticky -bottom-5 z-(--z-sticky) -mx-5 mt-5 border-t-2 px-5 pt-4 pb-5 sm:-bottom-6 sm:-mx-6 sm:px-6 sm:pb-6";

/**
 * The end of a case. Solved: the stars and why, what had really happened, a clean professional
 * route next to the one you took, and the lesson for work. Failed: what you ran, what it would have
 * cost at a real job, how you'd rescue it for real, and a way straight back in.
 */
export function VerdictDialog({
    scenario,
    open,
    onOpenChange,
    result,
    failure,
    next,
    onRestart,
    returnFocusRef,
}: VerdictDialogProps) {
    const t = useSimT();
    const name = scenario.colleague.name;
    const titleRef = useRef<HTMLHeadingElement>(null);
    const primaryRef = useRef<HTMLAnchorElement>(null);

    const returnFocus = (event: Event) => {
        if (!returnFocusRef?.current) return;
        event.preventDefault();
        returnFocusRef.current.focus();
    };

    if (failure) {
        return (
            <Dialog open={open} onOpenChange={onOpenChange}>
                <DialogContent
                    role="alertdialog"
                    className="sm:max-w-xl"
                    onOpenAutoFocus={event => {
                        // It opens by itself, often while the player is still typing: start on the
                        // title, so a stray Enter does not restart the case before the rescue is read.
                        event.preventDefault();
                        titleRef.current?.focus();
                    }}
                    onCloseAutoFocus={returnFocus}>
                    {/* The close button sits beside the icon, so the text below can use the full width. */}
                    <DialogHeader className="pe-0">
                        <span
                            aria-hidden="true"
                            className="border-gm-coral-edge bg-gm-coral text-gm-void mb-2 inline-flex h-12 w-12 items-center justify-center rounded-[0.9rem] border-2 shadow-[0_4px_0_var(--color-gm-coral-edge)]">
                            <AlertTriangle className="h-6 w-6" />
                        </span>
                        <DialogTitle
                            ref={titleRef}
                            tabIndex={-1}
                            className="font-display text-gm-ink text-2xl leading-tight font-normal [text-wrap:balance] outline-none">
                            {t("sim.failedTitle")}
                        </DialogTitle>
                        <DialogDescription className="text-gm-ink-soft text-sm leading-relaxed sm:text-base">
                            <ChatText text={t(failure.explanationKey)} />
                        </DialogDescription>
                    </DialogHeader>

                    <div className="mt-2 space-y-3">
                        {failure.command && (
                            <section className="gm-inset border-gm-coral-edge px-4 py-3">
                                <h3 className="text-gm-ink-dim mb-1 text-xs font-semibold">{t("sim.whatYouRan")}</h3>
                                <p
                                    dir="ltr"
                                    className="text-gm-ink [font-family:var(--font-code)] text-sm [overflow-wrap:anywhere]">
                                    <span className="text-gm-coral select-none" aria-hidden="true">
                                        ${" "}
                                    </span>
                                    {failure.command}
                                </p>
                            </section>
                        )}
                        <section className="gm-inset border-gm-lime-edge p-4">
                            <h3 className="text-gm-ink mb-1.5 text-sm font-bold">{t("sim.rescueTitle")}</h3>
                            <p className="text-gm-ink-soft text-sm leading-relaxed">
                                <ChatText text={t(failure.rescueKey)} />
                            </p>
                        </section>
                        <p className="text-gm-ink-dim text-sm">{t("sim.failedReassure")}</p>
                    </div>

                    <DialogFooter className={STICKY_FOOTER}>
                        <Link href="/simulation" className={buttonVariants({ variant: "ghost" })}>
                            <LayoutList className="h-4 w-4" aria-hidden="true" />
                            {t("sim.allCases")}
                        </Link>
                        <Button onClick={onRestart}>
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            {t("sim.tryAgain")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        );
    }

    if (!result) return null;
    const { stars } = result;
    const improved = stars.total > result.previousBest && result.previousBest > 0;

    // Ctrl/Cmd+Enter takes the main way forward, as in the level's story dialog.
    const onKeyDown = (event: KeyboardEvent) => {
        if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
            event.preventDefault();
            primaryRef.current?.click();
        }
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent
                className="sm:max-w-2xl"
                onKeyDown={onKeyDown}
                onOpenAutoFocus={event => {
                    // Start at the top (the stars and the title), not on whichever link comes first:
                    // Enter on "All cases" would leave the case, and a phone would scroll past the result.
                    event.preventDefault();
                    titleRef.current?.focus();
                }}
                onCloseAutoFocus={returnFocus}>
                <DialogHeader>
                    <div className="flex flex-wrap items-center gap-3">
                        <StarRow count={stars.total} />
                        {improved && (
                            <span className="gm-chip border-gm-gold-edge bg-gm-gold text-gm-void">
                                {t("sim.newBest")}
                            </span>
                        )}
                    </div>
                    <DialogTitle
                        ref={titleRef}
                        tabIndex={-1}
                        className="font-display text-gm-ink mt-3 text-2xl leading-tight font-normal [text-wrap:balance] outline-none sm:text-3xl">
                        {t("sim.solvedTitle")}
                    </DialogTitle>
                    <DialogDescription className="sr-only">
                        {t("sim.starsOutOf").replace("{n}", String(stars.total))}
                    </DialogDescription>
                </DialogHeader>

                <ul className="mt-4 space-y-2">
                    <StarReason earned label={t("sim.star.solved").replace("{name}", name)} />
                    <StarReason earned={stars.noHints} label={t("sim.star.noHints")} />
                    <StarReason earned={stars.bonus} label={`${t("sim.bonusLabel")}: ${t(scenario.bonus.labelKey)}`} />
                </ul>

                <div className="mt-6 space-y-3">
                    <section className="gm-inset p-4">
                        <h3 className="text-gm-ink mb-1.5 text-sm font-bold">{t("sim.whatHappened")}</h3>
                        <p className="text-gm-ink-soft text-sm leading-relaxed">
                            <ChatText text={t(scenario.debrief.summaryKey)} />
                        </p>
                    </section>

                    <section>
                        <h3 className="text-gm-ink mb-2 text-sm font-bold">{t("sim.proSolution")}</h3>
                        <ol
                            dir="ltr"
                            className="gm-inset divide-gm-line divide-y-2 [font-family:var(--font-code)] text-[13px] leading-relaxed">
                            {scenario.debrief.solution.map((step, index) => (
                                // A route can repeat a step (pull, push, pull again), so the line is no key.
                                <li key={index} className="flex gap-2 px-3 py-2 [overflow-wrap:anywhere]">
                                    <span className="text-gm-lime select-none" aria-hidden="true">
                                        $
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="text-gm-ink">{solutionCommand(step)}</span>
                                        {typeof step !== "string" && (
                                            // In the reader's language and direction; `dir="auto"` skips the
                                            // code inside, so a Persian note that starts with a command reads right to left.
                                            <span
                                                dir="auto"
                                                className="text-gm-ink-dim mt-0.5 block font-sans text-xs leading-snug">
                                                <ChatText text={t(step.noteKey)} />
                                            </span>
                                        )}
                                    </span>
                                </li>
                            ))}
                        </ol>
                        <p className="text-gm-ink-dim mt-2 text-xs leading-relaxed">{t("sim.otherRoutes")}</p>
                        {result.route.length > 0 && (
                            <details className="group mt-2">
                                <summary className="text-gm-ink-soft hover:text-gm-ink focus-visible:outline-gm-cyan inline-flex min-h-9 cursor-pointer list-none items-center gap-1 rounded-[0.5rem] text-xs font-semibold focus-visible:outline-3 focus-visible:outline-offset-2 [&::-webkit-details-marker]:hidden">
                                    <ChevronRight
                                        className="h-3.5 w-3.5 shrink-0 transition-transform duration-150 group-open:rotate-90 motion-reduce:transition-none rtl:rotate-180 rtl:group-open:rotate-90"
                                        aria-hidden="true"
                                    />
                                    {t("sim.yourRoute").replace("{n}", String(result.route.length))}
                                </summary>
                                <ol
                                    dir="ltr"
                                    className="gm-inset divide-gm-line mt-1.5 divide-y-2 [font-family:var(--font-code)] text-xs leading-relaxed">
                                    {result.route.map((record, index) => (
                                        <li key={index} className="flex gap-2 px-3 py-1.5 [overflow-wrap:anywhere]">
                                            {record.failed ? (
                                                <span className="text-gm-coral select-none" aria-hidden="true">
                                                    ✗
                                                </span>
                                            ) : (
                                                <span className="text-gm-ink-dim select-none" aria-hidden="true">
                                                    $
                                                </span>
                                            )}
                                            <span className={record.failed ? "text-gm-ink-dim" : "text-gm-ink-soft"}>
                                                {record.failed && (
                                                    <span className="sr-only">{t("sim.commandFailed")}: </span>
                                                )}
                                                {record.command}
                                            </span>
                                        </li>
                                    ))}
                                </ol>
                            </details>
                        )}
                    </section>

                    <section className="gm-inset border-gm-lime-edge p-4">
                        <h3 className="text-gm-ink mb-1.5 text-sm font-bold">{t("sim.atWork")}</h3>
                        <p className="text-gm-ink-soft text-sm leading-relaxed">
                            <ChatText text={t(scenario.debrief.tipKey)} />
                        </p>
                    </section>

                    <div className="flex flex-wrap items-center gap-2 pt-1">
                        <span className="text-gm-ink-dim text-xs font-semibold">{t("sim.topics")}</span>
                        {scenario.topics.map(topic => (
                            <span
                                key={topic}
                                dir="ltr"
                                className="gm-chip border-gm-line bg-gm-void text-gm-ink-soft [font-family:var(--font-code)] font-normal">
                                {topic}
                            </span>
                        ))}
                        <span className="text-gm-ink-dim ms-auto text-xs tabular-nums">
                            {t("sim.commandsUsed").replace("{n}", String(result.route.length))}
                        </span>
                    </div>
                </div>

                <DialogFooter className={STICKY_FOOTER}>
                    <Link href="/simulation" className={buttonVariants({ variant: "ghost" })}>
                        <LayoutList className="h-4 w-4" aria-hidden="true" />
                        {t("sim.allCases")}
                    </Link>
                    <Button variant="outline" onClick={onRestart}>
                        <RotateCcw className="h-4 w-4" aria-hidden="true" />
                        {t("sim.again")}
                    </Button>
                    <Link
                        ref={primaryRef}
                        href={next ? `/simulation/${next.id}` : "/simulation"}
                        className={buttonVariants({ variant: "default" })}>
                        {next ? t("sim.nextCase") : t("sim.lastCaseDone")}
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
