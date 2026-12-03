"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { Check, ListOrdered, Play, RefreshCw, UserRound } from "lucide-react";

import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import { catalogLevel, classHref, classProgress, levelHref, setActiveClass } from "~/lib/classroom";
import { CLASS_LIMITS, type StudentClassSummary } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { DueChip } from "./DueChip";
import { useLocalProgress, usePlural, type LocalProgress } from "./hooks";
import { JoinCodeForm } from "./JoinCodeForm";
import { fillTemplate } from "~/lib/fillTemplate";

/**
 * The student's side of /classroom: the classes they are in, each with how far they got and the
 * button that carries on, then the way into another class.
 *
 * Before the first class there is nothing to list, so the page becomes the way in: one panel
 * that says where a code comes from, and the field to type it into.
 */
export function StudentHub({ classes, onReload }: { classes: StudentClassSummary[]; onReload: () => void }) {
    const { t, language } = useLanguage();
    const router = useRouter();
    const progress = useLocalProgress();

    const openJoined = (joined: StudentClassSummary) => router.push(classHref(joined.id));

    if (classes.length === 0) {
        return (
            <section
                aria-labelledby="student-first-title"
                className="gm-panel p-5 shadow-[8px_8px_0_0_var(--color-gm-grape)] sm:p-8">
                <h2
                    id="student-first-title"
                    className="font-display text-gm-ink text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                    {t("classroom.student.firstTitle")}
                </h2>
                <p className="text-gm-ink-soft mt-3 mb-6 max-w-[52ch] text-sm leading-relaxed text-pretty sm:text-base">
                    {t("classroom.student.firstLead")}
                </p>
                <JoinCodeForm onJoined={openJoined} />
                <p className="text-gm-ink-dim border-gm-line mt-8 border-t-2 pt-5 text-sm leading-relaxed">
                    {t("classroom.student.noClassYet")}{" "}
                    <Link
                        href="/"
                        className="text-gm-ink-soft hover:text-gm-lime focus-visible:outline-gm-cyan rounded font-semibold underline underline-offset-4 transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                        {t("classroom.student.playAnyway")}
                    </Link>
                </p>
            </section>
        );
    }

    // One lime button per screen: the first class still in progress gets it, the rest stay quiet.
    const primaryId = classes.find(summary => classProgress(summary.levels, progress.completed).next !== null)?.id;
    const atLimit = classes.length >= CLASS_LIMITS.classesPerStudent;

    return (
        <div className="space-y-12">
            <section aria-labelledby="student-classes-title">
                <div className="flex items-center justify-between gap-3">
                    <h2
                        id="student-classes-title"
                        className="text-gm-ink flex items-baseline gap-2 text-lg font-semibold">
                        {t("classroom.student.classesTitle")}
                        <span className="text-gm-ink-dim text-sm font-normal tabular-nums">{classes.length}</span>
                    </h2>
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={onReload}
                        aria-label={t("classroom.student.refresh")}
                        title={t("classroom.student.refresh")}>
                        <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    </Button>
                </div>
                <ul className="mt-4 space-y-4">
                    {classes.map(summary => (
                        <li key={summary.id}>
                            <ClassRow summary={summary} progress={progress} primary={summary.id === primaryId} />
                        </li>
                    ))}
                </ul>
            </section>

            <section aria-labelledby="student-join-title" className="border-gm-line border-t-2 pt-8">
                <h2 id="student-join-title" className="text-gm-ink text-lg font-semibold">
                    {t("classroom.student.joinAnother")}
                </h2>
                <p className="text-gm-ink-soft mt-1 mb-5 text-sm leading-relaxed">
                    {atLimit
                        ? fillTemplate(t("classroom.student.limit"), { max: CLASS_LIMITS.classesPerStudent }, language)
                        : t("classroom.student.joinAnotherHint")}
                </p>
                <JoinCodeForm onJoined={openJoined} />
            </section>
        </div>
    );
}

/**
 * One class: its name opens the class page (the whole card is the link's target), and the
 * continue button beside it goes straight into the next level. The button sits above the
 * stretched link in paint order, so both stay separately clickable and focusable.
 */
