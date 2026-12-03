import { describe, it, expect } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { ProgressManager } from "~/models/ProgressManager";
import { CommandProcessor } from "~/models/CommandProcessor";
import { takeSnapshot, EMPTY_SNAPSHOT } from "~/lib/graph/snapshot";
import { diffSnapshots, unionAncestry } from "~/lib/graph/diff";
import type { CommitInfo, RepoSnapshot, WorkState } from "~/lib/graph/types";

function commit(seq: number, parents: number[], message = `c${seq}`, patchId = `p${seq}`): CommitInfo {
    return {
        id: `c${seq}`,
        shortId: `c${seq}`,
        parents: parents.map(p => `c${p}`),
        message,
        author: "You",
        timestamp: seq,
        seq,
        isMerge: parents.length > 1,
        patchId,
    };
}

const commits = (...list: CommitInfo[]): Record<string, CommitInfo> => Object.fromEntries(list.map(c => [c.id, c]));

const NO_WORK: WorkState = { staged: [], modified: [], untracked: [], conflicted: [] };

function snap(partial: Partial<RepoSnapshot> = {}): RepoSnapshot {
    return {
        initialized: true,
        commits: {},
        branches: {},
        remoteBranches: {},
        tags: {},
        head: { kind: "branch", name: "main", id: null },
        work: NO_WORK,
        stashCount: 0,
        operation: null,
        ...partial,
    };
}

/**
 *        c1 - c2 - c3          main
 *          \         \
 *           c4 ------ c5       feature (merge: first parent c4, second parent c3)
 */
const c1 = commit(1, []);
const c2 = commit(2, [1]);
const c3 = commit(3, [2]);
const c4 = commit(4, [1]);
const c5 = commit(5, [4, 3]);
const GRAPH = commits(c1, c2, c3, c4, c5);

describe("unionAncestry", () => {
    it("follows every parent, not just the first", () => {
        const ancestry = unionAncestry(snap({ commits: GRAPH }), snap());
        expect(ancestry.isAncestor("c3", "c5")).toBe(true);
        expect(ancestry.isAncestor("c2", "c5")).toBe(true);
        expect(ancestry.isAncestor("c4", "c3")).toBe(false);
        expect(ancestry.isAncestor("c5", "c5")).toBe(true);
        expect([...ancestry.reachable("c5")].sort()).toEqual(["c1", "c2", "c3", "c4", "c5"]);
    });

    it("joins the parents of commits that exist only before with those that exist only after", () => {
        const ancestry = unionAncestry(snap({ commits: commits(c1, c2) }), snap({ commits: commits(c1, c4) }));
        expect(ancestry.isAncestor("c1", "c2")).toBe(true);
        expect(ancestry.isAncestor("c1", "c4")).toBe(true);
        expect(ancestry.isAncestor("c2", "c4")).toBe(false);
    });

    it("knows nothing about unknown commits", () => {
        const ancestry = unionAncestry(snap(), snap());
        expect(ancestry.isAncestor("x", "y")).toBe(false);
        expect(ancestry.isAncestor("x", "x")).toBe(true);
    });
});

