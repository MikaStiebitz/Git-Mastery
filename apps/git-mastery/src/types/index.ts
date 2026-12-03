import type { CommandProcessor } from "~/models/CommandProcessor";
import type { FileSystem } from "~/models/FileSystem";
import type { LevelManager } from "~/models/LevelManager";
import type { ProgressManager } from "~/models/ProgressManager";
import type { GitRepository, PatchSession } from "~/models/GitRepository";
import type { PatchAnswer } from "~/models/git/patch";
import type { GraphStep } from "~/lib/graph/types";

// Difficulty levels
export type DifficultyLevel = "beginner" | "advanced" | "pro";

// Difficulty configuration
export interface DifficultyConfig {
    id: DifficultyLevel;
    name: string;
    description: string;
    icon: string;
    color: string;
    stages: string[];
    maxPoints: number;
}

export interface FileSystemItem {
    type: "file" | "directory";
    name: string;
    content?: string;
    children?: Record<string, FileSystemItem>;
    lastModified?: Date;
}

// Stash related types
export type GitStashEntry = {
    message: string;
    timestamp: Date;
    changes: Record<string, string>;
};

// Remote repository types
export type RemoteRepository = {
    name: string;
    url: string;
};

export type FileStructure = {
    path: string;
    content: string;
};

// File change definition
export type FileChange = {
    path: string;
    content?: string;
    status: "modified" | "untracked" | "deleted" | "staged" | "committed";
};

// Merge conflict definition
export type MergeConflict = {
    file: string;
    content: string; // Conflicted content with <<<<<<< HEAD, =======, etc. markers
    branch1?: string;
    branch2?: string;
};

// Git repository state
export type GitState = {
    initialized: boolean;
    currentBranch?: string;
    branches?: string[];
    commits?: GitCommit[];
    remoteCommits?: {
        branch: string;
        commits: {
            id: string;
            message: string;
            files: Record<string, string>; // file path -> content
        }[];
    }[];
    fileChanges?: FileChange[];
    /**
     * Stash entries the level starts with, oldest first: each one's changes are made and then put
     * away with `git stash push [-m <message>]`, so `git stash list` has something to show.
     */
    stashes?: { message?: string; changes: FileChange[] }[];
    mergeConflicts?: MergeConflict[];
    /**
     * Which operation the conflicts above leave unfinished. "merge" (the default) stops in a
     * conflicted `git merge` of branch2 into branch1; "rebase" stops in a conflicted `git rebase` of
     * branch2 onto branch1.
     */
    inProgress?: "merge" | "rebase";
    /**
     * Throw the last N commits away with `git reset --hard HEAD~N` after setting up history, so they
     * survive only in the reflog — the starting point of a recovery level.
     */
    lostCommits?: number;
    /**
     * Remotes this level starts with, as name -> URL.
     *
     * Omit it to get the default "origin", which is what levels about pushing and pulling want. Set
     * it to `{}` for a level whose task is to add a remote, so the command the level asks for is not
     * pre-empted by a remote that already exists.
     */
    remotes?: Record<string, string>;
};

// Initial state for a level
export type LevelInitialState = {
    files?: FileStructure[];
    git?: GitState;
};

// Level types
export type LevelType = {
    id: number;
    name: string;
    description: string;
    objectives: string[];
    hints: string[];
    requirements: LevelRequirement[];
    requirementLogic?: "any" | "all";
    completedRequirements?: string[];
    completedObjectives?: number[]; // Track which objectives are completed (by objectiveId)
    story?: StoryContext;
    resetGitRepo?: boolean;
    initialState?: LevelInitialState;
};

