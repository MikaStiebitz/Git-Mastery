"use client";

import { memo, useEffect, useRef } from "react";
import { Check, Flag, Timer } from "lucide-react";
import { useLanguage } from "~/contexts/LanguageContext";
import { formatClock, remainingMs as timeLeft } from "~/lib/exam/rules";
import { cn } from "~/lib/utils";
import { fill } from "./text";
import { useNow } from "./useNow";

const FIVE_MINUTES = 5 * 60_000;
const ONE_MINUTE = 60_000;

export interface ExamHudTask {
    id: string;
    title: string;
    solved: boolean;
}

interface ExamHudProps {
    tasks: ExamHudTask[];
    current: number;
    startedAt: number;
    limitMs: number;
    passMark: number;
    onSelect: (index: number) => void;
    onSubmit: () => void;
    /** Called once when the clock reaches zero. */
    onTimeUp: () => void;
    /** For the screen-reader announcements at five minutes and at one minute left. */
    onAnnounce: (message: string) => void;
}

/**
 * The bar that stays under the navigation for the whole exam: which task you are on and which are
 * done, how much time is left, and the way out. Sticky, so the clock is in view wherever the page
 * is scrolled on a phone, where the terminal sits below the task.
 *
 * It owns the ticking clock, so only this bar re-renders four times a second — not the terminal
 * and the task beside it.
 */
export const ExamHud = memo(function ExamHud({
    tasks,
    current,
    startedAt,
    limitMs,
    passMark,
    onSelect,
    onSubmit,
    onTimeUp,
    onAnnounce,
}: ExamHudProps) {
    const { t } = useLanguage();
    const now = useNow(true);
    const remainingMs = timeLeft({ startedAt, limitMs }, now);
    const solved = tasks.filter(task => task.solved).length;

    // Announce five minutes and one minute left, once each. A resumed attempt that is already past a
    // mark does not announce it again.
    const fiveDoneRef = useRef(remainingMs <= FIVE_MINUTES);
    const oneDoneRef = useRef(remainingMs <= ONE_MINUTE);
    useEffect(() => {
        if (!oneDoneRef.current && remainingMs <= ONE_MINUTE) {
            oneDoneRef.current = true;
            fiveDoneRef.current = true;
            onAnnounce(t("exam.clock.announceOne"));
        } else if (!fiveDoneRef.current && remainingMs <= FIVE_MINUTES) {
            fiveDoneRef.current = true;
            onAnnounce(t("exam.clock.announceFive"));
        }
    }, [onAnnounce, remainingMs, t]);

    const timeUp = remainingMs === 0;
    useEffect(() => {
        if (timeUp) onTimeUp();
    }, [onTimeUp, timeUp]);

    const urgency = remainingMs <= ONE_MINUTE ? "critical" : remainingMs <= FIVE_MINUTES ? "low" : "ok";
    const fraction = limitMs > 0 ? Math.min(1, Math.max(0, remainingMs / limitMs)) : 0;

    return (
        // One layer under the navigation: its mobile menu opens downwards over this bar, not under it.
        <div className="border-gm-line bg-gm-void sticky top-(--gm-header-h) z-[calc(var(--z-sticky)_-_1)] border-b-2">
            <div className="container mx-auto flex items-center gap-2 px-3 py-2.5 min-[380px]:gap-3 sm:gap-4 sm:px-4">
                <nav aria-label={t("exam.hud.tasks")} className="shrink-0">
                    <ol className="flex items-center gap-1 min-[380px]:gap-1.5 sm:gap-2">
                        {tasks.map((task, index) => {
                            const isCurrent = index === current;
                            return (
                                <li key={task.id}>
                                    <button
                                        type="button"
                                        onClick={() => onSelect(index)}
                                        aria-current={isCurrent ? "step" : undefined}
                                        aria-label={fill(t("exam.hud.taskButton"), {
                                            n: index + 1,
                                            title: task.title,
                                            state: task.solved ? t("exam.hud.solved") : t("exam.hud.open"),
                                        })}
                                        title={task.title}
                                        className={cn(
                                            "focus-visible:outline-gm-cyan relative flex h-10 w-10 cursor-pointer items-center justify-center rounded-[0.8rem] border-2 [font-family:var(--font-code)] text-base font-bold transition-[transform,background-color,border-color,color,box-shadow] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 motion-reduce:transition-colors min-[380px]:h-11 min-[380px]:w-11",
                                            task.solved
                                                ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                                : isCurrent
                                                  ? "border-gm-grape-edge bg-gm-grape text-gm-ink"
                                                  : "border-gm-line bg-gm-night text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink",
                                            isCurrent
                                                ? "-translate-y-0.5 shadow-[0_4px_0_var(--color-gm-ink)] motion-reduce:translate-y-0"
                                                : "shadow-[0_2px_0_var(--color-gm-line)]",
                                        )}>
                                        {task.solved ? (
                                            <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
                                        ) : (
                                            index + 1
                                        )}
                                    </button>
                                </li>
                            );
                        })}
                    </ol>
                </nav>

                {/* "auto": a Persian line that starts with a number reads in its own direction. */}
                <p dir="auto" className="text-gm-ink-dim hidden min-w-0 truncate text-sm md:block">
                    {fill(t("exam.hud.progress"), { solved, total: tasks.length, passMark })}
                </p>

                <div className="ms-auto flex min-w-0 items-center gap-2 sm:gap-3">
                    <ExamClock remainingMs={remainingMs} urgency={urgency} />
                    <button
                        type="button"
                        onClick={onSubmit}
                        className="btn-arcade btn-arcade-sm btn-arcade-night shrink-0 px-2.5 min-[380px]:px-3 sm:px-4">
                        <Flag className="h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="sr-only sm:not-sr-only">{t("exam.submit")}</span>
                    </button>
                </div>
            </div>

            {/* The clock as a fuse: it burns down from full width and changes colour with the
                readout, so the time left is readable from the corner of an eye. */}
            <div aria-hidden="true" className="bg-gm-night absolute inset-x-0 -bottom-[2px] h-1 overflow-hidden">
                <div
                    className={cn(
                        "h-full origin-left transition-[transform,background-color] duration-300 ease-linear motion-reduce:transition-none rtl:origin-right",
                        urgency === "ok" ? "bg-gm-grape-hi" : "bg-gm-coral",
                    )}
                    style={{ transform: `scaleX(${fraction})` }}
                />
            </div>
        </div>
    );
});