describe("diffSnapshots: refs", () => {
    it("reports nothing for identical snapshots", () => {
        const s = snap({ commits: GRAPH, branches: { main: "c3" }, head: { kind: "branch", name: "main", id: "c3" } });
        const diff = diffSnapshots(s, s);
        expect(diff).toEqual({
            initialized: false,
            added: [],
            lost: [],
            copies: {},
            branches: [],
            renamed: [],
            remoteBranches: [],
            tags: [],
            head: null,
            work: { staged: [], unstaged: [], changed: [], cleaned: [] },
            stash: 0,
            operation: null,
            conflicts: [],
            graphChanged: false,
            workChanged: false,
        });
    });

    it("classifies forward, backward, rewritten, created and deleted, sorted by name", () => {
        const before = snap({
            commits: GRAPH,
            branches: { zeta: "c2", alpha: "c4", gone: "c1", same: "c3", back: "c3" },
        });
        const after = snap({
            commits: GRAPH,
            branches: { zeta: "c3", alpha: "c3", fresh: "c2", same: "c3", back: "c1" },
        });
        expect(diffSnapshots(before, after).branches).toEqual([
            { name: "alpha", from: "c4", to: "c3", kind: "rewritten" },
            { name: "back", from: "c3", to: "c1", kind: "backward" },
            { name: "fresh", from: null, to: "c2", kind: "created" },
            { name: "gone", from: "c1", to: null, kind: "deleted" },
            { name: "zeta", from: "c2", to: "c3", kind: "forward" },
        ]);
    });

    it("counts a move to a merge through its second parent as forward", () => {
        const before = snap({ commits: GRAPH, branches: { main: "c3" } });
        const after = snap({ commits: GRAPH, branches: { main: "c5" } });
        expect(diffSnapshots(before, after).branches[0]!.kind).toBe("forward");
        expect(diffSnapshots(after, before).branches[0]!.kind).toBe("backward");
    });

    it("decides the kind with commits that only one side still knows", () => {
        // A reset: c3 is unreachable afterwards, but it still descends from c2.
        const before = snap({ commits: commits(c1, c2, c3), branches: { main: "c3" } });
        const after = snap({ commits: commits(c1, c2), branches: { main: "c2" } });
        expect(diffSnapshots(before, after).branches).toEqual([
            { name: "main", from: "c3", to: "c2", kind: "backward" },
        ]);
        // And back again (git reset --hard ORIG_HEAD): c3 is only in `after`.
        expect(diffSnapshots(after, before).branches).toEqual([
            { name: "main", from: "c2", to: "c3", kind: "forward" },
        ]);
    });

    it("a rebase or amend is rewritten", () => {
        const amended = commit(6, [1], "c2 better");
        const before = snap({ commits: commits(c1, c2), branches: { main: "c2" } });
        const after = snap({ commits: commits(c1, amended), branches: { main: "c6" } });
        expect(diffSnapshots(before, after).branches[0]!.kind).toBe("rewritten");
    });

    it("moves remote-tracking branches and tags the same way", () => {
        const before = snap({ commits: GRAPH, remoteBranches: { "origin/main": "c2" }, tags: { v1: "c1", old: "c2" } });
        const after = snap({
            commits: GRAPH,
            remoteBranches: { "origin/main": "c3", "origin/x": "c4" },
            tags: { v1: "c4" },
        });
        const diff = diffSnapshots(before, after);
        expect(diff.remoteBranches).toEqual([
            { name: "origin/main", from: "c2", to: "c3", kind: "forward" },
            { name: "origin/x", from: null, to: "c4", kind: "created" },
        ]);
        expect(diff.tags).toEqual([
            { name: "old", from: "c2", to: null, kind: "deleted" },
            { name: "v1", from: "c1", to: "c4", kind: "forward" },
        ]);
        expect(diff.graphChanged).toBe(true);
    });
});

describe("diffSnapshots: renames", () => {
    it("pairs a deleted and a created branch on the same commit, and takes both out of the moves", () => {
        const before = snap({ commits: GRAPH, branches: { main: "c3", old: "c4" } });
        const after = snap({ commits: GRAPH, branches: { main: "c3", new: "c4" } });
        const diff = diffSnapshots(before, after);
        expect(diff.renamed).toEqual([{ from: "old", to: "new", id: "c4" }]);
        expect(diff.branches).toEqual([]);
        expect(diff.graphChanged).toBe(true);
    });

    it("pairs one to one: a second deletion on the same commit stays a deletion", () => {
        const before = snap({ commits: GRAPH, branches: { a: "c4", b: "c4" } });
        const after = snap({ commits: GRAPH, branches: { c: "c4" } });
        const diff = diffSnapshots(before, after);
        expect(diff.renamed).toEqual([{ from: "a", to: "c", id: "c4" }]);
        expect(diff.branches).toEqual([{ name: "b", from: "c4", to: null, kind: "deleted" }]);
    });

    it("pairs several renames by name", () => {
        const before = snap({ commits: GRAPH, branches: { a: "c4", b: "c4" } });
        const after = snap({ commits: GRAPH, branches: { x: "c4", y: "c4" } });
        expect(diffSnapshots(before, after).renamed).toEqual([
            { from: "a", to: "x", id: "c4" },
            { from: "b", to: "y", id: "c4" },
        ]);
    });

    it("does not pair a deletion and a creation on different commits", () => {
        const before = snap({ commits: GRAPH, branches: { old: "c4" } });
        const after = snap({ commits: GRAPH, branches: { new: "c3" } });
        const diff = diffSnapshots(before, after);
        expect(diff.renamed).toEqual([]);
        expect(diff.branches.map(move => move.kind)).toEqual(["created", "deleted"]);
    });

    it("never pairs remote-tracking branches or tags", () => {
        const before = snap({ commits: GRAPH, remoteBranches: { "origin/a": "c4" }, tags: { t1: "c4" } });
        const after = snap({ commits: GRAPH, remoteBranches: { "origin/b": "c4" }, tags: { t2: "c4" } });
        const diff = diffSnapshots(before, after);
        expect(diff.renamed).toEqual([]);
        expect(diff.remoteBranches).toHaveLength(2);
        expect(diff.tags).toHaveLength(2);
    });
});

