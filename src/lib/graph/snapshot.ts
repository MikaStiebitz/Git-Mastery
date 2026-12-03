import { GitRepository } from "~/models/GitRepository";
import type { CommitInfo, HeadRef, RepoOperation, RepoSnapshot, WorkState } from "./types";

/**
 * A commit's patch id never changes (ids are content hashes), and working it out diffs every file
 * the commit touched. Remember it, so taking a snapshot after every command stays cheap.
 */
const PATCH_ID_CACHE = new Map<string, string>();
const PATCH_ID_CACHE_LIMIT = 4000;

function cachedPatchId(repo: GitRepository, id: string): string {
    const known = PATCH_ID_CACHE.get(id);
    if (known !== undefined) return known;
    if (PATCH_ID_CACHE.size >= PATCH_ID_CACHE_LIMIT) PATCH_ID_CACHE.clear();
    const patchId = repo.patchId(id);
    PATCH_ID_CACHE.set(id, patchId);
    return patchId;
}

const sortedKeys = <T>(record: Record<string, T>): Record<string, T> =>
    Object.fromEntries(Object.entries(record).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0)));

function readOperation(repo: GitRepository): RepoOperation | null {
    if (repo.getRebaseState()) return "rebase";
    if (repo.isMerging()) return "merge";
    const sequencer = repo.getSequencer();
    if (sequencer) return sequencer.kind;
    if (repo.getBisectState()) return "bisect";
    return null;
}

function readWork(repo: GitRepository): WorkState {
    const work: WorkState = { staged: [], modified: [], untracked: [], conflicted: [], removed: [] };
    for (const entry of repo.statusEntries()) {
        if (entry.index === "U") {
            work.conflicted.push(entry.path);
            continue;
        }
        if (entry.index !== " ") work.staged.push(entry.path);
        if (entry.index === "D") work.removed!.push(entry.path);
        if (entry.worktree === "?") work.untracked.push(entry.path);
        else if (entry.worktree !== " ") work.modified.push(entry.path);
    }
    return work;
}

/** Every local branch that has an upstream, and that upstream as Git names it ("origin/main"). */
function readUpstreams(repo: GitRepository): Record<string, string> {
    const upstreams: Record<string, string> = {};
    for (const branch of Object.keys(repo.getBranchHeads())) {
        const upstream = repo.getUpstream(branch);
        if (upstream) upstreams[branch] = GitRepository.upstreamRefName(upstream);
    }
    return sortedKeys(upstreams);
}

function readHead(repo: GitRepository): HeadRef {
    const head = repo.getHead();
    if (head.kind === "detached") return { kind: "detached", id: head.id };
    return { kind: "branch", name: head.name, id: repo.getBranchTip(head.name) };
}

/**
 * Everything the graph draws and the explanation talks about, read from the repository at this
 * moment. Pure reading: taking a snapshot never changes the repository.
 */
export function takeSnapshot(repo: GitRepository): RepoSnapshot {
    if (!repo.isInitialized()) {
        return {
            initialized: false,
            commits: {},
            branches: {},
            remoteBranches: {},
            tags: {},
            head: { kind: "branch", name: repo.getCurrentBranch(), id: null },
            work: { staged: [], modified: [], untracked: [], conflicted: [] },
            stashCount: 0,
            operation: null,
        };
    }

    const commits: Record<string, CommitInfo> = {};
    for (const [id, commit] of Object.entries(repo.getAllCommits())) {
        commits[id] = {
            id,
            shortId: repo.abbrev(id),
            parents: [...commit.parents],
            message: commit.message.split("\n")[0] ?? "",
            author: commit.author,
            timestamp: commit.timestamp.getTime(),
            seq: commit.seq,
            isMerge: commit.parents.length > 1,
            patchId: cachedPatchId(repo, id),
        };
    }

    return {
        initialized: true,
        commits,
        branches: sortedKeys(repo.getBranchHeads()),
        remoteBranches: sortedKeys(repo.getRemoteTrackingRefs()),
        tags: sortedKeys(Object.fromEntries(repo.getTags())),
        upstreams: readUpstreams(repo),
        head: readHead(repo),
        work: readWork(repo),
        stashCount: repo.getStashEntries().length,
        operation: readOperation(repo),
    };
}

/**
 * A short string that is equal for two snapshots exactly when the graph would draw the same thing
 * and the explanation would have nothing to say: commits, refs, HEAD, work state, stash, operation.
 */
export function snapshotSignature(snapshot: RepoSnapshot): string {
    const head =
        snapshot.head.kind === "branch" ? `b:${snapshot.head.name}:${snapshot.head.id}` : `d:${snapshot.head.id}`;
    return JSON.stringify([
        snapshot.initialized,
        Object.keys(snapshot.commits).sort(),
        snapshot.branches,
        snapshot.remoteBranches,
        snapshot.tags,
        head,
        snapshot.work,
        snapshot.stashCount,
        snapshot.operation,
    ]);
}

/** An empty, uninitialised snapshot: the state before `git init`. */
export const EMPTY_SNAPSHOT: RepoSnapshot = {
    initialized: false,
    commits: {},
    branches: {},
    remoteBranches: {},
    tags: {},
    head: { kind: "branch", name: "main", id: null },
    work: { staged: [], modified: [], untracked: [], conflicted: [] },
    stashCount: 0,
    operation: null,
};
