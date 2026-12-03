import { describe, expect, it } from "vitest";
import { gestureFor, historyOf } from "~/lib/graph/drop";
import type { CommitInfo, RepoSnapshot } from "~/lib/graph/types";

const commit = (id: string, seq: number, parents: string[]): CommitInfo => ({
    id,
    shortId: id.slice(0, 7),
    parents,
    message: `commit ${seq}`,
    author: "Sam",
    timestamp: seq * 1000,
    seq,
    isMerge: parents.length > 1,
    patchId: `p${seq}`,
});

/**
 *   a ─ b ─ c   main
 *        ╲
 *         d     feature
 */
const commits = {
    a: commit("a", 1, []),
    b: commit("b", 2, ["a"]),
    c: commit("c", 3, ["b"]),
    d: commit("d", 4, ["b"]),
};

const snapshot = (head: RepoSnapshot["head"]): RepoSnapshot => ({
    initialized: true,
    commits,
    branches: { main: "c", feature: "d" },
    remoteBranches: {},
    tags: {},
    head,
    work: { staged: [], modified: [], untracked: [], conflicted: [] },
    stashCount: 0,
    operation: null,
});

const onMain = snapshot({ kind: "branch", name: "main", id: "c" });
const detached = snapshot({ kind: "detached", id: "b" });

describe("gestureFor", () => {
    it("moves HEAD onto a branch or a commit", () => {
        expect(gestureFor({ type: "head" }, "branch:feature", onMain)).toEqual({
            type: "moveHead",
            to: { kind: "branch", name: "feature" },
        });
        expect(gestureFor({ type: "head" }, "commit:a", onMain)).toEqual({
            type: "moveHead",
            to: { kind: "commit", id: "a" },
        });
    });

    it("never drops HEAD onto itself", () => {
        expect(gestureFor({ type: "head" }, "head", onMain)).toBeNull();
    });

    it("moves a branch label onto a commit", () => {
        expect(gestureFor({ type: "branch", name: "feature" }, "commit:c", onMain)).toEqual({
            type: "moveBranch",
            branch: "feature",
            to: "c",
        });
    });

    it("brings one branch onto another, and onto HEAD's branch when dropped on HEAD", () => {
        expect(gestureFor({ type: "branch", name: "feature" }, "branch:main", onMain)).toEqual({
            type: "branchOntoBranch",
            source: "feature",
            target: "main",
        });
        expect(gestureFor({ type: "branch", name: "feature" }, "head", onMain)).toEqual({
            type: "branchOntoBranch",
            source: "feature",
            target: "main",
        });
    });

    it("does not drop a branch on itself, or on a detached HEAD", () => {
        expect(gestureFor({ type: "branch", name: "main" }, "branch:main", onMain)).toBeNull();
        expect(gestureFor({ type: "branch", name: "main" }, "head", onMain)).toBeNull();
        expect(gestureFor({ type: "branch", name: "feature" }, "head", detached)).toBeNull();
    });

    it("brings a commit to HEAD: dropped on HEAD, on the checked-out branch or on HEAD's commit", () => {
        const pick = { type: "commitOntoHead", commit: "d" };
        expect(gestureFor({ type: "commit", id: "d" }, "head", onMain)).toEqual(pick);
        expect(gestureFor({ type: "commit", id: "d" }, "branch:main", onMain)).toEqual(pick);
        expect(gestureFor({ type: "commit", id: "d" }, "commit:c", onMain)).toEqual(pick);
    });

    it("ignores a commit dropped on another branch, on an unrelated commit or on itself", () => {
        expect(gestureFor({ type: "commit", id: "c" }, "branch:feature", onMain)).toBeNull();
        expect(gestureFor({ type: "commit", id: "d" }, "commit:a", onMain)).toBeNull();
        expect(gestureFor({ type: "commit", id: "c" }, "commit:c", onMain)).toBeNull();
    });

    it("works with branch names that contain slashes", () => {
        expect(gestureFor({ type: "head" }, "branch:feature/login", onMain)).toEqual({
            type: "moveHead",
            to: { kind: "branch", name: "feature/login" },
        });
    });
});

describe("historyOf", () => {
    it("collects every commit reachable from the tip", () => {
        expect(historyOf(commits, "d")).toEqual(new Set(["d", "b", "a"]));
        expect(historyOf(commits, "c")).toEqual(new Set(["c", "b", "a"]));
    });

    it("follows every parent of a merge", () => {
        const merged = { ...commits, m: commit("m", 5, ["c", "d"]) };
        expect(historyOf(merged, "m")).toEqual(new Set(["m", "c", "d", "b", "a"]));
    });

    it("returns null without a tip", () => {
        expect(historyOf(commits, undefined)).toBeNull();
    });
});
