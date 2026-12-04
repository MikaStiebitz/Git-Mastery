import type { CommitObject, Tree } from "~/models/GitRepository";
import type { ExamCheck, ExamEnv } from "./types";

/**
 * Building blocks for exam goals.
 *
 * Every check reads the repository and answers yes or no; none of them looks at what was typed. They
 * are deliberately strict about the outcome and silent about the route: "the fix is on `main`" is
 * satisfied by a merge, a rebase, a cherry-pick or a fast-forward alike.
 *
 * Paths are repository paths ("src/app.js"); a leading slash is tolerated. Text matchers are either
 * a substring (compared case-insensitively) or a regular expression.
 */

export type TextMatcher = string | RegExp;

function repoPath(path: string): string {
    return path.replace(/^\/+/, "");
}

function matches(text: string, matcher: TextMatcher): boolean {
    return typeof matcher === "string" ? text.toLowerCase().includes(matcher.toLowerCase()) : matcher.test(text);
}

/** The first line of a commit message, which is what people mean by "the commit message". */
export function subjectOf(commit: Pick<CommitObject, "message">): string {
    return commit.message.split("\n")[0]?.trim() ?? "";
}

/** The commit a branch points at, or null if there is no such branch (or it has no commits yet). */
export function tipOf(env: ExamEnv, branch: string): string | null {
    return env.repo.getBranchTip(branch);
}

/** Every commit reachable from a branch, newest first. Empty for a missing branch. */
export function historyOf(env: ExamEnv, branch: string): CommitObject[] {
    const tip = tipOf(env, branch);
    if (!tip) return [];
    return env.repo
        .revList([tip])
        .map(id => env.repo.getCommit(id))
        .filter((commit): commit is CommitObject => commit !== undefined);
}

/** The files at a branch's tip. Empty for a missing branch. */
export function treeAt(env: ExamEnv, branch: string): Tree {
    const tip = tipOf(env, branch);
    return tip ? env.repo.treeOf(tip) : {};
}

/** The file as it sits in the working directory right now, or null if it does not exist. */
export function workingFile(env: ExamEnv, path: string): string | null {
    return env.fs.getFileContents(`/${repoPath(path)}`);
}

const CONFLICT_MARKER = /^(<{7}|={7}|>{7})(\s|$)/m;

/** True if the text still contains a line that starts with a Git conflict marker. */
export function hasConflictMarkers(text: string): boolean {
    return CONFLICT_MARKER.test(text);
}

// ------------------------------------------------------------------------------------------- shape

/** All of the checks hold. */
export const allOf =
    (...checks: ExamCheck[]): ExamCheck =>
    env =>
        checks.every(check => check(env));

/** At least one of the checks holds. */
export const anyOf =
    (...checks: ExamCheck[]): ExamCheck =>
    env =>
        checks.some(check => check(env));

/** The check does not hold. */
export const not =
    (check: ExamCheck): ExamCheck =>
    env =>
        !check(env);

// ------------------------------------------------------------------------------------ repository

/** A repository exists. */
export const isRepository = (): ExamCheck => env => env.repo.isInitialized();

/** HEAD is on this branch (not detached). */
export const onBranch =
    (name: string): ExamCheck =>
    env =>
        env.repo.isInitialized() && !env.repo.isDetached() && env.repo.getCurrentBranch() === name;

/** The branch exists and has at least one commit. */
export const branchExists =
    (name: string): ExamCheck =>
    env =>
        tipOf(env, name) !== null;

/** No branch of that name exists. */
export const branchMissing =
    (name: string): ExamCheck =>
    env =>
        !env.repo.getBranches().includes(name) && tipOf(env, name) === null;

/**
 * Nothing staged, nothing modified, nothing untracked (ignored files do not count, exactly as in
 * `git status`). `ignoring` lists paths that may stay dirty.
 */
export const cleanWorkingTree =
    (options: { ignoring?: string[] } = {}): ExamCheck =>
    env => {
        if (!env.repo.isInitialized()) return false;
        const ignored = new Set((options.ignoring ?? []).map(repoPath));
        return env.repo.statusEntries().every(entry => ignored.has(entry.path));
    };

