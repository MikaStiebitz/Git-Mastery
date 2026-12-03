"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Award, BookOpen, Check, Clock, RotateCcw, TimerOff, X } from "lucide-react";
import { DetachedHead } from "~/components/mascot/DetachedHead";
import { useLanguage } from "~/contexts/LanguageContext";
import { EXAM_RULES, formatClock, type ExamOutcome } from "~/lib/exam/rules";
import { examTaskKeys, type ExamTask } from "~/lib/exam/types";
import { cn } from "~/lib/utils";
import { fill } from "./text";

interface ExamResultsProps {
    outcome: ExamOutcome;
    tasks: ExamTask[];
    onRetry: () => void;
}

/** After the exam: the verdict, the two numbers behind it, and task by task what counted. */
export function ExamResults({ outcome, tasks, onRetry }: ExamResultsProps) {
    const { t } = useLanguage();
    const rules = EXAM_RULES[outcome.course];
    const solved = new Set(outcome.solvedIds);
    const time = formatClock(outcome.durationMs);

    // The control that ended the exam is gone with the exam screen. The verdict takes the focus, so
    // a screen reader reads it and the next Tab starts from here, not from the top of the page.
    const headingRef = useRef<HTMLHeadingElement>(null);
    useEffect(() => {
        headingRef.current?.focus({ preventScroll: true });
    }, []);

    return (
        <div className="mx-auto max-w-3xl">
            <section
                aria-labelledby="exam-result-heading"
                className={cn(
                    "gm-panel p-5 sm:p-9",
                    outcome.passed
                        ? "shadow-[10px_10px_0_0_var(--color-gm-lime-edge)]"
                        : "shadow-[10px_10px_0_0_var(--color-gm-grape)]",
                )}>
                <div className="flex flex-col items-start gap-5 sm:flex-row sm:items-center sm:gap-7">
                    <span
                        className={cn(
                            "flex h-24 w-24 shrink-0 items-center justify-center rounded-[1.4rem] border-2 sm:h-28 sm:w-28",
                            outcome.passed ? "border-gm-lime-edge bg-gm-void" : "border-gm-line bg-gm-void",
                        )}>
                        <DetachedHead size={80} mood={outcome.passed ? "landed" : "stuck"} />
                    </span>
                    <div className="min-w-0">
                        <p className="text-gm-ink-dim [font-family:var(--font-code)] text-sm">
                            {t("exam.title")} · {t(`difficulty.${outcome.course}`)}
                        </p>
                        <h1
                            ref={headingRef}
                            id="exam-result-heading"
                            tabIndex={-1}
                            className={cn(
                                "font-display mt-1 text-[clamp(2.2rem,7vw,3.6rem)] leading-[1.02] [text-wrap:balance] outline-none",
                                outcome.passed ? "text-gm-lime" : "text-gm-ink",
                            )}>
                            {outcome.passed ? t("exam.result.passed") : t("exam.result.failed")}
                        </h1>
                        {outcome.reason === "timeout" && (
                            <p className="gm-chip border-gm-coral-edge text-gm-coral mt-3">
                                <TimerOff className="h-3.5 w-3.5" aria-hidden="true" />
                                {t("exam.result.timeout")}
                            </p>
                        )}
                    </div>
                </div>

                <p className="text-gm-ink-soft mt-6 max-w-[58ch] text-lg leading-relaxed [text-wrap:pretty]">
                    {outcome.passed
                        ? fill(t("exam.result.passedBody"), { solved: outcome.solved, total: outcome.total, time })
                        : fill(t("exam.result.failedBody"), {
                              solved: outcome.solved,
                              total: outcome.total,
                              passMark: rules.passMark,
                          })}
                </p>

                <dl className="mt-7 grid grid-cols-2 gap-3">
                    <div className="gm-inset p-4">
                        <dt className="text-gm-ink-dim flex items-center gap-2 text-sm font-semibold">
                            <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
                            {t("exam.result.score")}
                        </dt>
                        <dd className="font-display text-gm-ink mt-2 text-3xl leading-none sm:text-4xl">
                            {outcome.solved}
                            <span className="text-gm-ink-dim text-xl sm:text-2xl">/{outcome.total}</span>
                        </dd>
                    </div>
                    <div className="gm-inset p-4">
                        <dt className="text-gm-ink-dim flex items-center gap-2 text-sm font-semibold">
                            <Clock className="h-4 w-4 shrink-0" aria-hidden="true" />
                            {t("exam.result.time")}
                        </dt>
                        <dd className="font-display text-gm-ink mt-2 text-3xl leading-none tabular-nums sm:text-4xl">
                            {time}
                        </dd>
                    </div>
                </dl>

                <ol className="mt-3 space-y-2">
                    {outcome.taskIds.map((id, index) => {
                        const task = tasks.find(item => item.id === id);
                        const ok = solved.has(id);
                        return (
                            <li key={id} className="gm-inset flex items-center gap-3 px-3.5 py-3">
                                <span
                                    className={cn(
                                        "flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.7rem] border-2 [font-family:var(--font-code)] text-sm font-bold",
                                        ok
                                            ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                            : "border-gm-line bg-gm-night text-gm-ink-dim",
                                    )}>
                                    {index + 1}
                                </span>
                                <span className="text-gm-ink min-w-0 flex-1 font-semibold [overflow-wrap:break-word]">
                                    {task ? t(examTaskKeys(task).title) : id}
                                </span>
                                <span
                                    className={cn(
                                        "flex shrink-0 items-center gap-1.5 text-sm font-semibold",
                                        ok ? "text-gm-lime" : "text-gm-ink-dim",
                                    )}>
                                    {ok ? (
                                        <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                                    ) : (
                                        <X className="h-4 w-4" strokeWidth={3} aria-hidden="true" />
                                    )}
                                    {/* On a phone the icon carries it, and the title keeps its words whole. */}
                                    <span className="sr-only sm:not-sr-only">
                                        {ok ? t("exam.result.taskSolved") : t("exam.result.taskMissed")}
                                    </span>
                                </span>
                            </li>
                        );
                    })}
                </ol>

                <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                    {outcome.passed ? (
                        <Link href="/#certificates" className="btn-arcade btn-arcade-lime w-full sm:w-auto">
                            <Award className="h-5 w-5 shrink-0" aria-hidden="true" />
                            {t("exam.result.getCertificate")}
                        </Link>
                    ) : (
                        <button type="button" onClick={onRetry} className="btn-arcade btn-arcade-lime w-full sm:w-auto">
                            <RotateCcw className="h-5 w-5 shrink-0" aria-hidden="true" />
                            {t("exam.result.retry")}
                        </button>
                    )}
                    {outcome.passed ? (
                        <button
                            type="button"
                            onClick={onRetry}
                            className="btn-arcade btn-arcade-sm btn-arcade-night w-full sm:w-auto sm:self-center">
                            <RotateCcw className="h-4 w-4 shrink-0" aria-hidden="true" />
                            {t("exam.result.retry")}
                        </button>
                    ) : (
                        <Link
                            href="/"
                            className="btn-arcade btn-arcade-sm btn-arcade-night w-full sm:w-auto sm:self-center">
                            <BookOpen className="h-4 w-4 shrink-0" aria-hidden="true" />
                            {t("exam.result.practice")}
                        </Link>
                    )}
                </div>
            </section>
        </div>
    );
}
