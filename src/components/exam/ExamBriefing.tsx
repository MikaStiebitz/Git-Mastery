"use client";

import Link from "next/link";
import {
    ArrowLeft,
    ArrowRight,
    Award,
    Check,
    EyeOff,
    GraduationCap,
    ListChecks,
    Lock,
    Play,
    Target,
    Timer,
} from "lucide-react";
import type { ReactNode } from "react";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { getAvailableStagesForDifficulty } from "~/config/difficulties";
import { getDifficultyProgress, getStageLevelIds, getStageProgress } from "~/lib/courseProgress";
import type { CourseExamState } from "~/lib/exam/status";
import { EXAM_RULES } from "~/lib/exam/rules";
import { cn } from "~/lib/utils";
import type { DifficultyLevel, ExamRecord } from "~/types";
import { fill, formatExamDate } from "./text";

interface ExamBriefingProps {
    course: DifficultyLevel;
    courseTitle: string;
    state: CourseExamState;
    record: ExamRecord | null;
    completedLevels: Record<string, number[]>;
    onStart: () => void;
}

/** The page before the exam: what it is, what it takes, and where the player stands. */
export function ExamBriefing({ course, courseTitle, state, record, completedLevels, onStart }: ExamBriefingProps) {
    const { t, language } = useLanguage();
    const rules = EXAM_RULES[course];
    const progress = getDifficultyProgress(course, completedLevels);
    const canStart = state !== "locked";

    return (
        <div className="mx-auto max-w-6xl">
            <Link
                href="/"
                className="text-gm-ink-soft hover:text-gm-ink focus-visible:outline-gm-cyan inline-flex min-h-11 items-center gap-2 rounded-lg text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-4">
                <ArrowLeft className="h-4 w-4 shrink-0 rtl:rotate-180" aria-hidden="true" />
                {t("exam.backToCourse")}
            </Link>

            <header className="mt-4 max-w-3xl">
                <p className="text-gm-ink-dim [font-family:var(--font-code)] text-sm">
                    {t(`difficulty.${course}`)} · {courseTitle}
                </p>
                <h1 className="font-display text-gm-ink mt-2 text-[clamp(2rem,6vw,3.6rem)] leading-[1.02] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                    {t("exam.title")}
                </h1>
                <p className="text-gm-ink-soft mt-4 max-w-[52ch] text-lg leading-relaxed [text-wrap:pretty]">
                    {t("exam.briefing.lead")}
                </p>
            </header>

            <div className="mt-10 grid gap-10 lg:mt-12 lg:grid-cols-[minmax(0,1.35fr)_minmax(0,1fr)] lg:gap-16">
                <section
                    aria-labelledby="exam-rules-heading"
                    className="gm-panel flex flex-col gap-6 p-5 shadow-[10px_10px_0_0_var(--color-gm-grape)] sm:p-7">
                    <h2 id="exam-rules-heading" className="sr-only">
                        {t("exam.title")}
                    </h2>
                    <ul className="grid gap-3 sm:grid-cols-2">
                        <Rule
                            icon={<Timer className="text-gm-grape-hi h-5 w-5" aria-hidden="true" />}
                            title={fill(t("exam.rules.time.title"), { minutes: rules.minutes })}
                            body={t("exam.rules.time.body")}
                        />
                        <Rule
                            icon={<ListChecks className="text-gm-grape-hi h-5 w-5" aria-hidden="true" />}
                            title={fill(t("exam.rules.tasks.title"), { count: rules.tasks })}
                            body={t("exam.rules.tasks.body")}
                        />
                        <Rule
                            icon={<EyeOff className="text-gm-grape-hi h-5 w-5" aria-hidden="true" />}
                            title={t("exam.rules.hints.title")}
                            body={t("exam.rules.hints.body")}
                        />
                        <Rule
                            icon={<Target className="text-gm-lime h-5 w-5" aria-hidden="true" />}
                            title={fill(t("exam.rules.pass.title"), { passMark: rules.passMark, count: rules.tasks })}
                            body={t("exam.rules.pass.body")}
                        />
                    </ul>

                    {state === "grandfathered" && (
                        <p className="text-gm-ink-soft flex items-start gap-2.5 text-sm leading-relaxed">
                            <Award className="text-gm-gold mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{t("exam.grandfathered")}</span>
                        </p>
                    )}

                    <div className="flex flex-col gap-4 sm:flex-row sm:flex-wrap sm:items-center">
                        {canStart ? (
                            <button
                                type="button"
                                onClick={onStart}
                                className="btn-arcade btn-arcade-lime w-full sm:w-auto">
                                <Play className="h-5 w-5 shrink-0" aria-hidden="true" />
                                {t("exam.start")}
                            </button>
                        ) : (
                            <ContinueCourseLink course={course} completedLevels={completedLevels} />
                        )}

                        <BriefingStatus
                            state={state}
                            record={record}
                            done={progress.levelsDone}
                            total={progress.levelsTotal}
                            language={language}
                        />
                    </div>
                </section>

                <CourseRail course={course} state={state} completedLevels={completedLevels} />
            </div>
        </div>
    );
}