function ClassRow({
    summary,
    progress,
    primary,
}: {
    summary: StudentClassSummary;
    progress: LocalProgress;
    primary: boolean;
}) {
    const { t } = useLanguage();
    const plural = usePlural();
    const router = useRouter();

    const state = classProgress(summary.levels, progress.completed);
    const complete = state.total > 0 && state.next === null;
    const next = state.next ? catalogLevel(state.next) : null;
    const percent = Math.round(state.ratio * 100);

    const carryOn = () => {
        const href = state.next ? levelHref(state.next) : null;
        if (!href) return;
        setActiveClass({
            id: summary.id,
            name: summary.name,
            levels: summary.levels,
            sequential: summary.sequential,
            graphVisible: summary.graphVisible,
            graphInteractive: summary.graphInteractive,
            visualMode: summary.visualMode,
        });
        router.push(href);
    };

    return (
        <article
            className={cn(
                "border-gm-line bg-gm-night relative grid gap-4 rounded-[1.1rem] border-2 p-4 shadow-[0_4px_0_var(--color-gm-line)] sm:grid-cols-[minmax(0,1fr)_auto] sm:items-end sm:gap-6 sm:p-5",
                "has-[a:hover]:border-gm-grape-hi transition-colors duration-150",
            )}>
            <div className="min-w-0">
                <div className="flex flex-wrap items-start justify-between gap-x-3 gap-y-2">
                    <h3 className="text-gm-ink min-w-0 text-lg leading-snug font-semibold [overflow-wrap:anywhere]">
                        <Link
                            href={classHref(summary.id)}
                            className="focus-visible:after:outline-gm-cyan rounded outline-none after:absolute after:inset-0 after:rounded-[1rem] focus-visible:after:outline-3 focus-visible:after:outline-offset-4">
                            {summary.name}
                        </Link>
                    </h3>
                    {complete ? (
                        <span className="gm-chip border-gm-lime-edge bg-gm-lime text-gm-void">
                            <Check className="h-3.5 w-3.5" strokeWidth={3} aria-hidden="true" />
                            {t("classroom.student.done")}
                        </span>
                    ) : (
                        <DueChip dueAt={summary.dueAt} />
                    )}
                </div>

                <p className="text-gm-ink-soft mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                        <UserRound className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="[overflow-wrap:anywhere]">
                            {fillTemplate(t("classroom.class.teacher"), { name: summary.teacher })}
                        </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <ListOrdered className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="tabular-nums">{plural("classroom.levelCount", state.total)}</span>
                    </span>
                </p>

                {state.total > 0 && (
                    <div className="mt-4 flex items-center gap-3">
                        <div
                            className="bg-gm-void border-gm-line h-2.5 min-w-0 flex-1 overflow-hidden rounded-full border"
                            role="progressbar"
                            aria-valuemin={0}
                            aria-valuemax={state.total}
                            aria-valuenow={state.done}
                            aria-label={fillTemplate(t("classroom.student.progressLabel"), { class: summary.name })}>
                            <div className="bg-gm-lime h-full rounded-full" style={{ width: `${percent}%` }} />
                        </div>
                        <span className="text-gm-ink-soft shrink-0 text-sm font-semibold tabular-nums">
                            {state.done}/{state.total}
                        </span>
                    </div>
                )}

                {next && (
                    <p className="text-gm-ink-dim mt-2.5 flex min-w-0 items-center gap-2 text-xs">
                        <span className="shrink-0">{t("classroom.student.next")}</span>
                        <span className="leading-none" aria-hidden="true">
                            {next.icon}
                        </span>
                        <span className="text-gm-ink-soft truncate font-semibold">{t(next.nameKey)}</span>
                        <span dir="ltr" className="shrink-0 [font-family:var(--font-code)]">
                            {next.ref}
                        </span>
                    </p>
                )}
                {state.total === 0 && <p className="text-gm-ink-dim mt-3 text-sm">{t("classroom.class.emptyTitle")}</p>}
            </div>

            {next && (
                <Button
                    variant={primary ? "default" : "outline"}
                    onClick={carryOn}
                    className="w-full sm:w-auto"
                    aria-label={fillTemplate(t("classroom.student.continueIn"), { class: summary.name })}>
                    <Play className={cn("h-4 w-4 fill-current", primary ? "" : "text-gm-lime")} aria-hidden="true" />
                    {t("classroom.student.continue")}
                </Button>
            )}
        </article>
    );
}
