"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useGameContext } from "~/contexts/GameContext";
import {
    normalizeCommandLine,
    parseCommand,
    splitChainedCommands,
    splitCommandRespectingQuotes,
} from "~/commands/base/CommandParser";
import {
    OPEN_MERGETOOL_MARKER,
    currentMergetoolPath,
    mergetoolAborted,
    mergetoolResolved,
} from "~/commands/git/MergetoolCommand";
import { OPEN_EDITOR_MARKER } from "~/commands/git/RebaseCommand";
import type { PatchSession } from "~/models/GitRepository";
import { didCommandFail } from "~/models/commandOutcome";
import { takeSnapshot } from "~/lib/graph/snapshot";
import { keepsUnseenChange, type LineStep } from "~/lib/graph/steps";
import type { GraphStep, RepoSnapshot } from "~/lib/graph/types";
import { OPEN_PATCH_MARKER, type PatchAnswer } from "~/models/git/patch";
import { resolvePath } from "~/lib/utils";
import { SimulationSession } from "~/simulation/session";
import { recordSimResult } from "~/simulation/progress";
import type {
    ChatLine,
    CommandRecord,
    FailureInfo,
    GoalStatus,
    Scenario,
    SimEvent,
    StarBreakdown,
} from "~/simulation/types";
import type { GameContextProps } from "~/types";
import { useSimT } from "./useSimT";

/** Lines a command prints only to steer the page (open the editor, the hunk picker); never shown. */
const isUiMarker = (line: string) =>
    line.startsWith(OPEN_EDITOR_MARKER) || line.startsWith(OPEN_MERGETOOL_MARKER) || line === OPEN_PATCH_MARKER;

/** The file in the editor; `mergetool` when `git mergetool` opened it, so saving marks it resolved. */
interface EditorFile {
    open: boolean;
    name: string;
    content: string;
    mergetool?: boolean;
}

const CLOSED_EDITOR: EditorFile = { open: false, name: "", content: "" };

/** A chat line as shown, with an id for React. */
export interface ChatItem extends ChatLine {
    id: number;
}

/** Who is typing right now, if anyone. */
export interface TypingState {
    from: "colleague" | "teammate";
    who?: string;
}

export interface SimulationResult {
    stars: StarBreakdown;
    previousBest: number;
    /** The commands that solved it, as they stood at that moment (the terminal stays usable after). */
    route: readonly CommandRecord[];
}

/** What the page shows. Lags the session on purpose: a verdict waits until the colleague has said it. */
export type ShownStatus = "playing" | "solved" | "failed";

/**
 * How long a line takes to "type": long enough to read as a person writing, short enough that
 * nobody waits for the game. A queue keeps the order, so a fast player never sees an answer
 * before the question it answers.
 */
export function typingDelay(length: number, reducedMotion: boolean): number {
    if (reducedMotion) return 300;
    return Math.min(1500, Math.max(450, 280 + length * 11));
}

type QueueItem = { kind: "chat"; line: ChatLine } | { kind: "verdict"; status: "solved" | "failed" };

/**
 * The page side of a simulation: owns the session, turns its events into a paced chat, and builds
 * the game context the real terminal, editor, commit dialog and graph run against.
 */