function Rule({ icon, title, body }: { icon: ReactNode; title: string; body: string }) {
    return (
        <li className="gm-inset flex flex-col gap-2 p-4">
            <p className="text-gm-ink flex items-center gap-2.5 font-semibold">
                <span className="border-gm-line bg-gm-night flex h-9 w-9 shrink-0 items-center justify-center rounded-[0.7rem] border-2">
                    {icon}
                </span>
                <span className="min-w-0 [overflow-wrap:anywhere]">{title}</span>
            </p>
            <p className="text-gm-ink-dim text-sm leading-relaxed [text-wrap:pretty]">{body}</p>
        </li>
    );
}

function BriefingStatus({
    state,
    record,
    done,
    total,
    language,
}: {
    state: CourseExamState;
    record: ExamRecord | null;
    done: number;
    total: number;
    language: string;
}) {
    const { t } = useLanguage();

    if (state === "locked") {
        return (
            <p className="text-gm-ink-soft flex items-start gap-2 text-sm leading-relaxed">
                <Lock className="text-gm-ink-dim mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>
                    <span className="text-gm-ink block font-semibold">{t("exam.locked.title")}</span>
                    {fill(t("exam.locked.body"), { done, total })}
                </span>
            </p>
        );
    }

    if (record?.passed && record.passedAt) {
        return (
            <p className="text-gm-lime flex items-center gap-2 text-sm font-semibold">
                <Check className="h-4 w-4 shrink-0" strokeWidth={3} aria-hidden="true" />
                {fill(t("exam.best.passed"), {
                    date: formatExamDate(record.passedAt, language),
                    solved: record.bestSolved,
                    total: record.total,
                })}
            </p>
        );
    }

    if (record) {
        return (
            <p className="text-gm-ink-dim text-sm">
                {fill(t("exam.best.notPassed"), {
                    solved: record.bestSolved,
                    total: record.total,
                    attempts: record.attempts,
                })}
            </p>
        );
    }

    return null;
}

/** The first level of the course that is still open, as a link. */
function ContinueCourseLink({
    course,
    completedLevels,
}: {
    course: DifficultyLevel;
    completedLevels: Record<string, number[]>;
}) {
    const { t } = useLanguage();
    let href = "/";
    for (const stage of getAvailableStagesForDifficulty(course)) {
        const done = new Set(completedLevels[stage] ?? []);
        const open = getStageLevelIds(stage).find(id => !done.has(id));
        if (open !== undefined) {
            href = `/${stage.toLowerCase()}?stage=${stage}&level=${open}`;
            break;
        }
    }

    return (
        <Link href={href} className="btn-arcade btn-arcade-lime w-full sm:w-auto">
            {t("exam.locked.cta")}
            <ArrowRight className="h-5 w-5 shrink-0 rtl:rotate-180" aria-hidden="true" />
        </Link>
    );
}

/**
 * The course as a line of history: one station per stage, then the exam, then the certificate it
 * unlocks — the same rail the home page uses for the learning path, compressed into a side column.
 */
