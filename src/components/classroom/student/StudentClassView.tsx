"use client";

import { useEffect, useMemo } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
    ArrowLeft,
    Eye,
    EyeOff,
    Layers,
    ListOrdered,
    MousePointer2Off,
    Play,
    StickyNote,
    UserRound,
} from "lucide-react";

import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import {
    catalogLevel,
    classHref,
    classLevelStates,
    classProgress,
    getActiveClass,
    levelHref,
    setActiveClass,
    type ActiveClass,
} from "~/lib/classroom";
import type { LevelRef, StudentClassSummary } from "~/lib/classroomApi";
import { ClassComplete } from "./ClassComplete";
import { DueChip } from "./DueChip";
import { useLocalProgress, usePlural } from "./hooks";
import { LeaveClass } from "./LeaveClass";
import { LevelRail } from "./LevelRail";
import { SyncNote } from "./SyncNote";
import { fillTemplate } from "~/lib/fillTemplate";

function activeFrom(summary: StudentClassSummary, preview: boolean): ActiveClass {
    return {
        id: summary.id,
        name: summary.name,
        levels: summary.levels,
        sequential: summary.sequential,
        graphVisible: summary.graphVisible,
        graphInteractive: summary.graphInteractive,
        visualMode: summary.visualMode,
        preview,
    };
}

/**
 * One class, as the student plays it: what it is and who runs it, the teacher's note, how far
 * the student got with the one button that carries on, and every level of the class as a line of
 * stations.
 *
 * Progress comes from this device's save, so a level cleared a minute ago is already green here.
 * Starting any level remembers the class for the tab, which is what lets the level page show the
 * class strip and lets `next` follow the class's order.
 *
 * `preview` is the teacher looking through a student's eyes: the same page over the teacher's own
 * progress, with a strip that leads back to the dashboard and without "leave class".
 */
