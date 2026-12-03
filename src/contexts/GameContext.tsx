"use client";

import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { CommandProcessor } from "~/models/CommandProcessor";
import { FileSystem } from "~/models/FileSystem";
import { LevelManager } from "~/models/LevelManager";
import { ProgressManager } from "~/models/ProgressManager";
import { GitRepository, type PatchSession } from "~/models/GitRepository";
import { OPEN_PATCH_MARKER, type PatchAnswer } from "~/models/git/patch";
import {
    OPEN_MERGETOOL_MARKER,
    currentMergetoolPath,
    mergetoolAborted,
    mergetoolResolved,
} from "~/commands/git/MergetoolCommand";
import {
    normalizeCommandLine,
    parseCommand,
    splitChainedCommands,
    splitCommandRespectingQuotes,
} from "~/commands/base/CommandParser";
import { resolvePath } from "~/lib/utils";
import { didCommandFail, isMistake } from "~/models/commandOutcome";
import { OPEN_EDITOR_MARKER } from "~/commands/git/RebaseCommand";
import { cueMascot } from "~/components/GitMascot";
import type { GameContextProps, DifficultyLevel } from "~/types";
import { useLanguage } from "~/contexts/LanguageContext";
import { useSoundManager } from "~/lib/SoundManager";
import { formatStars, starKey, starsForMistakes } from "~/lib/stars";
import { takeSnapshot } from "~/lib/graph/snapshot";
import type { GraphStep, RepoSnapshot } from "~/lib/graph/types";
import { keepsUnseenChange, type LineStep } from "~/lib/graph/steps";
import { getActiveClass } from "~/lib/classroom";
import { nextInClass } from "~/components/classroom/student/nextInClass";
import { getDifficultyForStage, getDifficultyProgress } from "~/lib/courseProgress";
import { EXAM_RULES } from "~/lib/exam/rules";
import { getGrandfatheredCourses } from "~/lib/exam/status";
import { seasonalBonus } from "~/lib/seasonalEvents";
import { noteLevelCommand, noteLevelMistake } from "~/lib/levelTelemetry";

const GameContext = createContext<GameContextProps | undefined>(undefined);

interface FileSystemItem {
    type: "file" | "directory";
    children?: Record<string, FileSystemItem>;
}

interface EditableFile {
    name: string;
    path: string;
}

/** The file in the editor; `mergetool` when `git mergetool` opened it. */
interface EditorFile {
    name: string;
    content: string;
    mergetool?: boolean;
}

/** Lines a command prints only to steer the UI; the terminal never shows them. */
const isUiMarker = (line: string) =>
    line.startsWith(OPEN_EDITOR_MARKER) || line.startsWith(OPEN_MERGETOOL_MARKER) || line === OPEN_PATCH_MARKER;

