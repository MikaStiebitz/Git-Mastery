"use client";

import { Check, Lock, Star, Trophy, Unlock } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { COURSES, courseLevels, courseQuery, findCourse, findLevel, levelPath, type Course } from "~/content";
import {
    currentCourse,
    EMPTY_PROGRESS,
    isCourseComplete,
    isCourseUnlocked,
    isUnlocked,
    nextOpenLevel,
    openCourseEarly,
    summary,
    useHydrated,
    useProgress,
} from "~/lib/progress";

/**
 * The course switcher and the stage map of the course it shows. Which course is shown comes from
 * `?course=` (so "Back to the course" on a level page lands on the right one), else from the course
 * the learner is working on.
 */
export function CourseMap({ courseParam }: { courseParam: string | null }) {
    const { t, pick } = useI18n();
    const progress = useProgress();
    const hydrated = useHydrated();
    const shown = findCourse(courseParam) ?? currentCourse(hydrated ? progress : EMPTY_PROGRESS);
    const tabsId = useId();

    const select = (course: Course) => {
        // Next.js keeps useSearchParams in sync with history.replaceState. A relative URL keeps
        // the path, and with it a base path the app may be served under.
        window.history.replaceState(null, "", courseQuery(course.id));
    };

    /** Arrow keys, Home and End move between the courses, as in any tab list. */
    const onTabKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const index = COURSES.indexOf(shown);
        const last = COURSES.length - 1;
        const target =
            event.key === "Home"
                ? 0
                : event.key === "End"
                  ? last
                  : event.key === "ArrowRight"
                    ? (index + 1) % COURSES.length
                    : event.key === "ArrowLeft"
                      ? (index + last) % COURSES.length
                      : undefined;
        if (target === undefined) return;
        event.preventDefault();
        const course = COURSES[target]!;
        select(course);
        document.getElementById(`${tabsId}-tab-${course.id}`)?.focus();
    };

    return (
        <>
            <div
                role="tablist"
                aria-label={t("courses.switcher")}
                onKeyDown={onTabKey}
                className="mt-8 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:max-w-3xl">
                {COURSES.map((course, index) => {
                    const selected = course === shown;
                    const open = !hydrated ? index === 0 : isCourseUnlocked(progress, course);
                    const done = hydrated && isCourseComplete(progress, course);
                    const stats = summary(progress, course);
                    const status = done
                        ? t("courses.complete")
                        : hydrated && stats.completed > 0
                          ? t("courses.progress", { done: stats.completed, total: stats.total })
                          : t("courses.levels", { count: stats.total });
                    return (
                        <button
                            key={course.id}
                            type="button"
                            role="tab"
                            id={`${tabsId}-tab-${course.id}`}
                            aria-selected={selected}
                            aria-controls={`${tabsId}-panel`}
                            tabIndex={selected ? 0 : -1}
                            onClick={() => select(course)}
                            className={`focus-visible:outline-gm-cyan flex min-h-11 min-w-0 cursor-pointer items-center gap-3 rounded-2xl border-2 px-4 py-3 text-start transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-4 motion-reduce:transition-none ${
                                selected
                                    ? "border-gm-ink bg-gm-night text-gm-ink shadow-[0_4px_0_var(--color-gm-ink)]"
                                    : "border-gm-grape-edge bg-gm-grape-edge/40 text-gm-ink-soft hover:bg-gm-grape-edge/70 hover:text-gm-ink"
                            }`}>
                            <span
                                className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 ${
                                    done
                                        ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                        : open
                                          ? "border-gm-ink-soft bg-gm-void/40 font-display text-gm-ink"
                                          : "border-gm-grape-edge bg-gm-grape text-gm-ink-soft"
                                }`}
                                aria-hidden="true">
                                {done ? (
                                    <Check className="h-5 w-5" strokeWidth={3} />
                                ) : open ? (
                                    index + 1
                                ) : (
                                    <Lock className="h-4 w-4" />
                                )}
                            </span>
                            <span className="min-w-0">
                                <span className="text-gm-ink-dim block [font-family:var(--font-code)] text-xs">
                                    {t("courses.number", { number: index + 1 })}
                                </span>
                                <span className="font-display block truncate text-lg leading-tight">
                                    {pick(course.title)}
                                </span>
                                <span className="block text-sm">
                                    {!open && <span className="sr-only">{t("home.levelState.locked")}, </span>}
                                    {status}
                                </span>
                            </span>
                        </button>
                    );
                })}
            </div>

            <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-tab-${shown.id}`}>
                <CoursePanel key={shown.id} course={shown} />
            </div>
        </>
    );
}

function CoursePanel({ course }: { course: Course }) {
    const { t, pick } = useI18n();
    const progress = useProgress();
    const hydrated = useHydrated();
    const stats = summary(progress, course);
    const next = nextOpenLevel(progress, course);
    const courseOpen = hydrated ? isCourseUnlocked(progress, course) : !course.requires;
    const required = findCourse(course.requires);

    return (
        <div className="mt-8">
            <p className="text-gm-ink-soft max-w-[60ch] text-base leading-relaxed sm:text-lg">{pick(course.summary)}</p>

            {!courseOpen && required && <SkipAhead course={course} required={required} />}

            <p className="text-gm-ink-soft mt-4 text-sm">{t("home.pathLegend")}</p>

            <ol className="relative mt-10 sm:mt-14" aria-label={t("courses.stageMap", { course: pick(course.title) })}>
                <div
                    className="bg-gm-grape-edge absolute start-[26px] top-2 bottom-2 w-2 -translate-x-1/2 overflow-hidden rounded-full sm:start-[36px] rtl:translate-x-1/2"
                    aria-hidden="true">
                    <div
                        className="bg-gm-lime w-full rounded-full transition-[height] duration-700 ease-[var(--ease-out-expo)] motion-reduce:transition-none"
                        style={{ height: `${hydrated ? (stats.completed / stats.total) * 100 : 0}%` }}
                    />
                </div>

                {course.stages.map((stage, index) => {
                    const done = stage.levels.filter(level => hydrated && progress.levels[level.id]).length;
                    const total = stage.levels.length;
                    const isDone = done === total;
                    const unlocked = hydrated ? isUnlocked(progress, stage.levels[0]!.id) : courseOpen && index === 0;
                    const isCurrent = hydrated && courseOpen && next !== undefined && next.stage.id === stage.id;

                    return (
                        <li
                            key={stage.id}
                            className="relative grid grid-cols-[52px_minmax(0,1fr)] gap-x-5 py-7 sm:grid-cols-[72px_minmax(0,1fr)] sm:gap-x-9 sm:py-10">
                            <div
                                className={`font-display relative z-10 flex h-[52px] w-[52px] items-center justify-center rounded-full border-4 text-lg sm:h-[72px] sm:w-[72px] sm:text-2xl ${
                                    isDone
                                        ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                        : unlocked
                                          ? "border-gm-ink bg-gm-night text-gm-ink"
                                          : "border-gm-grape-edge bg-gm-grape text-gm-ink-soft"
                                } ${isCurrent ? "outline-gm-lime outline-4 outline-offset-4" : ""}`}>
                                {isDone ? (
                                    <Check className="h-6 w-6 sm:h-8 sm:w-8" strokeWidth={3} aria-hidden="true" />
                                ) : unlocked ? (
                                    index + 1
                                ) : (
                                    <Lock className="h-5 w-5 sm:h-6 sm:w-6" aria-hidden="true" />
                                )}
                            </div>

                            <div className="grid min-w-0 gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,25rem)] lg:items-center lg:gap-12">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
                                        <span className="text-gm-ink-soft [font-family:var(--font-code)] text-sm tabular-nums">
                                            {String(index + 1).padStart(2, "0")}
                                        </span>
                                        {isCurrent && (
                                            <span className="bg-gm-lime text-gm-void rounded-md px-2 py-0.5 [font-family:var(--font-code)] text-xs font-bold">
                                                {t("home.current")}
                                            </span>
                                        )}
                                        <span
                                            className={`ms-auto flex items-center gap-1.5 text-sm font-semibold tabular-nums lg:ms-0 ${isDone ? "text-gm-lime" : "text-gm-ink-soft"}`}>
                                            <Trophy className="h-4 w-4" aria-hidden="true" />
                                            {done}/{total}
                                        </span>
                                    </div>
                                    <h3
                                        className={`font-display mt-2 text-[clamp(1.3rem,5.4vw,2.5rem)] leading-[1.05] [overflow-wrap:anywhere] sm:[overflow-wrap:normal] ${unlocked ? "text-gm-ink" : "text-gm-ink-soft"}`}>
                                        {pick(stage.title)}
                                    </h3>
                                    <p className="text-gm-ink-soft mt-3 max-w-[52ch] text-base leading-relaxed sm:text-lg">
                                        {pick(stage.summary)}
                                    </p>
                                </div>

                                <ul className="flex flex-wrap gap-3">
                                    {stage.levels.map(level => (
                                        <LevelTile key={level.id} levelId={level.id} />
                                    ))}
                                </ul>
                            </div>
                        </li>
                    );
                })}
            </ol>
        </div>
    );
}

function LevelTile({ levelId }: { levelId: string }) {
    const { t, pick } = useI18n();
    const progress = useProgress();
    const hydrated = useHydrated();
    const entry = findLevel(levelId)!;
    const { level, number } = entry;
    const record = hydrated ? progress.levels[level.id] : undefined;
    const open = hydrated && isUnlocked(progress, level.id);
    const state = record
        ? t("home.levelState.completed", { stars: record.stars })
        : open
          ? t("home.levelState.open")
          : t("home.levelState.locked");
    const label = `${t("level.level")} ${number}, ${pick(level.title)}: ${state}`;
    const face = `font-display focus-visible:outline-gm-cyan relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 text-xl transition-[transform,box-shadow] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-4 motion-reduce:transition-none`;

    return (
        <li>
            {record || open ? (
                <Link
                    href={levelPath(level.id)}
                    aria-label={label}
                    title={pick(level.title)}
                    className={`${face} ${
                        record
                            ? "border-gm-lime-edge bg-gm-lime text-gm-void shadow-[0_4px_0_var(--color-gm-lime-edge)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-gm-lime-edge)] active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-gm-lime-edge)]"
                            : "border-gm-grape-edge bg-gm-ink text-gm-grape-edge shadow-[0_4px_0_var(--color-gm-grape-edge)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-gm-grape-edge)] active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-gm-grape-edge)]"
                    }`}>
                    {number}
                    {record && (
                        <>
                            <span className="border-gm-lime-edge bg-gm-void text-gm-lime absolute -end-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full border-2">
                                <Check className="h-3 w-3" strokeWidth={4} aria-hidden="true" />
                            </span>
                            <span
                                className="border-gm-line bg-gm-void absolute start-1/2 -bottom-2 flex -translate-x-1/2 gap-px rounded-full border px-1 py-0.5 rtl:translate-x-1/2"
                                aria-hidden="true">
                                {[1, 2, 3].map(n => (
                                    <Star
                                        key={n}
                                        className={`h-2.5 w-2.5 ${n <= record.stars ? "fill-gm-gold text-gm-gold" : "text-gm-ink-dim"}`}
                                    />
                                ))}
                            </span>
                        </>
                    )}
                </Link>
            ) : (
                <span
                    role="img"
                    aria-label={label}
                    title={pick(level.title)}
                    className={`${face} border-gm-grape-edge/70 bg-gm-grape-edge/50 text-gm-ink-soft cursor-not-allowed`}>
                    <Lock className="h-4 w-4" aria-hidden="true" />
                </span>
            )}
        </li>
    );
}

/** A locked course: what opens it, and the explicit choice to start it anyway. */
function SkipAhead({ course, required }: { course: Course; required: Course }) {
    const { t, pick } = useI18n();
    const [asking, setAsking] = useState(false);
    const first = courseLevels(course)[0]!;

    return (
        <div className="border-gm-grape-edge bg-gm-void/40 mt-6 max-w-2xl rounded-2xl border-2 p-4 sm:p-5">
            <p className="text-gm-ink flex items-start gap-3 text-base font-semibold">
                <Lock className="text-gm-gold mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
                {t("courses.locked", { course: pick(required.title) })}
            </p>
            {!asking ? (
                <button
                    type="button"
                    onClick={() => setAsking(true)}
                    className="btn-arcade btn-arcade-night btn-arcade-sm mt-4">
                    <Unlock className="h-4 w-4" aria-hidden="true" />
                    {t("courses.skip")}
                </button>
            ) : (
                <div className="mt-4">
                    <p className="text-gm-ink-soft max-w-[56ch] text-sm leading-relaxed">
                        {t("courses.skipHint", { course: pick(required.title) })}
                    </p>
                    <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                        <Link
                            href={levelPath(first.level.id)}
                            onClick={() => openCourseEarly(course.id)}
                            className="btn-arcade btn-arcade-lime btn-arcade-sm">
                            {t("courses.skipConfirm", { course: pick(course.title) })}
                        </Link>
                        <button
                            type="button"
                            onClick={() => setAsking(false)}
                            className="btn-arcade btn-arcade-night btn-arcade-sm"
                            autoFocus>
                            {t("courses.skipCancel")}
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

/** Reads `?course=` from the URL. Needs a Suspense boundary in the static export. */
export function CourseMapFromUrl() {
    return <CourseMap courseParam={useSearchParams().get("course")} />;
}