/** No merge, rebase, cherry-pick, revert or bisect is left half-finished, and nothing is unmerged. */
export const noOperationInProgress = (): ExamCheck => env =>
    env.repo.isInitialized() &&
    !env.repo.isMerging() &&
    env.repo.getRebaseState() === null &&
    env.repo.getSequencer() === null &&
    env.repo.getBisectState() === null &&
    env.repo.getUnmergedPaths().length === 0;

// ------------------------------------------------------------------------------------------ files

/** The file is committed at the branch's tip, optionally with content matching `content`. */
export const fileOnBranch =
    (branch: string, path: string, content?: TextMatcher): ExamCheck =>
    env => {
        const text = treeAt(env, branch)[repoPath(path)];
        if (text === undefined) return false;
        return content === undefined || matches(text, content);
    };

/** The file is not part of the branch's tip. */
export const fileNotOnBranch =
    (branch: string, path: string): ExamCheck =>
    env =>
        tipOf(env, branch) !== null && treeAt(env, branch)[repoPath(path)] === undefined;

/** The file at the branch's tip does not contain `content`. */
export const fileOnBranchLacks =
    (branch: string, path: string, content: TextMatcher): ExamCheck =>
    env => {
        const text = treeAt(env, branch)[repoPath(path)];
        return text !== undefined && !matches(text, content);
    };

/**
 * The file at the branch's tip has exactly this content (surrounding whitespace aside, so a copy made
 * in the editor counts as the same file). For "moved, content unchanged", which a substring cannot say.
 */
export const fileOnBranchExactly =
    (branch: string, path: string, content: string): ExamCheck =>
    env => {
        const text = treeAt(env, branch)[repoPath(path)];
        return text !== undefined && text.trim() === content.trim();
    };

/**
 * No commit on the branch has ever contained the file. Stricter than `fileNotOnBranch`, which only
 * looks at the tip: a file committed and then removed again in a second commit is still in history.
 */
export const fileNeverOnBranch =
    (branch: string, path: string): ExamCheck =>
    env =>
        tipOf(env, branch) !== null &&
        historyOf(env, branch).every(commit => commit.tree[repoPath(path)] === undefined);

/**
 * The file at the branch's tip is valid JSON and the parsed object satisfies the predicate. Conflict
 * markers or a forgotten comma make it invalid, exactly as they would break the app.
 */
export const jsonOnBranch =
    (branch: string, path: string, predicate: (value: Record<string, unknown>) => boolean): ExamCheck =>
    env => {
        const text = treeAt(env, branch)[repoPath(path)];
        if (text === undefined || hasConflictMarkers(text)) return false;
        try {
            const value: unknown = JSON.parse(text);
            return typeof value === "object" && value !== null && predicate(value as Record<string, unknown>);
        } catch {
            return false;
        }
    };

/** The branch's tip holds exactly the files (and contents) of the commit recorded under `mark`. */
export const sameFilesAsMark =
    (branch: string, mark: string): ExamCheck =>
    env => {
        const id = env.marks[mark];
        if (id === undefined || tipOf(env, branch) === null) return false;
        const expected = env.repo.treeOf(id);
        const actual = treeAt(env, branch);
        const paths = new Set([...Object.keys(expected), ...Object.keys(actual)]);
        return [...paths].every(path => expected[path] === actual[path]);
    };

/** The file exists in the working directory, optionally with content matching `content`. */
export const fileInWorkingTree =
    (path: string, content?: TextMatcher): ExamCheck =>
    env => {
        const text = workingFile(env, path);
        if (text === null) return false;
        return content === undefined || matches(text, content);
    };

/** The file does not exist in the working directory. */
export const fileMissingFromWorkingTree =
    (path: string): ExamCheck =>
    env =>
        workingFile(env, path) === null;

