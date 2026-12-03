import type {
    LevelType,
    LevelRequirement,
    StoryContext,
    FileStructure,
    GitState,
    LevelInitialState,
    StageType,
} from "~/types";

/**
 * Creates a Level configuration with type checking
 */
export function createLevel(params: {
    id: number;
    name: string;
    description: string;
    objectives: string[];
    hints: string[];
    requirements: LevelRequirement[];
    requirementLogic?: "any" | "all";
    story?: StoryContext;
    resetGitRepo?: boolean;
    initialState?: {
        files?: FileStructure[];
        git?: GitState;
    };
}): LevelType {
    return {
        id: params.id,
        name: params.name,
        description: params.description,
        objectives: params.objectives,
        hints: params.hints,
        requirements: params.requirements,
        requirementLogic: params.requirementLogic,
        story: params.story,
        resetGitRepo: params.resetGitRepo,
        initialState: params.initialState,
    };
}

/**
 * Creates a Story context with type checking
 */
export function createStory(params: {
    title: string;
    narrative: string;
    realWorldContext: string;
    taskIntroduction: string;
}): StoryContext {
    return {
        title: params.title,
        narrative: params.narrative,
        realWorldContext: params.realWorldContext,
        taskIntroduction: params.taskIntroduction,
    };
}

/**
 * Creates a Level requirement with type checking
 */
export function createRequirement(params: {
    command: string;
    requiresArgs?: string[];
    alternativeCommands?: string[];
    description: string;
    successMessage?: string;
    id: string;
    // State-based checks (alternative to command-based)
    checkFileChanged?: string; // Check if this file has been modified
    checkFileExists?: string; // Check if this file exists
    checkBranchExists?: string; // Check if this branch exists
    // Repository-state guards (AND-combined with the command match)
    checkTagExists?: string;
    checkMergeExists?: boolean;
    checkCommitCountAtLeast?: number;
    checkCommitMessageContains?: string;
    // Result guards: verify what the command actually did (see LevelRequirement)
    checkRemoteExists?: string;
    checkCurrentBranch?: string;
    checkCurrentBranchNot?: string;
    checkAllFilesStaged?: boolean;
    checkDiffHasContent?: boolean;
    checkConfigSet?: string;
    checkFileNotContains?: { path: string; text: string };
    checkPathsIgnored?: string[];
}): LevelRequirement {
    return {
        command: params.command,
        requiresArgs: params.requiresArgs,
        alternativeCommands: params.alternativeCommands,
        description: params.description,
        successMessage: params.successMessage,
        id: params.id,
        checkFileChanged: params.checkFileChanged,
        checkFileExists: params.checkFileExists,
        checkBranchExists: params.checkBranchExists,
        checkTagExists: params.checkTagExists,
        checkMergeExists: params.checkMergeExists,
        checkCommitCountAtLeast: params.checkCommitCountAtLeast,
        checkCommitMessageContains: params.checkCommitMessageContains,
        checkRemoteExists: params.checkRemoteExists,
        checkCurrentBranch: params.checkCurrentBranch,
        checkCurrentBranchNot: params.checkCurrentBranchNot,
        checkAllFilesStaged: params.checkAllFilesStaged,
        checkDiffHasContent: params.checkDiffHasContent,
        checkConfigSet: params.checkConfigSet,
        checkFileNotContains: params.checkFileNotContains,
        checkPathsIgnored: params.checkPathsIgnored,
    };
}

/**
 * Creates a file structure for a level
 */
export function createFileStructure(path: string, content: string): FileStructure {
    return { path, content };
}

/**
 * Creates a Git state configuration
 */
export function createGitState(params: {
    initialized: boolean;
    currentBranch?: string;
    branches?: string[];
    commits?: {
        message: string;
        files: string[];
        branch?: string;
        author?: string;
        contents?: Record<string, string>;
    }[];
    remoteCommits?: {
        branch: string;
        commits: {
            id: string;
            message: string;
            files: Record<string, string>; // file path -> content
        }[];
    }[];
    fileChanges?: {
        path: string;
        content?: string;
        status: "modified" | "untracked" | "deleted" | "staged" | "committed";
    }[];
    mergeConflicts?: {
        file: string;
        content: string;
        branch1?: string;
        branch2?: string;
    }[];
    /** Omit for the default "origin"; pass {} for a level that must start with no remote. */
    remotes?: Record<string, string>;
    /** Leave the conflicts above in an unfinished "merge" (default) or "rebase". */
    inProgress?: "merge" | "rebase";
    /** Discard the last N commits with `git reset --hard HEAD~N` after setup (reflog keeps them). */
    lostCommits?: number;
    /** Stash entries to start with, oldest first (see GitState.stashes). */
    stashes?: GitState["stashes"];
}): GitState {
    return {
        initialized: params.initialized,
        currentBranch: params.currentBranch,
        branches: params.branches,
        commits: params.commits,
        remoteCommits: params.remoteCommits,
        fileChanges: params.fileChanges,
        mergeConflicts: params.mergeConflicts,
        remotes: params.remotes,
        inProgress: params.inProgress,
        lostCommits: params.lostCommits,
        stashes: params.stashes,
    };
}

/**
 * Creates an initial level state
 */
export function createInitialState(params: { files?: FileStructure[]; git?: GitState }): LevelInitialState {
    return {
        files: params.files,
        git: params.git,
    };
}

/**
 * Creates merge conflict content
 */
export function createMergeConflictContent(
    currentBranchContent: string,
    otherBranchContent: string,
    surroundingContent = "",
): string {
    return `${surroundingContent}
<<<<<<< HEAD
${currentBranchContent}
=======
${otherBranchContent}
>>>>>>> branch-name
${surroundingContent}`;
}

/**
 * Creates a Stage with type checking
 */
export function createStage(params: {
    id: string;
    name: string;
    description: string;
    icon: string;
    levels: Record<number, LevelType>;
}): StageType {
    return {
        id: params.id,
        name: params.name,
        description: params.description,
        icon: params.icon,
        levels: params.levels,
    };
}
