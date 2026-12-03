import { describe, expect, it } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { CommandProcessor } from "~/models/CommandProcessor";
import { ProgressManager } from "~/models/ProgressManager";
import {
    branchRole,
    commandsFromTranscript,
    layoutCardGraph,
    routeMerges,
    snapshotRepository,
    trimCardGraph,
    type RepositorySnapshot,
    type SnapshotCommit,
} from "~/lib/share/cardGraph";

/** A hand-built history: `spec` maps id → parents, in creation order. */
function snapshot(
    spec: [id: string, parents: string[], message?: string][],
    branchHeads: Record<string, string>,
    head: { branch: string | null; commit: string | null },
): RepositorySnapshot {
    const commits: Record<string, SnapshotCommit> = {};
    spec.forEach(([id, parents, message], seq) => {
        commits[id] = { message: message ?? `commit ${id}`, timestamp: new Date(1_700_000_000_000), parents, seq };
    });
    return { commits, branchHeads, currentBranch: head.branch, headCommitId: head.commit };
}

function nodeOf(graph: NonNullable<ReturnType<typeof layoutCardGraph>>, id: string) {
    const node = graph.nodes.find(n => n.id === id);
    if (!node) throw new Error(`${id} is not on the card`);
    return node;
}

describe("branchRole", () => {
    it("reads the Git legend from the branch name", () => {
        expect(branchRole("main")).toBe("main");
        expect(branchRole("master")).toBe("main");
        expect(branchRole("hotfix/login")).toBe("fix");
        expect(branchRole("bugfix-123")).toBe("fix");
        expect(branchRole("fix")).toBe("fix");
        expect(branchRole("feature/login")).toBe("feature");
        // "prefix" contains "fix" but is not a fix branch.
        expect(branchRole("prefix-cleanup")).toBe("feature");
    });
});