// The rest of the types remain mostly the same
export type LevelRequirement = {
    id: string; // Required - unique identifier for tracking completion
    objectiveId?: number; // Group requirements by objective - all requirements with same objectiveId must complete to check off objective
    command: string;
    alternativeCommands?: string[]; // Alternative commands that also fulfill this requirement
    requiresArgs?: string[];
    description: string;
    successMessage?: string;
    completed?: boolean; // Track if requirement is fulfilled
    // State-based checks (alternative to command-based)
    checkFileChanged?: string; // Check if this file has been modified (path like "/team.md")
    checkFileExists?: string; // Check if this file exists
    checkBranchExists?: string; // Check if this branch exists
    // Repository-state guards (evaluated as an AND-condition after the command/args match).
    // They verify the actual result of a command instead of trusting the typed string.
    checkTagExists?: string; // A specific tag name, or "*" for "any tag exists"
    checkMergeExists?: boolean; // True if a merge commit exists in the current branch's history
    checkCommitCountAtLeast?: number; // Current branch must have at least N commits
    checkCommitMessageContains?: string; // Some commit on the current branch contains this substring

    // Result guards. Unlike the guards above, these are evaluated ONLY after a command matched, and
    // they verify what that command actually did to the repository. They exist because matching the
    // typed command alone cannot tell a working command from one that did nothing: `git branch -c x`
    // and `git switch -c x` both "look like" creating a branch, but only one of them moves you onto
    // it. A requirement with no result guard behaves exactly as before.
    checkRemoteExists?: string; // A specific remote name, or "*" for "any remote exists"
    checkCurrentBranch?: string; // HEAD must be on this branch
    checkCurrentBranchNot?: string; // HEAD must have moved off this branch
    checkAllFilesStaged?: boolean; // Nothing in the working tree may be left unstaged
    checkDiffHasContent?: boolean; // The diff this command would show is non-empty
    checkConfigSet?: string; // `git config` has a non-empty value for this key ("user.name")
    checkFileNotContains?: { path: string; text: string }; // This working-tree file must not contain the text

    // State-based check: every one of these paths is ignored by .gitignore (completes on its own,
    // like checkFileChanged, as soon as the player has written the patterns).
    checkPathsIgnored?: string[];
};

export type StoryContext = {
    title: string;
    narrative: string;
    realWorldContext: string;
    taskIntroduction: string;
};

export type StageType = {
    id: string;
    name: string;
    description: string;
    icon: string;
    levels: Record<number, LevelType>;
};

// Base CommandType with shared properties
export type CommandType = {
    name: string;
    description: string;
    usage: string;
    example?: string;
    explanation?: string;
};

// GitCommand extends CommandType with additional properties
export type GitCommand = CommandType & {
    requiresInitializedRepo?: boolean;
};

// FileStatus enum for better type safety
export type FileStatus = "untracked" | "modified" | "staged" | "committed" | "deleted" | "staged+modified";

// GitStatus type
export type GitStatus = Record<string, FileStatus>;

// FileSystemItem with improved optional handling
export interface FileSystemItem {
    type: "file" | "directory";
    name: string;
    content?: string;
    children?: Record<string, FileSystemItem>;
    lastModified?: Date;
}

// FileEditorState to consolidate file editor related state
export type FileEditorState = {
    isOpen: boolean;
    fileName: string;
    content: string;
    mode: "level" | "playground";
};

// UserProgress with better typing
export type UserProgress = {
    completedLevels: Record<string, number[]>;
    currentStage: string;
    currentLevel: number;
    score: number; // Progress points (doesn't decrease when spending)
    coins: number; // Currency for shop (can be spent)
    lastSavedAt: string;
    purchasedItems: string[];
    completedMinigames: string[];
    minigameScores: Record<string, number>;
    doubleXpUntil?: string | null; // ISO string date when double XP expires
    gitGudActivated?: boolean; // Easter egg - has the player discovered "git gud"?
    /** Two- and three-star results by "stage/level" (lowercase stage). One star is implied by completion. */
    levelStars?: Record<string, number>;
    /** Final exam results per course. See ProgressManager.recordExamResult. */
    examResults?: Partial<Record<DifficultyLevel, ExamRecord>>;
};

/** What the game remembers about a course's final exam. */
export type ExamRecord = {
    /** Passed at least once. Never goes back to false. */
    passed: boolean;
    /** ISO date of the first pass, or null. */
    passedAt: string | null;
    /** Most tasks ever solved in one attempt, and out of how many. */
    bestSolved: number;
    total: number;
    /** Fastest passing attempt, in ms, or null if never passed. */
    bestPassDurationMs: number | null;
    attempts: number;
    /** The most recent attempt, so a retake can draw a different set of tasks. */
    lastTaskIds: string[];
    lastSolved: number;
    lastPassed: boolean;
};