function CourseRail({
    course,
    state,
    completedLevels,
}: {
    course: DifficultyLevel;
    state: CourseExamState;
    completedLevels: Record<string, number[]>;
}) {
    const { t } = useLanguage();
    const { levelManager } = useGameContext();
    const stages = levelManager.getAllStages(t);
    const examOpen = state !== "locked";
    const examPassed = state === "passed";
    const stageKeys = getAvailableStagesForDifficulty(course);
    const stageProgress = stageKeys.map(key => getStageProgress(key, completedLevels));

    // The lane is lime as far as the history is complete, like the home page's learning path: from
    // each finished stop to the next one, for as long as every stop before it is finished too.
    const done = [...stageProgress.map(stage => stage.complete), examPassed];
    const lit = done.map((_, i) => done.slice(0, i + 1).every(Boolean));
    const segment = (i: number): Segment => (i < 0 ? "none" : lit[i] ? "lit" : "dim");

    return (
        <section aria-labelledby="exam-rail-heading" className="lg:pt-2">
            <h2 id="exam-rail-heading" className="text-gm-ink-soft text-sm font-semibold">
                {t("exam.rail.label")}
            </h2>
            <ol className="mt-5">
                {stageKeys.map((stageKey, index) => {
                    const stage = stageProgress[index]!;
                    return (
                        <RailStop
                            key={stageKey}
                            above={segment(index - 1)}
                            below={segment(index)}
                            node={
                                stage.complete ? (
                                    <Check className="h-5 w-5" strokeWidth={3} aria-hidden="true" />
                                ) : (
                                    <span className="[font-family:var(--font-code)] text-sm font-semibold">
                                        {String(index + 1).padStart(2, "0")}
                                    </span>
                                )
                            }
                            nodeClass={
                                stage.complete
                                    ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                    : "border-gm-line bg-gm-night text-gm-ink-soft"
                            }
                            title={stages[stageKey]?.name ?? stageKey}
                            detail={fill(t("exam.rail.stageDone"), { done: stage.done, total: stage.total })}
                            muted={!stage.complete}
                        />
                    );
                })}
                <RailStop
                    above={segment(stageKeys.length - 1)}
                    below={segment(stageKeys.length)}
                    node={
                        examOpen ? (
                            <GraduationCap className="h-5 w-5" aria-hidden="true" />
                        ) : (
                            <Lock className="h-4 w-4" aria-hidden="true" />
                        )
                    }
                    nodeClass={cn(
                        examPassed
                            ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                            : examOpen
                              ? "border-gm-ink bg-gm-night text-gm-ink"
                              : "border-gm-line bg-gm-void text-gm-ink-dim",
                        examOpen && !examPassed && "outline-gm-lime outline-3 outline-offset-3",
                    )}
                    title={t("exam.title")}
                    detail={fill(t("exam.map.facts"), {
                        minutes: EXAM_RULES[course].minutes,
                        count: EXAM_RULES[course].tasks,
                    })}
                    badge={
                        examOpen && !examPassed ? (
                            <span className="bg-gm-lime text-gm-void rounded-md px-2 py-0.5 [font-family:var(--font-code)] text-xs font-bold">
                                HEAD
                            </span>
                        ) : null
                    }
                    muted={!examOpen}
                />
                <RailStop
                    above={segment(stageKeys.length)}
                    below="none"
                    node={<Award className="h-5 w-5" aria-hidden="true" />}
                    nodeClass={
                        examPassed || state === "grandfathered"
                            ? "border-gm-gold-edge bg-gm-gold text-gm-void"
                            : "border-gm-line bg-gm-void text-gm-ink-dim"
                    }
                    title={t("exam.rail.certificate")}
                    muted={!(examPassed || state === "grandfathered")}
                />
            </ol>
        </section>
    );
}

/** The piece of lane above or below a stop: none at the ends, lime where the history is complete. */
type Segment = "none" | "lit" | "dim";

function RailStop({
    node,
    nodeClass,
    title,
    detail,
    badge,
    muted,
    above,
    below,
}: {
    node: ReactNode;
    nodeClass: string;
    title: string;
    detail?: string;
    badge?: ReactNode;
    muted?: boolean;
    above: Segment;
    below: Segment;
}) {
    const lane = "absolute start-5 w-1.5 -translate-x-1/2 rtl:translate-x-1/2";
    return (
        <li className="relative flex items-center gap-4 py-2.5">
            {above !== "none" && (
                <span
                    aria-hidden="true"
                    className={cn(lane, "top-0 h-1/2", above === "lit" ? "bg-gm-lime" : "bg-gm-line")}
                />
            )}
            {below !== "none" && (
                <span
                    aria-hidden="true"
                    className={cn(lane, "bottom-0 h-1/2", below === "lit" ? "bg-gm-lime" : "bg-gm-line")}
                />
            )}
            <span
                className={cn(
                    "relative z-10 flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-4",
                    nodeClass,
                )}>
                {node}
            </span>
            <span className="min-w-0">
                <span className="flex flex-wrap items-center gap-2">
                    <span
                        className={cn(
                            "font-semibold [overflow-wrap:anywhere]",
                            muted ? "text-gm-ink-soft" : "text-gm-ink",
                        )}>
                        {title}
                    </span>
                    {badge}
                </span>
                {detail && <span className="text-gm-ink-dim block text-sm">{detail}</span>}
            </span>
        </li>
    );
}
