"use client";

import dynamic from "next/dynamic";
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { ArrowRight, Check, GitGraph as GitGraphIcon, RotateCcw, ScrollText } from "lucide-react";
import { ClientOnly } from "~/components/ClientOnly";
import { CommitDialog } from "~/components/CommitDialog";
import { PatchDialog, type PatchDialogController } from "~/components/PatchDialog";
import { FileEditor, type FileEditorTarget } from "~/components/FileEditor";
import { GraphTextDescription } from "~/components/GraphTextDescription";
import { LevelVisualizer } from "~/components/LevelVisualizer";
import type { TerminalSession } from "~/components/Terminal/types";
import { Button } from "~/components/ui/button";
import { Card, CardContent, CardHeader } from "~/components/ui/card";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { TerminalSkeleton } from "~/components/ui/TerminalSkeleton";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import {
    EXAM_RULES,
    isExpired,
    markSolved,
    nextUnsolvedIndex,
    saveJournals,
    type ExamAttempt,
    type ExamEndReason,
    type ExamJournals,
} from "~/lib/exam/rules";
import { ExamTaskSession, asksForSomething, type ExamCommandEffect } from "~/lib/exam/session";
import type { PatchAnswer } from "~/models/git/patch";
import { examTaskKeys, type ExamTask } from "~/lib/exam/types";
import { highlightGitCommands } from "~/lib/textHighlighting";
import { cn } from "~/lib/utils";
import type { DifficultyLevel } from "~/types";
import { ExamHud } from "./ExamHud";
import { fill, textDirection } from "./text";

const Terminal = dynamic(() => import("~/components/Terminal").then(mod => ({ default: mod.Terminal })), {
    ssr: false,
    loading: () => <TerminalSkeleton className="order-2 h-[450px] min-w-0 sm:h-[500px] lg:order-1 lg:h-[580px]" />,
});

/** How long the last solved task stays on screen before the results take over. */
const COMPLETION_PAUSE_MS = 1400;

interface ExamRunnerProps {
    course: DifficultyLevel;
    attempt: ExamAttempt;
    tasks: ExamTask[];
    /** What was done in each task before a reload, replayed when the task is first shown. */
    initialJournals: ExamJournals;
    updateAttempt: (change: (attempt: ExamAttempt) => ExamAttempt) => void;
    /** False once another tab has handed this attempt in or started a new one (the screen then leaves). */
    isCurrent: () => boolean;
    onFinish: (reason: ExamEndReason) => void;
}

type Confirm = "reset" | "submit" | null;

interface EditorState {
    taskId: string;
    path: string;
    content: string;
    /** Opened by `git mergetool`: saving it marks the file resolved. */
    mergetool?: boolean;
}

/** The editor an effect asks for, if any: a file Git (or `nano`) opened, or the merge tool. */
function editorFor(target: ExamTaskSession, effect: ExamCommandEffect): EditorState | null {
    const request = effect.openEditor ?? effect.openMergetool;
    if (!request) return null;
    const path = target.resolve(request);
    return { taskId: target.task.id, path, content: target.readFile(path), mergetool: Boolean(effect.openMergetool) };
}

/**
 * The exam itself: the task on the right, a terminal of its own on the left, the clock above.
 *
 * Every task gets an `ExamTaskSession` — its own file system, repository and shell — created the
 * first time the task is shown and kept while the player switches between tasks. After every action
 * the task's goals are checked against the repository; the first time they all hold, the task counts
 * and stays counted. Each task's journal is saved as it grows, so a reload rebuilds the repositories.
 */
