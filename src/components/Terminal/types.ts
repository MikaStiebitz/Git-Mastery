import type { ReactNode, RefObject } from "react";
import type { CommandProcessor } from "~/models/CommandProcessor";
import type { FileSystem } from "~/models/FileSystem";
import type { GitRepository } from "~/models/GitRepository";

export interface TerminalProps {
    className?: string;
    showHelpButton?: boolean;
    showResetButton?: boolean;
    isPlaygroundMode?: boolean;
    onResetClick?: () => void;
    /**
     * The session shown in the title bar, when it is neither a level nor the playground. The status
     * bar then shows paths under it too (`~/lumo-web/src`), the way a shell prompt would.
     */
    sessionPath?: string;
    /**
     * Where the ↑/↓ counts in the status bar come from. "server" (levels) compares with what the
     * remote has right now; "tracking" compares with `origin/<branch>` as last fetched, like
     * `git status` does — so a teammate's push stays invisible until you fetch.
     */
    syncCounts?: "server" | "tracking";
    /** Focus the input when the terminal mounts (default on desktop-sized screens). */
    autoFocus?: boolean;
    /** Tooltip and label of the reset button in the title bar. */
    resetLabel?: string;
    /**
     * Run the terminal against an engine of its own instead of the game's.
     *
     * Without it the terminal drives GameContext: every command is graded against the current level.
     * The final exam gives each task its own repository, so it passes the engine and the output here;
     * nothing typed then reaches the game's level, progress or mascot.
     */
    session?: TerminalSession;
}

/** An engine the terminal can run against, in place of GameContext's. */
export interface TerminalSession {
    output: string[];
    run: (command: string) => void;
    openFileEditor: (fileName: string) => void;
    commandProcessor: CommandProcessor;
    fileSystem: FileSystem;
    gitRepository: GitRepository;
    /** Shown in the title bar, the way a shell shows its working directory. */
    path: string;
    /** Set once the session's task is solved: shown under the output, where a level says it is done. */
    solvedLabel?: string;
}

/** The runtime colours of the active (possibly purchased) terminal theme. */
export interface TerminalThemeColors {
    background: string;
    text: string;
    accent: string;
    border: string;
    prompt: string;
    success: string;
    error: string;
    warning: string;
}

export interface TerminalHeaderProps {
    path: string;
    theme: TerminalThemeColors;
    showHelpButton: boolean;
    showResetButton: boolean;
    handleShowHelp: () => void;
    handleReset: () => void;
    handleShowThemes?: () => void;
    /** Overrides the reset button's label ("Reset level"). */
    resetLabel?: string;
    t: (key: string) => string;
}

export interface TerminalStatusBarProps {
    path: string;
    /** Fill and ink of the branch pill, resolved against the Git legend or the active theme. */
    branchFill: string;
    branchInk: string;
    isGitInitialized: boolean;
    branch: string;
    stagedCount: number;
    modifiedCount: number;
    untrackedCount: number;
    unpushedCommitsCount: number;
    unpulledCommitsCount: number;
    theme: TerminalThemeColors;
    t: (key: string) => string;
}

export interface TerminalOutputProps {
    terminalOutput: string[];
    isLevelCompleted: boolean;
    /** Replaces the level's "completed" line, for a session with its own wording. */
    completedLabel?: string;
    isPlaygroundMode: boolean;
    scrollAreaRef: RefObject<HTMLDivElement | null>;
    outputContainerRef: RefObject<HTMLDivElement | null>;
    renderTerminalOutput: (line: string) => ReactNode;
    t: (key: string) => string;
}

export interface TerminalInputProps {
    input: string;
    inputRef: RefObject<HTMLInputElement | null>;
    handleFormSubmit: (e: React.FormEvent) => void;
    handleInputChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
    handleKeyDown: (e: React.KeyboardEvent) => void;
    commandSuggestion: string;
    showCommandSuggestion: boolean;
    showAutocomplete: boolean;
    fileAutocomplete: CompletionItem[];
    activeCompletion: number;
    setActiveCompletion: (index: number) => void;
    completionPrefix: string;
    selectAutocompleteOption: (file: string) => void;
    theme: TerminalThemeColors;
    t: (key: string) => string;
}

export interface HistoryState {
    commands: string[];
    index: number;
}

/** What a completion candidate is, so the menu can show it as what it is. */
export type CompletionKind = "file" | "directory" | "branch";

export interface CompletionItem {
    value: string;
    kind: CompletionKind;
}

export interface AutocompleteState {
    fileMatches: CompletionItem[];
    showMenu: boolean;
    commandSuggestion: string;
    showCommandSuggestion: boolean;
    /**
     * The longest prefix every candidate shares, when it is longer than what has been typed.
     *
     * This is what a real shell inserts on the first Tab before it shows you anything: with
     * `src/a` and `src/b` present, Tab gets you to `src/` and only then offers the choice. Without
     * it the first Tab dumps the whole directory, which is the behaviour being complained about.
     */
    commonPrefix?: string;
    /** What was typed so far for the argument being completed — used to highlight the match. */
    typedPrefix: string;
}