describe("layoutCardGraph", () => {
    it("returns null for a repository without commits", () => {
        expect(layoutCardGraph(snapshot([], {}, { branch: "main", commit: null }))).toBeNull();
    });

    it("lays out a straight line on one grape lane, oldest at the top", () => {
        const graph = layoutCardGraph(
            snapshot(
                [
                    ["a1", []],
                    ["b2", ["a1"]],
                    ["c3", ["b2"]],
                ],
                { main: "c3" },
                { branch: "main", commit: "c3" },
            ),
        )!;
        expect(graph.nodes.map(n => n.id)).toEqual(["a1", "b2", "c3"]);
        expect(graph.nodes.map(n => n.row)).toEqual([0, 1, 2]);
        expect(graph.nodes.every(n => n.lane === 0)).toBe(true);
        expect(graph.lanes).toEqual(["main"]);
        expect(graph.truncated).toBe(false);
        expect(nodeOf(graph, "c3").isHead).toBe(true);
        expect(nodeOf(graph, "c3").branches).toEqual(["main"]);
    });

    it("keeps main on lane 0 even when a feature branch is checked out", () => {
        const graph = layoutCardGraph(
            snapshot(
                [
                    ["a1", []],
                    ["b2", ["a1"]],
                    ["f1", ["b2"]],
                    ["f2", ["f1"]],
                    ["c3", ["b2"]],
                ],
                { main: "c3", "feature/login": "f2" },
                { branch: "feature/login", commit: "f2" },
            ),
        )!;
        expect(nodeOf(graph, "c3").lane).toBe(0);
        expect(nodeOf(graph, "a1").lane).toBe(0);
        expect(nodeOf(graph, "f2").lane).toBe(1);
        expect(nodeOf(graph, "f1").lane).toBe(1);
        expect(graph.lanes).toEqual(["main", "feature"]);
        expect(graph.headBranch).toBe("feature/login");
    });

    it("colours a fix lane coral and draws a merge commit with two parents", () => {
        const graph = layoutCardGraph(
            snapshot(
                [
                    ["a1", []],
                    ["x1", ["a1"]],
                    ["b2", ["a1"]],
                    ["m1", ["b2", "x1"], "Merge branch 'hotfix/crash'\n\nlong body"],
                ],
                { main: "m1", "hotfix/crash": "x1" },
                { branch: "main", commit: "m1" },
            ),
        )!;
        const merge = nodeOf(graph, "m1");
        expect(merge.isMerge).toBe(true);
        expect(merge.message).toBe("Merge branch 'hotfix/crash'");
        expect(merge.lane).toBe(0);
        expect(nodeOf(graph, "x1").lane).toBe(1);
        expect(graph.lanes).toEqual(["main", "fix"]);

        const mergeEdges = graph.edges.filter(e => e.fromId === "m1");
        expect(mergeEdges).toHaveLength(2);
        expect(mergeEdges.find(e => e.toId === "x1")).toMatchObject({ fromLane: 0, toLane: 1 });
    });

    it("shows the newest commits only and leaves an edge off the top of the card", () => {
        const spec: [string, string[]][] = [];
        for (let i = 0; i < 10; i++) spec.push([`c${i}`, i === 0 ? [] : [`c${i - 1}`]]);
        const graph = layoutCardGraph(snapshot(spec, { main: "c9" }, { branch: "main", commit: "c9" }), 4)!;
        expect(graph.nodes.map(n => n.id)).toEqual(["c6", "c7", "c8", "c9"]);
        expect(graph.truncated).toBe(true);
        expect(graph.edges.find(e => e.fromId === "c6")).toMatchObject({ toId: "c5", toRow: -1 });
    });

    it("packs away lanes of branches that are no longer on the card", () => {
        // A side branch near the root, merged long ago, then a long straight main.
        const spec: [string, string[]][] = [
            ["a", []],
            ["s", ["a"]],
            ["m", ["a", "s"]],
        ];
        for (let i = 0; i < 6; i++) spec.push([`n${i}`, [i === 0 ? "m" : `n${i - 1}`]]);
        const graph = layoutCardGraph(snapshot(spec, { main: "n5" }, { branch: "main", commit: "n5" }), 6)!;
        expect(graph.lanes).toEqual(["main"]);
        expect(graph.nodes.every(n => n.lane === 0)).toBe(true);
    });

    it("handles a detached HEAD", () => {
        const graph = layoutCardGraph(
            snapshot(
                [
                    ["a1", []],
                    ["b2", ["a1"]],
                ],
                { main: "b2" },
                { branch: null, commit: "a1" },
            ),
        )!;
        expect(graph.headBranch).toBeNull();
        expect(nodeOf(graph, "a1").isHead).toBe(true);
        expect(nodeOf(graph, "b2").isHead).toBe(false);
    });

    it("still draws a trunk when no branch name is left", () => {
        const graph = layoutCardGraph(
            snapshot(
                [
                    ["a1", []],
                    ["b2", ["a1"]],
                ],
                {},
                { branch: null, commit: "b2" },
            ),
        )!;
        expect(graph.lanes).toEqual(["main"]);
    });

    it("never puts a child above its parent, even when timestamps tie", () => {
        const commits: Record<string, SnapshotCommit> = {
            zz: { message: "root", timestamp: new Date(0), parents: [] },
            aa: { message: "child", timestamp: new Date(0), parents: ["zz"] },
        };
        const graph = layoutCardGraph({
            commits,
            branchHeads: { main: "aa" },
            currentBranch: "main",
            headCommitId: "aa",
        })!;
        expect(nodeOf(graph, "zz").row).toBeLessThan(nodeOf(graph, "aa").row);
    });

    it("orders labels on one commit trunk first", () => {
        const graph = layoutCardGraph(
            snapshot([["a1", []]], { "feature/x": "a1", main: "a1", "fix/y": "a1" }, { branch: "main", commit: "a1" }),
        )!;
        expect(nodeOf(graph, "a1").branches).toEqual(["main", "fix/y", "feature/x"]);
    });

    it("tells a branch leaving from a branch arriving by parent order", () => {
        // On a feature branch: main moved on, the player committed, then merged main in.
        const graph = layoutCardGraph(
            snapshot(
                [
                    ["a", []],
                    ["f1", ["a"]],
                    ["b", ["a"]],
                    ["f2", ["f1"]],
                    ["m", ["f2", "b"]],
                ],
                { main: "b", feature: "m" },
                { branch: "feature", commit: "m" },
            ),
        )!;
        expect(nodeOf(graph, "b").lane).toBe(0);
        expect(nodeOf(graph, "m").lane).toBe(1);
        const leaving = graph.edges.find(e => e.fromId === "f1")!;
        const arriving = graph.edges.find(e => e.fromId === "m" && e.toId === "b")!;
        // Both cross from lane 0 to lane 1; only the parent index says which way the branch went.
        expect(leaving).toMatchObject({ toLane: 0, fromLane: 1, parentIndex: 0 });
        expect(arriving).toMatchObject({ toLane: 0, fromLane: 1, parentIndex: 1 });
    });

    it("keeps one lane for a branch when HEAD is detached in the middle of it", () => {
        const graph = layoutCardGraph(
            snapshot(
                [
                    ["a", []],
                    ["b", ["a"]],
                    ["f1", ["a"]],
                    ["f2", ["f1"]],
                    ["f3", ["f2"]],
                ],
                { main: "b", feature: "f3" },
                { branch: null, commit: "f1" },
            ),
        )!;
        expect(new Set(["f1", "f2", "f3"].map(id => nodeOf(graph, id).lane)).size).toBe(1);
        expect(graph.lanes).toEqual(["main", "feature"]);
        expect(nodeOf(graph, "f1").isHead).toBe(true);
    });

    it("gives commits made on a detached HEAD a lane of their own", () => {
        const graph = layoutCardGraph(
            snapshot(
                [
                    ["a", []],
                    ["b", ["a"]],
                    ["x", ["a"]],
                ],
                { main: "b" },
                { branch: null, commit: "x" },
            ),
        )!;
        expect(nodeOf(graph, "x").lane).toBe(1);
        expect(graph.lanes).toEqual(["main", "feature"]);
    });

    it("reads a real repository after a branch and a merge", () => {
        const fileSystem = new FileSystem();
        const repository = new GitRepository(fileSystem);
        const terminal = new CommandProcessor(fileSystem, repository, new ProgressManager(), "/");
        terminal.processCommand("git init");
        fileSystem.writeFile("/README.md", "# Demo");
        terminal.processCommand("git add .");
        terminal.processCommand("git commit -m 'Initial commit'");
        terminal.processCommand("git switch -c feature/login");
        fileSystem.writeFile("/login.js", "login()");
        terminal.processCommand("git add .");
        terminal.processCommand("git commit -m 'Add login'");
        terminal.processCommand("git switch main");
        fileSystem.writeFile("/docs.md", "docs");
        terminal.processCommand("git add .");
        terminal.processCommand("git commit -m 'Add docs'");
        terminal.processCommand("git merge feature/login -m 'Merge login'");

        const graph = layoutCardGraph(snapshotRepository(repository))!;
        expect(graph.nodes.map(n => n.message)).toEqual(["Initial commit", "Add login", "Add docs", "Merge login"]);
        const merge = graph.nodes.at(-1)!;
        expect(merge).toMatchObject({ isMerge: true, isHead: true, lane: 0 });
        expect(merge.branches).toContain("main");
        expect(graph.nodes.find(n => n.message === "Add login")!.lane).toBe(1);
        expect(graph.lanes).toEqual(["main", "feature"]);
    });

    it("copies the repository rather than holding on to it", () => {
        const fileSystem = new FileSystem();
        const repository = new GitRepository(fileSystem);
        const terminal = new CommandProcessor(fileSystem, repository, new ProgressManager(), "/");
        terminal.processCommand("git init");
        fileSystem.writeFile("/a.txt", "a");
        terminal.processCommand("git add .");
        terminal.processCommand("git commit -m 'First'");

        const shot = snapshotRepository(repository);
        fileSystem.writeFile("/b.txt", "b");
        terminal.processCommand("git add .");
        terminal.processCommand("git commit -m 'Second'");

        expect(Object.keys(shot.commits)).toHaveLength(1);
    });
});

