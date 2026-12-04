"use client";

import { gradeAttempt, splitStatements, statementKind, type ExecOutcome } from "@mastery/sql-engine";
import { Button } from "@mastery/ui/button";
import {
    ArrowRight,
    BookOpen,
    Check,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    HelpCircle,
    ListChecks,
    Lock,
    Store,
    Table2,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";

import { ClassBanner } from "~/components/classroom/ClassBanner";
import { useI18n } from "~/contexts/LanguageContext";
import {
    ALL_LEVELS,
    courseLevels,
    coursePath,
    findCourse,
    findLevel,
    hiddenSeed,
    levelCode,
    levelPath,
    visibleSeed,
    type LevelEntry,
} from "~/content";
import { useWriteMode } from "~/lib/builderMode";
import { getEngine } from "~/lib/engine";
import { countsForGrading, feedbackFor } from "~/lib/feedback";
import { usedTheTool } from "~/lib/objectives";
import {
    completeLevel,
    isCourseUnlocked,
    isUnlocked,
    nextOpenLevel,
    readProgress,
    starsFor,
    summary,
    XP_PER_LEVEL,
    useHydrated,
    useProgress,
    type Stars,
} from "~/lib/progress";
import { startModel } from "~/lib/queryBuilder";
import { coinsEarned } from "~/lib/shop";
import { expandTemplate, getToolbox, insertSnippet, toolStates, type Tool } from "~/lib/toolbox";

import { useQueryBuilder } from "./builder/useQueryBuilder";
import { tablePicks, WriteColumn } from "./builder/WriteColumn";
import { DRAFT_KEY_PREFIX, holeKey, useSqlConsole } from "./console/useSqlConsole";
import { RichText } from "./RichText";
import { RecordRow } from "./sheet/Record";
import { Sheet } from "./sheet/Sheet";
import { StageBar, type CellState } from "./sheet/StageBar";
import { StarRow } from "./StarRow";
import { TablesPanel } from "./TablesPanel";
import { PageLayout } from "./layout/PageLayout";
import { Glossary } from "./toolbox/Glossary";
import { ToolboxStrip } from "./toolbox/ToolboxStrip";

type Panel = "task" | "tables";

function LevelContent({ entry }: { entry: LevelEntry }) {
    const { t, pick } = useI18n();
    const progress = useProgress();
    const { level, course } = entry;
    const record = progress.levels[level.id];

    const seed = useMemo(() => visibleSeed(course), [course]);
    const datasets = useMemo(() => ({ visible: seed, hidden: hiddenSeed(course) }), [seed, course]);

    const [panel, setPanel] = useState<Panel>("task");
    const [showHints, setShowHints] = useState(false);
    const [toolUsed, setToolUsed] = useState(false);
    const [solvedStars, setSolvedStars] = useState<Stars>();
    /** What this visit paid so far: a replay that raises the stars adds its bonus to the first payout. */
    const [reward, setReward] = useState<{ coins: number; xp: number }>();
    /** The latest script and the keywords the grader missed in it, for the toolbox's chips. */
    const [lastScript, setLastScript] = useState("");
    const [missingKeywords, setMissingKeywords] = useState<string[]>([]);
    const scripts = useRef<string[]>([]);
    const mistakes = useRef(0);
    /** The engine's restart count after the last script, to tell whether the next one caused one. */
    const restartsSeen = useRef(0);

    useEffect(() => {
        restartsSeen.current = getEngine().restarts;
    }, []);

    const onScript = useCallback(
        async (script: string, outcome: ExecOutcome) => {
            const engine = getEngine();
            const workerRestarted = engine.restarts > restartsSeen.current;
            restartsSeen.current = engine.restarts;
            if (!outcome.ok) mistakes.current++;
            // The grader replays what the live database went through, failed scripts included:
            // SQLite keeps the statements of a script that ran before the one that failed or was
            // stopped for taking too long.
            if (countsForGrading(script, outcome, workerRestarted)) scripts.current.push(script);
            setLastScript(script);
            setMissingKeywords([]);
            // A stopped script gets no verdict: its message is on screen, and grading it now would
            // only make the learner wait for the same timeout again.
            if (!outcome.ok && outcome.timedOut) return undefined;

            const { task } = level;
            const changes = splitStatements(script).some(statement => statementKind(statement) !== "query");
            // A query task is answered by a result; a state task by changing data. Anything else is
            // the learner looking around, and deserves no verdict.
            if (task.kind === "query" && !(outcome.ok && outcome.results.length > 0)) return undefined;
            if (task.kind === "state" && !changes) return undefined;

            try {
                const result = await gradeAttempt({
                    factory: engine.factory,
                    datasets,
                    task,
                    history: scripts.current,
                });
                setMissingKeywords(result.missingKeywords);
                if (usedTheTool(entry.level, script, outcome, result)) setToolUsed(true);
                if (result.passed) {
                    const stars = starsFor(mistakes.current);
                    setSolvedStars(previous => previous ?? stars);
                    const before = readProgress();
                    completeLevel(level.id, stars);
                    const coins = coinsEarned(readProgress()) - coinsEarned(before);
                    if (coins > 0) {
                        const xp = before.levels[level.id] ? 0 : XP_PER_LEVEL;
                        setReward(previous => ({
                            coins: (previous?.coins ?? 0) + coins,
                            xp: (previous?.xp ?? 0) + xp,
                        }));
                    }
                }
                return feedbackFor(result, task, scripts.current, t);
            } catch {
                // Grading is ours to get right (the content tests run every solution); a failure
                // here must not cost the learner their editor.
                return undefined;
            } finally {
                // Grading runs in the same worker; a restart it caused is not the next script's.
                restartsSeen.current = engine.restarts;
            }
        },
        [datasets, entry, level, t],
    );

    const onReset = useCallback(() => {
        scripts.current = [];
        mistakes.current = 0;
        setToolUsed(false);
        setSolvedStars(undefined);
        setReward(undefined);
        setLastScript("");
        setMissingKeywords([]);
    }, []);

    const sql = useSqlConsole({ seed, draftKey: `${DRAFT_KEY_PREFIX}${level.id}`, onScript, onReset });

    const [mode, setMode] = useWriteMode();
    const start = useMemo(() => startModel(level), [level]);
    const builder = useQueryBuilder(start);

    const earlier = useMemo(
        () =>
            ALL_LEVELS.filter(item => item.course.id === course.id && item.number < entry.number).map(
                item => item.level,
            ),
        [course.id, entry.number],
    );
    const toolbox = useMemo(() => getToolbox(level, earlier, sql.schema), [level, earlier, sql.schema]);
    const toolState = useMemo(
        () => toolStates(toolbox, lastScript, missingKeywords),
        [toolbox, lastScript, missingKeywords],
    );
    const insertTool = (tool: Tool) =>
        sql.draft.insertAtCaret((text, from, to) =>
            insertSnippet(
                text,
                from,
                to,
                expandTemplate(tool.template, hole => t(holeKey(hole))),
            ),
        );
    const building = mode === "builder" && start !== undefined;

    const solved = solvedStars !== undefined;
    const done = solved || Boolean(record);
    const objectives = level.objectives.map((objective, index) => ({
        text: pick(objective),
        completed: done || (index === 0 && toolUsed),
    }));
    const objectivesDone = objectives.filter(objective => objective.completed).length;

    const { href: nextHref, label: nextLabel } = useOnward(entry);

    // The success row: a check cell, the verdict with its stars, and the way on.
    const banner = solved ? (
        <div className="border-gm-lime-edge bg-gm-lime text-gm-void mt-3 flex items-stretch overflow-hidden rounded-[8px] border-2 font-sans shadow-[0_4px_0_var(--color-gm-lime-edge)]">
            <span
                className="border-gm-lime-edge flex w-11 shrink-0 items-center justify-center border-e-2 bg-[color-mix(in_oklab,var(--color-gm-lime)_78%,var(--color-gm-lime-edge))]"
                aria-hidden="true">
                <Check className="h-5 w-5" strokeWidth={3} />
            </span>
            <div className="flex min-w-0 flex-1 flex-wrap items-center justify-between gap-3 px-3 py-2.5">
                <div className="min-w-0">
                    <p className="text-sm font-bold">{t("level.completed")}</p>
                    <StarRow
                        stars={solvedStars}
                        tone="onLime"
                        label={t("level.completedStars", { stars: solvedStars })}
                    />
                    {reward && (
                        <p className="mt-1 text-xs font-semibold tabular-nums">
                            {[
                                reward.xp > 0 && t("shop.earned.xp", { xp: reward.xp }),
                                t("shop.earned.level", { coins: reward.coins }),
                            ]
                                .filter(Boolean)
                                .join(" · ")}
                        </p>
                    )}
                </div>
                <Link
                    href={nextHref}
                    className="bg-gm-void text-gm-lime focus-visible:outline-gm-void flex min-h-11 items-center gap-1.5 rounded-[6px] px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2">
                    {nextLabel}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
            </div>
        </div>
    ) : null;

    /** Arrow keys, Home and End move between the two tabs, as in any tab list. */
    const onTabKey = (event: React.KeyboardEvent<HTMLDivElement>) => {
        const order = ["task", "tables"] as const;
        const index = order.indexOf(panel);
        const target =
            event.key === "Home"
                ? 0
                : event.key === "End"
                  ? order.length - 1
                  : event.key === "ArrowLeft" || event.key === "ArrowRight"
                    ? (index + 1) % order.length
                    : undefined;
        if (target === undefined) return;
        event.preventDefault();
        const next = order[target]!;
        setPanel(next);
        document.getElementById(`level-tab-${next}`)?.focus();
    };

    return (
        <div
            className={`grid grid-cols-1 gap-3 sm:gap-4 ${
                building ? "lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)]" : "lg:grid-cols-2"
            }`}>
            <section
                aria-label={pick(level.title)}
                className={`sheet order-1 flex min-w-0 flex-col overflow-hidden lg:order-2 lg:h-[720px] ${
                    building ? "lg:sticky lg:top-4" : ""
                }`}>
                {/* Task and Tables are the sheet's own tabs: the open one breaks the header's rule. */}
                <div className="sheet-head shrink-0">
                    <div role="tablist" aria-label={t("level.tabs")} onKeyDown={onTabKey} className="flex min-w-0">
                        <button
                            type="button"
                            role="tab"
                            id="level-tab-task"
                            aria-selected={panel === "task"}
                            aria-controls="level-panel-task"
                            tabIndex={panel === "task" ? 0 : -1}
                            onClick={() => setPanel("task")}
                            className="sheet-switch min-w-0">
                            <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{t("level.tab.task")}</span>
                        </button>
                        <button
                            type="button"
                            role="tab"
                            id="level-tab-tables"
                            aria-selected={panel === "tables"}
                            aria-controls="level-panel-tables"
                            tabIndex={panel === "tables" ? 0 : -1}
                            onClick={() => setPanel("tables")}
                            className="sheet-switch min-w-0">
                            <Table2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{t("level.tab.tables")}</span>
                            {sql.schema.length > 0 && (
                                <span className="type-tag" aria-hidden="true">
                                    {sql.schema.length}
                                </span>
                            )}
                        </button>
                    </div>
                    <span className="sheet-title" />
                </div>
                <div
                    className={`min-h-0 flex-grow ${
                        panel === "tables" ? "flex flex-col p-3 sm:p-4" : "gm-scroll overflow-auto"
                    }`}>
                    {panel === "task" ? (
                        <div role="tabpanel" id="level-panel-task" aria-labelledby="level-tab-task">
                            {/* The goal is the one thing to read first: plain prose, off the grid. */}
                            <p className="text-gm-ink max-w-[60ch] px-4 py-5 text-base leading-relaxed [text-wrap:pretty] sm:px-5 sm:text-[1.0625rem]">
                                <RichText text={pick(level.goal)} />
                            </p>

                            {/* The rest is one record: a label column, and the values as plain text. */}
                            <div className="border-gm-line border-t">
                                {level.story && (
                                    <RecordRow label={t("level.record.note")} icon={<Store aria-hidden="true" />}>
                                        <figure>
                                            <blockquote className="text-gm-ink-soft text-sm leading-relaxed [text-wrap:pretty]">
                                                {pick(level.story)}
                                            </blockquote>
                                            <figcaption className="text-gm-ink-dim mt-1 text-xs">
                                                {t("level.story")}
                                            </figcaption>
                                        </figure>
                                    </RecordRow>
                                )}

                                <RecordRow label={t("level.lesson")} icon={<BookOpen aria-hidden="true" />}>
                                    <p className="text-gm-ink-soft text-sm leading-relaxed [text-wrap:pretty]">
                                        <RichText text={pick(level.lesson)} />
                                    </p>
                                </RecordRow>

                                <RecordRow label={t("level.objectives")} icon={<ListChecks aria-hidden="true" />}>
                                    <ObjectiveGrid items={objectives} />
                                    <p className="sheet-caption mt-1.5">
                                        {t("level.objectives.count", {
                                            done: objectivesDone,
                                            total: objectives.length,
                                        })}
                                    </p>
                                </RecordRow>

                                <Glossary toolbox={toolbox} />

                                {showHints && (
                                    <RecordRow label={t("level.hints")} icon={<HelpCircle aria-hidden="true" />}>
                                        <ol id="level-hints" className="text-gm-ink-soft space-y-2 text-sm">
                                            {level.hints.map((hint, index) => (
                                                <li key={index} className="flex items-baseline gap-2">
                                                    <span
                                                        className="text-gm-grape-hi shrink-0 [font-family:var(--font-code)] text-xs tabular-nums"
                                                        aria-hidden="true">
                                                        {index + 1}.
                                                    </span>
                                                    <span className="min-w-0 leading-relaxed">
                                                        <RichText text={pick(hint)} />
                                                    </span>
                                                </li>
                                            ))}
                                        </ol>
                                    </RecordRow>
                                )}
                            </div>

                            <div className="border-gm-line flex flex-col gap-2 border-t px-4 py-4 sm:flex-row sm:flex-wrap sm:gap-3 sm:px-5">
                                <Button
                                    variant="outline"
                                    onClick={() => setShowHints(shown => !shown)}
                                    aria-expanded={showHints}
                                    aria-controls="level-hints"
                                    className="sm:min-w-[10rem] sm:flex-1">
                                    <HelpCircle className="h-4 w-4" aria-hidden="true" />
                                    <span className="truncate">
                                        {showHints ? t("level.hideHints") : t("level.showHints")}
                                    </span>
                                </Button>
                                {done && (
                                    <Button asChild className="sm:min-w-[10rem] sm:flex-1">
                                        <Link href={nextHref}>
                                            <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                                            <span className="truncate">{nextLabel}</span>
                                        </Link>
                                    </Button>
                                )}
                            </div>
                        </div>
                    ) : (
                        <div
                            role="tabpanel"
                            id="level-panel-tables"
                            aria-labelledby="level-tab-tables"
                            className="flex min-h-[320px] flex-1 flex-col lg:min-h-0">
                            <TablesPanel
                                dbId={sql.dbId}
                                seed={seed}
                                schema={sql.schema}
                                dataVersion={sql.dataVersion}
                                initialTable={level.focusTable}
                                {...tablePicks(builder, building)}
                            />
                        </div>
                    )}
                </div>
            </section>

            <WriteColumn
                sql={sql}
                builder={builder}
                mode={mode}
                onModeChange={setMode}
                builderAvailable={start !== undefined}
                onArm={() => setPanel("tables")}
                toolbar={<ToolboxStrip toolbox={toolbox} states={toolState} onInsert={insertTool} />}
                console={{
                    path: `~/${course.id}/${level.id}.db`,
                    placeholder: level.starter,
                    footer: banner,
                    onReset: () => void sql.reset(),
                    resetLabel: t("level.reset"),
                }}
                consoleClassName="min-h-[520px] lg:h-[664px]"
                outputClassName="min-h-[280px] lg:h-[400px]"
                className="order-2 lg:order-1"
            />
        </div>
    );
}

/**
 * The objectives as a small grid: a checkbox column, the objective, and the state in words. A done
 * objective keeps its text as it was (no strikethrough), so it stays as easy to read as before.
 */
function ObjectiveGrid({ items }: { items: { text: string; completed: boolean }[] }) {
    const { t } = useI18n();
    return (
        <ul className="border-gm-line overflow-hidden rounded-[8px] border-2">
            {items.map((item, index) => (
                <li
                    key={index}
                    className="border-gm-rule grid grid-cols-[2.5rem_minmax(0,1fr)_auto] border-t first:border-t-0">
                    <span
                        className="bg-gm-gutter border-gm-line flex justify-center border-e pt-2.5"
                        aria-hidden="true">
                        <span
                            className={`flex h-5 w-5 items-center justify-center rounded-[5px] border-2 transition-colors duration-150 motion-reduce:transition-none ${
                                item.completed
                                    ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                    : "border-gm-line bg-gm-void"
                            }`}>
                            {item.completed && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
                        </span>
                    </span>
                    <span className="text-gm-ink px-3 py-2.5 text-sm leading-relaxed sm:text-[0.9375rem]">
                        <RichText text={item.text} />
                    </span>
                    <span className="flex items-start px-3 py-3 [font-family:var(--font-code)] text-xs">
                        {item.completed ? (
                            <span className="text-gm-lime font-semibold">{t("level.objective.done")}</span>
                        ) : (
                            <span className="sr-only">{t("level.objective.open")}</span>
                        )}
                    </span>
                </li>
            ))}
        </ul>
    );
}

/**
 * Where "Next" leads: the next level of the course; after a course's last level, the next course
 * (where the learner left off in it when it is open, else its place on the home page, which offers
 * to open it early); after the last course, back to the course.
 */
function useOnward(entry: LevelEntry): { href: string; label: string } {
    const { t, pick } = useI18n();
    const progress = useProgress();
    if (entry.next) return { href: levelPath(entry.next.id), label: t("level.next") };
    const course = entry.nextCourse;
    if (!course) return { href: coursePath(entry.course.id), label: t("level.finish") };
    // A learner who skipped ahead may be halfway through the next course already.
    const resume = nextOpenLevel(progress, course) ?? courseLevels(course)[0]!;
    return {
        href: isCourseUnlocked(progress, course) ? levelPath(resume.level.id) : coursePath(course.id),
        label: t("level.nextCourse", { course: pick(course.title) }),
    };
}

function LockedNotice({ entry }: { entry: LevelEntry }) {
    const { t, pick } = useI18n();
    const progress = useProgress();
    const courseOpen = isCourseUnlocked(progress, entry.course);
    const open = nextOpenLevel(progress, entry.course);
    const required = findCourse(entry.course.requires);
    return (
        <Sheet
            tab={
                <>
                    <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                    {levelCode(entry)}
                </>
            }
            className="mx-auto max-w-xl overflow-hidden"
            bodyClassName="flex flex-col items-center gap-4 p-8 text-center">
            <span className="border-gm-grape-edge bg-gm-grape text-gm-ink flex h-14 w-14 items-center justify-center rounded-full border-4">
                <Lock className="h-6 w-6" aria-hidden="true" />
            </span>
            {!courseOpen && required ? (
                <>
                    <p className="text-gm-ink-soft">
                        {t("level.courseLocked", { course: pick(entry.course.title), required: pick(required.title) })}
                    </p>
                    <Link href={coursePath(entry.course.id)} className="btn-arcade btn-arcade-lime">
                        {t("level.courseLockedAction")}
                        <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    </Link>
                </>
            ) : (
                <p className="text-gm-ink-soft">{t("level.locked")}</p>
            )}
            {courseOpen && open && open.level.id !== entry.level.id && (
                <Link href={levelPath(open.level.id)} className="btn-arcade btn-arcade-lime">
                    {t("level.lockedAction", { number: open.number })}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
            )}
        </Sheet>
    );
}

/** One step back or forward within the course; drawn faded and inert where the way is not open. */
function StepLink({ href, label, title, icon }: { href?: string; label: string; title?: string; icon: ReactNode }) {
    const face =
        "flex h-11 w-11 items-center justify-center rounded-[8px] border-2 transition-colors duration-150 motion-reduce:transition-none";
    if (!href) {
        return (
            <span className={`${face} border-gm-line text-gm-ink-dim opacity-40`} aria-hidden="true">
                {icon}
            </span>
        );
    }
    const name = title ? `${label}: ${title}` : label;
    return (
        <Link
            href={href}
            aria-label={name}
            title={name}
            className={`${face} border-gm-line bg-gm-night text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink focus-visible:outline-gm-cyan focus-visible:outline-3 focus-visible:outline-offset-2`}>
            {icon}
        </Link>
    );
}

export function LevelView({ levelId }: { levelId: string }) {
    const { t, pick } = useI18n();
    const hydrated = useHydrated();
    const progress = useProgress();
    const entry = findLevel(levelId);
    if (!entry) return null;

    const record = progress.levels[entry.level.id];
    const { completed, total } = summary(progress, entry.course);
    const unlocked = isUnlocked(progress, entry.level.id);
    const { previous, next } = entry;
    const previousOpen = hydrated && previous !== undefined && isUnlocked(progress, previous.id);
    const nextOpen = hydrated && next !== undefined && isUnlocked(progress, next.id);

    return (
        <PageLayout>
            <div className="container mx-auto p-3 sm:p-4">
                <ClassBanner levelId={entry.level.id} className="mb-3 sm:mb-4" />
                <header className="mb-4 flex items-start justify-between gap-3 sm:mb-5">
                    <div className="min-w-0">
                        <p className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
                            <span className="level-code">{levelCode(entry)}</span>
                            <span className="text-gm-ink-dim [font-family:var(--font-code)] text-xs sm:text-sm">
                                {pick(entry.course.title)} · {t("level.level")} {entry.number} ·{" "}
                                {pick(entry.stage.title)}
                            </span>
                        </p>
                        <h1 className="font-display text-gm-ink mt-2 text-2xl leading-[1.05] [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                            {pick(entry.level.title)}
                        </h1>
                    </div>
                    {hydrated && record && (
                        <StarRow
                            stars={record.stars}
                            label={t("stars.label", { count: record.stars })}
                            className="mt-1 shrink-0"
                        />
                    )}
                </header>

                <div className="mb-4 sm:mb-6">
                    {/* The steps sit with the progress, so the title keeps the header's full width. */}
                    <div className="text-gm-ink-dim mb-2 flex items-center justify-between gap-3 text-xs font-semibold">
                        <p className="flex min-w-0 flex-wrap items-baseline gap-x-3 gap-y-0.5">
                            <span>{hydrated ? t("level.progress", { done: completed, total }) : " "}</span>
                            <span className="[font-family:var(--font-code)] font-normal">
                                {t("level.stageOf", {
                                    stage: entry.stageIndex + 1,
                                    total: entry.course.stages.length,
                                })}
                            </span>
                        </p>
                        <nav
                            aria-label={t("level.course", { course: pick(entry.course.title) })}
                            className="flex shrink-0 gap-1">
                            <StepLink
                                href={previous && previousOpen ? levelPath(previous.id) : undefined}
                                label={t("level.previous")}
                                title={previous && pick(previous.title)}
                                icon={<ChevronLeft className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />}
                            />
                            <StepLink
                                href={next && nextOpen ? levelPath(next.id) : undefined}
                                label={t("level.next")}
                                title={next && pick(next.title)}
                                icon={<ChevronRight className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />}
                            />
                        </nav>
                    </div>
                    {/* One cell per level, grouped by stage: where this level sits in the course. */}
                    <StageBar
                        stages={entry.course.stages.map(stage =>
                            stage.levels.map(
                                (level): CellState =>
                                    level.id === entry.level.id
                                        ? "current"
                                        : hydrated && progress.levels[level.id]
                                          ? "done"
                                          : "todo",
                            ),
                        )}
                        done={hydrated ? completed : 0}
                        label={t("level.progress", { done: hydrated ? completed : 0, total })}
                    />
                </div>

                {!hydrated ? (
                    <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2" aria-hidden="true">
                        <div className="sheet order-2 h-[520px] lg:order-1 lg:h-[720px]" />
                        <div className="sheet order-1 h-[320px] lg:order-2 lg:h-[720px]" />
                    </div>
                ) : unlocked ? (
                    <LevelContent key={entry.level.id} entry={entry} />
                ) : (
                    <LockedNotice entry={entry} />
                )}
            </div>
        </PageLayout>
    );
}