describe("diffSnapshots: commits and copies", () => {
    it("lists added and lost commits oldest first", () => {
        const before = snap({ commits: commits(c1, c3, c2) });
        const after = snap({ commits: commits(c5, c1, c4) });
        const diff = diffSnapshots(before, after);
        expect(diff.added).toEqual(["c4", "c5"]);
        expect(diff.lost).toEqual(["c2", "c3"]);
    });

    it("finds the copies a rebase leaves behind", () => {
        // c2 and c3 replayed onto c4 as c6 and c7.
        const before = snap({ commits: commits(c1, c2, c3, c4) });
        const c6 = commit(6, [4], "c2", "p2");
        const c7 = commit(7, [6], "c3", "p3");
        const after = snap({ commits: commits(c1, c4, c6, c7) });
        const diff = diffSnapshots(before, after);
        expect(diff.copies).toEqual({ c6: "c2", c7: "c3" });
        expect(diff.lost).toEqual(["c2", "c3"]);
    });

    it("finds a cherry-pick of a commit that stays reachable", () => {
        const before = snap({ commits: commits(c1, c2, c4) });
        const pick = commit(6, [4], "c2", "p2");
        const after = snap({ commits: commits(c1, c2, c4, pick) });
        expect(diffSnapshots(before, after).copies).toEqual({ c6: "c2" });
    });

    it("needs the same subject as well as the same patch", () => {
        const before = snap({ commits: commits(c1, c2) });
        const reworded = commit(6, [1], "c2, reworded", "p2");
        const after = snap({ commits: commits(c1, reworded) });
        expect(diffSnapshots(before, after).copies).toEqual({});
    });

    it("prefers a lost original over one that is still reachable", () => {
        // c2 (reachable) and c3 (lost) have the same patch and subject; the new c6 copies the lost one.
        const twinA = commit(2, [1], "same", "pX");
        const twinB = commit(3, [1], "same", "pX");
        const before = snap({ commits: commits(c1, twinA, twinB) });
        const copy = commit(6, [1], "same", "pX");
        const after = snap({ commits: commits(c1, twinA, copy) });
        expect(diffSnapshots(before, after).copies).toEqual({ c6: "c3" });
    });

    it("among equals prefers the newest original", () => {
        const twinA = commit(2, [1], "same", "pX");
        const twinB = commit(3, [1], "same", "pX");
        const before = snap({ commits: commits(c1, twinA, twinB) });
        const copy = commit(6, [1], "same", "pX");
        const after = snap({ commits: commits(c1, twinA, twinB, copy) });
        expect(diffSnapshots(before, after).copies).toEqual({ c6: "c3" });
    });

    it("never maps two added commits to the same original, and pairs look-alikes in order", () => {
        const twinA = commit(2, [1], "same", "pX");
        const twinB = commit(3, [2], "same", "pX");
        const before = snap({ commits: commits(c1, twinA, twinB) });
        const copyA = commit(6, [1], "same", "pX");
        const copyB = commit(7, [6], "same", "pX");
        const copyC = commit(8, [7], "same", "pX");
        const after = snap({ commits: commits(c1, copyA, copyB, copyC) });
        expect(diffSnapshots(before, after).copies).toEqual({ c7: "c2", c8: "c3" });

        const afterTwo = snap({ commits: commits(c1, copyA, copyB) });
        expect(diffSnapshots(before, afterTwo).copies).toEqual({ c6: "c2", c7: "c3" });
    });

    it("never copies a commit that was itself added in this step", () => {
        const before = snap({ commits: commits(c1) });
        const a = commit(2, [1], "same", "pX");
        const b = commit(3, [2], "same", "pX");
        expect(diffSnapshots(before, snap({ commits: commits(c1, a, b) })).copies).toEqual({});
    });

    it("does not pair commits that change nothing", () => {
        const empty = commit(2, [1], "wip", "");
        const before = snap({ commits: commits(c1, empty) });
        const again = commit(3, [2], "wip", "");
        expect(diffSnapshots(before, snap({ commits: commits(c1, empty, again) })).copies).toEqual({});
    });
});

