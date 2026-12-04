"use client";

import { gradeAttempt, splitStatements, statementKind, type ExecOutcome } from "@mastery/sql-engine";
import { Button } from "@mastery/ui/button";
import { Card, CardContent, CardHeader } from "@mastery/ui/card";
import { RequirementChecklist } from "@mastery/ui/RequirementChecklist";
import {
    ArrowRight,
    BookOpen,
    ChevronLeft,
    ChevronRight,
    ClipboardList,
    HelpCircle,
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
    starsFor,
    summary,
    useHydrated,
    useProgress,
    type Stars,
} from "~/lib/progress";
import { startModel } from "~/lib/queryBuilder";
import { expandTemplate, getToolbox, insertSnippet, toolStates, type Tool } from "~/lib/toolbox";

import { useQueryBuilder } from "./builder/useQueryBuilder";
import { tablePicks, WriteColumn } from "./builder/WriteColumn";
import { holeKey, useSqlConsole } from "./console/useSqlConsole";
import { RichText } from "./RichText";
import { StarRow } from "./StarRow";
import { TablesPanel } from "./TablesPanel";
import { PageLayout } from "./layout/PageLayout";
import { Glossary } from "./toolbox/Glossary";
import { ToolboxStrip } from "./toolbox/ToolboxStrip";

type Panel = "task" | "tables";