/** Git tracks the file (it is in the index). */
export const fileTracked =
    (path: string): ExamCheck =>
    env =>
        env.repo.isInitialized() && env.repo.isFileTracked(repoPath(path));

/** Neither the working copy nor the branch's tip has conflict markers in the file. */
export const noConflictMarkers =
    (branch: string, path: string): ExamCheck =>
    env => {
        const working = workingFile(env, path);
        const committed = treeAt(env, branch)[repoPath(path)];
        return (working === null || !hasConflictMarkers(working)) && !hasConflictMarkers(committed ?? "");
    };

/** The path is ignored by a .gitignore rule. */
export const pathIgnored =
    (path: string): ExamCheck =>
    env =>
        env.repo.isInitialized() && env.repo.isIgnored(repoPath(path));

// ---------------------------------------------------------------------------------------- history

/** Some commit reachable from the branch satisfies the predicate. */
export const commitOnBranch =
    (branch: string, predicate: (commit: CommitObject, env: ExamEnv) => boolean): ExamCheck =>
    env =>
        historyOf(env, branch).some(commit => predicate(commit, env));

/** Some commit on the branch has a message matching `message`. */
export const messageOnBranch = (branch: string, message: TextMatcher): ExamCheck =>
    commitOnBranch(branch, commit => matches(commit.message, message));

/** No commit on the branch has a message matching `message`. */
export const noMessageOnBranch = (branch: string, message: TextMatcher): ExamCheck =>
    not(messageOnBranch(branch, message));

/**
 * Some commit on the branch has exactly this subject (trimmed, case-insensitive). Stricter than
 * `messageOnBranch`: two commits squashed into one keep both messages in the body, but only one of
 * them survives as a commit.
 */
export const commitWithSubject =
    (branch: string, subject: string): ExamCheck =>
    env =>
        historyOf(env, branch).some(commit => subjectOf(commit).toLowerCase() === subject.trim().toLowerCase());

/** How many commits a branch's history holds (all parents followed). */
export function commitCount(env: ExamEnv, branch: string): number {
    return historyOf(env, branch).length;
}

/** The branch's history holds exactly `count` commits. */
export const commitCountIs =
    (branch: string, count: number): ExamCheck =>
    env =>
        tipOf(env, branch) !== null && commitCount(env, branch) === count;

/** The branch's history holds at least `count` commits. */
export const commitCountAtLeast =
    (branch: string, count: number): ExamCheck =>
    env =>
        commitCount(env, branch) >= count;

/** The newest commit on the branch has this subject (trimmed, case-insensitive) or matches the regex. */
export const tipSubjectIs =
    (branch: string, subject: TextMatcher): ExamCheck =>
    env => {
        const tip = tipOf(env, branch);
        const commit = tip ? env.repo.getCommit(tip) : undefined;
        if (!commit) return false;
        const actual = subjectOf(commit);
        return typeof subject === "string"
            ? actual.toLowerCase() === subject.trim().toLowerCase()
            : subject.test(actual);
    };

/** The branch's history contains a merge commit. */
export const hasMergeCommit = (branch: string): ExamCheck =>
    commitOnBranch(branch, commit => commit.parents.length > 1);

/** The branch's history contains no merge commit (and the branch exists). */
export const isLinear =
    (branch: string): ExamCheck =>
    env =>
        tipOf(env, branch) !== null && historyOf(env, branch).every(commit => commit.parents.length <= 1);

/**
 * Everything on `other` is also on `branch` (other's tip is an ancestor of, or equal to, branch's).
 * Fails once `other` is deleted, which is normal cleanup after a merge: for "X is merged" goals, mark
 * the commit in `prepare` and use `markOrCopyOnBranch` instead.
 */
export const branchContains =
    (branch: string, other: string): ExamCheck =>
    env => {
        const tip = tipOf(env, branch);
        const otherTip = tipOf(env, other);
        return tip !== null && otherTip !== null && env.repo.isAncestor(otherTip, tip);
    };