export function ExamRunner({
    course,
    attempt,
    tasks,
    initialJournals,
    updateAttempt,
    isCurrent,
    onFinish,
}: ExamRunnerProps) {
    const { t, language } = useLanguage();
    const dir = textDirection(language);
    const { progressManager } = useGameContext();
    const rules = EXAM_RULES[course];

    const index = Math.min(attempt.current, tasks.length - 1);
    const task = tasks[index]!;
    const keys = examTaskKeys(task);
    const title = t(keys.title);

    // ------------------------------------------------------------------------------- sessions
    const sessionsRef = useRef(new Map<string, ExamTaskSession>());
    const journalsRef = useRef<ExamJournals>({ ...initialJournals });
    /** What a replayed journal left open (an editor, a commit message), owed once the task is shown. */
    const owedRef = useRef(new Map<string, ExamCommandEffect>());
    const solvedRef = useRef(new Set(attempt.solved));
    const attemptRef = useRef(attempt);
    attemptRef.current = attempt;
    const [revision, setRevision] = useState(0);

    const getSession = useCallback(
        (examTask: ExamTask, position: number): ExamTaskSession => {
            const existing = sessionsRef.current.get(examTask.id);
            if (existing) return existing;
            const session = new ExamTaskSession(
                examTask,
                progressManager,
                {
                    intro: [
                        fill(t("exam.terminal.intro"), { n: position + 1, title: t(examTaskKeys(examTask).title) }),
                        t("exam.terminal.noHints"),
                        "",
                    ],
                    fileSaved: t("terminal.fileSaved"),
                    noNext: t("exam.terminal.noNext"),
                    openingEditor: t("exam.terminal.opening"),
                },
                attemptRef.current.startedAt,
            );
            const journal = journalsRef.current[examTask.id];
            if (journal && journal.length > 0) {
                const owed = session.replay(journal);
                if (asksForSomething(owed)) owedRef.current.set(examTask.id, owed);
            }
            sessionsRef.current.set(examTask.id, session);
            return session;
        },
        [progressManager, t],
    );

    const session = getSession(task, index);
    const isSolved = attempt.solved.includes(task.id);

    // --------------------------------------------------------------------------- announcements
    const [announcement, setAnnouncement] = useState("");
    const announce = useCallback((message: string) => {
        // Clearing first makes a repeated message ("Task 2 solved." twice) be read again.
        setAnnouncement("");
        window.setTimeout(() => setAnnouncement(message), 50);
    }, []);

    // --------------------------------------------------------------------------- editor & dialogs
    const [editor, setEditor] = useState<EditorState | null>(null);
    /** An editor Git asked for while the previous one was saving (rebase todo, then a message). */
    const followUpRef = useRef<EditorState | null>(null);
    const [commitFor, setCommitFor] = useState<string | null>(null);
    /** The task whose `git add -p` waits for the hunk picker. */
    const [patchFor, setPatchFor] = useState<string | null>(null);
    const [confirm, setConfirm] = useState<Confirm>(null);
    const [panel, setPanel] = useState<"task" | "graph">("task");

    const openEditor = useCallback((target: ExamTaskSession, path: string) => {
        setEditor(editorFor(target, { openEditor: path }));
    }, []);

    const applyEffect = useCallback((target: ExamTaskSession, effect: ExamCommandEffect) => {
        const next = editorFor(target, effect);
        if (next) setEditor(next);
        else if (effect.openCommitDialog) setCommitFor(target.task.id);
        else if (effect.openPatch) setPatchFor(target.task.id);
    }, []);

    /** Bookkeeping after anything that can change a repository. */
    const afterAction = useCallback(
        (target: ExamTaskSession, position: number) => {
            // Another tab handed this attempt in or started a new one: its journals are not ours.
            if (!isCurrent()) return;
            journalsRef.current = { ...journalsRef.current, [target.task.id]: target.journal };
            saveJournals(course, journalsRef.current);
            setRevision(value => value + 1);

            const id = target.task.id;
            // Time is checked against the wall clock, not the last tick: a command that lands
            // after the deadline does not count, however fast the results screen follows.
            if (solvedRef.current.has(id) || isExpired(attemptRef.current, Date.now())) return;
            if (!target.isSolved()) return;
            solvedRef.current.add(id);
            updateAttempt(current => markSolved(current, id, Date.now()));
            announce(fill(t("exam.announce.solved"), { n: position + 1 }));
        },
        [announce, course, isCurrent, t, updateAttempt],
    );

    // A replayed journal may have left an editor or the commit dialog open: reopen it on arrival.
    useEffect(() => {
        const owed = owedRef.current.get(task.id);
        if (!owed) return;
        owedRef.current.delete(task.id);
        applyEffect(session, owed);
    }, [applyEffect, session, task.id]);

    const run = useCallback(
        (command: string) => {
            const effect = session.run(command);
            afterAction(session, index);
            applyEffect(session, effect);
        },
        [afterAction, applyEffect, index, session],
    );

    const openFileEditor = useCallback((fileName: string) => openEditor(session, fileName), [openEditor, session]);

    const terminalSession = useMemo<TerminalSession>(
        () => ({
            output: session.output,
            run,
            openFileEditor,
            commandProcessor: session.commandProcessor,
            fileSystem: session.fileSystem,
            gitRepository: session.gitRepository,
            path: `~/final-exam/task-${index + 1}`,
            solvedLabel: isSolved ? t("exam.terminal.solved") : undefined,
        }),
        // `revision` stands for the session's output, which changes in place of the session object.
        // eslint-disable-next-line react-hooks/exhaustive-deps
        [session, revision, run, openFileEditor, index, isSolved, t],
    );

    /** Set by a save, so the close that follows it is not taken for a cancel. */
    const editorSavedRef = useRef(false);
    const handleEditorSave = useCallback(
        (path: string, content: string) => {
            const target = sessionsRef.current.get(editor?.taskId ?? "");
            if (!target) return;
            editorSavedRef.current = true;
            const effect = target.saveFile(path, content);
            const position = tasks.findIndex(item => item.id === target.task.id);
            afterAction(target, position);
            followUpRef.current = editorFor(target, effect);
        },
        [afterAction, editor?.taskId, tasks],
    );

    // The merge tool closes itself before it reports a save (or a cancel), so the next file
    // mergetool asks for opens here, not through the follow-up of a plain save.
    const handleMergetoolResolve = useCallback(
        (path: string, content: string) => {
            const target = sessionsRef.current.get(editor?.taskId ?? "");
            if (!target) return;
            const effect = target.resolveMergetool(path, content);
            afterAction(
                target,
                tasks.findIndex(item => item.id === target.task.id),
            );
            const next = editorFor(target, effect);
            if (next) setEditor(next);
        },
        [afterAction, editor?.taskId, tasks],
    );

    const handleMergetoolAbort = useCallback(
        (path: string) => {
            const target = sessionsRef.current.get(editor?.taskId ?? "");
            if (!target) return;
            target.abortMergetool(path);
            afterAction(
                target,
                tasks.findIndex(item => item.id === target.task.id),
            );
        },
        [afterAction, editor?.taskId, tasks],
    );

    const editorTarget = useMemo<FileEditorTarget>(
        () => ({
            save: handleEditorSave,
            resolveMergetool: handleMergetoolResolve,
            abortMergetool: handleMergetoolAbort,
            repository: (sessionsRef.current.get(editor?.taskId ?? "") ?? session).gitRepository,
        }),
        [editor?.taskId, handleEditorSave, handleMergetoolAbort, handleMergetoolResolve, session],
    );

    // Closing the hunk picker unanswered is "q", which the session journals like any answer.
    const finishPatch = useCallback(
        (answers: PatchAnswer[]) => {
            const target = sessionsRef.current.get(patchFor ?? "");
            setPatchFor(null);
            if (!target) return;
            target.answerPatch(answers);
            afterAction(
                target,
                tasks.findIndex(item => item.id === target.task.id),
            );
        },
        [afterAction, patchFor, tasks],
    );
    const patchController: PatchDialogController = {
        session: sessionsRef.current.get(patchFor ?? "")?.patchSession ?? null,
        finish: finishPatch,
    };

    /** Journal a cancelled editor or commit dialog, so a reload does not bring it back. */
    const dismiss = useCallback(
        (taskId: string | null | undefined) => {
            const target = sessionsRef.current.get(taskId ?? "");
            if (!target) return;
            target.dismiss();
            afterAction(
                target,
                tasks.findIndex(item => item.id === target.task.id),
            );
        },
        [afterAction, tasks],
    );

    // The editor closes itself after a save; if Git asked for another file meanwhile, open that one.
    const handleEditorClose = useCallback(() => {
        // The merge tool's save or cancel answers it; that is journaled on its own.
        if (!editorSavedRef.current && !editor?.mergetool) dismiss(editor?.taskId);
        editorSavedRef.current = false;
        const followUp = followUpRef.current;
        followUpRef.current = null;
        setEditor(followUp);
    }, [dismiss, editor?.mergetool, editor?.taskId]);

    /** Set by a commit, so the close that follows it is not taken for a cancel. */
    const committedRef = useRef(false);
    const handleCommit = useCallback(
        (message: string) => {
            const target = sessionsRef.current.get(commitFor ?? "");
            committedRef.current = true;
            setCommitFor(null);
            if (!target) return;
            target.commit(message);
            afterAction(
                target,
                tasks.findIndex(item => item.id === target.task.id),
            );
        },
        [afterAction, commitFor, tasks],
    );

    const handleCommitClose = useCallback(() => {
        if (!committedRef.current) dismiss(commitFor);
        committedRef.current = false;
        setCommitFor(null);
    }, [commitFor, dismiss]);

    // ------------------------------------------------------------------------------- navigation
    const selectTask = useCallback(
        (position: number) => {
            setPanel("task");
            updateAttempt(current => (current.current === position ? current : { ...current, current: position }));
        },
        [updateAttempt],
    );

    // "Next task" goes away with the task it sat in. Where the new terminal doesn't take the focus
    // (phones), the new task's heading does, so keyboard and screen reader users land on it.
    const headingRef = useRef<HTMLHeadingElement>(null);
    const focusHeadingRef = useRef(false);
    useEffect(() => {
        if (!focusHeadingRef.current) return;
        focusHeadingRef.current = false;
        const active = document.activeElement;
        if (!active || active === document.body) headingRef.current?.focus();
    }, [index]);
    const goToNext = (position: number) => {
        focusHeadingRef.current = true;
        selectTask(position);
    };

    // Arrow keys move between the two tabs, as the tab pattern promises; Tab leaves the list.
    const tabKeys = (event: KeyboardEvent<HTMLDivElement>) => {
        const order = ["task", "graph"] as const;
        const step = { ArrowRight: 1, ArrowLeft: -1, Home: -2, End: 2 }[event.key];
        if (step === undefined) return;
        event.preventDefault();
        const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
        const from = order.indexOf(panel);
        const to = Math.abs(step) === 2 ? (step > 0 ? 1 : 0) : (from + (rtl ? -step : step) + 2) % 2;
        setPanel(order[to]!);
        document.getElementById(`exam-tab-${order[to]}`)?.focus();
    };

    const resetTask = useCallback(() => {
        session.reset();
        owedRef.current.delete(task.id);
        afterAction(session, index);
        setConfirm(null);
    }, [afterAction, index, session, task.id]);

    const nextOpen = nextUnsolvedIndex(attempt, index);

    const handleTimeUp = useCallback(() => onFinish("timeout"), [onFinish]);
    const openSubmit = useCallback(() => setConfirm("submit"), []);

    const allSolved = attempt.solved.length >= attempt.taskIds.length;
    useEffect(() => {
        if (!allSolved) return;
        const id = window.setTimeout(() => onFinish("completed"), COMPLETION_PAUSE_MS);
        return () => window.clearTimeout(id);
    }, [allSolved, onFinish]);

    // Leaving the page doesn't stop the clock; a browser warning saves an accidental close.
    useEffect(() => {
        const warn = (event: BeforeUnloadEvent) => {
            event.preventDefault();
            event.returnValue = "";
        };
        window.addEventListener("beforeunload", warn);
        return () => window.removeEventListener("beforeunload", warn);
    }, []);

    const hudTasks = useMemo(
        () =>
            tasks.map(item => ({
                id: item.id,
                title: t(examTaskKeys(item).title),
                solved: attempt.solved.includes(item.id),
            })),
        [attempt.solved, tasks, t],
    );

    // What the graph tab draws and describes: this task's repository, refreshed after every command.
    const graphSource = useMemo(
        () => ({ gitRepository: session.gitRepository, refreshKey: `${task.id}-${revision}` }),
        [session, task.id, revision],
    );

    const solvedCount = attempt.solved.length;
    const tabClass = (active: boolean) =>
        cn(
            "focus-visible:outline-gm-cyan flex min-h-11 min-w-0 cursor-pointer items-center gap-1.5 rounded-[0.7rem] px-2.5 text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] focus-visible:outline-3 focus-visible:outline-offset-2 sm:px-3",
            active ? "bg-gm-grape text-gm-ink" : "text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink active:bg-gm-deep",
        );

    return (
        <>
            <ExamHud
                tasks={hudTasks}
                current={index}
                startedAt={attempt.startedAt}
                limitMs={attempt.limitMs}
                passMark={rules.passMark}
                onSelect={selectTask}
                onSubmit={openSubmit}
                onTimeUp={handleTimeUp}
                onAnnounce={announce}
            />

            <div className="container mx-auto p-3 sm:p-4">
                <header dir={dir} className="mt-2 mb-4 sm:mt-3 sm:mb-6">
                    <p className="text-gm-ink-dim [font-family:var(--font-code)] text-xs sm:text-sm">
                        {fill(t("exam.task.counter"), { n: index + 1, total: tasks.length })} · {t("exam.title")} ·{" "}
                        {t(`difficulty.${course}`)}
                    </p>
                    <h1
                        ref={headingRef}
                        tabIndex={-1}
                        className="font-display text-gm-ink mt-1 scroll-mt-[calc(var(--gm-header-h)+5.75rem)] text-2xl leading-[1.05] [text-wrap:balance] [overflow-wrap:anywhere] outline-none sm:text-3xl sm:[overflow-wrap:normal]">
                        {title}
                    </h1>
                </header>

                <div className="grid grid-cols-1 gap-3 sm:gap-4 lg:grid-cols-2">
                    <Card dir={dir} className="order-1 flex min-w-0 flex-col overflow-hidden lg:order-2 lg:h-[580px]">
                        <CardHeader className="shrink-0 p-3 pb-3 sm:p-5 sm:pb-4">
                            <div
                                role="tablist"
                                aria-label={title}
                                onKeyDown={tabKeys}
                                className="gm-inset flex min-w-0 items-center gap-1 self-start p-1">
                                <button
                                    type="button"
                                    role="tab"
                                    id="exam-tab-task"
                                    aria-selected={panel === "task"}
                                    aria-controls={panel === "task" ? "exam-panel-task" : undefined}
                                    tabIndex={panel === "task" ? 0 : -1}
                                    onClick={() => setPanel("task")}
                                    className={tabClass(panel === "task")}>
                                    <ScrollText className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span className="truncate">{t("exam.task.tabTask")}</span>
                                </button>
                                <button
                                    type="button"
                                    role="tab"
                                    id="exam-tab-graph"
                                    aria-selected={panel === "graph"}
                                    aria-controls={panel === "graph" ? "exam-panel-graph" : undefined}
                                    tabIndex={panel === "graph" ? 0 : -1}
                                    onClick={() => setPanel("graph")}
                                    className={tabClass(panel === "graph")}>
                                    <GitGraphIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                                    <span className="truncate">{t("exam.task.tabGraph")}</span>
                                </button>
                            </div>
                        </CardHeader>

                        <CardContent
                            className={cn(
                                "min-h-0 flex-grow p-3 pt-0 sm:p-5 sm:pt-0",
                                panel === "graph"
                                    ? "flex flex-col overflow-hidden"
                                    : // Long briefs scroll; the fade over the bottom padding says there is more.
                                      "gm-scroll overflow-auto [mask-image:linear-gradient(to_bottom,#000_calc(100%_-_1.25rem),transparent)]",
                            )}>
                            {panel === "task" ? (
                                <div
                                    role="tabpanel"
                                    id="exam-panel-task"
                                    aria-labelledby="exam-tab-task"
                                    className="pb-1">
                                    {isSolved && (
                                        <div className="border-gm-lime-edge bg-gm-void mb-5 flex flex-col gap-3 rounded-[1rem] border-2 p-4 sm:flex-row sm:items-center">
                                            <span className="gm-exam-stamp bg-gm-lime text-gm-void flex h-11 w-11 shrink-0 items-center justify-center rounded-full">
                                                <Check className="h-6 w-6" strokeWidth={3} aria-hidden="true" />
                                            </span>
                                            <div className="min-w-0 flex-1">
                                                <p className="text-gm-lime font-semibold">
                                                    {t("exam.task.solvedTitle")}
                                                </p>
                                                <p className="text-gm-ink-soft text-sm">{t("exam.task.solvedBody")}</p>
                                            </div>
                                            {nextOpen !== null && (
                                                <button
                                                    type="button"
                                                    onClick={() => goToNext(nextOpen)}
                                                    className="btn-arcade btn-arcade-sm btn-arcade-lime shrink-0">
                                                    {t("exam.task.next")}
                                                    <ArrowRight
                                                        className="h-4 w-4 shrink-0 rtl:rotate-180"
                                                        aria-hidden="true"
                                                    />
                                                </button>
                                            )}
                                        </div>
                                    )}

                                    <div className="text-gm-ink-soft space-y-3 leading-relaxed [text-wrap:pretty]">
                                        {t(keys.brief)
                                            .split("\n\n")
                                            .map((paragraph, i) => (
                                                <p key={i}>{highlightGitCommands(paragraph)}</p>
                                            ))}
                                    </div>

                                    <h2 className="text-gm-ink mt-6 text-sm font-semibold">{t("exam.task.goals")}</h2>
                                    <ul className="mt-3 space-y-2">
                                        {keys.goals.map(goalKey => (
                                            <li
                                                key={goalKey}
                                                className="gm-inset text-gm-ink flex items-start gap-3 px-3.5 py-3 text-sm leading-relaxed">
                                                {isSolved ? (
                                                    <Check
                                                        className="text-gm-lime mt-0.5 h-4 w-4 shrink-0"
                                                        strokeWidth={3}
                                                        aria-hidden="true"
                                                    />
                                                ) : (
                                                    <span
                                                        aria-hidden="true"
                                                        className="bg-gm-grape-hi mx-[3px] mt-[7px] h-2.5 w-2.5 shrink-0 rotate-45 rounded-[2px]"
                                                    />
                                                )}
                                                <span className="min-w-0 [overflow-wrap:anywhere]">
                                                    {highlightGitCommands(t(goalKey))}
                                                </span>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            ) : (
                                <div
                                    role="tabpanel"
                                    id="exam-panel-graph"
                                    aria-labelledby="exam-tab-graph"
                                    // The graph is drawn left to right in every language.
                                    dir="ltr"
                                    className="flex min-h-0 flex-1 flex-col">
                                    <ClientOnly>
                                        {/* The graph and its text twin, as on the level page: from
                                            lg the card has a fixed height, so the open text takes
                                            the graph's place there. Both draw the task's repository. */}
                                        <GraphTextDescription
                                            id="exam-graph-text"
                                            className="min-h-0 flex-1"
                                            swapFrom="lg"
                                            source={graphSource}
                                            graph={
                                                <LevelVisualizer
                                                    className="min-h-[320px] lg:min-h-0"
                                                    source={graphSource}
                                                    describedBy="exam-graph-text"
                                                />
                                            }
                                        />
                                    </ClientOnly>
                                </div>
                            )}
                        </CardContent>

                        {/* Outside the scrolling area: however long the brief, the way back to a clean
                            start stays in reach. */}
                        <div className="border-gm-line mx-3 flex shrink-0 flex-col items-start gap-2 border-t-2 py-3 min-[420px]:flex-row min-[420px]:items-center min-[420px]:justify-between min-[420px]:gap-3 sm:mx-5">
                            <p className="text-gm-ink-dim min-w-0 text-xs leading-relaxed">
                                {t("exam.task.keepsState")}
                            </p>
                            <Button variant="ghost" size="sm" onClick={() => setConfirm("reset")} className="shrink-0">
                                <RotateCcw className="h-4 w-4" aria-hidden="true" />
                                {t("exam.task.reset")}
                            </Button>
                        </div>
                    </Card>

                    <Terminal
                        key={task.id}
                        className="order-2 h-[450px] min-w-0 sm:h-[500px] lg:order-1 lg:h-[580px]"
                        session={terminalSession}
                        showHelpButton={false}
                        onResetClick={() => setConfirm("reset")}
                    />
                </div>
            </div>

            <FileEditor
                isOpen={editor !== null}
                onClose={handleEditorClose}
                fileName={editor?.path ?? ""}
                initialContent={editor?.content ?? ""}
                mergetool={editor?.mergetool}
                target={editorTarget}
            />

            <PatchDialog controller={patchController} />

            <CommitDialog
                controller={{
                    isOpen: commitFor !== null,
                    onCommit: handleCommit,
                    onClose: handleCommitClose,
                }}
            />

            <Dialog open={confirm === "reset"} onOpenChange={open => !open && setConfirm(null)}>
                <DialogContent dir={dir}>
                    <DialogHeader>
                        <DialogTitle>{t("exam.reset.title")}</DialogTitle>
                        <DialogDescription>{t("exam.reset.body")}</DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirm(null)}>
                            {t("exam.keepWorking")}
                        </Button>
                        <Button variant="destructive" onClick={resetTask}>
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            {t("exam.reset.confirm")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog open={confirm === "submit"} onOpenChange={open => !open && setConfirm(null)}>
                <DialogContent dir={dir}>
                    <DialogHeader>
                        <DialogTitle>{t("exam.submitDialog.title")}</DialogTitle>
                        <DialogDescription>
                            {fill(
                                solvedCount >= rules.passMark
                                    ? t("exam.submitDialog.pass")
                                    : t("exam.submitDialog.fail"),
                                { solved: solvedCount, total: tasks.length, passMark: rules.passMark },
                            )}
                        </DialogDescription>
                    </DialogHeader>
                    <DialogFooter>
                        <Button variant="outline" onClick={() => setConfirm(null)}>
                            {t("exam.keepWorking")}
                        </Button>
                        <Button
                            variant={solvedCount >= rules.passMark ? "default" : "destructive"}
                            onClick={() => {
                                setConfirm(null);
                                onFinish("submitted");
                            }}>
                            {t("exam.submit")}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <div aria-live="polite" aria-atomic="true" className="sr-only">
                {announcement}
            </div>
        </>
    );
}
