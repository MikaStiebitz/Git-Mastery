import type React from "react";
import { useState, useRef, useEffect, useMemo, useCallback } from "react";
import { cn } from "~/lib/utils";
import { useGameContext } from "~/contexts/GameContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { useTerminalTheme } from "~/contexts/TerminalThemeContext";
import { TerminalHeader } from "./models/Header";
import { TerminalOutput } from "./models/Output";
import { TerminalInput } from "./models/Input";
import { TerminalStatusBar } from "./models/StatusBar";
import { TerminalThemeSwitcher } from "../TerminalThemeSwitcher";
import { CommandService } from "./services/Command";
import { HistoryService } from "./services/History";
import { AutocompleteService } from "./services/Autocomplete";
import { OutputFormatterService } from "./services/OutputFormatter";
import type { TerminalProps, CompletionItem } from "./types";
import { branchRole, type BranchRole } from "~/lib/graph/legend";

/** The default theme's branch pill per legend role: ink on grape, void on the light accents. */
const BRANCH_PILL: Record<BranchRole, { fill: string; ink: string }> = {
    main: { fill: "var(--color-gm-grape)", ink: "var(--color-gm-ink)" },
    feature: { fill: "var(--color-gm-cyan)", ink: "var(--color-gm-void)" },
    fix: { fill: "var(--color-gm-coral)", ink: "var(--color-gm-void)" },
};
import { normalizeCommandLine, splitChainedCommands } from "../../commands/base/CommandParser";

/** A directory completes with its trailing slash, so the next Tab can descend into it. */
function completionText(item: CompletionItem): string {
    return item.kind === "directory" ? `${item.value}/` : item.value;
}

/** Offered when someone types `git clone`, so nobody has to go and find a repository address. */
const SAMPLE_CLONE_URL = "https://github.com/octocat/Hello-World.git";

