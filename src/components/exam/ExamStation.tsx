"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight, Check, GraduationCap, Lock } from "lucide-react";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { getDifficultyProgress } from "~/lib/courseProgress";
import { EXAM_RULES } from "~/lib/exam/rules";
import { getCourseExamState, getGrandfatheredCourses } from "~/lib/exam/status";
import { cn } from "~/lib/utils";
import { ProgressManager } from "~/models/ProgressManager";
import type { DifficultyLevel } from "~/types";
import { fill } from "./text";

/**
 * The last station on the home page's learning path: the course's final exam.
 *
 * It sits on the same lane as the stages and uses the same station vocabulary — a locked node until
 * the levels are done, the lime ring of "where you are" once it is the next step, solid lime when
 * passed — so the exam reads as the end of the road rather than as a separate feature.
 */
export function ExamStation({ course }: { course: DifficultyLevel }) {
    const { t } = useLanguage();
    const { progressManager } = useGameContext();
    const [progress, setProgress] = useState(() => progressManager.getProgress());
    const [issued, setIssued] = useState<Partial<Record<DifficultyLevel, boolean>>>({});

    useEffect(() => {
        const read = () => {
            setProgress(progressManager.getProgress());
            setIssued(getGrandfatheredCourses());
        };
        read();
        window.addEventListener(ProgressManager.CHANGE_EVENT, read);
        return () => window.removeEventListener(ProgressManager.CHANGE_EVENT, read);
    }, [progressManager]);

    const rules = EXAM_RULES[course];
    const record = progress.examResults?.[course] ?? null;
    const state = getCourseExamState(course, progress.completedLevels, record, Boolean(issued[course]));
    const { levelsDone, levelsTotal } = getDifficultyProgress(course, progress.completedLevels);

    const description =
        state === "locked"
            ? fill(t("exam.map.locked"), { done: levelsDone, total: levelsTotal })
            : state === "passed"
              ? fill(t("exam.map.passed"), { solved: record?.bestSolved ?? 0, total: record?.total ?? rules.tasks })
              : state === "grandfathered"
                ? t("exam.map.grandfathered")
                : t("exam.map.ready");

    return (
        <li
            data-stage
            className="relative grid grid-cols-[52px_minmax(0,1fr)] gap-x-5 py-7 sm:grid-cols-[72px_minmax(0,1fr)] sm:gap-x-9 sm:py-10">
            <div
                data-stage-node
                className={cn(
                    "relative z-10 flex h-[52px] w-[52px] items-center justify-center rounded-full border-4 sm:h-[72px] sm:w-[72px]",
                    state === "passed"
                        ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                        : state === "locked"
                          ? "border-gm-grape-edge bg-gm-grape text-gm-ink-soft"
                          : "border-gm-ink bg-gm-night text-gm-ink",
                    state === "ready" && "outline-gm-lime outline-4 outline-offset-4",
                )}>
                {state === "locked" ? (
                    <Lock className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                ) : (
                    <GraduationCap className="h-6 w-6 sm:h-7 sm:w-7" aria-hidden="true" />
                )}
            </div>

            <div
                data-stage-body
                className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-center lg:gap-12">
                <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                        <span className="text-gm-ink-soft [font-family:var(--font-code)] text-sm">
                            {fill(t("exam.map.facts"), { minutes: rules.minutes, count: rules.tasks })}
                        </span>
                        {state === "passed" && (
                            <span className="bg-gm-lime text-gm-void inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-xs font-bold">
                                <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                                {t("exam.map.passedChip")}
                            </span>
                        )}
                    </div>
                    <h3
                        className={cn(
                            "font-display mt-2 text-[clamp(1.3rem,5.4vw,2.5rem)] leading-[1.05] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]",
                            state === "locked" ? "text-gm-ink-soft" : "text-gm-ink",
                        )}>
                        {t("exam.title")}
                    </h3>
                    <p className="text-gm-ink-soft mt-3 max-w-[52ch] text-base leading-relaxed sm:text-lg">
                        {description}
                    </p>
                </div>

                {state !== "locked" && (
                    <div>
                        <Link
                            href={`/exam/${course}`}
                            className={cn(
                                "btn-arcade w-full sm:w-auto",
                                state === "ready" ? "btn-arcade-lime" : "btn-arcade-sm btn-arcade-night",
                            )}>
                            {state === "ready" ? t("exam.certificate.take") : t("exam.map.open")}
                            <ArrowRight className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                        </Link>
                    </div>
                )}
            </div>
        </li>
    );
}