// Git commit definition with better types
export type GitCommit = {
    message: string;
    files: string[];
    branch?: string; // Optional branch to switch to before committing
    author?: string; // Optional author, "Name" or "Name <email>"; defaults to a rotating team
    /** Content of (some of) the files as of this commit; others keep their current content. */
    contents?: Record<string, string>;
};

// Consolidated types for GameContext
export interface GameContextProps {
    // Models
    fileSystem: FileSystem;
    gitRepository: GitRepository;
    commandProcessor: CommandProcessor;
    levelManager: LevelManager;
    progressManager: ProgressManager;

    // State variables
    currentStage: string;
    currentLevel: number;
    isLevelCompleted: boolean;
    terminalOutput: string[];
    isFileEditorOpen: boolean;
    isAdvancedMode: boolean;
    /** Levels are played with command cards on a visual board instead of the terminal. */
    isVisualMode: boolean;
    shouldShowStoryDialog: boolean;
    currentDifficulty: DifficultyLevel;
    /** The file in the editor. `mergetool`: opened by `git mergetool`, which stages it on save. */
    currentFile: { name: string; content: string; mergetool?: boolean };
    isCommitDialogOpen: boolean;
    /**
     * The last command the player ran, with the repository before and after it. The commit graph
     * animates and explains it ("Was ist passiert?"). A typed line (`a && b`) is one step. A
     * command that leaves the repository as it was does not replace a change the graph has not
     * shown yet. Null after a level (re)starts.
     */
    graphStep: GraphStep | null;
    /** The id of the newest step the graph has shown the player. */
    seenGraphStep: number;
    /** A `git add -p` / `git reset -p` / `git restore -p` session waiting for the hunk picker. */
    patchSession: PatchSession | null;

    // Functions
    handleCommand: (command: string, isPlaygroundMode?: boolean) => void;
    /** Run a typed line: each command of `a && b` / `a; b` on its own, recorded as one graph step. */
    handleCommandLine: (line: string, isPlaygroundMode?: boolean) => void;
    /** The graph has shown the player the step with this id. */
    markGraphStepSeen: (id: number) => void;
    handleNextLevel: () => { stageId?: string; levelId: number } | null;
    handleFileEdit: (path: string, content: string) => void;
    resetCurrentLevel: () => void;
    resetAllProgress: () => void;
    resetTerminalForPlayground: () => void;
    resetTerminalForLevel: () => void;
    openFileEditor: (fileName: string, isPlayground?: boolean) => void;
    openCommitDialog: () => void;
    setIsFileEditorOpen: (isOpen: boolean) => void;
    toggleAdvancedMode: () => void;
    setVisualMode: (visual: boolean) => void;
    getEditableFiles: () => Array<{ name: string; path: string }>;
    syncURLWithCurrentLevel: () => void;
    handleLevelFromUrl: (stageId: string, levelId: number) => void;
    setShouldShowStoryDialog: (show: boolean) => void;
    setCurrentDifficulty: (difficulty: DifficultyLevel) => void;
    handleCommit: (message: string) => void;
    closeCommitDialog: () => void;
    /** Answer the hunk picker with the keys a terminal session would have typed. */
    finishPatchSession: (answers: PatchAnswer[]) => void;
    /**
     * The conflict editor `git mergetool` opened on `fileName` was saved with every conflict
     * resolved. Ignored unless that file is the one mergetool is waiting for.
     */
    resolveMergetoolFile: (fileName: string, content: string) => void;
    /** The conflict editor `git mergetool` opened on `fileName` was closed without saving. */
    abortMergetool: (fileName: string) => void;

    // Debug functions
    debugGiveMoney: (amount: number) => void;
    debugUnlockAllLevels: () => void;
    debugLockAllLevels: () => void;
    debugCompleteCurrentLevel: () => void;
}