describe("trimCardGraph", () => {
    const line = layoutCardGraph(
        snapshot(
            [
                ["a", []],
                ["b", ["a"]],
                ["c", ["b"]],
                ["d", ["c"]],
            ],
            { main: "d" },
            { branch: "main", commit: "d" },
        ),
    )!;

    it("keeps a graph that fits as it is", () => {
        expect(trimCardGraph(line, 4)).toBe(line);
        expect(trimCardGraph(line, 9)).toBe(line);
    });

    it("keeps the newest commits and turns lines to dropped ones into older history", () => {
        const trimmed = trimCardGraph(line, 2);
        expect(trimmed.nodes.map(n => [n.id, n.row])).toEqual([
            ["c", 0],
            ["d", 1],
        ]);
        expect(trimmed.rows).toBe(2);
        expect(trimmed.truncated).toBe(true);
        expect(trimmed.edges).toEqual([
            expect.objectContaining({ fromId: "c", toId: "b", fromRow: 0, toRow: -1 }),
            expect.objectContaining({ fromId: "d", toId: "c", fromRow: 1, toRow: 0 }),
        ]);
    });

    it("always keeps at least the newest commit", () => {
        expect(trimCardGraph(line, 0).nodes.map(n => n.id)).toEqual(["d"]);
    });
});

