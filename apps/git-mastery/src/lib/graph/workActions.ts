import type { ActionTone, GraphAction, RepoSnapshot } from "./types";

/**
 * What the graph offers beyond moving refs: starting a repository, making and staging changes,
 * committing them, and looking around. These are the first commands a beginner meets (git init,
 * git status, git add, git commit), so the graph has something to tap from the very first level.
 *
 * Like the gestures in gestures.ts, every entry is a real command line that runs through the
 * terminal: the player sees the words for what they tapped, and the level counts it.
 *
 * Translation keys: `graph.work.<kind>.label` and `graph.work.<kind>.hint`. Variants: the commit
 * row's `labelMerge`, `hintFirst`, `hintDetached` and `hintMerge`, `continueRebase.hintNothing`
 * when nothing is staged, and `unstage.hintRemoved` / `unstage.hintTracked` for a staged deletion
 * whose file is gone from disk / still on disk.
 *
 * While the terminal is outside the repository (just after `git clone`), every Git command there
 * fails: the only thing offered is stepping in.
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
    | "continueRevert"
    | "skipCherryPick"
    | "skipRevert";

/** Operations that stop for conflicts, and the suffix of their abort / continue / skip kinds. */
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

/**
 * A repository path as the terminal reaches it from `cwd` (relative to the repository root, ""
 * for the root): Git resolves paths from the current folder, so `a.txt` is `../a.txt` from `src`.
 */