export function useSimulation(scenario: Scenario) {
    const outer = useGameContext();
    const t = useSimT();
    const { progressManager } = outer;
    const name = scenario.colleague.name;

    // A new attempt is a new session: a fresh repository, nothing remembered. Held in state (not a
    // memo), so React can never quietly rebuild it and drop the player's repository.
    const [session, setSession] = useState(() => new SimulationSession(scenario, progressManager));
    const [attempt, setAttempt] = useState(0);

    const [terminalOutput, setTerminalOutput] = useState<string[]>([]);
    const [chat, setChat] = useState<ChatItem[]>([]);
    const [typing, setTyping] = useState<TypingState | null>(null);
    const [goals, setGoals] = useState<GoalStatus[]>(() => session.goals());
    /** The goals as last shown, to tell which changed; read outside state updaters, which must stay pure. */
    const goalsRef = useRef(goals);
    const [shown, setShown] = useState<ShownStatus>("playing");
    const [result, setResult] = useState<SimulationResult | null>(null);
    const [failure, setFailure] = useState<FailureInfo | null>(null);
    /** The debrief (or failure) dialog; closing it keeps the verdict, which the chat then shows. */
    const [verdictOpen, setVerdictOpen] = useState(false);
    const [askedQuestions, setAskedQuestions] = useState<string[]>([]);
    const [hintsUsed, setHintsUsed] = useState(0);
    const [hintAvailable, setHintAvailable] = useState(true);
    const [editor, setEditor] = useState<EditorFile>(CLOSED_EDITOR);
    /** `git add -p` and friends waiting for the hunk picker's answers. */
    const [patchSession, setPatchSession] = useState<PatchSession | null>(null);
    const [isCommitDialogOpen, setIsCommitDialogOpen] = useState(false);
    /** What a screen reader hears, newest last: chat lines and goal changes, wherever the eyes are. */
    const [announcements, setAnnouncements] = useState<{ id: number; text: string }[]>([]);
    // Bumped after every action so views that read the repository directly (the file list) refresh.
    const [revision, setRevision] = useState(0);
    // The last command with the repository before and after it, for the graph's explain card. The
    // graph only shows a step while the repository is still as the step left it.
    const [graphStep, setGraphStep] = useState<GraphStep | null>(null);
    const [seenGraphStep, setSeenGraphStep] = useState(0);
    const stepCounter = useRef(0);
    const lineStep = useRef<LineStep | null>(null);
    const markGraphStepSeen = useCallback((id: number) => setSeenGraphStep(seen => Math.max(seen, id)), []);

    const queue = useRef<QueueItem[]>([]);
    const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
    const nextId = useRef(0);
    const pendingResult = useRef<SimulationResult | null>(null);
    const [reducedMotion, setReducedMotion] = useState(false);

    useEffect(() => {
        const query = window.matchMedia?.("(prefers-reduced-motion: reduce)");
        if (!query) return;
        setReducedMotion(query.matches);
        const onChange = () => setReducedMotion(query.matches);
        query.addEventListener?.("change", onChange);
        return () => query.removeEventListener?.("change", onChange);
    }, []);

    const textOf = useCallback(
        (line: ChatLine) => {
            let text = t(line.key);
            for (const [key, value] of Object.entries(line.vars ?? {})) text = text.replaceAll(`{${key}}`, value);
            return text;
        },
        [t],
    );
    // The queue reads text only to pace and announce it. Through refs, so switching the language
    // mid-case re-renders the chat in the new language instead of restarting the conversation.
    const textOfRef = useRef(textOf);
    textOfRef.current = textOf;
    const tRef = useRef(t);
    tRef.current = t;
    const reducedMotionRef = useRef(reducedMotion);
    reducedMotionRef.current = reducedMotion;

    const announce = useCallback((text: string) => {
        // The id is taken outside the updater: React may run an updater twice, and must get the same.
        const id = nextId.current++;
        setAnnouncements(previous => [...previous.slice(-4), { id, text }]);
    }, []);

    const speakerName = useCallback(
        (line: ChatLine): string | null => {
            if (line.from === "colleague") return name;
            if (line.from === "teammate" && line.who) return scenario.teammates?.[line.who]?.name ?? null;
            return null;
        },
        [name, scenario.teammates],
    );

    const pump = useCallback(() => {
        if (timer.current) return;
        const item = queue.current[0];
        if (!item) {
            setTyping(null);
            return;
        }

        if (item.kind === "verdict") {
            // The verdict waits for the last word, plus a beat to read it.
            timer.current = setTimeout(() => {
                timer.current = null;
                queue.current.shift();
                if (item.status === "solved") setResult(pendingResult.current);
                else setFailure(session.getFailure());
                setShown(item.status);
                setVerdictOpen(true);
                pump();
            }, 700);
            return;
        }

        const { line } = item;
        // The player's own words and system notices appear at once; people take a moment to type.
        const instant = line.from === "player" || line.from === "system";
        if (!instant) setTyping({ from: line.from === "teammate" ? "teammate" : "colleague", who: line.who });
        const delay = instant ? 120 : typingDelay(textOfRef.current(line).length, reducedMotionRef.current);
        timer.current = setTimeout(() => {
            timer.current = null;
            queue.current.shift();
            const id = nextId.current++;
            setChat(previous => [...previous, { ...line, id }]);
            if (line.from !== "player") {
                const who = speakerName(line);
                const text = textOfRef.current(line).replace(/`/g, "");
                announce(who ? `${who}: ${text}` : text);
            }
            const upNext = queue.current[0];
            if (!upNext || upNext.kind !== "chat" || upNext.line.from === "player") setTyping(null);
            pump();
        }, delay);
    }, [announce, session, speakerName]);

    const handleEvents = useCallback(
        (events: SimEvent[]) => {
            for (const event of events) {
                if (event.type === "chat") {
                    queue.current.push({ kind: "chat", line: event.line });
                } else if (event.type === "goals") {
                    // Say what changed, so a goal ticking off is heard and not only seen.
                    for (const goal of event.goals) {
                        const before = goalsRef.current.find(g => g.id === goal.id);
                        if (before && before.done !== goal.done) {
                            const label = tRef.current(goal.labelKey).replace(/`/g, "");
                            announce(`${tRef.current(goal.done ? "sim.goalDone" : "sim.goalUndone")}: ${label}`);
                        }
                    }
                    goalsRef.current = event.goals;
                    setGoals(event.goals);
                } else if (event.type === "solved") {
                    // Saved the moment the case is solved, not when the dialog appears: leaving the
                    // page while the colleague is still typing their thanks must not lose the stars.
                    const best = recordSimResult(scenario.id, event.stars.total);
                    pendingResult.current = {
                        stars: event.stars,
                        previousBest: best.previous,
                        route: [...session.commands],
                    };
                    queue.current.push({ kind: "verdict", status: "solved" });
                } else {
                    queue.current.push({ kind: "verdict", status: "failed" });
                }
            }
            setHintAvailable(session.hasHint());
            setHintsUsed(session.hintsUsed);
            setRevision(r => r + 1);
            pump();
        },
        [announce, pump, scenario.id, session],
    );

    // Sitting down: the colleague's scrollback in the terminal, their opening lines in the chat.
    const seated = useRef<SimulationSession | null>(null);
    useEffect(() => {
        const stop = () => {
            if (timer.current) clearTimeout(timer.current);
            timer.current = null;
        };
        // The same session again is React re-running effects (Strict Mode's second mount, a hot
        // reload), not a new sitting: pick the conversation up where it was instead of replaying it.
        if (seated.current === session) {
            pump();
            return stop;
        }
        seated.current = session;
        queue.current = [];
        if (timer.current) clearTimeout(timer.current);
        timer.current = null;
        pendingResult.current = null;
        setChat([]);
        setTyping(null);
        goalsRef.current = session.goals();
        setGoals(goalsRef.current);
        setShown("playing");
        setResult(null);
        setFailure(null);
        setVerdictOpen(false);
        setAskedQuestions([]);
        setHintsUsed(0);
        setAnnouncements([]);
        setEditor(CLOSED_EDITOR);
        setPatchSession(null);
        setIsCommitDialogOpen(false);
        setGraphStep(null);
        lineStep.current = null;
        // Where the colleague's history ends and yours begins.
        setTerminalOutput([
            ...session.scrollback,
            "",
            `── ${tRef.current("sim.handover").replace("{name}", name)} ──`,
            "",
        ]);
        handleEvents(session.start());
        return stop;
        // Only a new session (a new case, or a restart) starts the conversation over.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [session]);

    const append = useCallback((lines: string[]) => setTerminalOutput(previous => [...previous, ...lines]), []);

    const openFileEditor = useCallback(
        (fileName: string) => {
            const cwd = session.commandProcessor.getCurrentDirectory();
            const path = resolvePath(fileName, cwd);
            setEditor({ open: true, name: path, content: session.fileSystem.getFileContents(path) ?? "" });
        },
        [session],
    );

    /** `git mergetool` opens its merge tool, the conflict editor, on a repository path. */
    const openMergetoolEditor = useCallback(
        (repoPath: string) => {
            const path = session.gitRepository.toFsPath(repoPath);
            setEditor({
                open: true,
                name: path,
                content: session.fileSystem.getFileContents(path) ?? "",
                mergetool: true,
            });
        },
        [session],
    );

    /** Show the graph one command (or one typed line) of the player's. */
    const showGraphStep = useCallback(
        (step: { command: string; before: RepoSnapshot; failed: boolean }) => {
            stepCounter.current += 1;
            const next: GraphStep = {
                ...step,
                id: stepCounter.current,
                after: takeSnapshot(session.gitRepository),
            };
            setGraphStep(shown => (keepsUnseenChange(shown, next, seenGraphStepRef.current) ? shown : next));
        },
        [session],
    );
    const seenGraphStepRef = useRef(0);
    seenGraphStepRef.current = seenGraphStep;

    const runAndShow = useCallback(
        (command: string) => {
            const headBefore = session.gitRepository.getHeadCommitId();
            const snapshotBefore = takeSnapshot(session.gitRepository);
            const { output: raw, events } = session.run(command);
            const editorRequest = raw.find(line => line.startsWith(OPEN_EDITOR_MARKER));
            const mergetoolRequest = raw.find(line => line.startsWith(OPEN_MERGETOOL_MARKER));
            const output = raw.filter(line => !isUiMarker(line));
            append(output);
            // The graph tells the command from the opened editor or hunk picker that finishes it
            // later; only a command that has run to its end is a step.
            if (!editorRequest && !mergetoolRequest && !raw.includes(OPEN_PATCH_MARKER)) {
                const failed = didCommandFail(output, command);
                const line = lineStep.current;
                if (line) {
                    line.command = line.command ? `${line.command}${line.separator}${command}` : command;
                    line.failed ||= failed;
                } else {
                    showGraphStep({ command, before: snapshotBefore, failed });
                }
            }
            if (editorRequest) openFileEditor(editorRequest.substring(OPEN_EDITOR_MARKER.length));
            if (mergetoolRequest) openMergetoolEditor(mergetoolRequest.substring(OPEN_MERGETOOL_MARKER.length));
            // `git add -p` asks about each hunk; the hunk picker asks instead, and what it changes is
            // judged once it is answered (finishPatchSession).
            if (raw.includes(OPEN_PATCH_MARKER)) setPatchSession(session.gitRepository.getPatchSession());
            // `git commit` without a message asks for one, the way real Git opens $EDITOR.
            if (
                parseCommand(command).command === "git commit" &&
                output.length === 0 &&
                session.gitRepository.getHeadCommitId() === headBefore
            ) {
                setIsCommitDialogOpen(true);
            }
            handleEvents(events);
        },
        [append, handleEvents, openFileEditor, openMergetoolEditor, session, showGraphStep],
    );

    const handleCommand = useCallback(
        (typed: string) => {
            if (!typed.trim()) return;
            const command = normalizeCommandLine(typed).trim();
            if (command === "clear") {
                setTerminalOutput([]);
                return;
            }
            append([`$ ${typed}`]);
            if (command === "next") {
                append([tRef.current("sim.terminal.noNext")]);
                return;
            }
            if (command.startsWith("nano ")) {
                const fileName = splitCommandRespectingQuotes(command)[1];
                if (fileName) {
                    append([`Opening ${fileName} in editor...`]);
                    openFileEditor(fileName);
                    return;
                }
            }
            runAndShow(command);
        },
        [append, openFileEditor, runAndShow],
    );

    /**
     * Run a line the player typed: each command of `a && b` / `a; b` on its own, recorded as one
     * step, the way the game's terminal does.
     */
    const handleCommandLine = useCallback(
        (line: string) => {
            const run: LineStep = {
                before: takeSnapshot(session.gitRepository),
                command: "",
                failed: false,
                separator: "",
            };
            lineStep.current = run;
            try {
                let rest = line;
                for (const part of splitChainedCommands(line)) {
                    const at = rest.indexOf(part);
                    run.separator = rest.slice(0, at).trim().endsWith(";") ? "; " : " && ";
                    rest = rest.slice(at + part.length);
                    handleCommand(part);
                }
            } finally {
                lineStep.current = null;
            }
            if (run.command) showGraphStep({ command: run.command, before: run.before, failed: run.failed });
        },
        [handleCommand, session, showGraphStep],
    );

    const handleFileEdit = useCallback(
        (path: string, content: string) => {
            const fullPath = resolvePath(path, session.commandProcessor.getCurrentDirectory());
            session.fileSystem.writeFile(fullPath, content);
            append([tRef.current("terminal.fileSaved").replace("{path}", path)]);
            // Saving a file Git opened (a rebase todo list) hands control back to Git.
            const followUp = session.gitRepository.takeEditorFollowUp(fullPath);
            if (followUp) runAndShow(followUp);
            handleEvents(session.afterEdit());
        },
        [append, handleEvents, runAndShow, session],
    );

    /** The file `git mergetool` is waiting on, if the editor for `fileName` is it. */
    const mergetoolPathFor = useCallback(
        (fileName: string) => {
            const path = currentMergetoolPath(session.gitRepository);
            return path !== null && session.gitRepository.toFsPath(path) === fileName ? path : null;
        },
        [session],
    );

    // The conflict editor `git mergetool` opened was saved resolved: mergetool stages the file and
    // goes on with the next one.
    const resolveMergetoolFile = useCallback(
        (fileName: string, content: string) => {
            if (mergetoolPathFor(fileName) === null) return;
            session.fileSystem.writeFile(fileName, content);
            const lines = mergetoolResolved(session.gitRepository);
            const next = lines.find(line => line.startsWith(OPEN_MERGETOOL_MARKER));
            append(lines.filter(line => !isUiMarker(line)));
            if (next) openMergetoolEditor(next.substring(OPEN_MERGETOOL_MARKER.length));
            handleEvents(session.afterEdit("git mergetool"));
        },
        [append, handleEvents, mergetoolPathFor, openMergetoolEditor, session],
    );

    // The conflict editor `git mergetool` opened was closed without saving: the run ends.
    const abortMergetool = useCallback(
        (fileName: string) => {
            if (mergetoolPathFor(fileName) === null) return;
            const lines = mergetoolAborted(session.gitRepository);
            if (lines.length > 0) append(lines);
        },
        [append, mergetoolPathFor, session],
    );

    // The hunk picker was answered: run the session with those keystrokes, print it, judge it.
    const finishPatchSession = useCallback(
        (answers: PatchAnswer[]) => {
            const pending = patchSession;
            setPatchSession(null);
            if (!pending || session.gitRepository.getPatchSession() !== pending) return;
            const { transcript, applied } = session.gitRepository.finishPatchSession(answers);
            append(transcript);
            if (applied) handleEvents(session.afterEdit(pending.command));
        },
        [append, handleEvents, patchSession, session],
    );

    const handleCommit = useCallback(
        (message: string) => {
            const escaped = message.replace(/[\\"$`]/g, char => `\\${char}`);
            setIsCommitDialogOpen(false);
            runAndShow(`git commit -m "${escaped}"`);
        },
        [runAndShow],
    );

    const ask = useCallback(
        (questionId: string) => {
            setAskedQuestions(previous => (previous.includes(questionId) ? previous : [...previous, questionId]));
            handleEvents(session.ask(questionId));
        },
        [handleEvents, session],
    );

    const takeHint = useCallback(() => handleEvents(session.hint()), [handleEvents, session]);

    const restart = useCallback(() => {
        setSession(new SimulationSession(scenario, progressManager));
        setAttempt(a => a + 1);
    }, [progressManager, scenario]);

    const getEditableFiles = useCallback(() => {
        const files: { name: string; path: string }[] = [];
        const walk = (path: string) => {
            const entries = session.fileSystem.getDirectoryContents(path) ?? {};
            for (const [entryName, item] of Object.entries(entries)) {
                if (entryName.startsWith(".") && entryName !== ".gitignore" && entryName !== ".env") continue;
                const full = path === "/" ? `/${entryName}` : `${path}/${entryName}`;
                if (item.type === "directory") walk(full);
                else files.push({ name: entryName, path: full });
            }
        };
        walk("/");
        return files.sort((a, b) => a.path.localeCompare(b.path));
        // `revision` changes after every action, which is when the files can have changed.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [session, revision]);

    const noop = useCallback(() => undefined, []);

    /**
     * The game as the terminal, editor, commit dialog and graph see it inside the case. Spelled out
     * field by field, with no spread of the real game: a field this list forgot would otherwise stay
     * wired to the player's level, and a commit typed here could complete a level and pay coins.
     * `satisfies` makes a new field on GameContextProps a compile error here instead of a leak.
     * Only the player's settings pass through (purchases for the commit dialog, difficulty, mode).
     */
    const context = useMemo(
        () =>
            ({
                fileSystem: session.fileSystem,
                gitRepository: session.gitRepository,
                commandProcessor: session.commandProcessor,
                levelManager: outer.levelManager,
                progressManager,

                currentStage: `simulation-${scenario.id}`,
                currentLevel: attempt + 1,
                isLevelCompleted: false,
                terminalOutput,
                isFileEditorOpen: editor.open,
                isAdvancedMode: outer.isAdvancedMode,
                isVisualMode: false,
                shouldShowStoryDialog: false,
                currentDifficulty: outer.currentDifficulty,
                currentFile: { name: editor.name, content: editor.content },
                isCommitDialogOpen,
                patchSession,
                graphStep,
                seenGraphStep,

                handleCommand,
                handleCommandLine,
                markGraphStepSeen,
                handleNextLevel: () => null,
                handleFileEdit,
                resetCurrentLevel: restart,
                resetAllProgress: noop,
                resetTerminalForPlayground: noop,
                resetTerminalForLevel: noop,
                openFileEditor,
                openCommitDialog: () => setIsCommitDialogOpen(true),
                setIsFileEditorOpen: (open: boolean) => setEditor(previous => ({ ...previous, open })),
                toggleAdvancedMode: noop,
                setVisualMode: noop,
                getEditableFiles,
                syncURLWithCurrentLevel: noop,
                handleLevelFromUrl: noop,
                setShouldShowStoryDialog: noop,
                setCurrentDifficulty: noop,
                handleCommit,
                closeCommitDialog: () => setIsCommitDialogOpen(false),
                finishPatchSession,
                resolveMergetoolFile,
                abortMergetool,

                debugGiveMoney: noop,
                debugUnlockAllLevels: noop,
                debugLockAllLevels: noop,
                debugCompleteCurrentLevel: noop,
            }) satisfies GameContextProps,
        [
            session,
            outer.levelManager,
            outer.isAdvancedMode,
            outer.currentDifficulty,
            progressManager,
            scenario.id,
            attempt,
            terminalOutput,
            editor,
            isCommitDialogOpen,
            patchSession,
            graphStep,
            seenGraphStep,
            handleCommand,
            handleCommandLine,
            markGraphStepSeen,
            handleFileEdit,
            restart,
            noop,
            openFileEditor,
            getEditableFiles,
            handleCommit,
            finishPatchSession,
            resolveMergetoolFile,
            abortMergetool,
        ],
    );

    return {
        session,
        attempt,
        context,
        chat,
        typing,
        goals,
        shown,
        result,
        failure,
        askedQuestions,
        hintAvailable,
        hintsUsed,
        editor,
        revision,
        announcements,
        reducedMotion,
        textOf,
        ask,
        takeHint,
        restart,
        openFileEditor,
        verdictOpen,
        openVerdict: () => setVerdictOpen(true),
        closeVerdict: () => setVerdictOpen(false),
        closeEditor: () => setEditor(previous => ({ ...previous, open: false })),
    };
}