function ExamClock({ remainingMs, urgency }: { remainingMs: number; urgency: "ok" | "low" | "critical" }) {
    const { t } = useLanguage();
    const clock = formatClock(remainingMs);

    return (
        <div
            role="timer"
            aria-label={`${t("exam.clock.label")}: ${clock}`}
            className={cn(
                "flex h-10 shrink-0 items-center gap-2 rounded-[0.8rem] border-2 px-2.5 transition-colors duration-200 min-[380px]:h-11 min-[380px]:px-3",
                urgency === "critical"
                    ? "border-gm-coral-edge bg-gm-coral text-gm-void"
                    : urgency === "low"
                      ? "border-gm-coral-edge bg-gm-night text-gm-coral"
                      : "border-gm-line bg-gm-night text-gm-ink",
            )}>
            {/* On the narrowest phones the digits need the room; the fuse under the bar still says "clock". */}
            <Timer
                className={cn("hidden h-4 w-4 shrink-0 min-[380px]:block", urgency === "critical" && "gm-exam-tick")}
                aria-hidden="true"
            />
            <span className="[font-family:var(--font-code)] text-lg leading-none font-bold tabular-nums">{clock}</span>
            {urgency === "critical" && (
                <span className="hidden text-xs font-bold lg:inline">{t("exam.clock.lastMinute")}</span>
            )}
        </div>
    );
}