/** The commit recorded under `mark` is in the branch's history. */
export const markOnBranch =
    (branch: string, mark: string): ExamCheck =>
    env => {
        const id = env.marks[mark];
        const tip = tipOf(env, branch);
        return id !== undefined && tip !== null && env.repo.isAncestor(id, tip);
    };

/** The branch points exactly at the commit recorded under `mark`. */
export const branchAtMark =
    (branch: string, mark: string): ExamCheck =>
    env => {
        const id = env.marks[mark];
        return id !== undefined && tipOf(env, branch) === id;
    };

/**
 * The commit recorded under `mark` is in the branch's history: the commit itself (merge, fast-forward)
 * or a copy a rebase or cherry-pick made of it, which keeps its message, author and date. Unlike
 * `branchContains`, this still holds after the source branch has been deleted.
 */
export const markOrCopyOnBranch =
    (branch: string, mark: string): ExamCheck =>
    env => {
        const id = env.marks[mark];
        const original = id ? env.repo.getCommit(id) : undefined;
        if (!original) return false;
        return historyOf(env, branch).some(
            commit =>
                commit.id === original.id ||
                (commit.message === original.message &&
                    commit.author === original.author &&
                    commit.timestamp.getTime() === original.timestamp.getTime()),
        );
    };

/** The branch's newest commit sits directly on the commit recorded under `mark`: fixed in place, no extra commit. */
export const tipParentIsMark =
    (branch: string, mark: string): ExamCheck =>
    env => {
        const id = env.marks[mark];
        const tip = tipOf(env, branch);
        const commit = tip ? env.repo.getCommit(tip) : undefined;
        return id !== undefined && commit !== undefined && commit.parents.length === 1 && commit.parents[0] === id;
    };

/** The branch has everything `base` has plus exactly `count` commits: "one commit on top of `main`". */
export const commitsAheadOf =
    (branch: string, base: string, count: number): ExamCheck =>
    env => {
        const tip = tipOf(env, branch);
        const baseTip = tipOf(env, base);
        if (tip === null || baseTip === null || !env.repo.isAncestor(baseTip, tip)) return false;
        return env.repo.revList([tip], [baseTip]).length === count;
    };

/**
 * No branch, local or on any remote, still has the commit recorded under `mark` in its history: the
 * work is gone for good, not merely kept under another branch name. The task's own servers count
 * even when no remote points at them any more: removing `origin` does not delete what it holds.
 */
export const noBranchHoldsMark =
    (mark: string): ExamCheck =>
    env => {
        const id = env.marks[mark];
        if (id === undefined) return false;
        const tips = [
            ...env.repo.getBornBranches().map(branch => env.repo.getBranchTip(branch)),
            ...Object.values(env.servers ?? {}).flatMap(url => Object.values(env.repo.getServerBranches(url))),
            ...Object.keys(env.repo.getRemotes()).flatMap(remote => Object.values(env.repo.getRemoteBranches(remote))),
        ];
        return tips.every(tip => tip === null || !env.repo.isAncestor(id, tip));
    };

// ------------------------------------------------------------------------------------------ remote

/**
 * What the server behind `remote` has (branch → commit). For a remote the task set up, that is the
 * team's server, found by its URL; for one the player added, whatever it points at now.
 */
function serverBranches(env: ExamEnv, remote: string): Record<string, string> {
    const url = env.servers?.[remote];
    return url === undefined ? env.repo.getRemoteBranches(remote) : env.repo.getServerBranches(url);
}

/** The tags on the server behind `remote` (tag → commit), found the same way. */
function serverTags(env: ExamEnv, remote: string): Record<string, string> {
    const url = env.servers?.[remote];
    return url === undefined ? env.repo.getRemoteTags(remote) : env.repo.getServerTags(url);
}

/** The remote's copy of `remoteBranch` is exactly where the local `localBranch` is. */
export const remoteInSync =
    (remote: string, localBranch: string, remoteBranch = localBranch): ExamCheck =>
    env => {
        const local = tipOf(env, localBranch);
        return local !== null && serverBranches(env, remote)[remoteBranch] === local;
    };

