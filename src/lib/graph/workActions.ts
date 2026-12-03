import type { ActionTone, GraphAction, RepoSnapshot } from "./types";

/**
 * What the graph offers beyond moving refs: starting a repository, making and staging changes,
 * committing them, and looking around. These are the first commands a beginner meets (git init,
 * git status, git add, git commit), so the graph has something to tap from the very first level.
 *
 * Like the gestures in gestures.ts, every entry is a real command line that runs through the
 * terminal: the player sees the words for what they tapped, and the level counts it.
 *
 * Translation keys: `graph.work.<kind>.label` and `graph.work.<kind>.hint` (the commit row has
 * `hintFirst`, `hintDetached` and `hintMerge` variants).
 */

type WorkKind =
    | "init"
    | "clone"
    | "cd"
    | "status"
    | "log"
    | "touch"
    | "add"
    | "addAll"
    | "commit"
    | "diff"
    | "diffStaged"
    | "unstage"
    | "discard"
    | "addPatch"
    | "mergetool"
    | "abortMerge"
    | "abortRebase"
    | "abortCherryPick"
    | "abortRevert"
    | "continueRebase"
    | "continueCherryPick"
    | "continueRevert";

/** Operations that stop for conflicts, and the suffix of their abort / continue kinds. */
const STOPPING = { merge: "Merge", rebase: "Rebase", "cherry-pick": "CherryPick", revert: "Revert" } as const;
type Stopping = keyof typeof STOPPING;
const stopping = (snapshot: RepoSnapshot): Stopping | null =>
    snapshot.operation && snapshot.operation in STOPPING ? (snapshot.operation as Stopping) : null;

/** Per-file rows are capped, so a level with many files still gets a short menu. */
export const MAX_FILE_ACTIONS = 4;

export interface WorkContext {
    snapshot: RepoSnapshot;
    /** Card ids the level deals (getLevelHand). */
    levelCards?: ReadonlySet<string>;
    /** The URL the level clones from, when it deals the clone card. */
    cloneUrl?: string | null;
    /** The repository's folder, relative to the terminal's, when the terminal is outside of it. */
    enterPath?: string | null;
    /**
     * The terminal's folder relative to the repository root ("" or missing: the root itself), when
     * the terminal is inside the repository. Per-file commands are written relative to it.
     */
    cwd?: string;
}

/** A path as the terminal's parser reads it: bare when safe, double-quoted otherwise. */
export function quotePath(path: string): string {
    if (/^[\w./@+:-]+$/.test(path)) return path;
    return `"${path.replace(/["\\$`]/g, char => `\\${char}`)}"`;
}

function action(
    id: string,
    kind: WorkKind,
    command: string,
    tone: ActionTone,
    params: Record<string, string> = {},
    extra: Partial<Pick<GraphAction, "danger" | "needs">> = {},
): GraphAction {
    return {
        id,
        command,
        labelKey: `graph.work.${kind}.label`,
        hintKey: `graph.work.${kind}.hint`,
        params,
        tone,
        danger: extra.danger ?? false,
        ...(extra.needs ? { needs: extra.needs } : {}),
    };
}

const headName = (snapshot: RepoSnapshot) => (snapshot.head.kind === "branch" ? snapshot.head.name : "HEAD");

const statusAction = () => action("status", "status", "git status", "grape");

/** The repository name `git clone <url>` creates: the URL's last path segment without `.git`. */
export function cloneDirectory(url: string): string {
    const last =
        url
            .replace(/[/\\]+$/, "")
            .split(/[/\\:]/)
            .pop() ?? "";
    return last.replace(/\.git$/, "") || "repo";
}

/**
 * Paths the working directory holds that are not in the next commit yet, in a stable order:
 * tracked files with edits, then new files. A path that is staged and edited again counts too.
 */
export function unstagedPaths(snapshot: RepoSnapshot): string[] {
    const { modified, untracked } = snapshot.work;
    return [...new Set([...modified, ...untracked])].sort();
}

/** Whether the working directory or the staging area holds anything a commit could pick up. */
export function hasWork(snapshot: RepoSnapshot): boolean {
    const { staged, modified, untracked, conflicted } = snapshot.work;
    return staged.length + modified.length + untracked.length + conflicted.length > 0;
}

/**
 * What a graph with nothing to draw yet offers. Before `git init`: create the repository (or
 * clone one, in a level that deals the clone card), and look around. In a fresh, empty
 * repository: create a first file to commit.
 */
export function startActions(ctx: WorkContext): GraphAction[] {
    const { snapshot } = ctx;
    if (!snapshot.initialized) {
        const actions = [action("init", "init", "git init", "lime")];
        if (ctx.cloneUrl && ctx.levelCards?.has("clone")) {
            actions.push(
                action("clone", "clone", `git clone ${quotePath(ctx.cloneUrl)}`, "cyan", {
                    name: cloneDirectory(ctx.cloneUrl),
                }),
            );
        }
        actions.push(statusAction());
        return actions;
    }
    return [action("touch", "touch", "touch {name}", "lime", {}, { needs: "fileName" }), statusAction()];
}

