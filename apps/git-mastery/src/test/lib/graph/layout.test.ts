import { describe, it, expect } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { ProgressManager } from "~/models/ProgressManager";
import { CommandProcessor } from "~/models/CommandProcessor";
import { takeSnapshot } from "~/lib/graph/snapshot";
import { layoutGraph } from "~/lib/graph/layout";
import { branchRole, remoteBranchRole } from "~/lib/graph/legend";
import type { CommitInfo, GraphLayout, HeadRef, LayoutInput, RepoSnapshot } from "~/lib/graph/types";

// ── Helpers ──────────────────────────────────────────────────────────────────────────────────

/** A real repository, driven by the commands a player types. */
class Sandbox {
    readonly fs = new FileSystem();
    readonly repo = new GitRepository(this.fs);
    private readonly cp = new CommandProcessor(this.fs, this.repo, new ProgressManager());
    private files = 0;

    constructor(init = true) {
        if (init) this.run("git init");
    }

    run(command: string): string[] {
        return this.cp.processCommand(command);
    }

    /** Commits a new file (never a conflict), returns the new commit's id. */
    commit(message: string): string {
        const path = `f${this.files++}.txt`;
        this.fs.writeFile(`/${path}`, message);
        this.run(`git add ${path}`);
        this.run(`git commit -m "${message}"`);
        return this.id("HEAD");
    }

    id(revision: string): string {
        const id = this.repo.resolveCommit(revision);
        if (!id) throw new Error(`unknown revision ${revision}`);
        return id;
    }

    snapshot(): RepoSnapshot {
        return takeSnapshot(this.repo);
    }

    layout(draft = false): GraphLayout {
        return layoutGraph(inputOf(this.snapshot(), draft));
    }

    /** Ends a merge, rebase or pick that stopped, so the next random step starts clean. */
    settle(): void {
        const operation = this.snapshot().operation;
        if (operation === "merge") this.run("git merge --abort");
        else if (operation === "rebase") this.run("git rebase --abort");
        else if (operation === "cherry-pick") this.run("git cherry-pick --abort");
        else if (operation === "revert") this.run("git revert --abort");
        if (this.snapshot().operation !== null) throw new Error(`could not end ${operation}`);
    }
}

function inputOf(snapshot: RepoSnapshot, draft = false): LayoutInput {
    return {
        commits: snapshot.commits,
        branches: snapshot.branches,
        remoteBranches: snapshot.remoteBranches,
        tags: snapshot.tags,
        head: snapshot.head,
        draft,
    };
}

/** A hand-written history: `[id, ...parents]`, in creation order. */
function history(...commits: [string, ...string[]][]): Record<string, CommitInfo> {
    return Object.fromEntries(
        commits.map(([id, ...parents], index) => [
            id,
            {
                id,
                shortId: id,
                parents,
                message: id,
                author: "Test",
                timestamp: index * 1000,
                seq: index + 1,
                isMerge: parents.length > 1,
                patchId: id,
            },
        ]),
    );
}

function handInput(commits: Record<string, CommitInfo>, refs: Partial<LayoutInput> = {}): LayoutInput {
    return {
        commits,
        branches: {},
        remoteBranches: {},
        tags: {},
        head: { kind: "branch", name: "main", id: null },
        ...refs,
    };
}

const positions = (layout: GraphLayout): Record<string, [row: number, lane: number]> =>
    Object.fromEntries(Object.values(layout.commits).map(c => [c.id, [c.row, c.lane]]));

const laneOf = (layout: GraphLayout, id: string): number => layout.commits[id]!.lane;

/** Every commit that was there keeps its row and lane; new commits only add rows at the bottom. */
function expectGrowthOnly(before: GraphLayout, after: GraphLayout): void {
    const kept = before.order.filter(id => id in after.commits);
    expect(kept).toEqual(before.order);
    for (const id of before.order) {
        expect([id, after.commits[id]!.row, after.commits[id]!.lane]).toEqual([
            id,
            before.commits[id]!.row,
            before.commits[id]!.lane,
        ]);
    }
    for (const id of after.order.filter(id => !(id in before.commits))) {
        expect(after.commits[id]!.row).toBeGreaterThanOrEqual(before.order.length);
    }
}

/**
 * Commits drawn in one lane and joined by first-parent edges: what the player sees as one line.
 * Each comes with the rows it needs in its lane (from its fork point down to its tip or the last
 * merge that takes it in) and whether it may still grow (no merge takes its tip in).
 */
function drawnLines(input: LayoutInput, layout: GraphLayout) {
    const root = new Map<string, string>(layout.order.map(id => [id, id]));
    const find = (id: string): string => {
        while (root.get(id) !== id) id = root.get(id)!;
        return id;
    };
    for (const edge of layout.edges) {
        if (!edge.merge && laneOf(layout, edge.child) === laneOf(layout, edge.parent)) {
            root.set(find(edge.child), find(edge.parent));
        }
    }
    const groups = new Map<string, string[]>();
    for (const id of layout.order) groups.set(find(id), [...(groups.get(find(id)) ?? []), id]);

    const mergedInto = (id: string, liveOnly: boolean): number[] =>
        layout.edges
            .filter(edge => edge.merge && edge.parent === id && !(liveOnly && layout.commits[edge.child]!.ghost))
            .map(edge => layout.commits[edge.child]!.row);
    return [...groups.values()].map(ids => {
        const oldest = ids[0]!;
        const tip = ids[ids.length - 1]!;
        const ghost = layout.commits[tip]!.ghost;
        const fork = input.commits[oldest]!.parents[0];
        const start =
            fork !== undefined && fork in layout.commits ? layout.commits[fork]!.row : layout.commits[oldest]!.row;
        const end = Math.max(...ids.map(id => Math.max(layout.commits[id]!.row, ...mergedInto(id, !ghost))));
        return { ids, lane: laneOf(layout, tip), start, end, open: !ghost && mergedInto(tip, true).length === 0 };
    });
}