describe("routeMerges", () => {
    it("leaves merges alone whose lane is clear down to the merge", () => {
        const graph = layoutCardGraph(
            snapshot(
                [
                    ["a", []],
                    ["f", ["a"]],
                    ["b", ["a"]],
                    ["m", ["b", "f"]],
                ],
                { main: "m", feature: "f" },
                { branch: "main", commit: "m" },
            ),
        )!;
        expect(routeMerges(graph)).toEqual({ via: new Map(), laneCount: graph.lanes.length });
    });

    it("gives a merge its own lane when another branch carried on in the merged commit's lane", () => {
        // experiment continued from feature's tip f; main then merged feature itself.
        const graph = layoutCardGraph(
            snapshot(
                [
                    ["a", []],
                    ["f", ["a"]],
                    ["e", ["f"]],
                    ["d", ["a"]],
                    ["m", ["d", "f"]],
                ],
                { main: "m", feature: "f", experiment: "e" },
                { branch: "main", commit: "m" },
            ),
        )!;
        expect(nodeOf(graph, "e").lane).toBe(nodeOf(graph, "f").lane);
        const merge = graph.edges.findIndex(e => e.fromId === "m" && e.toId === "f");
        const { via, laneCount } = routeMerges(graph);
        expect(laneCount).toBe(graph.lanes.length + 1);
        expect([...via]).toEqual([[merge, graph.lanes.length]]);
    });

    it("lets merges share a lane when their rows do not overlap", () => {
        const graph = {
            nodes: [0, 1, 2, 3, 4, 5, 6].map(row => ({
                id: `n${row}`,
                shortId: `n${row}`,
                message: "",
                row,
                lane: row === 0 || row === 3 || row === 6 ? 0 : 1,
                branches: [],
                isHead: false,
                isMerge: false,
            })),
            edges: [
                { fromId: "n3", toId: "n1", fromRow: 3, fromLane: 0, toRow: 1, toLane: 1, parentIndex: 1 },
                { fromId: "n6", toId: "n4", fromRow: 6, fromLane: 0, toRow: 4, toLane: 1, parentIndex: 1 },
                { fromId: "n5", toId: "n0", fromRow: 5, fromLane: 1, toRow: 0, toLane: 0, parentIndex: 1 },
            ],
            lanes: ["main", "feature"] as const,
            rows: 7,
            truncated: false,
            headBranch: "main",
        };
        const { via, laneCount } = routeMerges({ ...graph, lanes: [...graph.lanes] });
        // n3←n1 and n6←n4 pass n2 and n5 in lane 1, one after the other; n5←n0 passes n3 in lane 0
        // over rows both of them use, so it needs a second lane.
        expect(via.get(0)).toBe(2);
        expect(via.get(1)).toBe(2);
        expect(via.get(2)).toBe(3);
        expect(laneCount).toBe(4);
    });
});

describe("commandsFromTranscript", () => {
    it("keeps the typed commands in order and drops output and helpers", () => {
        expect(
            commandsFromTranscript([
                "Welcome!",
                "$ git init",
                "Initialized empty Git repository",
                "$ git status",
                "On branch main",
                "$ next",
                "$ clear",
                "$   ",
                '$ git commit -m "First"',
            ]),
        ).toEqual(["git init", "git status", 'git commit -m "First"']);
    });
});
