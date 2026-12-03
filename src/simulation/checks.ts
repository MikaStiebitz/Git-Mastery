import { serverKey, type GitRepository } from "~/models/GitRepository";
import type { SimState } from "./types";

/**
 * Small, readable predicates for case checks. Every case states its goals in these terms — branch
 * tips, ancestry, file contents, what GitHub has — so a check reads like the sentence it implements.
 */

/**
 * The colleague's repository on GitHub (branch → commit). Read by URL, not through `origin`: a
 * renamed remote, or one pointed at the SSH address, still reaches the same GitHub.
 */
export function gitHubBranches(state: SimState): Record<string, string> {
    return state.repo.getServerBranches(state.gitHub);
}

/** The tags on the colleague's GitHub repository (tag → commit). */
export function gitHubTags(state: SimState): Record<string, string> {
    return state.repo.getServerTags(state.gitHub);
}

/** Where a branch points on GitHub, or null. */
export function gitHubTip(state: SimState, branch: string): string | null {
    return gitHubBranches(state)[branch] ?? null;
}

/** The names this laptop has for the colleague's GitHub repository right now (usually just `origin`). */
export function gitHubRemotes(state: SimState): string[] {
    const key = serverKey(state.gitHub);
    return Object.entries(state.repo.getRemotes())
        .filter(([, url]) => serverKey(url) === key)
        .map(([name]) => name);
}

/** What this laptop last heard from GitHub about `branch` (`origin/<branch>` under any name), or null. */
export function fetchedTip(state: SimState, branch: string): string | null {
    const refs = state.repo.getRemoteTrackingRefs();
    for (const name of gitHubRemotes(state)) {
        const id = refs[`${name}/${branch}`];
        if (id) return id;
    }
    return null;
}

/** Where a local branch points, or null. */
export function localTip(repo: GitRepository, branch: string): string | null {
    return repo.getBranchTip(branch);
}

/** True if `commit` is `tip` or one of its ancestors. Null-safe: a missing ref contains nothing. */
export function contains(repo: GitRepository, tip: string | null, commit: string | null): boolean {
    if (!tip || !commit) return false;
    return tip === commit || repo.isAncestor(commit, tip);
}

/** A file's content in a commit, or null if the commit or the file does not exist. */
export function fileAt(repo: GitRepository, commit: string | null, path: string): string | null {
    if (!commit || !repo.hasCommit(commit)) return null;
    return repo.treeOf(commit)[path] ?? null;
}

/** True if two commits record exactly the same files with the same content. */
export function sameTree(repo: GitRepository, a: string | null, b: string | null): boolean {
    if (!a || !b || !repo.hasCommit(a) || !repo.hasCommit(b)) return false;
    const left = repo.treeOf(a);
    const right = repo.treeOf(b);
    const paths = new Set([...Object.keys(left), ...Object.keys(right)]);
    for (const path of paths) if (left[path] !== right[path]) return false;
    return true;
}

/** A file in the working tree, by repository path ("src/app.js"), or null if it does not exist. */
export function workingFile(state: SimState, path: string): string | null {
    return state.fs.getFileContents(`/${path.replace(/^\/+/, "")}`);
}

/** Conflict markers Git writes into a file it could not merge. */
export function hasConflictMarkers(content: string | null): boolean {
    if (content === null) return false;
    return /^(<{7}|={7}|>{7})( |$)/m.test(content);
}

/** Commits reachable from `tip` but not from `base`, newest first. */
export function commitsSince(repo: GitRepository, base: string | null, tip: string | null): string[] {
    if (!tip) return [];
    return repo.revList([tip], base ? [base] : []);
}

/** True if no commit between `base` and `tip` is a merge commit. */
export function isLinear(repo: GitRepository, base: string | null, tip: string | null): boolean {
    return commitsSince(repo, base, tip).every(id => (repo.getCommit(id)?.parents.length ?? 0) < 2);
}

/** Every commit reachable from any local branch (and HEAD, in case it is detached). */
export function reachableFromLocal(repo: GitRepository): string[] {
    const starts = Object.values(repo.getBranchHeads());
    const head = repo.getHeadCommitId();
    if (head) starts.push(head);
    return starts.length > 0 ? repo.revList(starts) : [];
}

/**
 * Every commit something still points at: local branches, HEAD (even detached), tags, and what is
 * on GitHub. Not the reflog, ORIG_HEAD or the stash: work that only lives there is work you had to
 * dig out again.
 */
export function reachableFromAnyRef(state: SimState): string[] {
    const { repo } = state;
    const starts = [
        ...Object.values(repo.getBranchHeads()),
        ...Object.values(gitHubBranches(state)),
        ...repo.getTags().values(),
    ];
    const head = repo.getHeadCommitId();
    if (head) starts.push(head);
    return starts.length > 0 ? repo.revList(starts.filter(id => repo.hasCommit(id))) : [];
}

/**
 * True if `commit`'s work survives somewhere a ref points: the commit itself, or a copy of it (a
 * cherry-pick or rebase makes a new commit with the same files).
 */
export function workSurvives(state: SimState, commit: string): boolean {
    const { repo } = state;
    const reachable = reachableFromAnyRef(state);
    return reachable.includes(commit) || reachable.some(id => sameTree(repo, id, commit));
}

/**
 * No half-finished business: nothing staged, no tracked file changed, no merge, rebase or
 * cherry-pick waiting. Untracked files are fine — they are not part of any commit.
 */
export function isClean(state: SimState): boolean {
    const { repo } = state;
    if (repo.isMerging() || repo.getRebaseState() !== null || repo.getUnmergedPaths().length > 0) return false;
    return repo
        .statusEntries()
        .every(entry => entry.worktree === "?" || (entry.index === " " && entry.worktree === " "));
}

/** HEAD is on `branch` (attached, not a detached copy of the same commit). */
export function isOn(state: SimState, branch: string): boolean {
    return !state.repo.isDetached() && state.repo.getCurrentBranch() === branch;
}

/** The last command, if it worked and matches `pattern`. For reactions to something just typed. */
export function justRan(state: SimState, pattern: RegExp): boolean {
    return !!state.last && !state.last.failed && pattern.test(state.last.command);
}

/** The last command matched `pattern` and Git reported a failure. */
export function justFailed(state: SimState, pattern: RegExp): boolean {
    return !!state.last && state.last.failed && pattern.test(state.last.command);
}

/** The last command printed something matching `pattern` (Git's own words, a "command not found"). */
export function printed(state: SimState, pattern: RegExp): boolean {
    return !!state.last && state.last.output.some(line => pattern.test(line));
}