export const GameProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const router = useRouter();
    // Lazy initialisers, deliberately. `useState(new Thing())` constructs a fresh Thing on every
    // single render and throws it away — React only keeps the first. That was merely wasteful when
    // these were pure in-memory models; with ProgressManager now reading localStorage in its
    // constructor it would mean re-parsing the save on every keystroke.
    const [fileSystem] = useState<FileSystem>(() => new FileSystem());
    const [gitRepository] = useState<GitRepository>(() => new GitRepository(fileSystem));
    const [progressManager] = useState<ProgressManager>(() => new ProgressManager());
    const [commandProcessor] = useState<CommandProcessor>(
        () => new CommandProcessor(fileSystem, gitRepository, progressManager),
    );
    const [levelManager] = useState<LevelManager>(() => new LevelManager());
    const { t } = useLanguage();

    // Initialize sound manager with purchased status
    const hasSoundPack = progressManager.getPurchasedItems().includes("victory-sound");
    const { playSound } = useSoundManager(hasSoundPack);

    const [currentStage, setCurrentStage] = useState<string>(progressManager.getProgress().currentStage);
    const [currentLevel, setCurrentLevel] = useState<number>(progressManager.getProgress().currentLevel);
    const [isLevelCompleted, setIsLevelCompleted] = useState<boolean>(
        progressManager.isLevelCompleted(currentStage, currentLevel),
    );
    const [terminalOutput, setTerminalOutput] = useState<string[]>([
        t("terminal.welcome"),
        t("terminal.levelStarted").replace("{level}", currentLevel.toString()).replace("{stage}", currentStage),
    ]);
    const [isCommitDialogOpen, setIsCommitDialogOpen] = useState<boolean>(false);

    // The last command with the repository before and after it, for the graph's explain mode. Every
    // path that runs a command records one; every path that (re)builds a level clears it, so the
    // graph never explains a step that belongs to another level.
    const [graphStep, setGraphStep] = useState<GraphStep | null>(null);
    const graphStepCounter = useRef(0);
    // The newest step the graph has shown the player; the level page reports it.
    const [seenGraphStep, setSeenGraphStep] = useState(0);
    const markGraphStepSeen = useCallback((id: number) => setSeenGraphStep(seen => Math.max(seen, id)), []);
    // The typed line whose commands are running (handleCommandLine).
    const lineStep = useRef<LineStep | null>(null);
    // The command that opened the editor (`git rebase -i`, `nano file`) and the file it opened:
    // saving that file finishes what the command started, so the step is named after it.
    const editorCommand = useRef<{ command: string; path: string } | null>(null);

    const showGraphStep = (step: Omit<GraphStep, "id">) => {
        graphStepCounter.current += 1;
        const next = { ...step, id: graphStepCounter.current };
        setGraphStep(shown => (keepsUnseenChange(shown, next, seenGraphStep) ? shown : next));
    };
    const recordGraphStep = (command: string, before: RepoSnapshot, output: string[]) => {
        const failed = didCommandFail(output, command);
        const line = lineStep.current;
        if (line) {
            line.command = line.command ? `${line.command}${line.separator}${command}` : command;
            line.failed ||= failed;
            return;
        }
        showGraphStep({ command, before, after: takeSnapshot(gitRepository), failed });
    };
    /** A level (re)starts: forget the last step, the line still running and what opened the editor. */
    const clearGraphStep = useCallback(() => {
        lineStep.current = null;
        editorCommand.current = null;
        setGraphStep(null);
    }, []);

    /**
     * Consecutive failed commands on the current level.
     *
     * The mascot's shop copy promises encouragement "during difficult levels", but nothing in the
     * app ever measured difficulty — it only ever fired on success, which is the moment you need
     * encouragement least. A ref, not state: it must not re-render the terminal on every keystroke.
     */
    const failStreak = useRef(0);

    /**
     * Failed commands per level this session, for the star rating.
     *
     * Kept per level rather than as one counter so that wandering between levels cannot wash
     * mistakes away, and a ref for the same reason as `failStreak`. Deliberately not persisted: a
     * star rates one sitting, and a replay in a later session is a fresh attempt by design.
     */
    const levelMistakes = useRef<Map<string, number>>(new Map());

    /** Whether the running `git mergetool` was started in the playground, so its next file opens there too. */
    const mergetoolInPlayground = useRef(false);

    // Advanced mode state - initialize with false to avoid hydration mismatch
    const [isAdvancedMode, setIsAdvancedMode] = useState<boolean>(false);

    // Visual mode: play levels with command cards instead of the terminal (Oh My Git! style).
    // Starts false like advanced mode, and is read from localStorage after mount.
    const [isVisualMode, setIsVisualMode] = useState<boolean>(false);

    // Story dialog trigger state
    const [shouldShowStoryDialog, setShouldShowStoryDialog] = useState<boolean>(false);

    // Difficulty system state - initialize with default to avoid hydration mismatch
    const [currentDifficulty, setCurrentDifficulty] = useState<DifficultyLevel>("beginner");

    // Load values from localStorage after mount to avoid hydration issues
    useEffect(() => {
        const savedAdvancedMode = localStorage.getItem("gitgud-advanced-mode") === "true";
        const savedVisualMode = localStorage.getItem("gitgud-visual-mode") === "true";
        const savedDifficulty = (localStorage.getItem("gitgud-difficulty") as DifficultyLevel) || "beginner";

        setIsAdvancedMode(savedAdvancedMode);
        setIsVisualMode(savedVisualMode);
        setCurrentDifficulty(savedDifficulty);
    }, []);

    // Initialize level state on mount - ensures git is set up after page reload
    useEffect(() => {
        const progress = progressManager.getProgress();
        levelManager.setupLevel(progress.currentStage, progress.currentLevel, fileSystem, gitRepository);
        // Reset command processor's current directory to root
        commandProcessor.setCurrentDirectory("/");
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []); // Empty deps = runs once on mount

    // Toggle advanced mode
    const toggleAdvancedMode = () => {
        setIsAdvancedMode(prev => {
            const newMode = !prev;
            if (typeof window !== "undefined") localStorage.setItem("gitgud-advanced-mode", newMode.toString());
            return newMode;
        });
    };

    // Switch between typing commands and playing cards
    const setVisualMode = (visual: boolean) => {
        setIsVisualMode(visual);
        if (typeof window !== "undefined") localStorage.setItem("gitgud-visual-mode", visual.toString());
    };

    // Update difficulty level
    const handleSetCurrentDifficulty = (difficulty: DifficultyLevel) => {
        setCurrentDifficulty(difficulty);
        if (typeof window !== "undefined") {
            localStorage.setItem("gitgud-difficulty", difficulty);
        }
    };

    // Separate file editor states for different modes
    const [isLevelFileEditorOpen, setIsLevelFileEditorOpen] = useState(false);
    const [isPlaygroundFileEditorOpen, setIsPlaygroundFileEditorOpen] = useState(false);
    const [currentLevelFile, setCurrentLevelFile] = useState<EditorFile>({ name: "", content: "" });
    const [currentPlaygroundFile, setCurrentPlaygroundFile] = useState<EditorFile>({ name: "", content: "" });

    /**
     * A patch-mode session (`git add -p`, `git reset -p`, `git restore -p`) waiting for the hunk
     * picker, and whether the playground started it (the playground never checks levels).
     */
    const [patchRequest, setPatchRequest] = useState<{ session: PatchSession; playground: boolean } | null>(null);

    const GIT_SIMULATION_WARNING =
        "⚠️ Note: This is a simplified Git simulation for learning purposes. Some commands may behave differently than in real Git.";

    // Combined getter/setter for file editor state
    const isFileEditorOpen = isLevelFileEditorOpen || isPlaygroundFileEditorOpen;

    const setIsFileEditorOpen = (isOpen: boolean) => {
        if (typeof window !== "undefined" && window.location.pathname.includes("/playground")) {
            setIsPlaygroundFileEditorOpen(isOpen);
        } else {
            setIsLevelFileEditorOpen(isOpen);
        }
    };

    // Open the CommitDialog
    const openCommitDialog = () => {
        setIsCommitDialogOpen(true);
    };

    // Close the CommitDialog
    const closeCommitDialog = () => {
        setIsCommitDialogOpen(false);
    };

    // Handle commit message from dialog
    const handleCommit = (message: string) => {
        // Create a properly formatted commit command
        // Quote the message for the shell-style parser: inside double quotes, \ " $ and ` are escaped.
        const escapedMessage = message.replace(/[\\"$`]/g, char => `\\${char}`);

        // Execute the commit command
        const before = takeSnapshot(gitRepository);
        const output = commandProcessor.processCommand(`git commit -m "${escapedMessage}"`);
        setTerminalOutput(prev => [...prev, ...output]);
        recordGraphStep(`git commit -m "${escapedMessage}"`, before, output);

        // Close the dialog after committing
        closeCommitDialog();

        // Check for level completion after dialog commit (only if not in playground mode).
        // Skip the check if the commit did not actually happen (e.g. empty message, nothing staged).
        if (
            !didCommandFail(output, `git commit -m "${escapedMessage}"`) &&
            typeof window !== "undefined" &&
            !window.location.pathname.includes("/playground")
        ) {
            const [cmd, ...args] = splitCommandRespectingQuotes(`git commit -m "${escapedMessage}"`.trim());
            if (cmd && levelManager.checkLevelCompletion(currentStage, currentLevel, cmd, args, gitRepository)) {
                markLevelAsCompleted();
            }
        }
    };

    // Sync URL with current level state
    const syncURLWithCurrentLevel = useCallback(() => {
        if (typeof window !== "undefined") {
            const pathname = window.location.pathname;
            // Check if we're on a level page (matches pattern /[level])
            if (
                pathname !== "/" &&
                !pathname.includes("/playground") &&
                !pathname.includes("/faq") &&
                !pathname.includes("/installation") &&
                !pathname.includes("/impressum") &&
                !pathname.startsWith("/exam/")
            ) {
                // Validate that current stage and level are valid before updating URL
                const stage = levelManager.getStage(currentStage);
                if (!stage) {
                    console.warn(`Invalid stage: ${currentStage}`);
                    return; // Don't update URL if stage is invalid
                }

                if (currentLevel < 1) {
                    console.warn(`Invalid level: ${currentLevel}`);
                    return; // Don't update URL if level is invalid
                }

                const currentParams = new URLSearchParams(window.location.search);
                const currentStageParam = currentParams.get("stage");
                const currentLevelParam = currentParams.get("level");

                // Only update URL if the parameters have actually changed
                if (currentStageParam !== currentStage || currentLevelParam !== currentLevel.toString()) {
                    router.replace(`/${currentStage.toLowerCase()}?stage=${currentStage}&level=${currentLevel}`, {
                        scroll: false,
                    });
                }
            }
        }
    }, [currentStage, currentLevel, router, levelManager]);

    // Add a function to reset terminal for playground mode
    const resetTerminalForPlayground = () => {
        // First reset the git repository to ensure a clean state
        gitRepository.reset();

        // Completely clear the file system and rebuild it with fresh state
        fileSystem.reset();
        fileSystem.writeFile("/README.md", "# Git Learning Game\n\nWelcome to the Git learning game!");
        fileSystem.mkdir("/src");
        fileSystem.writeFile("/src/index.js", 'console.log("Hello, Git!");');

        // Reset the terminal output
        setTerminalOutput([t("terminal.welcome"), t("terminal.playgroundMode"), GIT_SIMULATION_WARNING]);
        clearGraphStep();

        // Reset the command processor's current directory
        commandProcessor.setCurrentDirectory("/");

        // Close any open file editors
        setIsPlaygroundFileEditorOpen(false);
        setPatchRequest(null);
    };

    // Add a function to reset terminal for level mode
    const resetTerminalForLevel = () => {
        // Use the LevelManager to set up the environment for this level
        levelManager.setupLevel(currentStage, currentLevel, fileSystem, gitRepository);
        clearGraphStep();

        // Reset the terminal output
        setTerminalOutput([
            t("terminal.welcome"),
            t("terminal.levelStarted").replace("{level}", currentLevel.toString()).replace("{stage}", currentStage),
            GIT_SIMULATION_WARNING,
        ]);

        // Reset the command processor's current directory
        commandProcessor.setCurrentDirectory("/");

        // Close any open editor when resetting the level
        setIsLevelFileEditorOpen(false);
        setPatchRequest(null);
    };

    // Load saved progress on mount
    useEffect(() => {
        const savedProgress = progressManager.getProgress();
        setCurrentStage(savedProgress.currentStage);
        setCurrentLevel(savedProgress.currentLevel);
        setIsLevelCompleted(progressManager.isLevelCompleted(savedProgress.currentStage, savedProgress.currentLevel));
    }, [progressManager]);

    // Process a command and update the state
    const handleCommand = (typedCommand: string, isPlaygroundMode = false) => {
        // Check if the command is empty
        if (!typedCommand.trim()) return;

        // For the anonymous level funnel (a no-op unless enabled). Counted before the early returns
        // below, so `clear`, `next` and a `git commit` that opens the message editor count too.
        if (!isPlaygroundMode) noteLevelCommand(currentStage, currentLevel);

        // "Git status" and "Clear" mean what "git status" and "clear" mean. Normalise once here, so
        // clear/next/nano, the level checks and the mascot all see the same command; the terminal
        // still echoes what the player typed.
        // A Git alias (`git config --global alias.st status`) counts as the command it stands for.
        const command = commandProcessor.expandAlias(normalizeCommandLine(typedCommand));
        // A new command ends whatever an earlier one left open in the editor.
        editorCommand.current = null;

        // Special case for clearing the terminal
        if (command.trim() === "clear") {
            setTerminalOutput([]);
            return;
        }

        // Add the command to the terminal output
        setTerminalOutput(prev => [...prev, `$ ${typedCommand}`]);

        // Special case for "next" command
        if (command.trim() === "next") {
            // Playground mode: next command is disabled
            if (isPlaygroundMode) {
                setTerminalOutput(prev => [...prev, "The 'next' command is not available in Playground mode."]);
                return;
            }

            // Normal mode: level not complete
            if (!isLevelCompleted) {
                setTerminalOutput(prev => [...prev, "You must complete the level before using 'next'."]);
                return;
            }

            // Normal mode: level is complete → proceed
            handleNextLevel();
            return;
        }

        // Special case for nano command - handle it directly
        if (command.trim().startsWith("nano ")) {
            const args = splitCommandRespectingQuotes(command.trim());
            if (args.length > 1) {
                const fileName = args[1] ?? "";

                // Add nano command output
                setTerminalOutput(prev => [...prev, `Opening ${fileName} in editor...`]);

                // Then open the file editor
                openEditorFor(command.trim(), fileName, isPlaygroundMode);

                return;
            }
        }

        // Process the command and get output
        const headBefore = gitRepository.getHeadCommitId();
        const before = takeSnapshot(gitRepository);
        const rawOutput = commandProcessor.processCommand(command);

        // A command that needs the editor (git rebase -i) asks for it with a marker line, the way
        // real Git launches $EDITOR. The marker is not shown; the file opens instead.
        const editorRequest = rawOutput.find(line => line.startsWith(OPEN_EDITOR_MARKER));
        const mergetoolRequest = rawOutput.find(line => line.startsWith(OPEN_MERGETOOL_MARKER));
        const opensPatch = rawOutput.includes(OPEN_PATCH_MARKER);
        const output = rawOutput.filter(line => !isUiMarker(line));
        setTerminalOutput(prev => [...prev, ...output]);
        if (editorRequest) {
            openEditorFor(command.trim(), editorRequest.substring(OPEN_EDITOR_MARKER.length), isPlaygroundMode);
        }

        // `git add -p` and friends ask about each hunk; the hunk picker asks instead, and the level
        // is checked once it is answered (finishPatchSession), because only then has anything changed.
        if (opensPatch) {
            const session = gitRepository.getPatchSession();
            if (session) setPatchRequest({ session, playground: isPlaygroundMode });
            return;
        }

        // `git mergetool` opens its merge tool — the conflict editor — on the first unmerged file.
        if (mergetoolRequest) {
            openMergetoolEditor(mergetoolRequest.substring(OPEN_MERGETOOL_MARKER.length), isPlaygroundMode);
            return;
        }

        // `git commit` with no message opens the message editor, the way real Git opens $EDITOR.
        //
        // CommitCommand signals "I need a message" by returning no output at all, which it does only
        // when something is staged and no -m was given. Keying off that signal rather than matching
        // the typed string means every spelling routes correctly — `git commit`, `git commit -a`,
        // `git commit --amend` — and an error or a status report never opens an editor, because those
        // return lines. Level completion is checked in handleCommit() once the message exists.
        // (A quiet commit that worked prints nothing too, but it moved HEAD.)
        if (
            parseCommand(command).command === "git commit" &&
            output.length === 0 &&
            gitRepository.getHeadCommitId() === headBefore
        ) {
            openCommitDialog();
            return;
        }

        // The step is named by what ran, so an alias reads as what it stands for, unless its
        // expansion would read as a chain (`alias.x = "add . && commit"` runs one `git add`).
        const ran = splitChainedCommands(command).length > 1 ? normalizeCommandLine(typedCommand) : command;
        recordGraphStep(ran.trim(), before, output);

        // Skip level completion checks if in playground mode
        if (isPlaygroundMode) {
            return;
        }

        // Tell the mascot what happened. A streak of failures is the only signal the app has that
        // a player is stuck, and it is the one the shop already promised the mascot would notice.
        // Counted before the failure branch below, and with the wider test: a mistyped command never
        // reaches it, but it still costs a star.
        if (isMistake(output, command)) {
            const key = starKey(currentStage, currentLevel);
            levelMistakes.current.set(key, (levelMistakes.current.get(key) ?? 0) + 1);
            noteLevelMistake(currentStage, currentLevel);
        }

        if (didCommandFail(output, command)) {
            failStreak.current += 1;
            if (failStreak.current === 3) cueMascot({ cue: "struggle3" });
            if (failStreak.current === 7) cueMascot({ cue: "struggle7" });
        } else {
            failStreak.current = 0;
            cueMascot({ cue: "command", command });
        }

        // Only a command that worked can complete a level.
        if (didCommandFail(output, command)) {
            return; // Don't mark level as completed if command failed
        }

        // Check if the command completes the level
        const [cmd, ...args] = splitCommandRespectingQuotes(command.trim());

        if (levelManager.checkLevelCompletion(currentStage, currentLevel, cmd ?? "", args, gitRepository)) {
            markLevelAsCompleted();
            return;
        }

        // Requirements about the repository's state (a file edited, a conflict resolved) can be met
        // by any command — `git checkout --theirs`, `cp`, a pull — not only by saving in the editor.
        if (levelManager.checkStateBasedRequirements(currentStage, currentLevel, gitRepository, fileSystem)) {
            markLevelAsCompleted();
        }
    };

    /**
     * Run a line the player typed. Commands chained with `&&` or `;` run one after the other, each
     * echoed, counted and checked against the level exactly as if typed on its own line. The graph
     * records the whole line as one step, from before its first command to after its last, so it
     * shows and explains everything the line did, not only its last command.
     */
    const handleCommandLine = (line: string, isPlaygroundMode = false) => {
        const run: LineStep = { before: takeSnapshot(gitRepository), command: "", failed: false, separator: "" };
        lineStep.current = run;
        let finished = false;
        try {
            let rest = line;
            for (const part of splitChainedCommands(line)) {
                // Every part is a verbatim slice of the line, so what comes before it is its separator.
                const at = rest.indexOf(part);
                run.separator = rest.slice(0, at).trim().endsWith(";") ? "; " : " && ";
                rest = rest.slice(at + part.length);
                handleCommand(part, isPlaygroundMode);
            }
            // `next` may have started another level on the way, which ended the line's step.
            finished = lineStep.current === run;
        } finally {
            lineStep.current = null;
        }
        if (finished && run.command) {
            const { command, before, failed } = run;
            showGraphStep({ command, before, after: takeSnapshot(gitRepository), failed });
        }
    };

    // Helper function to mark a level as completed
    const markLevelAsCompleted = () => {
        const stars = starsForMistakes(levelMistakes.current.get(starKey(currentStage, currentLevel)) ?? 0);

        if (isLevelCompleted) {
            // Cleared before and solved again without resetting — typically a replay after a reload.
            // Nothing is paid twice; the only thing a replay can still earn is a better star result.
            if (progressManager.recordStars(currentStage, currentLevel, stars)) {
                setTerminalOutput(prev => [...prev, `${formatStars(stars)} ${t("stars.improved")}`]);
            }
            return;
        }

        if (!isLevelCompleted) {
            setIsLevelCompleted(true);
            const coinsBefore = progressManager.getCoins();
            const multiplier = progressManager.getCoinMultiplier();
            const season = progressManager.getActiveSeasonalEvent();
            const doubleXp = progressManager.isDoubleXpActive();
            progressManager.completeLevel(currentStage, currentLevel, undefined, stars);
            // When a seasonal event is what doubled the payout, the terminal says so: what was
            // actually paid and what it would have been — measured, not recomputed, so it cannot
            // drift from what ProgressManager credited. Under Double XP the event changed nothing.
            const bonus = seasonalBonus(progressManager.getCoins() - coinsBefore, multiplier, {
                seasonal: season !== null,
                doubleXp,
            });
            const seasonLine =
                season && bonus
                    ? [
                          "🪙 " +
                              t("season.rewardLine")
                                  .replace("{event}", t(`season.${season.event.id}.name`))
                                  .replace("{coins}", String(bonus.coins))
                                  .replace("{base}", String(bonus.base)),
                      ]
                    : [];
            setTerminalOutput(prev => [
                ...prev,
                "🎉 " + t("level.levelCompleted") + " 🎉",
                ...seasonLine,
                `${formatStars(stars)} ${stars === 3 ? t("stars.perfect") : t("stars.tryAgain")}`,
                t("terminal.typeNext"),
            ]);

            // Play victory sound if purchased
            if (progressManager.getPurchasedItems().includes("victory-sound")) {
                playSound("levelComplete");
            }

            // The mascot reacts to the landing. It filters on ownership itself, so this stays a
            // plain announcement of what happened rather than a check of what the player bought.
            failStreak.current = 0;
            cueMascot({ cue: "levelComplete" });
        }
    };

    // Move to the next level
    const handleNextLevel = () => {
        if (isLevelCompleted) {
            // Inside a class, the class decides what comes next: its own order across any stage,
            // and back to the class page once its last level is cleared. Outside one (or on a level
            // the class does not hold) this is null and the course order below applies.
            const inClass = nextInClass(
                getActiveClass(),
                currentStage,
                currentLevel,
                progressManager.getProgress().completedLevels,
            );
            if (inClass?.kind === "finished") {
                setShouldShowStoryDialog(false);
                router.push(inClass.href);
                return null;
            }

            const { stageId, levelId } =
                inClass?.kind === "level"
                    ? { stageId: inClass.stageKey, levelId: inClass.level }
                    : levelManager.getNextLevel(currentStage, currentLevel, currentDifficulty);

            // Fixed: Check if stageId and levelId are defined before using them
            if (stageId && typeof levelId === "number") {
                setCurrentStage(stageId);
                setCurrentLevel(levelId);
                setIsLevelCompleted(progressManager.isLevelCompleted(stageId, levelId));
                progressManager.setCurrentLevel(stageId, levelId);

                // Set up the environment for the next level using LevelManager
                levelManager.setupLevel(stageId, levelId, fileSystem, gitRepository);
                clearGraphStep();

                setTerminalOutput([
                    t("terminal.welcome"),
                    t("terminal.levelStarted").replace("{level}", levelId.toString()).replace("{stage}", stageId),
                ]);

                // Close any open editor when switching levels
                setIsLevelFileEditorOpen(false);
                setPatchRequest(null);

                // Trigger story dialog for the new level (if not in advanced mode)
                if (!isAdvancedMode) {
                    setShouldShowStoryDialog(true);
                }

                // Sync URL with the new level state
                syncURLWithCurrentLevel();

                return { stageId, levelId };
            } else {
                // The last level of a course. If that clears the whole course and its final exam is
                // still to come, the exam is the next step: say so and go to its briefing.
                const course = getDifficultyForStage(currentStage);
                const progress = progressManager.getProgress();
                const courseProgress = course ? getDifficultyProgress(course, progress.completedLevels) : null;
                const examIsNext =
                    course !== null &&
                    courseProgress !== null &&
                    courseProgress.levelsTotal > 0 &&
                    courseProgress.levelsDone === courseProgress.levelsTotal &&
                    !progressManager.hasPassedExam(course) &&
                    !getGrandfatheredCourses()[course];

                if (examIsNext) {
                    setTerminalOutput(prev => [
                        ...prev,
                        t("terminal.difficultyCompleted"),
                        "",
                        t("exam.terminal.unlocked")
                            .replace("{count}", String(EXAM_RULES[course].tasks))
                            .replace("{minutes}", String(EXAM_RULES[course].minutes)),
                        t("exam.terminal.redirecting"),
                    ]);
                    setShouldShowStoryDialog(false);
                    setTimeout(() => {
                        if (typeof window !== "undefined") {
                            router.push(`/exam/${course}`);
                        }
                    }, 2000);
                    return null;
                }

                // Handle case where there's no next level in current difficulty - redirect to home immediately
                // Show completion message with GitHub star request
                const completionMessages = [
                    t("terminal.difficultyCompleted"),
                    "",
                    t("terminal.githubStar"),
                    t("terminal.githubLink"),
                    "",
                    t("terminal.redirectingHome"),
                ];

                setTerminalOutput(prev => [...prev, ...completionMessages]);

                // Ensure story dialog doesn't show during redirect
                setShouldShowStoryDialog(false);

                // Redirect to home page immediately without story dialog delay
                setTimeout(() => {
                    if (typeof window !== "undefined") {
                        router.push("/");
                    }
                }, 2000); // Shorter delay, just enough to read the message

                return null;
            }
        }
        return null;
    };

    // Open the FileEditor for a file
    const openFileEditor = (fileName: string, isPlayground = false) => {
        const currentDir = commandProcessor.getCurrentDirectory();
        // Normalised like every other path ("/" + "notes.md" is "/notes.md", not "//notes.md").
        const filePath = resolvePath(fileName, currentDir);
        const content = fileSystem.getFileContents(filePath) ?? "";

        // Set the current file data and open the editor
        if (isPlayground) {
            setCurrentPlaygroundFile({ name: filePath, content });
            setIsPlaygroundFileEditorOpen(true);
        } else {
            setCurrentLevelFile({ name: filePath, content });
            setIsLevelFileEditorOpen(true);
        }
    };

    /** Open the editor for a command (`nano file`, `git rebase -i`): saving that file finishes it. */
    const openEditorFor = (command: string, fileName: string, isPlayground: boolean) => {
        editorCommand.current = { command, path: resolvePath(fileName, commandProcessor.getCurrentDirectory()) };
        openFileEditor(fileName, isPlayground);
    };

    // Open the conflict editor for `git mergetool` on a repository path
    const openMergetoolEditor = (repoPath: string, isPlayground: boolean) => {
        mergetoolInPlayground.current = isPlayground;
        const filePath = gitRepository.toFsPath(repoPath);
        const file = { name: filePath, content: fileSystem.getFileContents(filePath) ?? "", mergetool: true };
        if (isPlayground) {
            setCurrentPlaygroundFile(file);
            setIsPlaygroundFileEditorOpen(true);
        } else {
            setCurrentLevelFile(file);
            setIsLevelFileEditorOpen(true);
        }
    };

    /** The file `git mergetool` is waiting on, if the editor for `fileName` is it. */
    const mergetoolPathFor = (fileName: string) => {
        const path = currentMergetoolPath(gitRepository);
        return path !== null && gitRepository.toFsPath(path) === fileName ? path : null;
    };

    // The conflict editor `git mergetool` opened was saved resolved: mergetool stages the file and
    // moves on to the next one. A second save of the same editor finds mergetool on another file
    // already and changes nothing.
    const resolveMergetoolFile = (fileName: string, content: string) => {
        const path = mergetoolPathFor(fileName);
        if (path === null) return;
        const before = takeSnapshot(gitRepository);
        fileSystem.writeFile(fileName, content);

        const lines = mergetoolResolved(gitRepository);
        const next = lines.find(line => line.startsWith(OPEN_MERGETOOL_MARKER));
        const shown = lines.filter(line => !isUiMarker(line));
        setTerminalOutput(prev => [...prev, ...shown]);
        recordGraphStep("git mergetool", before, shown);
        const playground = mergetoolInPlayground.current;
        if (next) openMergetoolEditor(next.substring(OPEN_MERGETOOL_MARKER.length), playground);
        if (playground) return;

        // mergetool ran `git add` on the file, so that is what the level sees.
        if (levelManager.checkLevelCompletion(currentStage, currentLevel, "git", ["add", path], gitRepository)) {
            markLevelAsCompleted();
            return;
        }
        if (levelManager.checkStateBasedRequirements(currentStage, currentLevel, gitRepository, fileSystem)) {
            markLevelAsCompleted();
        }
    };

    // The conflict editor `git mergetool` opened was closed without saving.
    const abortMergetool = (fileName: string) => {
        if (mergetoolPathFor(fileName) === null) return;
        const lines = mergetoolAborted(gitRepository);
        if (lines.length > 0) setTerminalOutput(prev => [...prev, ...lines]);
    };

    // The hunk picker was answered: run the session with those keystrokes and print it.
    const finishPatchSession = (answers: PatchAnswer[]) => {
        const request = patchRequest;
        setPatchRequest(null);
        if (!request || gitRepository.getPatchSession() !== request.session) return;

        const before = takeSnapshot(gitRepository);
        const { transcript, applied } = gitRepository.finishPatchSession(answers);
        setTerminalOutput(prev => [...prev, ...transcript]);
        recordGraphStep(request.session.command, before, transcript);
        if (request.playground || !applied) return;

        const command = request.session.command;
        failStreak.current = 0;
        cueMascot({ cue: "command", command });

        const [cmd, ...args] = splitCommandRespectingQuotes(command);
        if (levelManager.checkLevelCompletion(currentStage, currentLevel, cmd ?? "", args, gitRepository)) {
            markLevelAsCompleted();
            return;
        }
        if (levelManager.checkStateBasedRequirements(currentStage, currentLevel, gitRepository, fileSystem)) {
            markLevelAsCompleted();
        }
    };

    // Handle file edit (for nano command)
    const handleFileEdit = (path: string, content: string) => {
        // Use resolvePath for consistent and complete path normalization
        // This handles ./, ../, double slashes, and relative paths properly
        const currentDir = commandProcessor.getCurrentDirectory();
        const fullPath = resolvePath(path, currentDir);
        const before = takeSnapshot(gitRepository);

        // Write the file. Git notices the change itself: status is derived from file contents.
        fileSystem.writeFile(fullPath, content);

        // Only add one message to terminal output
        setTerminalOutput(prev => [...prev, t("terminal.fileSaved").replace("{path}", path)]);

        // Saving a file Git opened in the editor (the `git rebase -i` todo list) hands control back
        // to Git, which carries on exactly as it does when the real editor closes.
        const followUp = gitRepository.takeEditorFollowUp(fullPath);
        let followUpOutput: string[] = [];
        if (followUp) {
            followUpOutput = commandProcessor
                .processCommand(followUp)
                .filter(line => !line.startsWith(OPEN_EDITOR_MARKER));
            setTerminalOutput(prev => [...prev, ...followUpOutput]);
        }
        // Saving is the last half of whatever opened this file in the editor: name the step after
        // that command. A file opened from the file tree, or one other than the file a cancelled
        // `nano` or `git rebase -i` opened, was edited the way `nano` edits it.
        const opener = editorCommand.current?.path === fullPath ? editorCommand.current.command : null;
        editorCommand.current = null;
        const folder = currentDir === "/" ? "/" : `${currentDir}/`;
        const shownPath = fullPath.startsWith(folder) ? fullPath.slice(folder.length) : fullPath;
        recordGraphStep(opener ?? followUp ?? `nano ${shownPath}`, before, followUpOutput);

        // Check state-based requirements (like file modified checks)
        if (levelManager.checkStateBasedRequirements(currentStage, currentLevel, gitRepository, fileSystem)) {
            markLevelAsCompleted();
        }
    };

    // Reset the current level
    const resetCurrentLevel = () => {
        // Restarting a level you have already cleared is a replay, so it gets a fresh count. An
        // unfinished level keeps its mistakes: otherwise reset-and-retry would be a free way to
        // erase every failed command before finishing.
        if (isLevelCompleted) levelMistakes.current.delete(starKey(currentStage, currentLevel));

        // Set up level with the LevelManager
        levelManager.setupLevel(currentStage, currentLevel, fileSystem, gitRepository);
        clearGraphStep();

        setIsLevelCompleted(false);
        setTerminalOutput([
            t("terminal.levelReset"),
            t("terminal.levelStarted").replace("{level}", currentLevel.toString()).replace("{stage}", currentStage),
        ]);

        // Close any open editor when resetting the level
        setIsLevelFileEditorOpen(false);
        setPatchRequest(null);
    };

    // Reset all progress
    const resetAllProgress = () => {
        progressManager.resetProgress();
        gitRepository.reset();

        const defaultStage = "Intro";
        const defaultLevel = 1;

        // Explicitly set to first level
        setCurrentStage(defaultStage);
        setCurrentLevel(defaultLevel);
        setIsLevelCompleted(false);

        // Use LevelManager to setup the first level
        levelManager.setupLevel(defaultStage, defaultLevel, fileSystem, gitRepository);
        clearGraphStep();

        setTerminalOutput([
            t("terminal.progressReset"),
            t("terminal.levelStarted").replace("{level}", defaultLevel.toString()).replace("{stage}", defaultStage),
        ]);

        // Close any open editor when resetting all progress
        setIsLevelFileEditorOpen(false);
        setPatchRequest(null);

        // Update URL to reflect reset
        syncURLWithCurrentLevel();
    };

    // Get all editable files
    const getEditableFiles = (): EditableFile[] => {
        const files: EditableFile[] = [];
        const root = fileSystem.getFileSystem() as FileSystemItem;

        // Helper function to recursively collect files
        const collectFiles = (dir: FileSystemItem, path: string) => {
            if (!dir.children) return;

            Object.entries(dir.children).forEach(([name, item]: [string, FileSystemItem]) => {
                const fullPath = path === "/" ? `/${name}` : `${path}/${name}`;

                if (item.type === "file") {
                    // Add files that are likely to be edited (exclude hidden files)
                    if (!name.startsWith(".")) {
                        files.push({ name, path: fullPath });
                    }
                } else if (item.type === "directory" && !name.startsWith(".")) {
                    // Recursively process subdirectories (exclude hidden dirs)
                    collectFiles(item, fullPath);
                }
            });
        };

        collectFiles(root, "/");
        return files;
    };

    // Determine current file based on environment
    const getCurrentFile = () => {
        if (typeof window !== "undefined" && window.location.pathname.includes("/playground")) {
            return currentPlaygroundFile;
        }
        return currentLevelFile;
    };

    const handleLevelFromUrl = useCallback(
        (stageId: string, levelId: number) => {
            const levelChanged = stageId !== currentStage || levelId !== currentLevel;

            // If level changed, set up the environment and update state
            if (levelChanged) {
                console.log(`Loading level from URL: ${stageId}-${levelId}`);

                // First set up the environment
                levelManager.setupLevel(stageId, levelId, fileSystem, gitRepository);
                clearGraphStep();

                // Reset the command processor's current directory to "/"
                // This ensures path resolution works correctly in the new level
                commandProcessor.setCurrentDirectory("/");

                // Close any open file editor when switching levels
                setIsLevelFileEditorOpen(false);
                setPatchRequest(null);

                // Then update state in a single batch to prevent cascading renders
                setCurrentStage(stageId);
                setCurrentLevel(levelId);
                setIsLevelCompleted(progressManager.isLevelCompleted(stageId, levelId));

                // Update localStorage last
                progressManager.setCurrentLevel(stageId, levelId);
            }

            // Always update terminal output to ensure it shows the correct level
            // This fixes the issue where terminal shows previous level after navigation
            setTerminalOutput([
                t("terminal.welcome"),
                t("terminal.levelStarted").replace("{level}", levelId.toString()).replace("{stage}", stageId),
            ]);
        },
        [
            currentStage,
            currentLevel,
            fileSystem,
            gitRepository,
            levelManager,
            progressManager,
            commandProcessor,
            clearGraphStep,
            t,
        ],
    );

    // Debug functions
    const debugGiveMoney = useCallback(
        (amount: number) => {
            // A gift of exactly `amount` — the reflog's coffee and the debug panel both say how much
            // they give, so no Double XP or seasonal multiplier may change it behind their back.
            progressManager.grantCoins(amount);
            console.log(`Debug: Added ${amount} coins. Total: ${progressManager.getCoins()}`);
        },
        [progressManager],
    );

    const debugUnlockAllLevels = useCallback(() => {
        // Complete all levels in the correct order to unlock them
        const stages = [
            "Intro",
            "Files",
            "Branches",
            "Workflow",
            "TeamWork",
            "Merge",
            "Reset",
            "Stash",
            "Advanced",
            "Archaeology",
            "Mastery",
        ];

        stages.forEach(stage => {
            for (let level = 1; level <= 5; level++) {
                progressManager.completeLevel(stage, level);
            }
        });
        console.log("Debug: Completed all levels (unlocked)");
    }, [progressManager]);

    const debugLockAllLevels = useCallback(() => {
        // Reset all progress to lock all levels
        progressManager.resetProgress();
        console.log("Debug: Reset all progress (locked all levels)");
    }, [progressManager]);

    const debugCompleteCurrentLevel = useCallback(() => {
        if (currentStage && currentLevel) {
            progressManager.completeLevel(currentStage, currentLevel);
            setIsLevelCompleted(true);
            console.log(`Debug: Completed ${currentStage} level ${currentLevel}`);
        }
    }, [currentStage, currentLevel, progressManager]);

    const value = {
        fileSystem,
        gitRepository,
        commandProcessor,
        levelManager,
        progressManager,
        currentStage,
        currentLevel,
        isLevelCompleted,
        terminalOutput,
        isFileEditorOpen,
        isAdvancedMode,
        isVisualMode,
        shouldShowStoryDialog,
        currentDifficulty,
        currentFile: getCurrentFile(),

        handleCommand,
        handleCommandLine,
        handleNextLevel,
        handleFileEdit,
        resetCurrentLevel,
        resetAllProgress,
        openFileEditor,
        setIsFileEditorOpen,
        resetTerminalForPlayground,
        resetTerminalForLevel,
        toggleAdvancedMode,
        setVisualMode,
        getEditableFiles,
        syncURLWithCurrentLevel,
        handleLevelFromUrl,
        setShouldShowStoryDialog,
        setCurrentDifficulty: handleSetCurrentDifficulty,
        isCommitDialogOpen,
        graphStep,
        seenGraphStep,
        markGraphStepSeen,
        handleCommit,
        closeCommitDialog,
        openCommitDialog,
        patchSession: patchRequest?.session ?? null,
        finishPatchSession,
        resolveMergetoolFile,
        abortMergetool,

        // Debug functions
        debugGiveMoney,
        debugUnlockAllLevels,
        debugLockAllLevels,
        debugCompleteCurrentLevel,
    };

    return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
};

/**
 * Run a subtree against a different game: its own engine objects, output and handlers.
 *
 * The terminal, the file editor, the commit dialog and the commit graph all read the game from
 * context, so a page that needs a second, independent repository — the colleague simulation plays
 * in the colleague's repository, not in the player's current level — wraps them in this instead of
 * re-implementing them. Everything outside the subtree keeps using the real game.
 */
export function GameContextOverride({ value, children }: { value: GameContextProps; children: React.ReactNode }) {
    return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export const useGameContext = (): GameContextProps => {
    const context = useContext(GameContext);
    if (!context) {
        throw new Error("useGameContext must be used within a GameProvider");
    }
    return context;
};