describe("diffSnapshots: HEAD", () => {
    const base = { commits: GRAPH, branches: { main: "c3", feature: "c5" } };

    it("is null when HEAD stays on the same branch at the same commit", () => {
        const s = snap({ ...base, head: { kind: "branch", name: "main", id: "c3" } });
        expect(diffSnapshots(s, s).head).toBeNull();
    });

    it("moves with its branch", () => {
        const before = snap({ ...base, head: { kind: "branch", name: "main", id: "c2" } });
        const after = snap({ ...base, head: { kind: "branch", name: "main", id: "c3" } });
        expect(diffSnapshots(before, after).head).toEqual({
            before: before.head,
            after: after.head,
            moved: true,
            switched: false,
        });
    });

    it("switches to another branch", () => {
        const before = snap({ ...base, head: { kind: "branch", name: "main", id: "c3" } });
        const after = snap({ ...base, head: { kind: "branch", name: "feature", id: "c5" } });
        expect(diffSnapshots(before, after).head).toMatchObject({ moved: true, switched: true });
    });

    it("switches without moving to a branch on the same commit", () => {
        const before = snap({ ...base, head: { kind: "branch", name: "main", id: "c3" } });
        const after = snap({ ...base, head: { kind: "branch", name: "other", id: "c3" } });
        expect(diffSnapshots(before, after).head).toMatchObject({ moved: false, switched: true });
    });

    it("detaches and reattaches", () => {
        const attached = snap({ ...base, head: { kind: "branch", name: "main", id: "c3" } });
        const detached = snap({ ...base, head: { kind: "detached", id: "c3" } });
        expect(diffSnapshots(attached, detached).head).toMatchObject({ moved: false, switched: true });
        expect(diffSnapshots(detached, attached).head).toMatchObject({ moved: false, switched: true });
    });

    it("moves a detached HEAD without switching", () => {
        const before = snap({ ...base, head: { kind: "detached", id: "c1" } });
        const after = snap({ ...base, head: { kind: "detached", id: "c2" } });
        expect(diffSnapshots(before, after).head).toMatchObject({ moved: true, switched: false });
    });

    it("moves when an unborn branch gets its first commit", () => {
        const before = snap({ head: { kind: "branch", name: "main", id: null } });
        const after = snap({
            commits: commits(c1),
            branches: { main: "c1" },
            head: { kind: "branch", name: "main", id: "c1" },
        });
        expect(diffSnapshots(before, after).head).toMatchObject({ moved: true, switched: false });
    });

    it("switches between unborn branches without moving", () => {
        const before = snap({ head: { kind: "branch", name: "main", id: null } });
        const after = snap({ head: { kind: "branch", name: "feature", id: null } });
        const diff = diffSnapshots(before, after);
        expect(diff.head).toMatchObject({ moved: false, switched: true });
        expect(diff.graphChanged).toBe(true);
    });
});