export function Terminal({
    className,
    showHelpButton = true,
    showResetButton = true,
    isPlaygroundMode = false,
    onResetClick,
    sessionPath: sessionPathOverride,
    syncCounts = "server",
    autoFocus = true,
    resetLabel,
    session,
}: TerminalProps) {
    const game = useGameContext();
    const { resetCurrentLevel, currentStage, currentLevel } = game;

    // A session brings its own engine; otherwise the terminal plays the game's current level.
    const terminalOutput = session?.output ?? game.terminalOutput;
    const commandProcessor = session?.commandProcessor ?? game.commandProcessor;
    const fileSystem = session?.fileSystem ?? game.fileSystem;
    const gitRepository = session?.gitRepository ?? game.gitRepository;
    const isLevelCompleted = session ? Boolean(session.solvedLabel) : game.isLevelCompleted;
    const sessionRun = session?.run;
    const sessionOpenEditor = session?.openFileEditor;
    const gameHandleCommand = game.handleCommand;
    const gameHandleCommandLine = game.handleCommandLine;
    const handleCommand = useMemo(
        () => (sessionRun ? (command: string) => sessionRun(command) : gameHandleCommand),
        [sessionRun, gameHandleCommand],
    );
    // A typed line. The game runs it as one step the graph explains; a session runs each command of
    // `a && b` on its own and opens the editor after a `nano <file>`.
    const handleCommandLine = useMemo(() => {
        if (!sessionRun) return gameHandleCommandLine;
        return (line: string) => {
            for (const typed of splitChainedCommands(line)) {
                sessionRun(typed);
                const args = normalizeCommandLine(typed).split(/\s+/);
                if (args[0] === "nano" && args[1] && sessionOpenEditor) sessionOpenEditor(args[1]);
            }
        };
    }, [sessionRun, sessionOpenEditor, gameHandleCommandLine]);

    const { t } = useLanguage();

    // Initialize OOP service classes - use useMemo to maintain instances across renders
    const commandService = useMemo(
        () => new CommandService(handleCommandLine, isPlaygroundMode),
        [handleCommandLine, isPlaygroundMode],
    );

    const historyService = useMemo(() => new HistoryService(), []);

    const autocompleteService = useMemo(
        () => new AutocompleteService(commandProcessor, fileSystem, gitRepository),
        [commandProcessor, fileSystem, gitRepository],
    );

    const outputFormatter = useMemo(() => new OutputFormatterService(terminalOutput), [terminalOutput]);
    const { currentTheme } = useTerminalTheme();

    // Terminal state
    const [input, setInput] = useState("");
    const [fileAutocomplete, setFileAutocomplete] = useState<CompletionItem[]>([]);
    /** Which candidate the menu has highlighted; -1 while the menu is closed. */
    const [activeCompletion, setActiveCompletion] = useState(-1);
    /** What had been typed when the menu opened, so the menu can show what matched. */
    const [completionPrefix, setCompletionPrefix] = useState("");
    const [showAutocomplete, setShowAutocomplete] = useState(false);
    const [commandSuggestion, setCommandSuggestion] = useState<string>("");
    const [showCommandSuggestion, setShowCommandSuggestion] = useState<boolean>(false);
    const [showThemeDialog, setShowThemeDialog] = useState(false);

    // References for DOM manipulation
    const scrollAreaRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const outputContainerRef = useRef<HTMLDivElement>(null);
    /** Whether the sample clone address has already been offered for the line being typed. */
    const cloneAutofilled = useRef(false);

    // Auto-scroll to bottom when terminal output changes
    useEffect(() => {
        if (scrollAreaRef.current) {
            // For Radix UI ScrollArea, we need to find the viewport element
            const viewport = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]");

            if (viewport) {
                // Use requestAnimationFrame to ensure this happens after all DOM updates
                requestAnimationFrame(() => {
                    viewport.scrollTop = viewport.scrollHeight;
                });
            }
        }
    }, [terminalOutput]);

    // Also auto-scroll when form is submitted (command entered)
    const scrollToBottom = useCallback(() => {
        if (scrollAreaRef.current) {
            const viewport = scrollAreaRef.current.querySelector("[data-radix-scroll-area-viewport]");
            if (viewport) {
                // Use a small delay to ensure the new content is rendered
                setTimeout(() => {
                    viewport.scrollTop = viewport.scrollHeight;
                }, 10);
            }
        }
    }, []);

    // Focus input field on mount (not on mobile devices, and not when the page asks otherwise)
    useEffect(() => {
        if (autoFocus && inputRef.current && !isMobileDevice()) {
            inputRef.current.focus();
        }
        // Only on mount: focusing again later would steal focus from wherever the player went.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    // Check if device is likely mobile
    const isMobileDevice = () => {
        if (typeof window !== "undefined") {
            return (
                /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent) ||
                window.innerWidth <= 768
            );
        }
        return false;
    };

    // Handle form submission (user presses Enter)
    const handleFormSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!input.trim()) return;

        // Close the autocomplete menu
        setShowAutocomplete(false);
        setShowCommandSuggestion(false);

        // Execute command via service
        commandService.executeCommand(input);

        // Add to command history
        historyService.addToHistory(input);

        // Clear input
        setInput("");

        // Trigger auto-scroll
        scrollToBottom();
    };

    // Handle input changes and update command suggestions
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const newValue = e.target.value;

        // `git clone ` fills in a real repository address and selects it.
        //
        // Every other command in this game operates on things already on screen; clone is the one
        // that needs a value from outside it, and "go and find a repository URL" is a detour out of
        // the lesson. The text is selected rather than merely inserted, so typing replaces it and
        // anyone who wants their own address is not trapped by the help.
        if (newValue === "git clone " && !cloneAutofilled.current) {
            cloneAutofilled.current = true;
            const filled = `git clone ${SAMPLE_CLONE_URL}`;
            setInput(filled);
            setShowCommandSuggestion(false);
            setShowAutocomplete(false);
            requestAnimationFrame(() => {
                inputRef.current?.setSelectionRange("git clone ".length, filled.length);
            });
            return;
        }

        // Deleting the address back down to "git clone " is a clear "no thanks", so it is not
        // offered again until the line has moved on to something else.
        if (!newValue.startsWith("git clone")) {
            cloneAutofilled.current = false;
        }

        setInput(newValue);

        // Get command suggestion if applicable
        const suggestion = autocompleteService.getCommandSuggestion(newValue);
        setCommandSuggestion(suggestion ?? "");
        setShowCommandSuggestion(!!suggestion);

        // Hide file autocomplete when typing
        setShowAutocomplete(false);
        setActiveCompletion(-1);
    };

    /**
     * Tab opens the list on the first press and never edits the line.
     *
     * A shell would first extend to the prefix every candidate shares and only then show you the
     * options, but that means the first Tab silently rewrites what you typed — and when the shared
     * prefix is shorter than the text already there, the line visibly jumps backwards. Here Tab is
     * purely "show me what fits"; the text changes only when a choice is actually made, either by
     * picking one from the list or because there was only ever one match.
     */
    const handleTabAutocomplete = (reverse = false) => {
        // The menu is already open: Tab cycles instead of recomputing.
        if (showAutocomplete && fileAutocomplete.length > 0) {
            setActiveCompletion(current => {
                const count = fileAutocomplete.length;
                const next = reverse ? current - 1 : current + 1;
                return ((next % count) + count) % count;
            });
            return;
        }

        const result = autocompleteService.processTabAutocomplete(input);

        if (result.fileMatches.length === 1) {
            const only = result.fileMatches[0]!;
            setInput(autocompleteService.generateCompletedCommand(input, completionText(only)));
            setShowAutocomplete(false);
            setActiveCompletion(-1);
        } else if (result.fileMatches.length > 1) {
            setFileAutocomplete(result.fileMatches);
            // Highlight against what was actually typed, not against the shared prefix: the line is
            // left exactly as it is, so the dimmed part has to match what is really on screen.
            setCompletionPrefix(result.typedPrefix);
            setActiveCompletion(0);
            setShowAutocomplete(true);
        }

        // Update command suggestions
        setCommandSuggestion(result.commandSuggestion);
        setShowCommandSuggestion(result.showCommandSuggestion);
    };

    // Select a suggestion from the autocomplete menu
    const selectAutocompleteOption = (file: string) => {
        setInput(autocompleteService.generateCompletedCommand(input, file));
        setShowAutocomplete(false);
        setActiveCompletion(-1);
        if (inputRef.current) {
            inputRef.current.focus();
        }
    };

    // Handle keyboard shortcuts and navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        const menuOpen = showAutocomplete && fileAutocomplete.length > 0;

        // While the completion menu is open it owns the arrows and Enter. Closed, they belong to
        // the command history and to submitting — which is why the menu was unusable by keyboard
        // before: the arrows were always history and Enter always ran the half-typed line.
        if (menuOpen && (e.key === "ArrowDown" || e.key === "ArrowUp")) {
            e.preventDefault();
            const count = fileAutocomplete.length;
            const step = e.key === "ArrowDown" ? 1 : -1;
            setActiveCompletion(current => (((current + step) % count) + count) % count);
            return;
        }

        if (menuOpen && e.key === "Enter") {
            e.preventDefault();
            const chosen = fileAutocomplete[activeCompletion] ?? fileAutocomplete[0];
            if (chosen) selectAutocompleteOption(completionText(chosen));
            return;
        }

        // Handle command history navigation with up/down arrows
        if (e.key === "ArrowUp") {
            e.preventDefault();
            const historyState = historyService.navigateUp();
            if (historyState.index >= 0 && historyState.commands[historyState.index]) {
                setInput(historyState.commands[historyState.index] ?? "");
            }
        } else if (e.key === "ArrowDown") {
            e.preventDefault();
            const historyState = historyService.navigateDown();
            if (historyState.index >= 0 && historyState.commands[historyState.index]) {
                setInput(historyState.commands[historyState.index] ?? "");
            } else {
                setInput("");
            }
        } else if (e.key === "Tab") {
            // With nothing typed and no list open, Tab has nothing to complete: let it move focus
            // on, so a keyboard user can always leave the terminal (Shift+Tab goes back).
            if (!menuOpen && input.trim() === "") return;
            e.preventDefault();

            // If we have a command suggestion, use it
            if (!menuOpen && showCommandSuggestion && commandSuggestion) {
                setInput(commandSuggestion);
                setShowCommandSuggestion(false);
                return;
            }

            // Otherwise, try file autocomplete. Shift+Tab walks the list backwards.
            handleTabAutocomplete(e.shiftKey);
        } else if (e.key === "Escape") {
            // Escape key closes all popups
            setShowAutocomplete(false);
            setShowCommandSuggestion(false);
            setActiveCompletion(-1);
        }
    };

    // Handle help button click
    const handleShowHelp = () => {
        handleCommand("help", isPlaygroundMode);
    };

    // Handle theme button click
    const handleShowThemes = () => {
        setShowThemeDialog(true);
    };

    // Handle reset button click with confirmation
    const handleReset = () => {
        if (onResetClick) {
            onResetClick();
        } else {
            if (window.confirm(t("level.resetConfirm"))) {
                resetCurrentLevel();
            }
        }
    };

    // Everything the status bar needs: where we are, which branch, what is pending.
    const gitStatus = useMemo(() => {
        const currentDir = commandProcessor.getCurrentDirectory();
        const isInRepository = gitRepository.isInitialized() && gitRepository.isInRepository(currentDir);
        // A file can be staged and modified at once ("MM"); it counts in both.
        const entries = isInRepository ? gitRepository.statusEntries() : [];

        // `git status`'s view: ahead/behind the remote-tracking branch as last fetched.
        const branchName = isInRepository && !gitRepository.isDetached() ? gitRepository.getCurrentBranch() : null;
        const tracking = syncCounts === "tracking" && branchName ? gitRepository.aheadBehind(branchName) : null;

        return {
            path: sessionPathOverride
                ? currentDir === "/"
                    ? sessionPathOverride
                    : `${sessionPathOverride}${currentDir}`
                : currentDir === "/"
                  ? "~/"
                  : `~${currentDir}`,
            isGitInitialized: isInRepository,
            branch: isInRepository ? gitRepository.getCurrentBranch() : "",
            stagedCount: entries.filter(e => e.index !== " " && e.index !== "U").length,
            modifiedCount: entries.filter(e => e.worktree === "M" || e.worktree === "D" || e.index === "U").length,
            untrackedCount: entries.filter(e => e.worktree === "?").length,
            unpushedCommitsCount: !isInRepository
                ? 0
                : syncCounts === "tracking"
                  ? (tracking?.ahead ?? 0)
                  : gitRepository.getUnpushedCommitCount(),
            unpulledCommitsCount: !isInRepository
                ? 0
                : syncCounts === "tracking"
                  ? (tracking?.behind ?? 0)
                  : gitRepository.getUnpulledCommitCount(),
        };
        // terminalOutput is the signal that a command ran and the repository may have moved on.
    }, [commandProcessor, gitRepository, terminalOutput, syncCounts, sessionPathOverride]);

    // The branch pill keeps the Git legend on the default theme (grape is `main`, coral a fix,
    // cyan any other line of history), by the same `branchRole` the graph and its text twin use,
    // and hands the choice to a purchased theme, which owns its own palette. Every pairing is
    // checked for contrast, not assumed.
    const branchPill = useMemo(() => {
        if (currentTheme.id !== "default") {
            return { fill: currentTheme.colors.accent, ink: currentTheme.colors.background };
        }
        return BRANCH_PILL[branchRole(gitStatus.branch)];
    }, [gitStatus.branch, currentTheme]);

    // The title bar shows the session you are in, the way a real shell shows its cwd.
    const sessionPath =
        sessionPathOverride ??
        session?.path ??
        (isPlaygroundMode ? "~/playground" : `~/${currentStage.toLowerCase()}/level-${currentLevel}`);

    return (
        <>
            <div
                className={cn(
                    "gm-panel gm-term-frame flex w-full min-w-0 flex-col overflow-hidden shadow-[0_6px_0_var(--color-gm-line)]",
                    className,
                    // A purchased theme's material: bezel, glow, and the travelling highlight on
                    // gold. It comes last among the theme classes so its box-shadow beats the
                    // panel's flat drop edge above.
                    currentTheme.frameClass,
                    // Last, so a legacy `rounded-md` from a call site can't undo the panel shape.
                    "rounded-[1.4rem]",
                )}
                style={
                    {
                        // The purchasable themes stay in charge of the terminal body: the panel
                        // utility only supplies the shape, these three win over it.
                        backgroundColor: currentTheme.colors.background,
                        borderColor: currentTheme.colors.border,
                        color: currentTheme.colors.text,
                        // Output lines are coloured by role, not by token, so a bought theme
                        // actually repaints what the terminal prints — not just its frame.
                        "--term-bg": currentTheme.colors.background,
                        "--term-text": currentTheme.colors.text,
                        "--term-accent": currentTheme.colors.accent,
                        "--term-prompt": currentTheme.colors.prompt,
                        "--term-success": currentTheme.colors.success,
                        "--term-error": currentTheme.colors.error,
                        "--term-warning": currentTheme.colors.warning,
                    } as React.CSSProperties
                }>
                {/* The material layer. Out of flow and paint-contained, so the bezel and its
                    travelling highlight can never repaint the output above them. Only themes that
                    define a material render it. */}
                {currentTheme.frameClass && (
                    <span className="gm-term-fx" aria-hidden="true">
                        <span className="gm-term-fx__ring">
                            <span className="gm-term-fx__sweep" />
                        </span>
                    </span>
                )}

                <TerminalHeader
                    path={sessionPath}
                    theme={currentTheme.colors}
                    showHelpButton={showHelpButton}
                    showResetButton={showResetButton && !isPlaygroundMode}
                    handleShowHelp={handleShowHelp}
                    handleReset={handleReset}
                    handleShowThemes={handleShowThemes}
                    resetLabel={resetLabel}
                    t={t}
                />

                <TerminalOutput
                    terminalOutput={terminalOutput}
                    isLevelCompleted={isLevelCompleted}
                    completedLabel={session?.solvedLabel}
                    isPlaygroundMode={isPlaygroundMode}
                    scrollAreaRef={scrollAreaRef}
                    outputContainerRef={outputContainerRef}
                    renderTerminalOutput={line => outputFormatter.renderTerminalOutput(line)}
                    t={t}
                />

                <TerminalStatusBar
                    {...gitStatus}
                    branchFill={branchPill.fill}
                    branchInk={branchPill.ink}
                    theme={currentTheme.colors}
                    t={t}
                />

                <TerminalInput
                    input={input}
                    inputRef={inputRef}
                    handleFormSubmit={handleFormSubmit}
                    handleInputChange={handleInputChange}
                    handleKeyDown={handleKeyDown}
                    commandSuggestion={commandSuggestion}
                    showCommandSuggestion={showCommandSuggestion}
                    showAutocomplete={showAutocomplete}
                    fileAutocomplete={fileAutocomplete}
                    activeCompletion={activeCompletion}
                    setActiveCompletion={setActiveCompletion}
                    completionPrefix={completionPrefix}
                    selectAutocompleteOption={selectAutocompleteOption}
                    theme={currentTheme.colors}
                    t={t}
                />
            </div>

            <TerminalThemeSwitcher isOpen={showThemeDialog} onClose={() => setShowThemeDialog(false)} />
        </>
    );
}
