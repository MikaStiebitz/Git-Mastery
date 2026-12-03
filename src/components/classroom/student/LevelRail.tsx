"use client";

import { ArrowRight, Check, Lock, Star } from "lucide-react";

import { useLanguage } from "~/contexts/LanguageContext";
import { catalogLevel, type ClassLevelState } from "~/lib/classroom";
import type { LevelRef } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { fillTemplate } from "~/lib/fillTemplate";

function pad(n: number): string {
    return String(n).padStart(2, "0");
}

/**
 * The class's levels as a line of stations, the same lane and nodes as the home stage map.
 *
 * Each station is the level's place in the class; the row beside it is the button that starts
 * it. A cleared level is a lime station with a check and its stars, the level to play next wears
 * HEAD, and in a class played in order the levels past it are padlocked and their buttons
 * disabled. Every state is also said in words for screen readers, and shown by a shape (check,
 * HEAD, padlock) for everyone, so none of it rests on colour.
 */
export function LevelRail({
    states,
    starsFor,
    onStart,
    labelledBy,
}: {
    states: ClassLevelState[];
    starsFor: (ref: LevelRef) => number;
    onStart: (ref: LevelRef) => void;
    labelledBy: string;
}) {
    return (
        <ol aria-labelledby={labelledBy} className="mt-4">
            {states.map((state, position) => (
                <Station
                    key={state.ref}
                    state={state}
                    stars={state.completed ? starsFor(state.ref) : 0}
                    last={position === states.length - 1}
                    onStart={onStart}
                />
            ))}
        </ol>
    );
}

function Station({
    state,
    stars,
    last,
    onStart,
}: {
    state: ClassLevelState;
    stars: number;
    last: boolean;
    onStart: (ref: LevelRef) => void;
}) {
    const { t, language } = useLanguage();
    const level = catalogLevel(state.ref);
    const name = level ? t(level.nameKey) : state.ref;
    const stage = level ? t(level.stageNameKey) : "";
    const locked = !state.unlocked;

    const spoken = state.completed
        ? fillTemplate(t("classroom.rail.done"), { stars }, language)
        : state.isNext
          ? t("classroom.rail.next")
          : locked
            ? t("classroom.rail.locked")
            : t("classroom.rail.open");

    return (
        // Symmetric padding puts each station at its row's vertical centre, so a lane drawn
        // from this centre for one row's height lands on the next station even when a long
        // level name wraps a row onto two lines.
        <li className="relative grid grid-cols-[44px_minmax(0,1fr)] items-center gap-x-3 py-1.5 sm:gap-x-4">
            {!last && (
                <span
                    className={cn(
                        "absolute start-[22px] top-1/2 h-full w-1.5 -translate-x-1/2 transition-colors duration-500 rtl:translate-x-1/2",
                        state.completed ? "bg-gm-lime" : "bg-gm-grape-edge",
                    )}
                    aria-hidden="true"
                />
            )}

            <span
                className={cn(
                    "relative flex h-11 w-11 items-center justify-center rounded-full border-[3px] [font-family:var(--font-code)] text-sm font-semibold tabular-nums",
                    state.completed
                        ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                        : state.isNext
                          ? "border-gm-ink bg-gm-ink text-gm-grape-edge outline-gm-lime outline-2 outline-offset-[3px]"
                          : locked
                            ? "border-gm-grape-edge bg-gm-grape-edge text-gm-ink-soft"
                            : "border-gm-ink-dim bg-gm-night text-gm-ink",
                )}
                aria-hidden="true">
                {locked ? <Lock className="h-4 w-4" /> : pad(state.index + 1)}
                {state.completed && (
                    <span className="border-gm-lime-edge bg-gm-void text-gm-lime absolute -end-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2">
                        <Check className="h-3 w-3" strokeWidth={4} />
                    </span>
                )}
            </span>

            <button
                type="button"
                disabled={locked}
                onClick={() => onStart(state.ref)}
                className={cn(
                    "group flex min-h-16 w-full min-w-0 items-center gap-3 rounded-xl border-2 px-3 py-2.5 text-start sm:px-4",
                    "focus-visible:outline-gm-cyan transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2",
                    locked
                        ? "border-gm-line cursor-not-allowed border-dashed bg-transparent"
                        : cn(
                              "bg-gm-void hover:border-gm-grape-hi hover:bg-gm-deep cursor-pointer",
                              state.isNext ? "border-gm-lime-edge" : "border-gm-line",
                          ),
                )}>
                <span className="text-lg leading-none" aria-hidden="true">
                    {level?.icon}
                </span>
                <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span
                            className={cn(
                                "text-sm leading-snug font-semibold [overflow-wrap:anywhere] sm:text-base",
                                locked ? "text-gm-ink-soft" : "text-gm-ink",
                            )}>
                            {name}
                        </span>
                        {state.isNext && (
                            <span
                                className="bg-gm-lime text-gm-void rounded-md px-1.5 py-0.5 [font-family:var(--font-code)] text-[11px] leading-none font-bold"
                                aria-hidden="true">
                                HEAD
                            </span>
                        )}
                    </span>
                    <span className="text-gm-ink-dim mt-0.5 flex flex-wrap items-center gap-x-2 text-xs">
                        <span>{stage}</span>
                        <span dir="ltr" className="[font-family:var(--font-code)]">
                            {state.ref}
                        </span>
                    </span>
                    <span className="sr-only">, {spoken}</span>
                </span>

                {state.completed ? (
                    <span className="flex shrink-0 gap-0.5" aria-hidden="true">
                        {[1, 2, 3].map(n => (
                            <Star
                                key={n}
                                className={cn("h-4 w-4", n <= stars ? "fill-gm-gold text-gm-gold" : "text-gm-ink-dim")}
                            />
                        ))}
                    </span>
                ) : locked ? null : (
                    <ArrowRight
                        className={cn(
                            "h-5 w-5 shrink-0 transition-transform duration-150 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-0.5",
                            state.isNext ? "text-gm-lime" : "text-gm-ink-dim group-hover:text-gm-ink",
                        )}
                        aria-hidden="true"
                    />
                )}
            </button>
        </li>
    );
}