/** Everything a layout promises, checked against its input. */
function expectValidLayout(input: LayoutInput, layout: GraphLayout): void {
    const ids = Object.keys(input.commits);
    const ghosts = input.ghosts ?? new Set<string>();
    const commits = layout.commits;

    // Rows: one per commit, in creation order.
    expect(layout.order).toEqual([...ids].sort((a, b) => input.commits[a]!.seq - input.commits[b]!.seq));
    expect(Object.keys(commits).sort()).toEqual([...ids].sort());
    layout.order.forEach((id, row) => expect(commits[id]!.row).toBe(row));
    expect(layout.rowCount).toBe(ids.length + (layout.draft ? 1 : 0));
    const lanes = Object.values(commits).map(c => c.lane);
    expect(layout.laneCount).toBe(Math.max(-1, ...lanes, layout.draft?.lane ?? -1) + 1);

    // Ghosts: drawn apart from every live line.
    for (const placed of Object.values(commits)) {
        expect(placed.ghost).toBe(ghosts.has(placed.id));
        expect(placed.role === "ghost").toBe(placed.ghost);
        if (placed.ghost) expect(placed.lane).toBeGreaterThan(0);
    }

    // Edges: one per placed parent (a parent listed twice still gets one edge).
    const expected = ids.flatMap(child =>
        input.commits[child]!.parents.flatMap((parent, index, parents) =>
            parent in input.commits && parents.indexOf(parent) === index
                ? [{ id: `${child}>${parent}`, merge: index > 0 }]
                : [],
        ),
    );
    expect(layout.edges.map(e => ({ id: e.id, merge: e.merge })).sort((a, b) => (a.id < b.id ? -1 : 1))).toEqual(
        expected.sort((a, b) => (a.id < b.id ? -1 : 1)),
    );
    for (const edge of layout.edges) {
        const child = commits[edge.child]!;
        const parent = commits[edge.parent]!;
        expect(edge.id).toBe(`${edge.child}>${edge.parent}`);
        expect(edge.ghost).toBe(child.ghost || parent.ghost);
        expect(edge.role).toBe(edge.ghost ? "ghost" : edge.merge ? parent.role : child.role);
    }

    // No line runs through a commit. A first-parent line runs down the child's lane from the fork
    // point; a merge line runs down the side line's lane and bends into the merge just above it.
    // (A merge that takes in a trunk commit runs down the trunk's own rail, lane 0, which only ever
    // holds the trunk; a ghost merge of a live line is not reserved.)
    const nodesBetween = (lane: number, from: number, to: number): string[] =>
        layout.order.filter(id => commits[id]!.lane === lane && commits[id]!.row > from && commits[id]!.row < to);
    for (const edge of layout.edges) {
        const child = commits[edge.child]!;
        const parent = commits[edge.parent]!;
        if (edge.merge && (child.ghost !== parent.ghost || parent.lane === 0)) continue;
        const lane = edge.merge ? parent.lane : child.lane;
        expect([edge.id, nodesBetween(lane, parent.row, child.row)]).toEqual([edge.id, []]);
    }

    // Lines in one lane never share rows, and a line that may still grow keeps its lane to the bottom.
    const lines = drawnLines(input, layout);
    expect(lines.filter(line => line.lane === 0 && commits[line.ids[0]!]!.ghost)).toEqual([]);
    for (const a of lines) {
        for (const b of lines) {
            if (a === b || a.lane !== b.lane || a.lane === 0) continue;
            const overlap = a.start <= b.end && b.start <= a.end;
            expect([a.ids, b.ids, overlap]).toEqual([a.ids, b.ids, false]);
            if (a.open) expect([a.ids, b.ids, b.end < a.start]).toEqual([a.ids, b.ids, true]);
        }
    }

    // The draft: a new last row, its line free of other commits.
    const draft = layout.draft;
    if (draft) {
        expect(draft.row).toBe(ids.length);
        const headId = input.head.id;
        const parent = headId !== null && headId in commits ? commits[headId]! : null;
        expect(draft.parent).toBe(parent?.id ?? null);
        expect(draft.role).toBe(input.head.kind === "branch" ? branchRole(input.head.name) : "detached");
        if (parent) {
            const from = draft.lane === parent.lane ? parent.row : parent.row - 1;
            expect(nodesBetween(draft.lane, from, draft.row)).toEqual([]);
        }
        if (draft.lane === 0 && Object.values(commits).some(c => !c.ghost)) expect(parent?.lane).toBe(0);
    }
}