/** The remote has the branch at all. */
export const remoteHasBranch =
    (remote: string, branch: string): ExamCheck =>
    env =>
        serverBranches(env, remote)[branch] !== undefined;

/** Some commit on the remote's copy of the branch has a message matching `message`. */
export const remoteBranchHasMessage =
    (remote: string, branch: string, message: TextMatcher): ExamCheck =>
    env => {
        const tip = serverBranches(env, remote)[branch];
        if (!tip) return false;
        return env.repo.revList([tip]).some(id => matches(env.repo.getCommit(id)?.message ?? "", message));
    };

/** The local branch tracks `remote/remoteBranch`. */
export const tracksUpstream =
    (branch: string, remote: string, remoteBranch = branch): ExamCheck =>
    env => {
        const upstream = env.repo.getUpstream(branch);
        return upstream?.remote === remote && upstream.branch === remoteBranch;
    };

/** A remote of this name exists and points at exactly this URL. */
export const remoteUrlIs =
    (name: string, url: string): ExamCheck =>
    env =>
        env.repo.isInitialized() && env.repo.getRemotes()[name]?.trim() === url;

/** The remote's copy of the branch has the commit recorded under `mark` in its history. */
export const markOnRemoteBranch =
    (remote: string, branch: string, mark: string): ExamCheck =>
    env => {
        const id = env.marks[mark];
        const tip = serverBranches(env, remote)[branch];
        return id !== undefined && tip !== undefined && env.repo.isAncestor(id, tip);
    };

/** The remote has the branch, pointing exactly at the commit recorded under `mark`. */
export const remoteBranchAtMark =
    (remote: string, branch: string, mark: string): ExamCheck =>
    env => {
        const id = env.marks[mark];
        return id !== undefined && serverBranches(env, remote)[branch] === id;
    };

/** The file on the remote's copy of the branch matches `content`. */
export const fileOnRemoteBranch =
    (remote: string, branch: string, path: string, content: TextMatcher): ExamCheck =>
    env => {
        const tip = serverBranches(env, remote)[branch];
        const text = tip ? env.repo.treeOf(tip)[repoPath(path)] : undefined;
        return text !== undefined && matches(text, content);
    };

// -------------------------------------------------------------------------------------------- tags

/** The tag exists locally. */
export const tagExists =
    (tag: string): ExamCheck =>
    env =>
        env.repo.isInitialized() && env.repo.getTags().has(tag);

/** The tag exists and points at the branch's current tip. */
export const tagAtBranchTip =
    (tag: string, branch: string): ExamCheck =>
    env => {
        const target = env.repo.getTags().get(tag);
        return target !== undefined && target === tipOf(env, branch);
    };

/** The tag points at a commit whose message matches `message`. */
export const tagOnMessage =
    (tag: string, message: TextMatcher): ExamCheck =>
    env => {
        const target = env.repo.getTags().get(tag);
        const commit = target ? env.repo.getCommit(target) : undefined;
        return commit !== undefined && matches(commit.message, message);
    };

/** The tag is annotated (has a message of its own), as release tags should be. */
export const tagIsAnnotated =
    (tag: string): ExamCheck =>
    env =>
        env.repo.getTagObject(tag)?.annotation !== undefined;

/** The remote has the tag, pointing where the local tag points. */
export const remoteHasTag =
    (remote: string, tag: string): ExamCheck =>
    env => {
        const local = env.repo.getTags().get(tag);
        return local !== undefined && serverTags(env, remote)[tag] === local;
    };

// ------------------------------------------------------------------------------------------- stash

/** The stash holds exactly `count` entries. */
export const stashCountIs =
    (count: number): ExamCheck =>
    env =>
        env.repo.isInitialized() && env.repo.getStashEntries().length === count;

/** Some stash entry changed the file so that it contains `content`. */
export const stashHolds =
    (path: string, content: string): ExamCheck =>
    env =>
        env.repo.isInitialized() &&
        env.repo.getStashEntries().some(entry => entry.changes[repoPath(path)]?.includes(content) ?? false);