const tabClass = (active: boolean) =>
    `focus-visible:outline-gm-cyan flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-[0.7rem] px-2.5 text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 sm:px-3 ${
        active ? "bg-gm-grape text-gm-ink" : "text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink active:bg-gm-deep"
    }`;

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
                    completeLevel(level.id, stars);
                }
                return feedbackFor(result, task, scripts.current, t);
            } catch {
                // Grading is ours to get right (the content tests run every solution); a failure
                // here must not cost the learner their console.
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
        setLastScript("");
        setMissingKeywords([]);
    }, []);

    const sql = useSqlConsole({ seed, onScript, onReset });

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
        label: <RichText text={pick(objective)} />,
        completed: done || (index === 0 && toolUsed),
    }));

    const { href: nextHref, label: nextLabel } = useOnward(entry);

    const banner = solved ? (
        <div className="border-gm-lime-edge bg-gm-lime text-gm-void mt-3 flex flex-wrap items-center justify-between gap-3 rounded-[0.85rem] border-2 px-3 py-2.5 font-sans">
            <div className="flex items-center gap-3">
                <span className="text-sm font-bold">{t("level.completed")}</span>
                <StarRow stars={solvedStars} tone="onLime" label={t("level.completedStars", { stars: solvedStars })} />
            </div>
            <Link
                href={nextHref}
                className="bg-gm-void text-gm-lime focus-visible:outline-gm-void flex min-h-9 items-center gap-1.5 rounded-[0.7rem] px-3 text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2">
                {nextLabel}
                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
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
            <Card
                className={`order-1 flex min-w-0 flex-col overflow-hidden lg:order-2 lg:h-[640px] ${
                    building ? "lg:sticky lg:top-4" : ""
                }`}>
                <CardHeader className="shrink-0 p-3 pb-3 sm:p-5 sm:pb-4">
                    <div
                        role="tablist"
                        aria-label={t("level.tabs")}
                        onKeyDown={onTabKey}
                        className="gm-inset flex w-fit min-w-0 items-center gap-1 p-1">
                        <button
                            type="button"
                            role="tab"
                            id="level-tab-task"
                            aria-selected={panel === "task"}
                            aria-controls="level-panel-task"
                            tabIndex={panel === "task" ? 0 : -1}
                            onClick={() => setPanel("task")}
                            className={tabClass(panel === "task")}>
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
                            className={tabClass(panel === "tables")}>
                            <Table2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span className="truncate">{t("level.tab.tables")}</span>
                        </button>
                    </div>
                </CardHeader>
                <CardContent
                    className={`min-h-0 flex-grow p-3 pt-0 sm:p-5 sm:pt-0 ${
                        panel === "tables" ? "flex flex-col" : "gm-scroll overflow-auto"
                    }`}>
                    {panel === "task" ? (
                        <div
                            role="tabpanel"
                            id="level-panel-task"
                            aria-labelledby="level-tab-task"
                            className="space-y-6">
                            <p className="text-gm-ink max-w-[60ch] text-base leading-relaxed [text-wrap:pretty]">
                                <RichText text={pick(level.goal)} />
                            </p>

                            {level.story && (
                                <figure className="flex items-start gap-3">
                                    <span
                                        className="border-gm-gold-edge bg-gm-night text-gm-gold flex h-9 w-9 shrink-0 items-center justify-center rounded-full border-2"
                                        aria-hidden="true">
                                        <Store className="h-4 w-4" />
                                    </span>
                                    <div className="min-w-0">
                                        <blockquote className="text-gm-ink-soft text-sm leading-relaxed [text-wrap:pretty]">
                                            {pick(level.story)}
                                        </blockquote>
                                        <figcaption className="text-gm-ink-dim mt-0.5 text-xs">
                                            {t("level.story")}
                                        </figcaption>
                                    </div>
                                </figure>
                            )}

                            <section className="gm-inset p-3 sm:p-4" aria-labelledby="level-lesson">
                                <h2
                                    id="level-lesson"
                                    className="text-gm-ink mb-2 flex items-center gap-2 text-sm font-semibold">
                                    <BookOpen className="text-gm-cyan h-4 w-4" aria-hidden="true" />
                                    {t("level.lesson")}
                                </h2>
                                <p className="text-gm-ink-soft text-sm leading-relaxed [text-wrap:pretty]">
                                    <RichText text={pick(level.lesson)} />
                                </p>
                            </section>

                            <section className="space-y-3" aria-labelledby="level-objectives">
                                <h2 id="level-objectives" className="text-gm-ink text-sm font-semibold sm:text-base">
                                    {t("level.objectives")}
                                </h2>
                                <RequirementChecklist items={objectives} />
                            </section>

                            <Glossary toolbox={toolbox} />

                            <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:gap-3">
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

                            {showHints && (
                                <div id="level-hints" className="gm-inset p-3">
                                    <h3 className="text-gm-ink mb-2 flex items-center gap-2 text-sm font-semibold">
                                        <HelpCircle className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                                        {t("level.hints")}
                                    </h3>
                                    <ol className="text-gm-ink-soft space-y-2 text-sm">
                                        {level.hints.map((hint, index) => (
                                            <li key={index} className="flex items-baseline gap-2">
                                                <span
                                                    className="text-gm-grape-hi shrink-0 tabular-nums"
                                                    aria-hidden="true">
                                                    {index + 1}.
                                                </span>
                                                <span className="min-w-0 leading-relaxed">
                                                    <RichText text={pick(hint)} />
                                                </span>
                                            </li>
                                        ))}
                                    </ol>
                                </div>
                            )}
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
                </CardContent>
            </Card>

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
                consoleClassName="h-[480px] sm:h-[540px] lg:h-[584px]"
                outputClassName="h-[360px] sm:h-[400px]"
                className="order-2 lg:order-1"
            />
        </div>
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
        <div className="gm-panel mx-auto flex max-w-xl flex-col items-center gap-4 p-8 text-center">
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
        </div>
    );
}

/** One step back or forward within the course; drawn faded and inert where the way is not open. */
function StepLink({ href, label, title, icon }: { href?: string; label: string; title?: string; icon: ReactNode }) {
    const face =
        "flex h-11 w-11 items-center justify-center rounded-full border-2 transition-colors duration-150 motion-reduce:transition-none";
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
                <header className="mb-4 flex items-start justify-between gap-3 sm:mb-6">
                    <div className="min-w-0">
                        <p className="text-gm-ink-dim [font-family:var(--font-code)] text-xs sm:text-sm">
                            {pick(entry.course.title)} · {t("level.level")} {entry.number} · {pick(entry.stage.title)}
                        </p>
                        <h1 className="font-display text-gm-ink mt-1 text-2xl leading-[1.05] [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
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
                    <div className="text-gm-ink-dim mb-1.5 flex items-center justify-between gap-3 text-xs font-semibold">
                        <span>{hydrated ? t("level.progress", { done: completed, total }) : " "}</span>
                        <nav
                            aria-label={t("level.course", { course: pick(entry.course.title) })}
                            className="flex gap-1">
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
                    <div
                        className="bg-gm-deep h-2.5 w-full overflow-hidden rounded-full"
                        role="progressbar"
                        aria-valuemin={0}
                        aria-valuemax={total}
                        aria-valuenow={hydrated ? completed : 0}
                        aria-label={t("level.progress", { done: hydrated ? completed : 0, total })}>
                        <div
                            className="bg-gm-lime h-full rounded-full transition-[width] duration-700 ease-[var(--ease-out-expo)]"
                            style={{ width: `${hydrated ? (completed / total) * 100 : 0}%` }}
                        />
                    </div>
                </div>

                {!hydrated ? (
                    <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2" aria-hidden="true">
                        <div className="gm-panel order-2 h-[480px] sm:h-[540px] lg:order-1 lg:h-[640px]" />
                        <div className="gm-panel order-1 h-[320px] lg:order-2 lg:h-[640px]" />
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