describe("diffSnapshots: work, stash, operation", () => {
    it("compares the path lists as sets", () => {
        const before = snap({
            work: { staged: ["b", "a"], modified: ["m", "x"], untracked: ["u"], conflicted: [] },
        });
        const after = snap({
            work: { staged: ["c", "a"], modified: ["u", "n"], untracked: ["x"], conflicted: [] },
        });
        const diff = diffSnapshots(before, after);
        expect(diff.work).toEqual({ staged: ["c"], unstaged: ["b"], changed: ["n"], cleaned: ["m"] });
        expect(diff.workChanged).toBe(true);
        expect(diff.graphChanged).toBe(false);
    });

    it("sorts the path lists", () => {
        const after = snap({
            work: { staged: ["z", "b", "m"], modified: ["y", "a"], untracked: ["c"], conflicted: [] },
        });
        const diff = diffSnapshots(snap(), after);
        expect(diff.work.staged).toEqual(["b", "m", "z"]);
        expect(diff.work.changed).toEqual(["a", "c", "y"]);
    });

    it("a change in conflicted paths alone is a work change", () => {
        const before = snap({ work: { ...NO_WORK, conflicted: ["a"] } });
        const after = snap({ work: { ...NO_WORK, conflicted: ["b", "a"] } });
        const diff = diffSnapshots(before, after);
        expect(diff.workChanged).toBe(true);
        expect(diff.conflicts).toEqual(["a", "b"]);
        expect(diffSnapshots(after, after).workChanged).toBe(false);
        expect(diffSnapshots(after, after).conflicts).toEqual(["a", "b"]);
    });

    it("reports the stash delta and operation changes", () => {
        const before = snap({ stashCount: 2, operation: null });
        const after = snap({ stashCount: 1, operation: "merge" });
        const diff = diffSnapshots(before, after);
        expect(diff.stash).toBe(-1);
        expect(diff.operation).toEqual({ before: null, after: "merge" });
        expect(diffSnapshots(after, after).operation).toBeNull();
        expect(diff.graphChanged).toBe(false);
        expect(diff.workChanged).toBe(false);
    });

    it("initialized is only true for the step that created the repository", () => {
        const fresh = snap({ head: { kind: "branch", name: "main", id: null } });
        const diff = diffSnapshots(EMPTY_SNAPSHOT, fresh);
        expect(diff.initialized).toBe(true);
        expect(diff.graphChanged).toBe(true);
        expect(diff.head).toBeNull();
        expect(diffSnapshots(fresh, fresh).initialized).toBe(false);
        expect(diffSnapshots(fresh, EMPTY_SNAPSHOT).initialized).toBe(false);
    });
});

describe("diffSnapshots on the real engine", () => {
    function session() {
        const fs = new FileSystem();
        const repo = new GitRepository(fs);
        const cp = new CommandProcessor(fs, repo, new ProgressManager());
        const step = (command: string) => {
            const before = takeSnapshot(repo);
            cp.processCommand(command);
            return diffSnapshots(before, takeSnapshot(repo));
        };
        return { fs, repo, cp, step };
    }

    it("git init, add and the first commit", () => {
        const { fs, repo, step } = session();
        expect(step("git init")).toMatchObject({ initialized: true, added: [], head: null });
        fs.writeFile("/a.txt", "a");
        const added = step("git add a.txt");
        expect(added.work).toEqual({ staged: ["a.txt"], unstaged: [], changed: [], cleaned: ["a.txt"] });
        expect(added.graphChanged).toBe(false);
        const first = step('git commit -m "first"');
        const id = repo.getHeadCommitId()!;
        expect(first.added).toEqual([id]);
        expect(first.branches).toEqual([{ name: "main", from: null, to: id, kind: "created" }]);
        expect(first.head).toMatchObject({ moved: true, switched: false });
        expect(first.work.unstaged).toEqual(["a.txt"]);
    });

    it("an amend without changes is a copy of the commit it replaces", () => {
        const { fs, repo, cp, step } = session();
        cp.processCommand("git init");
        fs.writeFile("/a.txt", "a");
        cp.processCommand("git add a.txt");
        cp.processCommand('git commit -m "first"');
        const old = repo.getHeadCommitId()!;
        const diff = step("git commit --amend --no-edit");
        const amended = repo.getHeadCommitId()!;
        expect(amended).not.toBe(old);
        expect(diff.copies).toEqual({ [amended]: old });
        expect(diff.lost).toEqual([old]);
        expect(diff.branches).toEqual([{ name: "main", from: old, to: amended, kind: "rewritten" }]);
    });

    it("git branch -m is a rename, and HEAD switches with it", () => {
        const { fs, cp, step } = session();
        cp.processCommand("git init");
        fs.writeFile("/a.txt", "a");
        cp.processCommand("git add a.txt");
        cp.processCommand('git commit -m "first"');
        const diff = step("git branch -m trunk");
        expect(diff.renamed).toHaveLength(1);
        expect(diff.renamed[0]).toMatchObject({ from: "main", to: "trunk" });
        expect(diff.branches).toEqual([]);
        expect(diff.head).toMatchObject({ moved: false, switched: true });
    });

    it("a rebase of several commits pairs each copy with its own original, in order", () => {
        const { fs, repo, cp, step } = session();
        cp.processCommand("git init");
        fs.writeFile("/a.txt", "a");
        cp.processCommand("git add a.txt");
        cp.processCommand('git commit -m "first"');
        cp.processCommand("git switch -c feature/x");
        const originals: string[] = [];
        for (const name of ["b", "c"]) {
            fs.writeFile(`/${name}.txt`, name);
            cp.processCommand(`git add ${name}.txt`);
            cp.processCommand(`git commit -m "add ${name}"`);
            originals.push(repo.getHeadCommitId()!);
        }
        cp.processCommand("git switch main");
        fs.writeFile("/m.txt", "m");
        cp.processCommand("git add m.txt");
        cp.processCommand('git commit -m "main work"');
        cp.processCommand("git switch feature/x");
        const diff = step("git rebase main");
        const copyOfC = repo.getHeadCommitId()!;
        const copyOfB = repo.getCommit(copyOfC)!.parents[0]!;
        expect(diff.copies).toEqual({ [copyOfB]: originals[0], [copyOfC]: originals[1] });
        expect(diff.lost).toEqual(originals);
        expect(diff.branches).toEqual([{ name: "feature/x", from: originals[1], to: copyOfC, kind: "rewritten" }]);
    });
});

