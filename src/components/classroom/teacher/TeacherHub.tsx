"use client";

import { useState } from "react";
import Link from "next/link";
import { AlertTriangle, CalendarClock, ChevronRight, ListOrdered, Lock, Plus, RefreshCw, Users } from "lucide-react";

import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import { classHref, dueState, formatCode } from "~/lib/classroom";
import { CLASS_LIMITS, type TeacherClassSummary } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { CreateClassDialog } from "./CreateClassDialog";
import { FirstClassGuide } from "./FirstClassGuide";
import { formatDate } from "./format";
import { useNow, usePlural } from "./hooks";
import { fillTemplate } from "~/lib/fillTemplate";

/** The limit is worth mentioning once a teacher is within this many classes of it, not before. */
const LIMIT_NOTICE_WITHIN = 5;

/**
 * The teacher's side of /classroom: their classes as a calm list, newest first (the Worker's
 * order), and the way to make another. Each row is one pressable link into the class.
 */
export function TeacherHub({ classes, onReload }: { classes: TeacherClassSummary[]; onReload: () => void }) {
    const { t, language } = useLanguage();
    const [creating, setCreating] = useState(false);
    const now = useNow(60_000);

    const count = classes.length;
    const atLimit = count >= CLASS_LIMITS.classesPerTeacher;
    const nearLimit = count >= CLASS_LIMITS.classesPerTeacher - LIMIT_NOTICE_WITHIN;

    return (
        <>
            {count === 0 ? (
                <FirstClassGuide onCreate={() => setCreating(true)} />
            ) : (
                <section aria-labelledby="teacher-classes-title">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <h2
                            id="teacher-classes-title"
                            className="text-gm-ink flex items-baseline gap-2 text-lg font-semibold">
                            {t("classroom.teacher.hub.title")}
                            <span className="text-gm-ink-dim text-sm font-normal tabular-nums">{count}</span>
                        </h2>
                        <div className="flex items-center gap-2">
                            <Button
                                variant="ghost"
                                size="icon"
                                onClick={onReload}
                                aria-label={t("classroom.teacher.hub.refresh")}
                                title={t("classroom.teacher.hub.refresh")}>
                                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                            </Button>
                            <Button onClick={() => setCreating(true)} disabled={atLimit}>
                                <Plus className="h-4 w-4" aria-hidden="true" />
                                {t("classroom.teacher.hub.new")}
                            </Button>
                        </div>
                    </div>

                    {nearLimit && (
                        <p className="text-gm-ink-dim mt-2 text-xs">
                            {fillTemplate(
                                atLimit ? t("classroom.teacher.hub.limitReached") : t("classroom.teacher.hub.limit"),
                                { count, max: CLASS_LIMITS.classesPerTeacher },
                                language,
                            )}
                        </p>
                    )}

                    <ul className="mt-5 space-y-3">
                        {classes.map(summary => (
                            <li key={summary.id}>
                                <ClassRow summary={summary} now={now} />
                            </li>
                        ))}
                    </ul>
                </section>
            )}

            <CreateClassDialog open={creating} onOpenChange={setCreating} />
        </>
    );
}

function ClassRow({ summary, now }: { summary: TeacherClassSummary; now: number }) {
    const { t, language } = useLanguage();
    const plural = usePlural();

    const due = dueState(summary.dueAt, new Date(now));
    const code = formatCode(summary.code);

    return (
        <Link
            href={classHref(summary.id)}
            className={cn(
                "group border-gm-line bg-gm-night grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 rounded-[1.1rem] border-2 p-4 sm:p-5",
                "shadow-[0_4px_0_var(--color-gm-line)] transition-[transform,box-shadow,border-color] duration-150 ease-[var(--ease-out-expo)]",
                "hover:border-gm-grape-hi hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-gm-line)]",
                "active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-gm-line)]",
                "focus-visible:outline-gm-cyan focus-visible:outline-3 focus-visible:outline-offset-4",
                "motion-reduce:transition-[border-color] motion-reduce:hover:translate-y-0 motion-reduce:hover:shadow-[0_4px_0_var(--color-gm-line)] motion-reduce:active:translate-y-0",
            )}>
            <span className="min-w-0">
                <span className="text-gm-ink block text-lg leading-snug font-semibold [overflow-wrap:anywhere]">
                    {summary.name}
                </span>
                <span className="text-gm-ink-soft mt-2 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-sm">
                    <span className="inline-flex items-center gap-1.5">
                        <Users className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                        <span className="tabular-nums">
                            {plural("classroom.teacher.students", summary.memberCount)}
                        </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <ListOrdered className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                        <span className="tabular-nums">{plural("classroom.teacher.levels", summary.levelCount)}</span>
                    </span>
                    {summary.joinOpen ? (
                        <span className="inline-flex items-center gap-1.5">
                            <span className="bg-gm-lime h-2 w-2 rounded-full" aria-hidden="true" />
                            {t("classroom.teacher.joinOpen")}
                        </span>
                    ) : (
                        <span className="text-gm-ink-dim inline-flex items-center gap-1.5">
                            <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                            {t("classroom.teacher.joinClosed")}
                        </span>
                    )}
                    {summary.dueAt && due !== "none" && (
                        <span
                            className={cn(
                                "inline-flex items-center gap-1.5",
                                due === "overdue" ? "text-gm-coral" : due === "soon" ? "text-gm-ink" : "",
                            )}>
                            {due === "overdue" ? (
                                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                            ) : (
                                <CalendarClock className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                            )}
                            {fillTemplate(
                                t(due === "overdue" ? "classroom.teacher.duePast" : "classroom.teacher.due"),
                                { date: formatDate(summary.dueAt, language, { day: "numeric", month: "short" }) },
                            )}
                        </span>
                    )}
                    {/* On a phone the code joins the facts; from `sm` it has its own slot on the right. */}
                    <span
                        dir="ltr"
                        className="text-gm-ink-dim [font-family:var(--font-code)] tracking-[0.08em] sm:hidden">
                        {code}
                    </span>
                </span>
            </span>
            <span className="flex items-center gap-3">
                <span
                    dir="ltr"
                    className="border-gm-line bg-gm-void text-gm-ink-soft hidden rounded-lg border-2 px-2.5 py-1 [font-family:var(--font-code)] text-sm tracking-[0.1em] sm:inline-block">
                    <span className="sr-only">{t("classroom.teacher.invite.codeLabel")}: </span>
                    {code}
                </span>
                <ChevronRight
                    className="text-gm-ink-dim group-hover:text-gm-ink h-5 w-5 transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none rtl:rotate-180 rtl:group-hover:-translate-x-0.5"
                    aria-hidden="true"
                />
            </span>
        </Link>
    );
}