/**
 * The working directory's menu (the dashed node above HEAD): commit what is staged, stage what is
 * not, look at the changes, take something back out of the next commit, or throw edits away. In
 * the middle of a merge, rebase, cherry-pick or revert: resolve the conflicts, carry on, or abort.
 */
export function workspaceActions(ctx: WorkContext): GraphAction[] {
    const { snapshot } = ctx;
    const { staged, modified, conflicted } = snapshot.work;
    const unstaged = unstagedPaths(snapshot).filter(path => !conflicted.includes(path));
    const branch = headName(snapshot);
    const operation = stopping(snapshot);
    const actions: GraphAction[] = [];

    // Conflicts first: the editor resolves them one file at a time and stages each one.
    if (conflicted.length > 0) {
        actions.push(action("mergetool", "mergetool", "git mergetool", "lime", { count: String(conflicted.length) }));
    }

    // Committing with unresolved conflicts fails; the conflict has to be settled first. A stopped
    // rebase, cherry-pick or revert carries on with --continue, which makes the commit itself.
    if (staged.length > 0 && conflicted.length === 0) {
        if (operation && operation !== "merge") {
            const kind = `continue${STOPPING[operation]}` as WorkKind;
            actions.push(action("continue", kind, `git ${operation} --continue`, "lime", { branch }));
        } else {
            const commit = action("commit", "commit", "git commit", "lime", { branch, count: String(staged.length) });
            // The hint says what moves: a merge commit, a branch's first commit, or a detached HEAD alone.
            if (operation === "merge") commit.hintKey = "graph.work.commit.hintMerge";
            else if (snapshot.head.kind === "detached") commit.hintKey = "graph.work.commit.hintDetached";
            else if (snapshot.head.id === null) commit.hintKey = "graph.work.commit.hintFirst";
            actions.push(commit);
        }
    }

    if (unstaged.length > 1) {
        actions.push(action("add-all", "addAll", "git add .", "lime", { count: String(unstaged.length) }));
    }
    for (const path of unstaged.slice(0, MAX_FILE_ACTIONS)) {
        actions.push(action(`add:${path}`, "add", `git add ${quotePath(path)}`, "lime", { file: path }));
    }

    // Edits to tracked files can be staged hunk by hunk (the hunk picker). New files cannot.
    const editedTracked = modified.filter(path => !conflicted.includes(path));
    if (editedTracked.length > 0) actions.push(action("add-patch", "addPatch", "git add -p", "lime"));

    if (editedTracked.length > 0) actions.push(action("diff", "diff", "git diff", "grape"));
    if (staged.length > 0) actions.push(action("diff-staged", "diffStaged", "git diff --staged", "grape"));

    // Before the first commit there is no HEAD to restore from: `git rm --cached` is Git's own
    // advice for that case, and it keeps the file on disk.
    const unborn = snapshot.head.id === null;
    for (const path of staged.slice(0, MAX_FILE_ACTIONS)) {
        actions.push(
            action(
                `unstage:${path}`,
                "unstage",
                unborn ? `git rm --cached ${quotePath(path)}` : `git restore --staged ${quotePath(path)}`,
                "grape",
                { file: path },
            ),
        );
    }

    for (const path of editedTracked.slice(0, MAX_FILE_ACTIONS)) {
        actions.push(
            action(
                `discard:${path}`,
                "discard",
                `git restore ${quotePath(path)}`,
                "coral",
                { file: path },
                { danger: true },
            ),
        );
    }

    // Giving up puts everything back as it was before the operation started.
    if (operation) {
        actions.push(action("abort", `abort${STOPPING[operation]}` as WorkKind, `git ${operation} --abort`, "coral"));
    }

    actions.push(statusAction());
    return actions;
}

/**
 * What HEAD ("you are here") offers besides switching: step into a freshly cloned repository,
 * create a file, and look at the state and the history.
 */
export function inspectActions(ctx: WorkContext): GraphAction[] {
    const { snapshot } = ctx;
    const actions: GraphAction[] = [];
    if (ctx.enterPath)
        actions.push(action("cd", "cd", `cd ${quotePath(ctx.enterPath)}`, "cyan", { name: ctx.enterPath }));
    actions.push(action("touch", "touch", "touch {name}", "lime", {}, { needs: "fileName" }));
    actions.push(statusAction());
    // `git log` on a branch without commits is an error, not a lesson.
    if (snapshot.head.id !== null) actions.push(action("log", "log", "git log --oneline", "grape"));
    return actions;
}

/**
 * Whether Git (and the terminal) take `name` as a new file's path: plain names and folders, no
 * spaces or shell characters, nothing inside `.git`, no `..` climbing out.
 */
export function isValidFileName(name: string): boolean {
    if (!/^[\w.@+-]+(\/[\w.@+-]+)*$/.test(name)) return false;
    const parts = name.split("/");
    if (parts.some(part => part === "." || part === "..")) return false;
    if (parts[0] === ".git" || name.startsWith("-")) return false;
    return name.length <= 60;
}