describe("diffSnapshots: adversarial shapes", () => {
    it("counts a move to an octopus merge through its third parent as forward", () => {
        const octopus = commit(6, [3, 4, 2]);
        const before = snap({ commits: GRAPH, branches: { side: "c2" } });
        const after = snap({ commits: { ...GRAPH, c6: octopus }, branches: { side: "c6" } });
        expect(diffSnapshots(before, after).branches).toEqual([
            { name: "side", from: "c2", to: "c6", kind: "forward" },
        ]);
    });

    it("calls a move between commits it knows nothing about rewritten, without failing", () => {
        const before = snap({ branches: { main: "ghost1" } });
        const after = snap({ branches: { main: "ghost2" } });
        expect(diffSnapshots(before, after).branches).toEqual([
            { name: "main", from: "ghost1", to: "ghost2", kind: "rewritten" },
        ]);
    });

    it("a branch deleted while another moves onto its commit is not a rename", () => {
        const before = snap({ commits: GRAPH, branches: { a: "c4", b: "c3" } });
        const after = snap({ commits: GRAPH, branches: { b: "c4" } });
        const diff = diffSnapshots(before, after);
        expect(diff.renamed).toEqual([]);
        expect(diff.branches.map(move => `${move.name}:${move.kind}`)).toEqual(["a:deleted", "b:rewritten"]);
    });

    it("HEAD leaving a detached commit for a branch on the same commit switches without moving", () => {
        const before = snap({ commits: GRAPH, branches: { main: "c3" }, head: { kind: "detached", id: "c3" } });
        const after = snap({ ...before, head: { kind: "branch", name: "main", id: "c3" } });
        expect(diffSnapshots(before, after).head).toMatchObject({ moved: false, switched: true });
    });

    it("a path that stays dirty (untracked, then modified) is neither changed nor cleaned", () => {
        const before = snap({ work: { ...NO_WORK, untracked: ["a.txt"] } });
        const after = snap({ work: { ...NO_WORK, staged: ["a.txt"], modified: ["a.txt"] } });
        const diff = diffSnapshots(before, after);
        expect(diff.work).toEqual({ staged: ["a.txt"], unstaged: [], changed: [], cleaned: [] });
        expect(diff.workChanged).toBe(true);
    });

    it("a staged path that turns into a conflict leaves the staged list and is reported as a conflict", () => {
        const before = snap({ work: { ...NO_WORK, staged: ["a.txt"] } });
        const after = snap({ work: { ...NO_WORK, conflicted: ["a.txt"] } });
        const diff = diffSnapshots(before, after);
        expect(diff.work.unstaged).toEqual(["a.txt"]);
        expect(diff.conflicts).toEqual(["a.txt"]);
        expect(diff.workChanged).toBe(true);
        expect(diff.graphChanged).toBe(false);
    });

    it("an empty commit is never matched as the copy of another empty commit, even across branches", () => {
        const emptyA = commit(6, [3], "wip", "");
        const emptyB = commit(7, [4], "wip", "");
        const before = snap({ commits: { ...GRAPH, c6: emptyA }, branches: { main: "c6", feature: "c4" } });
        const after = snap({
            commits: { ...GRAPH, c6: emptyA, c7: emptyB },
            branches: { main: "c6", feature: "c7" },
        });
        expect(diffSnapshots(before, after).copies).toEqual({});
    });
});