export function pathFrom(cwd: string, path: string): string {
    const from = cwd.split("/").filter(Boolean);
    const to = path.split("/");
    let common = 0;
    while (common < from.length && common < to.length - 1 && from[common] === to[common]) common++;
    return [...Array<string>(from.length - common).fill(".."), ...to.slice(common)].join("/");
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

/**
 * Whether the working directory or the staging area holds anything a commit could pick up, or a
 * merge, rebase, cherry-pick or revert waits to be finished (even when its resolution left
 * nothing to stage).
 */
export function hasWork(snapshot: RepoSnapshot): boolean {
    const { staged, modified, untracked, conflicted } = snapshot.work;
    return staged.length + modified.length + untracked.length + conflicted.length > 0 || stopping(snapshot) !== null;
}

/**
 * What a graph with nothing to draw yet offers. Before `git init`: create the repository (or
 * clone one, in a level that deals the clone card); `git status` would only answer "not a git
 * repository". In a fresh, empty repository: create a first file to commit, or step into the
 * repository first when the terminal is outside it.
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
        return actions;
    }
    if (ctx.enterPath) return inspectActions(ctx);
    return [action("touch", "touch", "touch {name}", "lime", {}, { needs: "fileName" }), statusAction()];
}

/**
 * Committing what is staged, when something is. The hint says what moves: a branch's first
 * commit, a detached HEAD alone, or the branch.
 */
function commitAction(snapshot: RepoSnapshot): GraphAction | null {
    const { staged } = snapshot.work;
    if (staged.length === 0) return null;
    const commit = action("commit", "commit", "git commit", "lime", {
        branch: headName(snapshot),
        count: String(staged.length),
    });
    if (snapshot.head.kind === "detached") commit.hintKey = "graph.work.commit.hintDetached";
    else if (snapshot.head.id === null) commit.hintKey = "graph.work.commit.hintFirst";
    return commit;
}

/**
 * The way on from a stopped operation once no conflict is left, as Git takes it in this state:
 *  - a merge ends with `git commit`, staged changes or not (a resolution may match HEAD);
 *  - a rebase carries on with --continue, which drops a commit left empty, but Git refuses while
 *    tracked files have unstaged edits;
 *  - a cherry-pick or revert carries on with --continue when the resolution changes something,
 *    and with --skip when it left nothing ("the previous cherry-pick is now empty").
 */
function carryOn(snapshot: RepoSnapshot, operation: Stopping): GraphAction | null {
    const { staged, modified } = snapshot.work;
    const branch = headName(snapshot);
    if (operation === "merge") {
        const commit = action("commit", "commit", "git commit", "lime", { branch });
        commit.labelKey = "graph.work.commit.labelMerge";
        commit.hintKey = "graph.work.commit.hintMerge";
        return commit;
    }
    if (operation === "rebase") {
        if (modified.length > 0) return null;
        const next = action("continue", "continueRebase", "git rebase --continue", "lime", { branch });
        if (staged.length === 0) next.hintKey = "graph.work.continueRebase.hintNothing";
        return next;
    }
    const suffix = STOPPING[operation];
    return staged.length > 0
        ? action("continue", `continue${suffix}`, `git ${operation} --continue`, "lime", { branch })
        : action("skip", `skip${suffix}`, `git ${operation} --skip`, "lime", { branch });
}

/**
 * The working directory's menu (the dashed node above HEAD): commit what is staged, stage what is
 * not, look at the changes, take something back out of the next commit, or throw edits away. In
 * the middle of a merge, rebase, cherry-pick or revert: resolve the conflicts, carry on, or abort.
 */
export function workspaceActions(ctx: WorkContext): GraphAction[] {
    const { snapshot } = ctx;
    if (ctx.enterPath) return [];
    const { staged, modified, untracked, conflicted } = snapshot.work;
    const removed = snapshot.work.removed ?? [];
    const unstaged = unstagedPaths(snapshot).filter(path => !conflicted.includes(path));
    const operation = stopping(snapshot);
    // Per-file commands name the file from the terminal's folder, as Git resolves it.
    const arg = (path: string) => quotePath(pathFrom(ctx.cwd ?? "", path));
    const actions: GraphAction[] = [];

    // Conflicts first: the editor resolves them one file at a time and stages each one.
    if (conflicted.length > 0) {
        actions.push(action("mergetool", "mergetool", "git mergetool", "lime", { count: String(conflicted.length) }));
    }

    // Committing with unresolved conflicts fails; the conflict has to be settled first.
    const next = conflicted.length > 0 ? null : operation ? carryOn(snapshot, operation) : commitAction(snapshot);
    if (next) actions.push(next);

    // `git add -A` stages the whole tree, wherever the terminal is, so the count is right. It would
    // also mark a conflicted file resolved with its markers still inside: not while conflicts last.
    if (unstaged.length > 1 && conflicted.length === 0) {
        actions.push(action("add-all", "addAll", "git add -A", "lime", { count: String(unstaged.length) }));
    }
    for (const path of unstaged.slice(0, MAX_FILE_ACTIONS)) {
        actions.push(action(`add:${path}`, "add", `git add ${arg(path)}`, "lime", { file: path }));
    }

    // Edits to tracked files can be staged hunk by hunk (the hunk picker). New files cannot.
    const editedTracked = modified.filter(path => !conflicted.includes(path));
    if (editedTracked.length > 0) actions.push(action("add-patch", "addPatch", "git add -p", "lime"));

    if (editedTracked.length > 0) actions.push(action("diff", "diff", "git diff", "grape"));
    if (staged.length > 0) actions.push(action("diff-staged", "diffStaged", "git diff --staged", "grape"));

    // Before the first commit there is no HEAD to restore from: `git rm --cached` is Git's own
    // advice for that case, and it keeps the file on disk. A file edited again since it was staged
    // needs -f there (the staged version exists nowhere else), which still leaves the file alone.
    const unborn = snapshot.head.id === null;
    for (const path of staged.slice(0, MAX_FILE_ACTIONS)) {
        const command = unborn
            ? `git rm --cached ${modified.includes(path) ? "-f " : ""}${arg(path)}`
            : `git restore --staged ${arg(path)}`;
        const unstage = action(`unstage:${path}`, "unstage", command, "grape", { file: path });
        // Unstaging a deletion keeps the file in the next commit. A file `git rm` deleted stays
        // deleted on disk; one `git rm --cached` left on disk (untracked now) is tracked again.
        if (removed.includes(path)) {
            unstage.hintKey = untracked.includes(path)
                ? "graph.work.unstage.hintTracked"
                : "graph.work.unstage.hintRemoved";
        }
        actions.push(unstage);
    }

    for (const path of editedTracked.slice(0, MAX_FILE_ACTIONS)) {
        actions.push(
            action(`discard:${path}`, "discard", `git restore ${arg(path)}`, "coral", { file: path }, { danger: true }),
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
 * What HEAD ("you are here") offers besides switching: create a file, and look at the state and
 * the history. Outside the repository (a fresh clone), only stepping into it: Git commands fail
 * there, and a new file would land outside the repository.
 */
export function inspectActions(ctx: WorkContext): GraphAction[] {
    const { snapshot } = ctx;
    if (ctx.enterPath) return [action("cd", "cd", `cd ${quotePath(ctx.enterPath)}`, "cyan", { name: ctx.enterPath })];
    const actions = [action("touch", "touch", "touch {name}", "lime", {}, { needs: "fileName" })];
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
