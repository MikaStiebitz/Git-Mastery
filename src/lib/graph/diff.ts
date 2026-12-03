import type { CommitInfo, GraphDiff, HeadRef, RefMove, RefMoveKind, RepoSnapshot } from "./types";

/**
 * What one command changed: the difference between the snapshot before it and the one after it.
 *
 * Everything here is derived from the two snapshots alone, never from the command text, so an alias,
 * a chained line or a gesture is described by what it really did. The explanation (explain.ts) and
 * the animation both read this instead of comparing snapshots themselves.
 */

/** Ancestry over both snapshots: a commit that only exists before the step still has its parents. */
export interface Ancestry {
    /** True when `ancestor` is `descendant` or reachable from it through any parent. */
    isAncestor(ancestor: string, descendant: string): boolean;
    /** Every commit reachable from `id` through any parent, `id` included. */
    reachable(id: string): ReadonlySet<string>;
}

/**
 * Builds the ancestry of the union of both snapshots' commits. The old end of a rewritten ref may
 * only exist in `before` and the new end only in `after`, so neither snapshot alone can tell whether
 * a move went forward, backward or sideways.
 */
export function unionAncestry(before: RepoSnapshot, after: RepoSnapshot): Ancestry {
    const parents = new Map<string, readonly string[]>();
    for (const commit of Object.values(before.commits)) parents.set(commit.id, commit.parents);
    for (const commit of Object.values(after.commits)) parents.set(commit.id, commit.parents);

    const cache = new Map<string, Set<string>>();
    const reachable = (id: string): ReadonlySet<string> => {
        const known = cache.get(id);
        if (known) return known;
        const seen = new Set<string>();
        const stack = [id];
        while (stack.length > 0) {
            const next = stack.pop()!;
            if (seen.has(next)) continue;
            seen.add(next);
            for (const parent of parents.get(next) ?? []) if (!seen.has(parent)) stack.push(parent);
        }
        cache.set(id, seen);
        return seen;
    };

    return {
        isAncestor: (ancestor, descendant) => ancestor === descendant || reachable(descendant).has(ancestor),
        reachable,
    };
}

const byName = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** Orders commit ids oldest first; the id breaks ties so the order never depends on object key order. */
function bySeq(commits: Record<string, CommitInfo>): (a: string, b: string) => number {
    return (a, b) => (commits[a]?.seq ?? 0) - (commits[b]?.seq ?? 0) || byName(a, b);
}

function moveKind(from: string | null, to: string | null, ancestry: Ancestry): RefMoveKind {
    if (from === null) return "created";
    if (to === null) return "deleted";
    if (ancestry.isAncestor(from, to)) return "forward";
    if (ancestry.isAncestor(to, from)) return "backward";
    return "rewritten";
}

/** Every ref whose commit changed, sorted by name. Refs that kept their commit are not moves. */
function refMoves(before: Record<string, string>, after: Record<string, string>, ancestry: Ancestry): RefMove[] {
    const names = new Set([...Object.keys(before), ...Object.keys(after)]);
    const moves: RefMove[] = [];
    for (const name of [...names].sort(byName)) {
        const from = before[name] ?? null;
        const to = after[name] ?? null;
        if (from === to) continue;
        moves.push({ name, from, to, kind: moveKind(from, to, ancestry) });
    }
    return moves;
}

/**
 * `git branch -m old new` deletes one ref and creates another on the same commit. Pair those one to
 * one (by name, so the pairing is stable) and take them out of the branch moves, so the graph can
 * slide the label instead of dropping one and growing another.
 */
function extractRenames(moves: RefMove[]): { moves: RefMove[]; renamed: GraphDiff["renamed"] } {
    const created = moves.filter(move => move.kind === "created");
    const paired = new Set<RefMove>();
    const renamed: GraphDiff["renamed"] = [];
    for (const deleted of moves) {
        if (deleted.kind !== "deleted" || deleted.from === null) continue;
        const partner = created.find(move => !paired.has(move) && move.to === deleted.from);
        if (!partner) continue;
        paired.add(deleted);
        paired.add(partner);
        renamed.push({ from: deleted.name, to: partner.name, id: deleted.from });
    }
    return { moves: moves.filter(move => !paired.has(move)), renamed };
}

