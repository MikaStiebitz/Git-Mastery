"use client";

import { Check, LayoutGrid, List, Lock, Play, Star, Trophy, Unlock } from "lucide-react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useId, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import {
    COURSES,
    courseLevels,
    courseQuery,
    findCourse,
    findLevel,
    levelCode,
    levelPath,
    type Course,
    type Stage,
} from "~/content";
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

import { StageBar } from "../sheet/StageBar";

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

    const levelCount = courseLevels(shown).length;

    return (
        <div className="sheet mt-8 overflow-hidden shadow-[10px_10px_0_0_var(--color-gm-grape-edge)] rtl:shadow-[-10px_10px_0_0_var(--color-gm-grape-edge)]">
            {/* The courses are the sheet's tabs; the open one breaks the header's rule. */}
            <div className="sheet-head">
                <div
                    role="tablist"
                    aria-label={t("courses.switcher")}
                    onKeyDown={onTabKey}
                    className="flex min-w-0 flex-1 sm:flex-none">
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
                                className="sheet-switch min-h-14 min-w-0 flex-1 py-2 text-start max-sm:gap-1.5 max-sm:px-2.5 sm:flex-none">
                                <span
                                    className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-[6px] border-2 [font-family:var(--font-code)] text-xs ${
                                        done
                                            ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                            : open
                                              ? "border-gm-line bg-gm-void text-gm-ink"
                                              : "border-gm-grape-edge bg-gm-grape-edge/60 text-gm-ink-soft"
                                    }`}
                                    aria-hidden="true">
                                    {done ? (
                                        <Check className="h-4 w-4" strokeWidth={3} />
                                    ) : open ? (
                                        index + 1
                                    ) : (
                                        <Lock className="h-3.5 w-3.5" />
                                    )}
                                </span>
                                {/* On a phone two tabs share the width: the name and the status wrap
                                    there instead of being cut ("Fortgeschritt…"). */}
                                <span className="min-w-0">
                                    <span className="block break-words max-sm:whitespace-normal sm:truncate">
                                        {pick(course.title)}
                                    </span>
                                    <span className="text-gm-ink-dim block [font-family:var(--font-code)] text-xs font-normal break-words max-sm:whitespace-normal sm:truncate">
                                        {!open && <span className="sr-only">{t("home.levelState.locked")}, </span>}
                                        {status}
                                    </span>
                                </span>
                            </button>
                        );
                    })}
                </div>
                <span className="sheet-title max-sm:hidden" />
                <span className="sheet-meta max-md:hidden">
                    {t("courses.meta", { stages: shown.stages.length, levels: levelCount })}
                </span>
            </div>

            <div role="tabpanel" id={`${tabsId}-panel`} aria-labelledby={`${tabsId}-tab-${shown.id}`}>
                <CoursePanel key={shown.id} course={shown} />
            </div>
        </div>
    );
}

function CoursePanel({ course }: { course: Course }) {
    const { t, pick } = useI18n();
    const progress = useProgress();
    const hydrated = useHydrated();
    const next = nextOpenLevel(progress, course);
    const courseOpen = hydrated ? isCourseUnlocked(progress, course) : !course.requires;
    const required = findCourse(course.requires);

    return (
        <>
            {/* What the course is about: prose, off the grid. */}
            <div className="border-gm-line border-b-2 px-4 py-5 sm:px-6">
                <p className="text-gm-ink-soft max-w-[60ch] text-base leading-relaxed sm:text-lg">
                    {pick(course.summary)}
                </p>
                {!courseOpen && required && <SkipAhead course={course} required={required} />}
                <p className="text-gm-ink-dim mt-3 text-sm">{t("home.pathLegend")}</p>
            </div>

            <ol aria-label={t("courses.stageMap", { course: pick(course.title) })}>
                {course.stages.map((stage, index) => (
                    <StageRow
                        key={stage.id}
                        stage={stage}
                        index={index}
                        unlocked={hydrated ? isUnlocked(progress, stage.levels[0]!.id) : courseOpen && index === 0}
                        current={hydrated && courseOpen && next !== undefined && next.stage.id === stage.id}
                    />
                ))}
            </ol>
        </>
    );
}

/**
 * One stage of the map: the stage number in the gutter (amber, with a bar, where the learner is),
 * the stage name and what it teaches, its progress, and its levels. The levels are chunky tiles;
 * the current stage opens into rows with each level's number and name, and every other stage can
 * be opened the same way, so the names are never hidden behind a hover.
 */
function StageRow({
    stage,
    index,
    unlocked,
    current,
}: {
    stage: Stage;
    index: number;
    unlocked: boolean;
    current: boolean;
}) {
    const { t, pick } = useI18n();
    const progress = useProgress();
    const hydrated = useHydrated();
    const listId = useId();
    const [toggled, setToggled] = useState<boolean>();
    const showTitles = toggled ?? current;
    const done = stage.levels.filter(level => hydrated && progress.levels[level.id]).length;
    const total = stage.levels.length;
    const isDone = done === total;
    const number = String(index + 1).padStart(2, "0");

    return (
        <li className="border-gm-rule grid grid-cols-[3rem_minmax(0,1fr)] border-t first:border-t-0 sm:grid-cols-[4rem_minmax(0,1fr)]">
            <div
                className={`bg-gm-gutter border-gm-line flex flex-col items-center gap-1.5 border-e pt-6 [font-family:var(--font-code)] text-sm ${
                    current ? "mark-amber text-gm-cyan" : isDone ? "text-gm-lime" : "text-gm-ink-dim"
                }`}>
                <span aria-hidden="true">{number}</span>
                {current && <Play className="h-3 w-3 fill-current rtl:rotate-180" aria-hidden="true" />}
                {isDone && !current && <Check className="h-4 w-4" strokeWidth={3} aria-hidden="true" />}
                {!unlocked && !isDone && <Lock className="h-3.5 w-3.5" aria-hidden="true" />}
            </div>

            <div className="min-w-0 px-4 py-5 sm:px-6 sm:py-6">
                <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
                    <div className="min-w-0 flex-1 basis-[18rem]">
                        <h3
                            className={`font-display text-[clamp(1.25rem,3.4vw,1.75rem)] leading-[1.05] [overflow-wrap:anywhere] sm:[overflow-wrap:normal] ${unlocked ? "text-gm-ink" : "text-gm-ink-soft"}`}>
                            <span className="sr-only">{t("courses.stage", { number: index + 1 })}: </span>
                            {pick(stage.title)}
                            {current && <span className="sr-only"> ({t("courses.currentStage")})</span>}
                        </h3>
                        <p className="text-gm-ink-soft mt-2 max-w-[56ch] text-[0.9375rem] leading-relaxed sm:text-base">
                            {pick(stage.summary)}
                        </p>
                    </div>
                    <div className="w-full shrink-0 sm:w-32">
                        <p
                            className={`flex items-center gap-1.5 [font-family:var(--font-code)] text-xs tabular-nums ${isDone ? "text-gm-lime" : "text-gm-ink-dim"}`}>
                            <Trophy className="h-3.5 w-3.5" aria-hidden="true" />
                            {done}/{total}
                        </p>
                        <StageBar
                            size="sm"
                            className="mt-1.5"
                            stages={[
                                stage.levels.map(level => (hydrated && progress.levels[level.id] ? "done" : "todo")),
                            ]}
                            done={done}
                            label={`${pick(stage.title)}: ${done}/${total}`}
                        />
                    </div>
                </div>

                {showTitles ? (
                    <ul id={listId} className="border-gm-line mt-5 overflow-hidden rounded-[8px] border-2">
                        {stage.levels.map(level => (
                            <LevelRow key={level.id} levelId={level.id} />
                        ))}
                    </ul>
                ) : (
                    <ul id={listId} className="mt-5 flex flex-wrap gap-3 pb-2">
                        {stage.levels.map(level => (
                            <LevelTile key={level.id} levelId={level.id} />
                        ))}
                    </ul>
                )}

                <button
                    type="button"
                    aria-expanded={showTitles}
                    aria-controls={listId}
                    onClick={() => setToggled(!showTitles)}
                    className="text-gm-ink-soft hover:text-gm-ink focus-visible:outline-gm-cyan -ms-2 mt-2 flex min-h-11 cursor-pointer items-center gap-1.5 rounded-[6px] px-2 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2">
                    {showTitles ? (
                        <LayoutGrid className="h-4 w-4" aria-hidden="true" />
                    ) : (
                        <List className="h-4 w-4" aria-hidden="true" />
                    )}
                    {showTitles ? t("courses.hideTitles") : t("courses.showTitles")}
                </button>
            </div>
        </li>
    );
}

/** What a level is to the learner right now, for tiles and rows alike. */
function useLevelState(levelId: string) {
    const { t, pick } = useI18n();
    const progress = useProgress();
    const hydrated = useHydrated();
    const entry = findLevel(levelId)!;
    const record = hydrated ? progress.levels[levelId] : undefined;
    const open = hydrated && isUnlocked(progress, levelId);
    const code = levelCode(entry);
    const state = record
        ? t("home.levelState.completed", { stars: record.stars })
        : open
          ? t("home.levelState.open")
          : t("home.levelState.locked");
    const label = `${t("sheet.levelCode", { code })}, ${pick(entry.level.title)}: ${state}`;
    return { entry, record, open, code, label, title: pick(entry.level.title) };
}

/** A level as a row: its number, its name, and its stars or the way in. */
function LevelRow({ levelId }: { levelId: string }) {
    const { t } = useI18n();
    const { entry, record, open, code, label, title } = useLevelState(levelId);
    // On a phone the number column and the start chip shrink, so a level's name keeps two lines at most.
    const row =
        "border-gm-rule grid min-h-12 grid-cols-[3.25rem_minmax(0,1fr)_auto] items-stretch border-t sm:grid-cols-[4.25rem_minmax(0,1fr)_auto]";
    const codeCell =
        "bg-gm-gutter border-gm-line flex items-center justify-center border-e [font-family:var(--font-code)] text-xs";

    return (
        <li className="first:[&>*]:border-t-0">
            {record || open ? (
                <Link
                    href={levelPath(entry.level.id)}
                    aria-label={label}
                    className={`${row} group hover:bg-gm-deep/60 focus-visible:outline-gm-cyan transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-3 motion-reduce:transition-none ${
                        record ? "" : "mark-amber"
                    }`}>
                    <span className={`${codeCell} ${record ? "text-gm-lime" : "text-gm-cyan"}`}>{code}</span>
                    <span className="text-gm-ink flex items-center px-3 py-2 text-[0.9375rem] font-semibold">
                        {title}
                    </span>
                    <span className="flex items-center px-3">
                        {record ? (
                            <span className="flex gap-0.5" aria-hidden="true">
                                {[1, 2, 3].map(n => (
                                    <Star
                                        key={n}
                                        className={`h-3.5 w-3.5 ${n <= record.stars ? "fill-gm-gold text-gm-gold" : "text-gm-ink-dim"}`}
                                    />
                                ))}
                            </span>
                        ) : (
                            <span
                                className="border-gm-cyan-edge bg-gm-cyan text-gm-void flex items-center gap-1 rounded-[6px] border-2 px-2 py-0.5 text-xs font-bold shadow-[0_2px_0_var(--color-gm-cyan-edge)]"
                                aria-hidden="true">
                                <Play className="h-3 w-3 fill-current rtl:rotate-180" />
                                <span className="max-sm:hidden">{t("courses.startLevel")}</span>
                            </span>
                        )}
                    </span>
                </Link>
            ) : (
                <span role="img" aria-label={label} className={`${row} cursor-not-allowed`}>
                    <span className={`${codeCell} text-gm-ink-dim`}>{code}</span>
                    <span className="text-gm-ink-dim flex items-center px-3 py-2 text-[0.9375rem]">{title}</span>
                    <span className="text-gm-ink-dim flex items-center px-3">
                        <Lock className="h-3.5 w-3.5" />
                    </span>
                </span>
            )}
        </li>
    );
}

function LevelTile({ levelId }: { levelId: string }) {
    const { entry, record, open, label, title } = useLevelState(levelId);
    const { level, numberInStage } = entry;
    const face = `font-display focus-visible:outline-gm-cyan relative flex h-14 w-14 items-center justify-center rounded-2xl border-2 text-xl transition-[transform,box-shadow] duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-4 motion-reduce:transition-none`;

    return (
        <li>
            {record || open ? (
                <Link
                    href={levelPath(level.id)}
                    aria-label={label}
                    title={title}
                    className={`${face} ${
                        record
                            ? "border-gm-lime-edge bg-gm-lime text-gm-void shadow-[0_4px_0_var(--color-gm-lime-edge)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-gm-lime-edge)] active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-gm-lime-edge)]"
                            : "border-gm-grape-edge bg-gm-ink text-gm-grape-edge shadow-[0_4px_0_var(--color-gm-grape-edge)] hover:-translate-y-0.5 hover:shadow-[0_6px_0_var(--color-gm-grape-edge)] active:translate-y-[3px] active:shadow-[0_1px_0_var(--color-gm-grape-edge)]"
                    }`}>
                    {numberInStage}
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
                    title={title}
                    className={`${face} border-gm-grape-edge bg-gm-grape-edge/45 text-gm-ink-soft cursor-not-allowed`}>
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
        <div className="border-gm-gold-edge bg-gm-gutter mt-5 max-w-2xl rounded-[8px] border-2 p-4 sm:p-5">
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
