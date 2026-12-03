"use client";

import { useState } from "react";
import { Check, ChevronDown, Star } from "lucide-react";
import { cn } from "~/lib/utils";
import type { GoalStatus } from "~/simulation/types";
import { ChatText } from "./ChatText";
import { useSimT } from "./useSimT";

interface GoalListProps {
    name: string;
    goals: GoalStatus[];
    bonusKey: string;
    /** Open at first; the page opens it where the screen is tall enough to keep the chat readable. */
    defaultOpen?: boolean;
    className?: string;
}

/**
 * What the colleague needs, in their words: outcomes, never commands. One inset with compact rows
 * instead of a card per goal: it shares a card with the conversation and must leave it room. Where
 * the screen is short it folds to its title, the counter and the next open goal.
 * Done is said three ways (filled box, check, strike-through), so colour is never the only signal.
 */
export function GoalList({ name, goals, bonusKey, defaultOpen = false, className }: GoalListProps) {
    const t = useSimT();
    const [open, setOpen] = useState(defaultOpen);
    const done = goals.filter(goal => goal.done).length;
    const allDone = goals.length > 0 && done === goals.length;
    const title = t("sim.needs").replace("{name}", name);
    const nextGoal = goals.find(goal => !goal.done);

    return (
        <section aria-labelledby="sim-goals-title" className={cn("gm-inset px-3 py-2", className)}>
            <h2 id="sim-goals-title" className="text-gm-ink text-sm font-semibold">
                <button
                    type="button"
                    aria-expanded={open}
                    aria-controls="sim-goals-body"
                    onClick={() => setOpen(value => !value)}
                    className="focus-visible:outline-gm-cyan flex min-h-9 w-full cursor-pointer items-center gap-2 rounded-[0.6rem] text-start focus-visible:outline-3 focus-visible:outline-offset-2">
                    <span className="min-w-0 flex-1 truncate">{title}</span>
                    <span
                        className={cn(
                            "inline-flex h-6 min-w-10 items-center justify-center rounded-full border-2 px-2 [font-family:var(--font-code)] text-xs font-bold tabular-nums transition-colors duration-150",
                            allDone
                                ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                : done > 0
                                  ? "border-gm-lime-edge text-gm-lime"
                                  : "border-gm-line text-gm-ink-dim",
                        )}>
                        {done}/{goals.length}
                    </span>
                    <ChevronDown
                        className={cn(
                            "text-gm-ink-dim h-4 w-4 shrink-0 transition-transform duration-150 motion-reduce:transition-none",
                            open && "rotate-180",
                        )}
                        aria-hidden="true"
                    />
                </button>
            </h2>
            {/* Folded, the next thing to do stays in view: two lines at most, so the chat keeps its room. */}
            {!open && nextGoal && (
                <p className="text-gm-ink-soft flex items-start gap-2.5 pb-1 text-sm leading-snug" aria-hidden="true">
                    <span className="border-gm-line bg-gm-night mt-0.5 h-[1.05rem] w-[1.05rem] shrink-0 rounded-[0.35rem] border-2" />
                    <span className="line-clamp-2 min-w-0 [overflow-wrap:anywhere]">
                        <ChatText text={t(nextGoal.labelKey)} />
                    </span>
                </p>
            )}
            <div id="sim-goals-body" className={cn("mt-1 pb-1", open ? "block" : "hidden")}>
                <ul className="space-y-1">
                    {goals.map(goal => (
                        <li key={goal.id} className="flex items-start gap-2.5 py-0.5">
                            <span
                                aria-hidden="true"
                                className={cn(
                                    "mt-0.5 flex h-[1.05rem] w-[1.05rem] shrink-0 items-center justify-center rounded-[0.35rem] border-2 transition-colors duration-150 ease-[var(--ease-out-expo)]",
                                    goal.done
                                        ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                        : "border-gm-line bg-gm-night",
                                )}>
                                {goal.done && <Check className="h-3 w-3" strokeWidth={3.5} />}
                            </span>
                            <span
                                className={cn(
                                    "text-sm leading-snug [overflow-wrap:anywhere]",
                                    goal.done
                                        ? "text-gm-lime decoration-gm-lime-edge line-through decoration-2"
                                        : "text-gm-ink-soft",
                                )}>
                                <span className="sr-only">{goal.done ? t("sim.goalDone") : t("sim.goalOpen")}: </span>
                                <ChatText text={t(goal.labelKey)} />
                            </span>
                        </li>
                    ))}
                </ul>
                <p className="border-gm-line text-gm-ink-dim mt-2 flex items-start gap-2 border-t-2 pt-2 text-xs leading-snug">
                    <Star className="text-gm-gold mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    <span>
                        <span className="text-gm-ink-soft font-semibold">{t("sim.bonusLabel")}:</span>{" "}
                        <ChatText text={t(bonusKey)} />
                    </span>
                </p>
            </div>
        </section>
    );
}