export function StudentClassView({ summary, preview = false }: { summary: StudentClassSummary; preview?: boolean }) {
    const { t, language } = useLanguage();
    const plural = usePlural();
    const router = useRouter();
    const searchParams = useSearchParams();
    const { completed, starsFor } = useLocalProgress();

    const states = useMemo(
        () => classLevelStates(summary.levels, completed, summary.sequential),
        [summary.levels, summary.sequential, completed],
    );
    const progress = useMemo(() => classProgress(summary.levels, completed), [summary.levels, completed]);
    const next = states.find(state => state.isNext)?.ref ?? null;
    const complete = progress.total > 0 && progress.done === progress.total;
    const justFinished = complete && searchParams.get("done") === "1";

    // A teacher may have changed the class since the student started it in this tab. Refresh the
    // remembered copy, so the strip and `next` on the level page follow the class as it is now.
    useEffect(() => {
        if (getActiveClass()?.id === summary.id) setActiveClass(activeFrom(summary, preview));
    }, [summary, preview]);

    const start = (ref: LevelRef) => {
        const href = levelHref(ref);
        if (!href) return;
        setActiveClass(activeFrom(summary, preview));
        router.push(href);
    };

    const nextLevel = next ? catalogLevel(next) : null;
    const nextName = nextLevel ? t(nextLevel.nameKey) : (next ?? "");
    const earnedStars = states.reduce((sum, state) => sum + (state.completed ? starsFor(state.ref) : 0), 0);
    const percent = Math.round(progress.ratio * 100);
    const backHref = preview ? classHref(summary.id) : "/classroom";
    // Said once, here, rather than on every level: the level page simply shows the graph the way
    // the class wants it (`classGraphPolicy`), and a hidden graph is never clickable either.
    // A hidden graph takes the visual mode with it, so that note already says "terminal only".
    const playNotes = !summary.graphVisible
        ? [{ Icon: EyeOff, text: t("classroom.class.graphHidden") }]
        : [
              ...(!summary.graphInteractive
                  ? [{ Icon: MousePointer2Off, text: t("classroom.class.graphViewOnly") }]
                  : []),
              ...(!summary.visualMode ? [{ Icon: Layers, text: t("classroom.class.visualOff") }] : []),
          ];
    const backLabel = preview ? t("classroom.preview.back") : t("classroom.class.back");

    return (
        <div className="min-w-0">
            {preview ? (
                <div className="border-gm-grape-edge bg-gm-grape text-gm-ink mb-6 flex flex-wrap items-center gap-x-4 gap-y-1 rounded-[1rem] border-2 py-1.5 ps-4 pe-1.5">
                    <p className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-sm font-semibold">
                        <Eye className="h-4 w-4 shrink-0" aria-hidden="true" />
                        {t("classroom.preview.banner")}
                    </p>
                    <Link
                        href={backHref}
                        className="text-gm-ink hover:bg-gm-grape-edge focus-visible:outline-gm-cyan inline-flex min-h-11 items-center gap-1.5 rounded-[0.7rem] px-3 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                        <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                        {backLabel}
                    </Link>
                </div>
            ) : (
                <Link
                    href={backHref}
                    className="text-gm-ink-dim hover:text-gm-ink focus-visible:outline-gm-cyan -ms-1 inline-flex min-h-11 items-center gap-1.5 rounded-lg px-1 text-sm font-semibold transition-colors duration-150 focus-visible:outline-3">
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    {backLabel}
                </Link>
            )}

            <header>
                <h1 className="font-display text-gm-ink mt-1 text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                    {summary.name}
                </h1>
                <div className="text-gm-ink-soft mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm">
                    <span className="inline-flex min-w-0 items-center gap-1.5">
                        <UserRound className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="[overflow-wrap:anywhere]">
                            {fillTemplate(t("classroom.class.teacher"), { name: summary.teacher })}
                        </span>
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                        <ListOrdered className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
                        <span className="tabular-nums">{plural("classroom.levelCount", progress.total)}</span>
                    </span>
                    {!complete && <DueChip dueAt={summary.dueAt} />}
                </div>
            </header>

            {summary.note && (
                <figure className="gm-inset mt-6 p-4 sm:p-5">
                    <figcaption className="text-gm-ink-dim flex items-center gap-1.5 text-xs font-semibold">
                        <StickyNote className="text-gm-grape-hi h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                        {fillTemplate(t("classroom.class.noteFrom"), { name: summary.teacher })}
                    </figcaption>
                    {/* Plain text with the teacher's own line breaks; never markup. */}
                    <p className="text-gm-ink-soft mt-2 max-w-[62ch] text-sm leading-relaxed [overflow-wrap:anywhere] whitespace-pre-line sm:text-base">
                        {summary.note}
                    </p>
                </figure>
            )}

            <div className="mt-8">
                {complete ? (
                    <ClassComplete
                        name={summary.name}
                        total={progress.total}
                        stars={earnedStars}
                        justFinished={justFinished}
                        backHref={backHref}
                        backLabel={backLabel}>
                        {!preview && <SyncNote />}
                    </ClassComplete>
                ) : (
                    <section
                        aria-labelledby="class-progress-title"
                        className="gm-panel p-5 shadow-[0_6px_0_var(--color-gm-line)] sm:p-6">
                        {progress.total === 0 ? (
                            <>
                                <h2 id="class-progress-title" className="text-gm-ink text-base font-semibold">
                                    {t("classroom.class.emptyTitle")}
                                </h2>
                                <p className="text-gm-ink-soft mt-1 text-sm leading-relaxed">
                                    {t("classroom.class.emptyBody")}
                                </p>
                            </>
                        ) : (
                            <>
                                <div className="flex items-baseline justify-between gap-3">
                                    <h2 id="class-progress-title" className="text-gm-ink text-base font-semibold">
                                        {fillTemplate(plural("classroom.class.progress", progress.total), {
                                            done: progress.done.toLocaleString(language),
                                        })}
                                    </h2>
                                    <span className="text-gm-ink-dim text-sm tabular-nums" aria-hidden="true">
                                        {new Intl.NumberFormat(language, { style: "percent" }).format(percent / 100)}
                                    </span>
                                </div>
                                <div
                                    className="border-gm-line bg-gm-void mt-3 h-3.5 overflow-hidden rounded-full border-2"
                                    role="progressbar"
                                    aria-valuemin={0}
                                    aria-valuemax={progress.total}
                                    aria-valuenow={progress.done}
                                    aria-labelledby="class-progress-title">
                                    <div
                                        className="bg-gm-lime h-full rounded-full transition-[width] duration-700 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
                                        style={{ width: `${percent}%` }}
                                    />
                                </div>

                                {next && (
                                    <div className="mt-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-4">
                                        <Button
                                            size="lg"
                                            onClick={() => start(next)}
                                            className="h-auto min-h-13 w-full py-3 text-start whitespace-normal sm:w-auto">
                                            <Play className="h-4 w-4 shrink-0 fill-current" aria-hidden="true" />
                                            <span className="[overflow-wrap:anywhere]">
                                                {fillTemplate(t("classroom.class.continue"), { level: nextName })}
                                            </span>
                                        </Button>
                                        <span
                                            dir="ltr"
                                            className="text-gm-ink-dim self-center [font-family:var(--font-code)] text-xs sm:self-auto">
                                            {next}
                                        </span>
                                    </div>
                                )}
                                {!preview && <SyncNote />}
                            </>
                        )}
                    </section>
                )}
            </div>

            {states.length > 0 && (
                <section aria-labelledby="class-levels-title" className="mt-10">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                        <h2 id="class-levels-title" className="text-gm-ink text-lg font-semibold">
                            {t("classroom.class.levelsTitle")}
                        </h2>
                        {summary.sequential && (
                            <p className="text-gm-ink-dim text-xs">{t("classroom.class.sequentialHint")}</p>
                        )}
                    </div>
                    {playNotes.map(({ Icon, text }) => (
                        <p
                            key={text}
                            className="text-gm-ink-dim mt-1.5 flex items-start gap-1.5 text-xs leading-relaxed">
                            <Icon className="text-gm-grape-hi mt-px h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                            {text}
                        </p>
                    ))}
                    <LevelRail states={states} starsFor={starsFor} onStart={start} labelledBy="class-levels-title" />
                </section>
            )}

            {!preview && <LeaveClass classId={summary.id} name={summary.name} />}
        </div>
    );
}