function mulberry32(seed: number): () => number {
    return () => {
        seed = (seed + 0x6d2b79f5) | 0;
        let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
        t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
}

// ── The legend ───────────────────────────────────────────────────────────────────────────────

describe("branchRole", () => {
    it("knows the trunk names in any case", () => {
        for (const name of ["main", "master", "trunk", "Main", "MASTER"]) expect(branchRole(name)).toBe("main");
        expect(branchRole("maintenance")).toBe("feature");
        expect(branchRole("develop")).toBe("feature");
    });

    it("knows fix branches by a fix word at the start or after / _ -", () => {
        for (const name of ["fix", "fix-login", "hotfix/1.2", "bugfix_crash", "bug-42", "patch-1", "revert-abc"]) {
            expect(branchRole(name)).toBe("fix");
        }
        for (const name of ["feature/fix-typo", "ui_fix", "release-hotfix"]) expect(branchRole(name)).toBe("fix");
        for (const name of ["prefix", "debug", "feature", "login"]) expect(branchRole(name)).toBe("feature");
        // Like the classic graph, the legend only looks at where a word starts.
        expect(branchRole("topic/fixture-data")).toBe("fix");
    });

    it("reads a remote-tracking name as the branch after the first slash", () => {
        expect(branchRole("origin/main")).toBe("main");
        expect(branchRole("upstream/master")).toBe("main");
        expect(branchRole("origin/fix-login")).toBe("fix");
        expect(branchRole("origin/feature")).toBe("feature");
        expect(remoteBranchRole("origin/main")).toBe("main");
        expect(remoteBranchRole("origin/hotfix/1.2")).toBe("fix");
        // remoteBranchRole knows the part before the slash is the remote and ignores it; branchRole
        // cannot tell that from a local "bugfix/..." name, so it reads the whole name.
        expect(remoteBranchRole("bugtracker/feature")).toBe("feature");
        expect(branchRole("bugtracker/feature")).toBe("fix");
        // Only the first slash separates the remote: the rest is the remote's branch name as it is.
        expect(remoteBranchRole("origin/feature/main")).toBe("feature");
        expect(remoteBranchRole("origin/release/fix-crash")).toBe("fix");
        expect(remoteBranchRole("upstream/master")).toBe("main");
        expect(remoteBranchRole("main")).toBe("main");
    });

    it("colours remote-tracking lines by the branch on the remote", () => {
        const commits = history(["m"], ["a", "m"], ["b", "m"], ["c", "m"]);
        const layout = layoutGraph(
            handInput(commits, {
                branches: { main: "m" },
                remoteBranches: { "origin/feature/main": "a", "bugtracker/topic": "b", "origin/hotfix/1.2": "c" },
            }),
        );
        expect(["a", "b", "c"].map(id => layout.commits[id]!.role)).toEqual(["feature", "feature", "fix"]);
    });
});

// ── The layout ───────────────────────────────────────────────────────────────────────────────

describe("layoutGraph", () => {
    describe("basics", () => {
        it("lays out nothing for an empty repository", () => {
            expect(layoutGraph(handInput({}))).toEqual({
                commits: {},
                order: [],
                edges: [],
                laneCount: 0,
                rowCount: 0,
                draft: null,
            });
        });

        it("puts a straight history in lane 0, oldest on top", () => {
            const sb = new Sandbox();
            const ids = [sb.commit("one"), sb.commit("two"), sb.commit("three")];
            const input = inputOf(sb.snapshot());
            const layout = layoutGraph(input);

            expectValidLayout(input, layout);
            expect(layout.order).toEqual(ids);
            expect(ids.map(id => layout.commits[id])).toEqual(
                ids.map((id, row) => ({ id, row, lane: 0, role: "main", ghost: false })),
            );
            expect(layout.edges).toEqual([
                { id: `${ids[1]}>${ids[0]}`, child: ids[1], parent: ids[0], role: "main", ghost: false, merge: false },
                { id: `${ids[2]}>${ids[1]}`, child: ids[2], parent: ids[1], role: "main", ghost: false, merge: false },
            ]);
            expect(layout.laneCount).toBe(1);
            expect(layout.rowCount).toBe(3);
            expect(layout.draft).toBeNull();
        });

        it("orders rows by seq, not by the order of the record", () => {
            const commits = history(["a"], ["b", "a"], ["c", "b"]);
            const shuffled = { c: commits.c!, a: commits.a!, b: commits.b! };
            const layout = layoutGraph(handInput(shuffled, { branches: { main: "c" } }));
            expect(layout.order).toEqual(["a", "b", "c"]);
            expect(layoutGraph(handInput(commits, { branches: { main: "c" } }))).toEqual(layout);
        });

        it("ignores parents and refs that point outside the input", () => {
            const commits = history(["b", "gone"], ["c", "b", "elsewhere"]);
            const input = handInput(commits, { branches: { main: "c", stale: "missing" }, tags: { v1: "nowhere" } });
            const layout = layoutGraph(input);
            expectValidLayout(input, layout);
            expect(positions(layout)).toEqual({ b: [0, 0], c: [1, 0] });
            expect(layout.edges.map(e => e.id)).toEqual(["c>b"]);
        });

        it("survives a malformed history with a parent cycle", () => {
            const commits = history(["a", "b"], ["b", "a"]);
            const layout = layoutGraph(handInput(commits, { draft: true }));
            expect(Object.values(layout.commits).map(c => c.lane)).toEqual([0, 0]);
            expect(layout.edges.map(e => e.id).sort()).toEqual(["a>b", "b>a"]);
        });
    });

    describe("colours", () => {
        it("colours a line by the branch at its end", () => {
            const commits = history(["m"], ["f1", "m"], ["f2", "f1"], ["x1", "f2"]);
            const layout = layoutGraph(handInput(commits, { branches: { main: "m", feature: "f2", "fix-1": "x1" } }));
            // feature only points into fix-1's line: the whole lane is the fix's.
            expect(["f1", "f2", "x1"].map(id => layout.commits[id]!.role)).toEqual(["fix", "fix", "fix"]);
            expect(["f1", "f2", "x1"].map(id => laneOf(layout, id))).toEqual([1, 1, 1]);
        });

        it("changes colour where a branch ends and other refs carry the line on", () => {
            const commits = history(["m"], ["f1", "m"], ["r1", "f1"], ["t1", "r1"], ["d1", "t1"]);
            const layout = layoutGraph(
                handInput(commits, {
                    branches: { main: "m", feature: "f1" },
                    remoteBranches: { "origin/fix-1": "r1" },
                    tags: { v1: "t1" },
                }),
            );
            expect(["f1", "r1", "t1", "d1"].map(id => layout.commits[id]!.role)).toEqual([
                "feature",
                "fix",
                "detached",
                "detached",
            ]);
            expect(new Set(["f1", "r1", "t1", "d1"].map(id => laneOf(layout, id)))).toEqual(new Set([1]));
            expect(layout.edges.find(e => e.child === "r1")).toMatchObject({ role: "fix", merge: false });
        });

        it("colours the trunk as main even when it is called master or comes from origin", () => {
            const commits = history(["a"], ["b", "a"]);
            expect(layoutGraph(handInput(commits, { branches: { master: "b" } })).commits.a!.role).toBe("main");
            expect(layoutGraph(handInput(commits, { remoteBranches: { "origin/main": "b" } })).commits.a!.role).toBe(
                "main",
            );
            expect(layoutGraph(handInput(commits, { branches: { develop: "b" } })).commits.a!.role).toBe("feature");
        });
    });

    describe("stability", () => {
        /** main: m1 m2 m3, feature from m1: f1 f2, a tag, and a detached line from m2. */
        function busyRepository() {
            const sb = new Sandbox();
            const m1 = sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            const f2 = sb.commit("f2");
            sb.run("git switch main");
            const m2 = sb.commit("m2");
            const m3 = sb.commit("m3");
            sb.run("git tag v1 HEAD~1");
            return { sb, ids: { m1, m2, m3, f1, f2 } };
        }

        it("never moves a commit when HEAD moves (switch, checkout, detach)", () => {
            const { sb, ids } = busyRepository();
            const reference = sb.layout();
            expectValidLayout(inputOf(sb.snapshot()), reference);
            for (const command of [
                "git switch feature",
                "git checkout main",
                "git switch --detach HEAD~1",
                `git checkout ${ids.f1}`,
                "git checkout v1",
                "git switch -",
                "git checkout feature",
            ]) {
                sb.run(command);
                expect([command, sb.layout()]).toEqual([command, reference]);
            }
        });

        it("keeps the trunk in lane 0 and a feature in lane 1 whichever is checked out", () => {
            const { sb, ids } = busyRepository();
            for (const branch of ["main", "feature"]) {
                sb.run(`git switch ${branch}`);
                const layout = sb.layout();
                expect([ids.m1, ids.m2, ids.m3].map(id => laneOf(layout, id))).toEqual([0, 0, 0]);
                expect([ids.f1, ids.f2].map(id => laneOf(layout, id))).toEqual([1, 1]);
                expect(layout.commits[ids.f1]!.role).toBe("feature");
                expect(layout.commits[ids.m3]!.role).toBe("main");
            }
        });

        it("uses master as the trunk just like main", () => {
            const sb = new Sandbox();
            sb.run("git branch -m master");
            const m1 = sb.commit("m1");
            sb.run("git switch -c topic");
            const t1 = sb.commit("t1");
            const layout = sb.layout();
            expect([laneOf(layout, m1), laneOf(layout, t1)]).toEqual([0, 1]);
            expect(layout.commits[m1]!.role).toBe("main");
        });

        it("changes nothing when a branch is created at an existing commit", () => {
            const { sb, ids } = busyRepository();
            const reference = sb.layout();
            for (const command of [
                "git branch at-tip",
                "git branch older HEAD~2",
                "git branch aaa feature",
                `git branch fix-early ${ids.f1}`,
                "git switch -c topic",
                "git switch -c zzz feature",
                "git tag v2 feature~1",
            ]) {
                sb.run(command);
                expect([command, positions(sb.layout())]).toEqual([command, positions(reference)]);
            }
            // Roles too, as long as the line keeps a branch of the same colour.
            expect(sb.layout().commits).toEqual(reference.commits);
        });

        it("only adds a row at the bottom for every new commit (typical branch work)", () => {
            const sb = new Sandbox();
            let before = sb.layout();
            const step = (action: () => void): void => {
                action();
                const after = sb.layout();
                expectValidLayout(inputOf(sb.snapshot()), after);
                expectGrowthOnly(before, after);
                before = after;
            };
            step(() => sb.commit("m1"));
            step(() => sb.commit("m2"));
            step(() => sb.run("git switch -c feature"));
            step(() => sb.commit("f1"));
            step(() => sb.run("git switch main"));
            step(() => sb.commit("m3"));
            step(() => sb.run("git switch -c fix-crash"));
            step(() => sb.commit("x1"));
            step(() => sb.run("git switch feature"));
            step(() => sb.commit("f2"));
            step(() => sb.run("git switch fix-crash"));
            step(() => sb.commit("x2"));
            step(() => sb.run("git switch main"));
            step(() => sb.run("git merge --no-ff feature -m merge-feature"));
            step(() => sb.commit("m4"));
            step(() => sb.run("git switch feature"));
            step(() => sb.commit("f3"));
            step(() => sb.run("git switch main"));
            step(() => sb.run("git merge fix-crash -m merge-fix"));
            step(() => sb.run("git branch -d fix-crash"));
            step(() => sb.commit("m5"));
            step(() => sb.run("git switch -c next"));
            step(() => sb.commit("n1"));
            step(() => sb.run("git switch feature"));
            step(() => sb.commit("f4"));
            expect(before.laneCount).toBeLessThanOrEqual(4);
        });

        it("changes nothing when a command fails", () => {
            const { sb } = busyRepository();
            sb.run("git switch feature");
            const reference = sb.layout(true);
            for (const command of [
                "git switch nowhere",
                "git checkout -b feature",
                "git merge nowhere",
                'git commit -m "nothing staged"',
                "git branch -d feature",
                "git rebase nowhere",
                "git cherry-pick nowhere",
                "git reset --hard nowhere",
                "git tag v1",
            ]) {
                sb.run(command);
                expect([command, sb.layout(true)]).toEqual([command, reference]);
            }
        });
    });

    describe("branches and merges", () => {
        it("moves the feature commits into lane 0 on a fast-forward merge", () => {
            const sb = new Sandbox();
            const m1 = sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            const f2 = sb.commit("f2");
            sb.run("git switch main");
            const before = sb.layout();
            expect([f1, f2].map(id => laneOf(before, id))).toEqual([1, 1]);

            sb.run("git merge feature");
            expect(sb.id("main")).toBe(f2);
            const after = sb.layout();
            expect([m1, f1, f2].map(id => after.commits[id])).toEqual([
                { id: m1, row: 0, lane: 0, role: "main", ghost: false },
                { id: f1, row: 1, lane: 0, role: "main", ghost: false },
                { id: f2, row: 2, lane: 0, role: "main", ghost: false },
            ]);
            expect(after.laneCount).toBe(1);
        });

        it("keeps a merge commit on the trunk with a merge edge into the feature lane", () => {
            const sb = new Sandbox();
            const m1 = sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            sb.run("git switch main");
            const m2 = sb.commit("m2");
            sb.run("git merge feature -m merge");
            const merge = sb.id("HEAD");
            const input = inputOf(sb.snapshot());
            const layout = layoutGraph(input);

            expectValidLayout(input, layout);
            expect([m1, m2, merge].map(id => laneOf(layout, id))).toEqual([0, 0, 0]);
            expect(laneOf(layout, f1)).toBe(1);
            expect(layout.edges.find(e => e.id === `${merge}>${f1}`)).toEqual({
                id: `${merge}>${f1}`,
                child: merge,
                parent: f1,
                role: "feature",
                ghost: false,
                merge: true,
            });
            expect(layout.edges.find(e => e.id === `${merge}>${m2}`)).toMatchObject({ merge: false, role: "main" });
            expect(layout.edges.find(e => e.id === `${f1}>${m1}`)).toMatchObject({ merge: false, role: "feature" });
        });

        it("colours a fix branch's merge edge as a fix", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c hotfix/login");
            const h1 = sb.commit("h1");
            sb.run("git switch main");
            sb.commit("m2");
            sb.run("git merge hotfix/login -m merge");
            const layout = sb.layout();
            expect(layout.commits[h1]!.role).toBe("fix");
            expect(layout.edges.find(e => e.parent === h1)).toMatchObject({ merge: true, role: "fix" });
        });

        it("gives parallel branches different lanes", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature-a");
            const a1 = sb.commit("a1");
            sb.run("git switch main");
            sb.run("git switch -c feature-b");
            const b1 = sb.commit("b1");
            sb.run("git switch main");
            sb.commit("m2");
            sb.run("git switch -c feature-c");
            const c1 = sb.commit("c1");
            const layout = sb.layout();
            expectValidLayout(inputOf(sb.snapshot()), layout);
            expect(new Set([a1, b1, c1].map(id => laneOf(layout, id)))).toEqual(new Set([1, 2, 3]));
        });

        it("reuses the lane of a merged branch for a branch that starts after the merge", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            sb.run("git switch main");
            sb.commit("m2");
            sb.run("git merge feature -m merge");
            sb.commit("m3");
            sb.run("git switch -c next");
            const n1 = sb.commit("n1");
            const layout = sb.layout();
            expectValidLayout(inputOf(sb.snapshot()), layout);
            expect([laneOf(layout, f1), laneOf(layout, n1)]).toEqual([1, 1]);
        });

        it("keeps the lane of a merged branch after the branch is deleted", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            const f2 = sb.commit("f2");
            sb.run("git switch main");
            sb.commit("m2");
            sb.run("git merge feature -m merge");
            const before = sb.layout();
            sb.run("git branch -d feature");
            expect(sb.snapshot().branches).not.toHaveProperty("feature");
            const after = sb.layout();

            expectValidLayout(inputOf(sb.snapshot()), after);
            expect(after).toEqual(before);
            expect([f1, f2].map(id => after.commits[id])).toMatchObject([
                { lane: 1, role: "feature" },
                { lane: 1, role: "feature" },
            ]);
        });

        it("gives the side history of a deleted fix branch a lane of its own", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c fix-crash");
            const x1 = sb.commit("x1");
            sb.run("git switch main");
            sb.commit("m2");
            sb.run("git merge fix-crash -m merge");
            expect(sb.layout().commits[x1]).toMatchObject({ lane: 1, role: "fix" });
            sb.run("git branch -d fix-crash");
            // Nothing names the line any more: it is drawn as side history.
            expect(sb.layout().commits[x1]).toMatchObject({ lane: 1, role: "feature" });
        });

        it("continues a merged branch in its lane", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            sb.run("git switch main");
            sb.commit("m2");
            sb.run("git merge feature -m merge");
            const before = sb.layout();
            sb.run("git switch feature");
            const f2 = sb.commit("f2");
            const after = sb.layout();

            expectValidLayout(inputOf(sb.snapshot()), after);
            expectGrowthOnly(before, after);
            expect([laneOf(after, f1), laneOf(after, f2)]).toEqual([1, 1]);
            expect(after.commits[f2]!.role).toBe("feature");
        });

        it("moves a merged branch's continuation over when a younger branch took its lane", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            sb.run("git switch main");
            sb.commit("m2");
            sb.run("git merge feature -m merge");
            sb.commit("m3");
            sb.run("git switch -c next");
            const n1 = sb.commit("n1");
            const before = sb.layout();
            expect([laneOf(before, f1), laneOf(before, n1)]).toEqual([1, 1]);

            sb.run("git switch feature");
            const f2 = sb.commit("f2");
            const after = sb.layout();
            expectValidLayout(inputOf(sb.snapshot()), after);
            // Nothing that was there moves; the new commit goes where the lane is free.
            expectGrowthOnly(before, after);
            expect(laneOf(after, f2)).toBe(2);
        });

        it("keeps a branch of a branch apart from the branch it started from", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            const f2 = sb.commit("f2");
            sb.run("git switch -c sub HEAD~1");
            const s1 = sb.commit("s1");
            const layout = sb.layout();
            expectValidLayout(inputOf(sb.snapshot()), layout);
            // feature's line reaches f2 before sub's reaches s1, so feature keeps f1.
            expect([f1, f2, s1].map(id => laneOf(layout, id))).toEqual([1, 1, 2]);
        });

        it("moves only the commits stacked on a branch when that branch is merged", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            sb.run("git switch -c stacked");
            const s1 = sb.commit("s1");
            sb.run("git switch main");
            sb.commit("m2");
            const before = sb.layout();
            expect([laneOf(before, f1), laneOf(before, s1)]).toEqual([1, 1]);

            sb.run("git merge --no-ff feature -m merge");
            const after = sb.layout();
            expectValidLayout(inputOf(sb.snapshot()), after);
            // s1 would sit on the line from f1 down to the merge and look like the merged commit.
            expect([laneOf(after, f1), laneOf(after, s1)]).toEqual([1, 2]);
            for (const id of before.order.filter(id => id !== s1)) {
                expect(after.commits[id]).toEqual(before.commits[id]);
            }
        });

        it("lays out the side lines of an octopus merge", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            const branches = ["one", "two", "three"].map(name => {
                sb.run(`git switch -c ${name} main`);
                return sb.commit(name);
            });
            sb.run("git switch main");
            sb.run("git merge one two three -m octopus");
            const merge = sb.id("HEAD");
            const input = inputOf(sb.snapshot());
            const layout = layoutGraph(input);
            expectValidLayout(input, layout);
            expect(laneOf(layout, merge)).toBe(0);
            expect(new Set(branches.map(id => laneOf(layout, id)))).toEqual(new Set([1, 2, 3]));
            expect(layout.edges.filter(e => e.child === merge && e.merge)).toHaveLength(3);
        });

        it("lays out a commit that lists a parent twice like one that lists it once", () => {
            // The engine writes `git merge a a` with a repeated parent (real Git drops it). The
            // repeat gets no edge, so it must not reserve a merge line either.
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c a");
            sb.commit("a1");
            sb.run("git switch -c topic main");
            sb.commit("t1");
            sb.run("git merge a a -m twice");
            const t2 = sb.commit("t2");
            const snapshot = sb.snapshot();
            expect(snapshot.commits[sb.id("HEAD~1")]!.parents).toHaveLength(3);
            const once = Object.fromEntries(
                Object.entries(snapshot.commits).map(([id, commit]) => [
                    id,
                    { ...commit, parents: [...new Set(commit.parents)] },
                ]),
            );
            const input = inputOf(snapshot);
            const layout = layoutGraph(input);
            expectValidLayout(input, layout);
            expect(layout).toEqual(layoutGraph({ ...input, commits: once }));
            expect(laneOf(layout, t2)).toBe(laneOf(layout, sb.id("topic~2")));

            // A repeated first parent: still one line, not a merge of the line into itself.
            const commits = history(["m"], ["f1", "m"], ["n", "m"], ["f2", "f1", "f1"], ["f3", "f2"]);
            const repeated = handInput(commits, { branches: { main: "n", feature: "f3" } });
            const plain = handInput(history(["m"], ["f1", "m"], ["n", "m"], ["f2", "f1"], ["f3", "f2"]), {
                branches: { main: "n", feature: "f3" },
            });
            expectValidLayout(repeated, layoutGraph(repeated));
            expect(positions(layoutGraph(repeated))).toEqual(positions(layoutGraph(plain)));
            expect(["f1", "f2", "f3"].map(id => laneOf(layoutGraph(repeated), id))).toEqual([1, 1, 1]);
            expect(layoutGraph(repeated).edges.filter(e => e.child === "f2")).toEqual([
                { id: "f2>f1", child: "f2", parent: "f1", role: "feature", ghost: false, merge: false },
            ]);
        });

        it("keeps a merge line clear when a merge also names an ancestor of another parent", () => {
            // `git merge a a-old` with a-old behind a: the engine records both (real Git keeps a only).
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c a");
            const old = sb.commit("a1");
            const a2 = sb.commit("a2");
            sb.run("git branch a-old HEAD~1");
            sb.run("git switch main");
            sb.commit("m2");
            sb.run("git merge a a-old -m octopus");
            const input = inputOf(sb.snapshot());
            const layout = layoutGraph(input);
            expectValidLayout(input, layout);
            // The merge line from a1 runs down a1's lane, so a2 cannot sit on it.
            expect(laneOf(layout, a2)).not.toBe(laneOf(layout, old));
        });
    });

    describe("trunk", () => {
        const commits = history(["a"], ["b", "a"], ["c", "b"], ["d", "a"]);

        it("prefers main, then master, trunk, develop and dev", () => {
            const lane0 = (branches: Record<string, string>): string[] => {
                const layout = layoutGraph(handInput(commits, { branches }));
                return layout.order.filter(id => laneOf(layout, id) === 0);
            };
            expect(lane0({ dev: "d", main: "c" })).toEqual(["a", "b", "c"]);
            expect(lane0({ dev: "d", master: "c" })).toEqual(["a", "b", "c"]);
            expect(lane0({ develop: "d", trunk: "c" })).toEqual(["a", "b", "c"]);
            expect(lane0({ develop: "d", feature: "c" })).toEqual(["a", "d"]);
            expect(lane0({ dev: "d", feature: "c" })).toEqual(["a", "d"]);
        });

        it("falls back to origin's main when no local trunk exists", () => {
            const layout = layoutGraph(
                handInput(commits, {
                    branches: { feature: "c" },
                    remoteBranches: { "origin/main": "d", "upstream/main": "c" },
                }),
            );
            expect(positions(layout)).toEqual({ a: [0, 0], b: [1, 1], c: [2, 1], d: [3, 0] });
            expect(layout.commits.d!.role).toBe("main");
            expect(layout.commits.b!.role).toBe("feature");
        });

        it("otherwise takes the branch whose line stays on older commits", () => {
            const layout = layoutGraph(handInput(commits, { branches: { zeta: "c", alpha: "d" } }));
            expect(positions(layout)).toEqual({ a: [0, 0], b: [1, 0], c: [2, 0], d: [3, 1] });
            // ... which a new branch at an older commit never takes over.
            expect(
                positions(layoutGraph(handInput(commits, { branches: { zeta: "c", alpha: "d", aaa: "b" } }))),
            ).toEqual(positions(layout));
        });

        it("draws history without any branch from lane 0", () => {
            const layout = layoutGraph(
                handInput(history(["a"], ["b", "a"]), { tags: {}, head: { kind: "detached", id: "b" } }),
            );
            expect(layout.commits.b).toEqual({ id: "b", row: 1, lane: 0, role: "detached", ghost: false });
        });
    });

    describe("remote-tracking branches, tags and detached HEAD", () => {
        function withRemote(): Sandbox {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git remote add origin https://example.com/repo.git");
            sb.run("git push -u origin main");
            return sb;
        }

        it("puts fetched commits in a lane of their own until they are merged", () => {
            const sb = withRemote();
            sb.repo.setRemoteCommits("main", [
                { id: "r1", message: "teammate one", files: { "/r1.txt": "1" } },
                { id: "r2", message: "teammate two", files: { "/r2.txt": "2" } },
            ]);
            sb.run("git fetch");
            const r2 = sb.id("origin/main");
            const r1 = sb.id("origin/main~1");
            const fetched = sb.layout();
            expectValidLayout(inputOf(sb.snapshot()), fetched);
            expect([r1, r2].map(id => fetched.commits[id])).toMatchObject([
                { lane: 1, role: "main" },
                { lane: 1, role: "main" },
            ]);

            sb.run("git pull");
            expect(sb.id("main")).toBe(r2);
            const pulled = sb.layout();
            expect([r1, r2].map(id => laneOf(pulled, id))).toEqual([0, 0]);
            expect(pulled.laneCount).toBe(1);
        });

        it("lets a teammate's fetched commits continue a feature lane, in the feature's colour", () => {
            const sb = withRemote();
            sb.run("git switch -c fix-login");
            const x1 = sb.commit("x1");
            sb.run("git push -u origin fix-login");
            sb.repo.setRemoteCommits("fix-login", [{ id: "r1", message: "teammate", files: { "/r1.txt": "1" } }]);
            const before = sb.layout();
            sb.run("git fetch");
            const r1 = sb.id("origin/fix-login");
            const fetched = sb.layout();
            expectValidLayout(inputOf(sb.snapshot()), fetched);
            expectGrowthOnly(before, fetched);
            expect([x1, r1].map(id => fetched.commits[id])).toMatchObject([
                { lane: 1, role: "fix" },
                { lane: 1, role: "fix" },
            ]);
            sb.run("git pull");
            expect(sb.id("fix-login")).toBe(r1);
            expect(sb.layout()).toEqual(fetched);
        });

        it("keeps a deleted branch's commits in place while its remote-tracking branch shows them", () => {
            const sb = withRemote();
            sb.run("git switch -c feature");
            sb.commit("f1");
            sb.commit("f2");
            sb.run("git push -u origin feature");
            sb.run("git switch main");
            const before = sb.layout();
            sb.run("git branch -D feature");
            expect(sb.layout()).toEqual(before);
        });

        it("lets a pulled merge close the remote lane", () => {
            const sb = withRemote();
            sb.repo.setRemoteCommits("main", [{ id: "r1", message: "teammate", files: { "/r1.txt": "1" } }]);
            sb.run("git fetch");
            const r1 = sb.id("origin/main");
            const local = sb.commit("local");
            const before = sb.layout();
            sb.run("git merge origin/main -m merge");
            const after = sb.layout();
            expectValidLayout(inputOf(sb.snapshot()), after);
            expectGrowthOnly(before, after);
            expect([laneOf(after, local), laneOf(after, r1), laneOf(after, sb.id("HEAD"))]).toEqual([0, 1, 0]);
        });

        it("draws commits made on a detached HEAD in their own lane, wherever HEAD is", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            const m2 = sb.commit("m2");
            sb.commit("m3");
            sb.run("git switch --detach HEAD~1");
            const d1 = sb.commit("d1");
            const d2 = sb.commit("d2");
            const snapshot = sb.snapshot();
            const layout = layoutGraph(inputOf(snapshot));
            expectValidLayout(inputOf(snapshot), layout);
            expect([d1, d2].map(id => layout.commits[id])).toMatchObject([
                { lane: 1, role: "detached" },
                { lane: 1, role: "detached" },
            ]);
            expect(layout.edges.find(e => e.child === d1)).toMatchObject({ parent: m2, role: "detached" });
            // The same commits laid out with HEAD anywhere else look the same.
            const elsewhere: HeadRef[] = [
                { kind: "branch", name: "main", id: sb.id("main") },
                { kind: "detached", id: m2 },
            ];
            for (const head of elsewhere) expect(layoutGraph({ ...inputOf(snapshot), head })).toEqual(layout);
        });

        it("continues a branch's lane with commits made on a detached HEAD at its tip", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            sb.run("git switch --detach feature");
            expect(sb.layout(true).draft).toMatchObject({ lane: 1, parent: f1, role: "detached" });
            const d1 = sb.commit("d1");
            const detached = sb.layout();
            expect([f1, d1].map(id => detached.commits[id])).toMatchObject([
                { lane: 1, role: "feature" },
                { lane: 1, role: "detached" },
            ]);
            sb.run("git switch -c more");
            const saved = sb.layout();
            expect(positions(saved)).toEqual(positions(detached));
            expect(saved.commits[d1]!.role).toBe("feature");
        });

        it("keeps detached commits in place when a tag saves them", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.commit("m2");
            sb.run("git switch --detach HEAD~1");
            const d1 = sb.commit("d1");
            const before = sb.layout();
            sb.run("git tag keep");
            sb.run("git switch main");
            const after = sb.layout();
            expect(after).toEqual(before);
            expect(after.commits[d1]).toMatchObject({ lane: 1, role: "detached" });
        });

        it("gives a branch created on detached commits their lane, now in its colour", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.commit("m2");
            sb.run("git switch --detach HEAD~1");
            const d1 = sb.commit("d1");
            const before = sb.layout();
            sb.run("git switch -c fix-it");
            const after = sb.layout();
            expect(positions(after)).toEqual(positions(before));
            expect(after.commits[d1]!.role).toBe("fix");
        });

        it("changes nothing for a tag on a commit that a branch already shows", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.commit("m2");
            const before = sb.layout();
            sb.run("git tag v1 HEAD~1");
            sb.run("git tag -a v2 -m release");
            expect(sb.layout()).toEqual(before);
        });
    });

    describe("ghosts", () => {
        /** Lays out the step's result with what it lost as ghosts, next to the plain layout. */
        function withGhosts(before: RepoSnapshot, after: RepoSnapshot) {
            const lost = Object.keys(before.commits).filter(id => !(id in after.commits));
            const input: LayoutInput = {
                ...inputOf(after),
                commits: { ...before.commits, ...after.commits },
                ghosts: new Set(lost),
            };
            return { lost, input, ghosted: layoutGraph(input), plain: layoutGraph(inputOf(after)) };
        }

        function expectLiveLanesKept(plain: GraphLayout, ghosted: GraphLayout): void {
            expect(ghosted.order.filter(id => !ghosted.commits[id]!.ghost)).toEqual(plain.order);
            for (const id of plain.order) {
                expect([id, ghosted.commits[id]!.lane, ghosted.commits[id]!.role]).toEqual([
                    id,
                    plain.commits[id]!.lane,
                    plain.commits[id]!.role,
                ]);
            }
        }

        it("draws commits lost by a reset as ghosts beside the trunk", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            const m2 = sb.commit("m2");
            const m3 = sb.commit("m3");
            const m4 = sb.commit("m4");
            const before = sb.snapshot();
            const layoutBefore = layoutGraph(inputOf(before));
            sb.run("git reset --hard HEAD~2");
            const { lost, input, ghosted, plain } = withGhosts(before, sb.snapshot());

            expect(lost).toEqual([m3, m4]);
            expectValidLayout(input, ghosted);
            expectLiveLanesKept(plain, ghosted);
            expect([m3, m4].map(id => ghosted.commits[id])).toEqual([
                { id: m3, row: 2, lane: 1, role: "ghost", ghost: true },
                { id: m4, row: 3, lane: 1, role: "ghost", ghost: true },
            ]);
            expect(ghosted.edges.find(e => e.child === m3)).toMatchObject({ parent: m2, ghost: true, role: "ghost" });
            // The commits that stay do not move.
            for (const id of plain.order) expect(ghosted.commits[id]).toEqual(layoutBefore.commits[id]);
        });

        it("draws a rebased branch's old commits as ghosts above their copies", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature");
            const f1 = sb.commit("f1");
            const f2 = sb.commit("f2");
            sb.run("git switch main");
            sb.commit("m2");
            sb.run("git switch feature");
            const before = sb.snapshot();
            sb.run("git rebase main");
            const { lost, input, ghosted, plain } = withGhosts(before, sb.snapshot());

            expect(lost).toEqual([f1, f2]);
            expectValidLayout(input, ghosted);
            expectLiveLanesKept(plain, ghosted);
            const copies = plain.order.slice(-2);
            expect(copies.map(id => laneOf(plain, id))).toEqual([1, 1]);
            expect([f1, f2].map(id => laneOf(ghosted, id))).toEqual([1, 1]);
        });

        it("never gives lane 0 to ghosts, even when no live line is left", () => {
            const commits = history(["a"], ["b", "a"]);
            const input = handInput(commits, { ghosts: new Set(["a", "b"]), draft: true });
            const layout = layoutGraph(input);
            expectValidLayout(input, layout);
            expect([laneOf(layout, "a"), laneOf(layout, "b")]).toEqual([1, 1]);
            expect(layout.draft).toEqual({ row: 2, lane: 0, parent: null, role: "main" });
        });

        it("keeps ghosts of a lost merge apart from the live side line it merged", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature");
            sb.commit("f1");
            sb.run("git switch main");
            sb.commit("m2");
            sb.run("git merge feature -m merge");
            const before = sb.snapshot();
            sb.run("git reset --hard HEAD~1");
            const { input, ghosted, plain } = withGhosts(before, sb.snapshot());
            expectValidLayout(input, ghosted);
            expectLiveLanesKept(plain, ghosted);
        });

        it("keeps a lost merge's line clear of the lost commits stacked on the commit it merged", () => {
            // M merged s1 while s2 already sat on s1; W kept both alive until one reset lost all four.
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c side");
            const s1 = sb.commit("s1");
            const s2 = sb.commit("s2");
            sb.run("git switch -c integ main");
            sb.run(`git merge --no-ff ${s1} -m M`);
            const merge = sb.id("HEAD");
            sb.run("git switch -c work side");
            sb.run("git merge integ -m W");
            const w = sb.id("HEAD");
            sb.run("git branch -D integ");
            sb.run("git branch -D side");
            const before = sb.snapshot();
            sb.run("git reset --hard main");
            const { lost, input, ghosted, plain } = withGhosts(before, sb.snapshot());

            expect(lost).toEqual([s1, s2, merge, w]);
            expectValidLayout(input, ghosted);
            expectLiveLanesKept(plain, ghosted);
            // The line from s1 down into M would otherwise run through s2.
            expect(laneOf(ghosted, s2)).not.toBe(laneOf(ghosted, s1));
            expect(laneOf(ghosted, w)).toBe(laneOf(ghosted, s2));
        });
    });

    describe("draft", () => {
        it("continues the trunk when HEAD is on main's tip", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            const m2 = sb.commit("m2");
            const layout = sb.layout(true);
            expectValidLayout(inputOf(sb.snapshot(), true), layout);
            expect(layout.draft).toEqual({ row: 2, lane: 0, parent: m2, role: "main" });
            expect(layout.rowCount).toBe(3);
        });

        it("starts a new lane for the first commit of a new branch, where that commit then lands", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            const m2 = sb.commit("m2");
            sb.run("git switch -c feature");
            const layout = sb.layout(true);
            expect(layout.draft).toEqual({ row: 2, lane: 1, parent: m2, role: "feature" });
            expect(layout.laneCount).toBe(2);
            const f1 = sb.commit("f1");
            expect(sb.layout().commits[f1]).toMatchObject({ row: 2, lane: 1 });
        });

        it("continues a feature branch in its lane", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c fix-1");
            const x1 = sb.commit("x1");
            const layout = sb.layout(true);
            expect(layout.draft).toEqual({ row: 2, lane: 1, parent: x1, role: "fix" });
        });

        it("opens a lane for a detached HEAD on an older commit", () => {
            const sb = new Sandbox();
            const m1 = sb.commit("m1");
            sb.commit("m2");
            sb.run("git switch --detach HEAD~1");
            const layout = sb.layout(true);
            expectValidLayout(inputOf(sb.snapshot(), true), layout);
            expect(layout.draft).toEqual({ row: 2, lane: 1, parent: m1, role: "detached" });
            const d1 = sb.commit("d1");
            expect(sb.layout().commits[d1]).toMatchObject({ row: 2, lane: 1, role: "detached" });
        });

        it("opens a lane for a detached HEAD even on the trunk's tip", () => {
            const sb = new Sandbox();
            const m1 = sb.commit("m1");
            sb.run("git switch --detach");
            expect(sb.layout(true).draft).toEqual({ row: 1, lane: 1, parent: m1, role: "detached" });
        });

        it("starts at row 0, lane 0 on an unborn branch", () => {
            const sb = new Sandbox();
            const layout = sb.layout(true);
            expect(layout.draft).toEqual({ row: 0, lane: 0, parent: null, role: "main" });
            expect(layout.rowCount).toBe(1);
            expect(layout.laneCount).toBe(1);
        });

        it("puts the root of an orphan branch below everything, beside the trunk", () => {
            const sb = new Sandbox();
            sb.commit("m1");
            sb.run("git switch -c feature");
            sb.commit("f1");
            sb.run("git switch --orphan pages");
            const input = inputOf(sb.snapshot(), true);
            const layout = layoutGraph(input);
            expectValidLayout(input, layout);
            expect(layout.draft).toEqual({ row: 2, lane: 2, parent: null, role: "feature" });
            // ... which is where that root lands, without moving anything.
            const root = sb.commit("p1");
            const after = sb.layout();
            expectGrowthOnly(layout, after);
            expect(after.commits[root]).toEqual({ id: root, row: 2, lane: 2, role: "feature", ghost: false });
        });

        it("moves over when the lane below HEAD is taken", () => {
            const commits = history(["a"], ["f", "a"], ["m", "a", "f"], ["b", "m"], ["n", "b"]);
            const input = handInput(commits, {
                branches: { main: "b", feature: "f", next: "n" },
                head: { kind: "branch", name: "feature", id: "f" },
                draft: true,
            });
            const layout = layoutGraph(input);
            expectValidLayout(input, layout);
            expect([laneOf(layout, "f"), laneOf(layout, "n")]).toEqual([1, 1]);
            expect(layout.draft).toEqual({ row: 5, lane: 2, parent: "f", role: "feature" });
        });

        it("keeps away from ghosts", () => {
            const commits = history(["a"], ["b", "a"], ["g", "b"]);
            const input = handInput(commits, {
                branches: { main: "b" },
                head: { kind: "detached", id: "a" },
                ghosts: new Set(["g"]),
                draft: true,
            });
            const layout = layoutGraph(input);
            expectValidLayout(input, layout);
            expect(laneOf(layout, "g")).toBe(1);
            expect(layout.draft).toEqual({ row: 3, lane: 2, parent: "a", role: "detached" });
        });
    });

    describe("on random histories from the real engine", () => {
        type Step = { op: string; before: RepoSnapshot; after: RepoSnapshot };

        function* randomWalk(seed: number, steps: number): Generator<Step> {
            const random = mulberry32(seed);
            const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
            const sb = new Sandbox();
            sb.commit("root");
            sb.run("git remote add origin https://example.com/repo.git");
            sb.run("git push -u origin main");
            let names = 0;
            for (let i = 0; i < steps; i++) {
                const before = sb.snapshot();
                const ids = Object.keys(before.commits);
                const branches = Object.keys(before.branches);
                const roll = random();
                let op: string;
                if (roll < 0.3) {
                    op = "commit";
                    sb.commit(`c${i}`);
                } else if (roll < 0.37) {
                    op = "create";
                    sb.run(`git switch -c ${pick(["feature", "fix", "topic", "hotfix/x"])}-${names++}`);
                } else if (roll < 0.42) {
                    op = "branch-at";
                    sb.run(`git branch b${names++} ${pick(ids)}`);
                } else if (roll < 0.52) {
                    op = "switch";
                    sb.run(`git switch ${pick(branches)}`);
                } else if (roll < 0.57) {
                    op = "detach";
                    sb.run(`git switch --detach ${pick(ids)}`);
                } else if (roll < 0.66) {
                    op = "merge";
                    sb.run(`git merge ${random() < 0.5 ? "--no-ff " : ""}${pick(branches)} -m merge${i}`);
                } else if (roll < 0.68) {
                    op = "octopus";
                    sb.run(`git merge ${pick(branches)} ${pick(branches)} -m octopus${i}`);
                } else if (roll < 0.73) {
                    op = "rebase";
                    sb.run(`git rebase ${pick(branches)}`);
                } else if (roll < 0.77) {
                    op = "reset";
                    sb.run(`git reset --hard HEAD~${1 + Math.floor(random() * 2)}`);
                } else if (roll < 0.8) {
                    op = "tag";
                    sb.run(`git tag t${names++} ${pick(ids)}`);
                } else if (roll < 0.85) {
                    op = "delete";
                    sb.run(`git branch -D ${pick(branches)}`);
                } else if (roll < 0.89) {
                    op = "cherry-pick";
                    sb.run(`git cherry-pick ${pick(ids)}`);
                } else if (roll < 0.95) {
                    op = "fetch";
                    sb.repo.setRemoteCommits(pick(["main", ...branches]), [
                        { id: `r${i}`, message: `remote ${i}`, files: { [`/r${i}.txt`]: `${i}` } },
                    ]);
                    sb.run("git fetch");
                } else {
                    op = random() < 0.5 ? "pull" : "push";
                    sb.run(op === "pull" ? "git pull --no-rebase" : "git push");
                }
                sb.settle();
                yield { op, before, after: sb.snapshot() };
            }
        }

        const sameRefs = (a: RepoSnapshot, b: RepoSnapshot): boolean =>
            JSON.stringify([Object.keys(a.commits).sort(), a.branches, a.remoteBranches, a.tags]) ===
            JSON.stringify([Object.keys(b.commits).sort(), b.branches, b.remoteBranches, b.tags]);

        /** The branch the layout takes as the trunk in these walks. */
        const trunkTip = (snapshot: RepoSnapshot): string | null =>
            snapshot.branches.main ?? snapshot.remoteBranches["origin/main"] ?? null;

        const reversed = <T>(record: Record<string, T>): Record<string, T> =>
            Object.fromEntries(Object.entries(record).reverse());

        it("keeps every promise of the layout, step after step", () => {
            const seen: Record<string, number> = {};
            for (let seed = 1; seed <= 30; seed++) {
                for (const { op, before, after } of randomWalk(seed, 40)) {
                    const context = `seed ${seed}, ${op}`;
                    const input = inputOf(after, true);
                    const layout = layoutGraph(input);
                    expectValidLayout(input, layout);
                    const plainInput = inputOf(after);
                    const plain = layoutGraph(plainInput);
                    expectValidLayout(plainInput, plain);
                    expect(positions(layout)).toEqual(positions(plain));

                    // Deterministic, whatever order the records come in, and blind to HEAD.
                    const shuffled: LayoutInput = {
                        ...plainInput,
                        commits: reversed(after.commits),
                        branches: reversed(after.branches),
                        remoteBranches: reversed(after.remoteBranches),
                        tags: reversed(after.tags),
                        head: { kind: "detached", id: Object.keys(after.commits)[0]! },
                    };
                    expect([context, layoutGraph(shuffled)]).toEqual([context, plain]);

                    // Ghosts never move a live line.
                    const lost = Object.keys(before.commits).filter(id => !(id in after.commits));
                    if (lost.length > 0) {
                        seen.ghosts = (seen.ghosts ?? 0) + 1;
                        const ghostInput: LayoutInput = {
                            ...plainInput,
                            commits: { ...before.commits, ...after.commits },
                            ghosts: new Set(lost),
                            draft: true,
                        };
                        const ghosted = layoutGraph(ghostInput);
                        expectValidLayout(ghostInput, ghosted);
                        expect(ghosted.order.filter(id => !ghosted.commits[id]!.ghost)).toEqual(plain.order);
                        for (const id of plain.order) {
                            expect([context, id, laneOf(ghosted, id)]).toEqual([context, id, laneOf(plain, id)]);
                        }
                    }

                    const previous = layoutGraph(inputOf(before, true));
                    const previousPlain = layoutGraph(inputOf(before));
                    if (sameRefs(before, after)) {
                        // Only HEAD moved (or nothing happened): nothing changes at all.
                        seen.still = (seen.still ?? 0) + 1;
                        expect([context, plain.commits]).toEqual([context, previousPlain.commits]);
                    }
                    const added = Object.keys(after.commits).filter(id => !(id in before.commits));
                    if (added.length === 0 && lost.length === 0 && trunkTip(before) === trunkTip(after)) {
                        // Refs came, went or moved over the same commits (branch, tag, delete, push,
                        // fast-forward of a side branch...): positions depend on the commits alone.
                        seen.refs = (seen.refs ?? 0) + 1;
                        expect([context, positions(plain)]).toEqual([context, positions(previousPlain)]);
                    }
                    if (op === "commit" && lost.length === 0 && added.length === 1) {
                        // A commit only adds a row, exactly where the draft promised it.
                        seen.commits = (seen.commits ?? 0) + 1;
                        expectGrowthOnly(previous, plain);
                        const placed = plain.commits[added[0]!]!;
                        expect([context, placed.row, placed.lane]).toEqual([
                            context,
                            previous.draft!.row,
                            previous.draft!.lane,
                        ]);
                    }
                }
            }
            // The walk really went through all of it.
            expect(seen.ghosts).toBeGreaterThan(20);
            expect(seen.still).toBeGreaterThan(50);
            expect(seen.refs).toBeGreaterThan(200);
            expect(seen.commits).toBeGreaterThan(100);
        });
    });

    describe("on random hand-made histories", () => {
        /** Every commit reachable from `starts`. */
        function reachable(commits: Record<string, CommitInfo>, starts: readonly string[]): Set<string> {
            const seen = new Set<string>();
            const stack = starts.filter(id => id in commits);
            while (stack.length > 0) {
                const id = stack.pop()!;
                if (seen.has(id)) continue;
                seen.add(id);
                stack.push(...commits[id]!.parents.filter(parent => parent in commits));
            }
            return seen;
        }

        /**
         * Shapes the engine walk rarely reaches: octopus merges of anything, several roots, refs of
         * every kind anywhere, and ghosts that are whole lost histories (merges of lost lines included).
         */
        function randomHistory(seed: number) {
            const random = mulberry32(seed);
            const pick = <T>(items: readonly T[]): T => items[Math.floor(random() * items.length)]!;
            const raw: [string, ...string[]][] = [];
            const count = 1 + Math.floor(random() * 30);
            for (let i = 0; i < count; i++) {
                if (i === 0 || random() < 0.04) {
                    raw.push([`c${i}`]);
                    continue;
                }
                const so = history(...raw);
                const parents = [random() < 0.7 ? pick(raw.slice(-6))[0] : pick(raw)[0]];
                const extra = random() < 0.25 ? (random() < 0.25 ? 3 : 1) : 0;
                for (let k = 0; k < extra; k++) {
                    const candidate = pick(raw)[0];
                    // Like Git: no parent twice, and none that another parent already contains
                    // (only the first parent may be behind a later one: merge --no-ff).
                    if (parents.some(p => reachable(so, [p]).has(candidate))) continue;
                    if (parents.slice(1).some(p => reachable(so, [candidate]).has(p))) continue;
                    parents.push(candidate);
                }
                raw.push([`c${i}`, ...parents]);
            }
            const all = history(...raw);
            const ids = Object.keys(all);
            const some = (names: readonly string[], chance: number): Record<string, string> =>
                Object.fromEntries(names.filter(() => random() < chance).map(name => [name, pick(ids)]));
            const branches = some(["main", "master", "dev", "feature", "fix-1", "topic/a", "hotfix/x", "b1"], 0.35);
            const remoteBranches = some(["origin/main", "origin/feature", "upstream/main", "origin/fix-2"], 0.2);
            const tags = some(["v1", "v2"], 0.15);
            const names = Object.keys(branches);
            const roll = random();
            const head: HeadRef =
                names.length > 0 && roll < 0.6
                    ? { kind: "branch", name: pick(names), id: null }
                    : roll < 0.9
                      ? { kind: "detached", id: pick(ids) }
                      : { kind: "branch", name: "unborn", id: null };
            if (head.kind === "branch" && head.name in branches) head.id = branches[head.name]!;
            const live = reachable(all, [
                ...Object.values(branches),
                ...Object.values(remoteBranches),
                ...Object.values(tags),
                ...(head.id !== null ? [head.id] : []),
            ]);
            const commits = Object.fromEntries(Object.entries(all).filter(([id]) => live.has(id)));
            const input: LayoutInput = { commits, branches, remoteBranches, tags, head };
            return { all, input, ghosts: new Set(ids.filter(id => !live.has(id))), pick, live: [...live] };
        }

        it("keeps every promise of the layout", () => {
            const seen: Record<string, number> = {};
            for (let seed = 1; seed <= 400; seed++) {
                const { all, input, ghosts, pick, live } = randomHistory(seed);
                const context = `seed ${seed}`;
                const plain = layoutGraph(input);
                expectValidLayout(input, plain);
                const drafted = layoutGraph({ ...input, draft: true });
                expectValidLayout({ ...input, draft: true }, drafted);
                expect([context, positions(drafted)]).toEqual([context, positions(plain)]);
                const elsewhere: HeadRef = { kind: "detached", id: live[0] ?? "none" };
                expect([context, layoutGraph({ ...input, head: elsewhere })]).toEqual([context, plain]);

                if (ghosts.size > 0) {
                    // Lost histories are drawn apart and move no live commit sideways.
                    seen.ghosts = (seen.ghosts ?? 0) + 1;
                    const ghostInput: LayoutInput = { ...input, commits: all, ghosts, draft: true };
                    const ghosted = layoutGraph(ghostInput);
                    expectValidLayout(ghostInput, ghosted);
                    for (const id of plain.order) {
                        expect([context, id, laneOf(ghosted, id), ghosted.commits[id]!.role]).toEqual([
                            context,
                            id,
                            laneOf(plain, id),
                            plain.commits[id]!.role,
                        ]);
                    }
                }

                if (live.length > 0) {
                    // A new branch or tag on any commit moves nothing (while the trunk stays).
                    const at = pick(live);
                    const tagged = layoutGraph({ ...input, tags: { ...input.tags, added: at } });
                    expect([context, positions(tagged)]).toEqual([context, positions(plain)]);
                    if (["main", "master", "dev"].some(name => name in input.branches)) {
                        seen.branched = (seen.branched ?? 0) + 1;
                        const branched = layoutGraph({ ...input, branches: { ...input.branches, added: at } });
                        expect([context, positions(branched)]).toEqual([context, positions(plain)]);
                    }
                }

                const parent = input.head.id;
                if (parent !== null) {
                    // A commit on HEAD only adds the bottom row, exactly where the draft was.
                    seen.commits = (seen.commits ?? 0) + 1;
                    const seq = Math.max(...Object.values(input.commits).map(commit => commit.seq)) + 1;
                    const next: CommitInfo = {
                        ...input.commits[parent]!,
                        id: "next",
                        parents: [parent],
                        seq,
                        isMerge: false,
                    };
                    const grown: LayoutInput = {
                        ...input,
                        commits: { ...input.commits, next },
                        branches:
                            input.head.kind === "branch"
                                ? { ...input.branches, [input.head.name]: "next" }
                                : input.branches,
                        head:
                            input.head.kind === "branch"
                                ? { ...input.head, id: "next" }
                                : { kind: "detached", id: "next" },
                    };
                    const after = layoutGraph(grown);
                    expectValidLayout(grown, after);
                    expectGrowthOnly(plain, after);
                    expect([context, after.commits.next!.row, after.commits.next!.lane]).toEqual([
                        context,
                        drafted.draft!.row,
                        drafted.draft!.lane,
                    ]);
                }
            }
            expect(seen.ghosts).toBeGreaterThan(150);
            expect(seen.branched).toBeGreaterThan(100);
            expect(seen.commits).toBeGreaterThan(250);
        });
    });
});