/**
 * Added commit → the commit it copies. A copy has the same patch id and the same subject as a commit
 * that existed before the step. A lost original is preferred (that is what rebase and amend leave
 * behind), then the newest one. Newest copies are matched first, so when several commits look alike
 * the copies pair with the originals in order instead of crosswise.
 *
 * Commits that change nothing (an empty patch) are never paired: two empty "wip" commits are not
 * copies of each other, they just say nothing.
 */
function findCopies(before: RepoSnapshot, after: RepoSnapshot, added: string[], lost: ReadonlySet<string>) {
    const copies: Record<string, string> = {};
    const used = new Set<string>();
    const candidates = Object.values(before.commits);
    for (const id of [...added].reverse()) {
        const copy = after.commits[id];
        if (!copy || copy.patchId === "") continue;
        let best: CommitInfo | null = null;
        for (const original of candidates) {
            if (used.has(original.id)) continue;
            if (original.patchId !== copy.patchId || original.message !== copy.message) continue;
            if (!best) {
                best = original;
                continue;
            }
            const lostRank = Number(lost.has(original.id)) - Number(lost.has(best.id));
            if (lostRank > 0 || (lostRank === 0 && original.seq > best.seq)) best = original;
        }
        if (best) {
            copies[id] = best.id;
            used.add(best.id);
        }
    }
    return copies;
}

function sameHead(a: HeadRef, b: HeadRef): boolean {
    if (a.kind !== b.kind || a.id !== b.id) return false;
    return a.kind === "detached" || a.name === (b as { name: string }).name;
}

function headDiff(before: HeadRef, after: HeadRef): GraphDiff["head"] {
    if (sameHead(before, after)) return null;
    const switched =
        before.kind !== after.kind ||
        (before.kind === "branch" && after.kind === "branch" && before.name !== after.name);
    return { before, after, moved: before.id !== after.id, switched };
}

/** `a` minus `b`, sorted. */
function minus(a: Iterable<string>, b: Iterable<string>): string[] {
    const exclude = new Set(b);
    return [...new Set(a)].filter(path => !exclude.has(path)).sort(byName);
}

function sameSet(a: readonly string[], b: readonly string[]): boolean {
    const set = new Set(a);
    return set.size === new Set(b).size && b.every(item => set.has(item));
}

/** Describes what changed between two snapshots of the same repository. */
export function diffSnapshots(before: RepoSnapshot, after: RepoSnapshot): GraphDiff {
    const ancestry = unionAncestry(before, after);

    const added = Object.keys(after.commits)
        .filter(id => !(id in before.commits))
        .sort(bySeq(after.commits));
    const lost = Object.keys(before.commits)
        .filter(id => !(id in after.commits))
        .sort(bySeq(before.commits));
    const copies = findCopies(before, after, added, new Set(lost));

    const { moves: branches, renamed } = extractRenames(refMoves(before.branches, after.branches, ancestry));
    const remoteBranches = refMoves(before.remoteBranches, after.remoteBranches, ancestry);
    const tags = refMoves(before.tags, after.tags, ancestry);
    const head = headDiff(before.head, after.head);

    const dirtyBefore = [...before.work.modified, ...before.work.untracked];
    const dirtyAfter = [...after.work.modified, ...after.work.untracked];
    const work: GraphDiff["work"] = {
        staged: minus(after.work.staged, before.work.staged),
        unstaged: minus(before.work.staged, after.work.staged),
        changed: minus(dirtyAfter, dirtyBefore),
        cleaned: minus(dirtyBefore, dirtyAfter),
    };

    const initialized = !before.initialized && after.initialized;
    // `git init` counts: the graph goes from "no repository" to an empty one with an unborn HEAD.
    const graphChanged =
        initialized ||
        added.length > 0 ||
        lost.length > 0 ||
        branches.length > 0 ||
        renamed.length > 0 ||
        remoteBranches.length > 0 ||
        tags.length > 0 ||
        head !== null;
    // Unmerged entries live in the index too: resolving a conflict changes the staging area even
    // when the path shows up in none of the other lists.
    const workChanged =
        work.staged.length > 0 ||
        work.unstaged.length > 0 ||
        work.changed.length > 0 ||
        work.cleaned.length > 0 ||
        !sameSet(before.work.conflicted, after.work.conflicted);

    return {
        initialized,
        added,
        lost,
        copies,
        branches,
        renamed,
        remoteBranches,
        tags,
        head,
        work,
        stash: after.stashCount - before.stashCount,
        operation: before.operation === after.operation ? null : { before: before.operation, after: after.operation },
        conflicts: [...after.work.conflicted].sort(byName),
        graphChanged,
        workChanged,
    };
}
