import { beforeEach, describe, expect, it } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { ProgressManager } from "~/models/ProgressManager";
import { CommandProcessor } from "~/models/CommandProcessor";
import { takeSnapshot } from "~/lib/graph/snapshot";
import { layoutGraph } from "~/lib/graph/layout";
import { diffSnapshots } from "~/lib/graph/diff";
import { commitLabel, explainStep } from "~/lib/graph/explain";
import type { CommitInfo, RepoSnapshot } from "~/lib/graph/types";
import { PILL_H, buildScene, edgePath, laneX, rowY, type Scene } from "~/components/graph/scene";

let fs: FileSystem;
let repo: GitRepository;
let cp: CommandProcessor;

const run = (command: string) => cp.processCommand(command);
let fileNo = 0;
const commit = (message: string) => {
    fileNo++;
    fs.writeFile(`/f${fileNo}.txt`, `content ${fileNo}`);
    run(`git add f${fileNo}.txt`);
    run(`git commit -m "${message}"`);
};

/** The scene the graph would draw now, optionally annotated with the step since `before`. */
function sceneNow(before?: RepoSnapshot, command = ""): Scene {
    const snapshot = takeSnapshot(repo);
    const extra: Record<string, CommitInfo> = {};
    let annotations = null;
    if (before) {
        const diff = diffSnapshots(before, snapshot);
        for (const id of diff.lost) if (before.commits[id] && !snapshot.commits[id]) extra[id] = before.commits[id]!;
        const explanation = explainStep({ before, after: snapshot, diff, command, failed: false });
        annotations = { diff, explanation, before };
    }
    const layout = layoutGraph({
        commits: { ...extra, ...snapshot.commits },
        branches: snapshot.branches,
        remoteBranches: snapshot.remoteBranches,
        tags: snapshot.tags,
        head: snapshot.head,
        ghosts: new Set(Object.keys(extra)),
        draft: snapshot.work.staged.length > 0,
    });
    return buildScene({ layout, snapshot, extraCommits: extra, annotations, charW: 6.6, label: commitLabel });
}

const nodeOf = (scene: Scene, seq: number) => [...scene.nodes.values()].find(n => n.commit?.seq === seq)!;

beforeEach(() => {
    fs = new FileSystem();
    repo = new GitRepository(fs);
    cp = new CommandProcessor(fs, repo, new ProgressManager());
    fileNo = 0;
    run("git init");
});

describe("buildScene", () => {
    it("draws each commit as a labelled node on its row, oldest at the top", () => {
        commit("one");
        commit("two");
        const scene = sceneNow();
        const c1 = nodeOf(scene, 1);
        const c2 = nodeOf(scene, 2);
        expect(c1.label).toBe("C1");
        expect(c2.label).toBe("C2");
        expect(c1.y).toBe(rowY(0));
        expect(c2.y).toBe(rowY(1));
        expect(c1.x).toBe(laneX(0));
        expect(c2.head).toBe(true);
        expect(c1.head).toBe(false);
        expect(scene.edges.has(`e:${c2.id}>${c1.id}`)).toBe(true);
    });

    it("puts HEAD right before the branch it is on, on that branch's row", () => {
        commit("one");
        run("git switch -c feature");
        commit("two");
        const scene = sceneNow();
        const head = scene.pills.get("p:head")!;
        const feature = scene.pills.get("p:branch:feature")!;
        const main = scene.pills.get("p:branch:main")!;
        expect(head.detached).toBe(false);
        expect(head.y).toBe(feature.y);
        expect(head.x).toBeLessThan(feature.x);
        expect(feature.y).toBe(nodeOf(scene, 2).y - PILL_H / 2);
        expect(main.y).toBe(nodeOf(scene, 1).y - PILL_H / 2);
    });

    it("keeps every commit where it was when HEAD switches branches", () => {
        commit("one");
        run("git switch -c feature");
        commit("two");
        run("git switch main");
        commit("three");
        const onMain = sceneNow();
        run("git switch feature");
        const onFeature = sceneNow();
        for (const [key, node] of onMain.nodes) {
            expect(onFeature.nodes.get(key)).toMatchObject({ x: node.x, y: node.y });
        }
    });

    it("marks a detached HEAD", () => {
        commit("one");
        commit("two");
        run(`git checkout ${takeSnapshot(repo).commits[nodeOf(sceneNow(), 1).id]!.shortId}`);
        const scene = sceneNow();
        expect(scene.pills.get("p:head")!.detached).toBe(true);
        expect(nodeOf(scene, 1).head).toBe(true);
    });

    it("draws the next commit as a draft after HEAD while something is staged", () => {
        commit("one");
        fs.writeFile("/next.txt", "next");
        run("git add next.txt");
        const scene = sceneNow();
        const draft = scene.nodes.get("n:draft")!;
        expect(draft.kind).toBe("draft");
        expect(draft.parent).toBe(nodeOf(scene, 1).id);
        expect(draft.y).toBeGreaterThan(nodeOf(scene, 1).y);
        expect(scene.edges.get("e:draft")).toMatchObject({ draft: true });
    });

    it("puts the draft on row 0 before the first commit, with HEAD riding on it", () => {
        fs.writeFile("/a.txt", "a");
        run("git add a.txt");
        const scene = sceneNow();
        const draft = scene.nodes.get("n:draft")!;
        expect(draft.y).toBe(rowY(0));
        expect(draft.parent).toBeNull();
        expect(scene.pills.get("p:head")!.y).toBe(draft.y - PILL_H / 2);
    });

    it("shows where a branch was before a commit, with an arrow to where it is now", () => {
        commit("one");
        const before = takeSnapshot(repo);
        commit("two");
        const scene = sceneNow(before, 'git commit -m "two"');
        expect(nodeOf(scene, 2).isNew).toBe(true);
        const ghost = scene.pills.get("p:ghost:branch:main")!;
        expect(ghost.ghost).toBe(true);
        expect(ghost.y).toBe(nodeOf(scene, 1).y - PILL_H / 2);
        expect(scene.arrows.some(arrow => arrow.key === "a:p:ghost:branch:main")).toBe(true);
        // HEAD rode along with main: one arrow tells that story, not two.
        expect(scene.arrows.some(arrow => arrow.head)).toBe(false);
        expect(scene.pills.get("p:branch:main")!.changed).toBe(true);
        // The ghosts stand first in the old row, HEAD in front of its branch, and the arrow runs
        // from that group's leading edge to the leading edge of the group that moved.
        const ghostHead = scene.pills.get("p:ghost:head")!;
        expect(ghostHead.x).toBe(scene.labelX);
        expect(ghost.x).toBeGreaterThan(ghostHead.x);
        const arrow = scene.arrows.find(a => a.key === "a:p:ghost:branch:main")!;
        expect(arrow.from.x).toBe(scene.labelX);
        expect(arrow.to.x).toBe(scene.pills.get("p:head")!.x);
        expect(scene.pills.get("p:head")!.x).toBe(scene.labelX);
    });

    it("keeps commits a hard reset left behind as ghosts next to the branch", () => {
        commit("one");
        commit("two");
        const before = takeSnapshot(repo);
        run("git reset --hard HEAD~1");
        const scene = sceneNow(before, "git reset --hard HEAD~1");
        const lost = nodeOf(scene, 2);
        expect(lost.ghost).toBe(true);
        expect(lost.x).not.toBe(laneX(0));
        expect(nodeOf(scene, 1).head).toBe(true);
        expect(scene.pills.get("p:ghost:branch:main")!.y).toBe(lost.y - PILL_H / 2);
    });

    it("labels a rebased commit as a copy of the one it replaced", () => {
        commit("base");
        run("git switch -c feature");
        commit("feature work");
        run("git switch main");
        commit("main work");
        run("git switch feature");
        const before = takeSnapshot(repo);
        run("git rebase main");
        const scene = sceneNow(before, "git rebase main");
        const copy = [...scene.nodes.values()].find(n => n.copyOf && !n.ghost)!;
        expect(copy.commit!.message).toBe("feature work");
        expect(scene.nodes.get(`n:${copy.copyOf}`)!.ghost).toBe(true);
    });

    it("puts a branch that moved first in its row, so its arrow does not run under other labels", () => {
        commit("one");
        run("git branch zeta");
        run("git branch alpha");
        commit("two");
        const before = takeSnapshot(repo);
        run("git branch -f zeta HEAD");
        const scene = sceneNow(before, "git branch -f zeta HEAD");
        const zeta = scene.pills.get("p:branch:zeta")!;
        expect(zeta.x).toBe(scene.labelX);
        expect(scene.pills.get("p:head")!.x).toBeGreaterThan(zeta.x);
        const oldRow = [...scene.pills.values()].filter(p => p.y === scene.pills.get("p:branch:alpha")!.y);
        expect(oldRow[0]!.ghost).toBe(true);
        expect(Math.min(...oldRow.map(p => p.x))).toBe(scene.pills.get("p:ghost:branch:zeta")!.x);
    });

    it("gives the draft the files of its own snapshot, so an old scene keeps telling its own state", () => {
        commit("one");
        fs.writeFile("/new.txt", "x");
        run("git add new.txt");
        const draft = sceneNow().nodes.get("n:draft")!;
        expect(draft.work?.staged).toEqual(["new.txt"]);
        run('git commit -m "two"');
        // The scene of the earlier state is unchanged by the commit.
        expect(draft.work?.staged).toEqual(["new.txt"]);
        expect(nodeOf(sceneNow(), 1).work).toBeNull();
    });

    it("does not mark HEAD as new when it only switched branches", () => {
        commit("one");
        run("git branch feature");
        const before = takeSnapshot(repo);
        run("git switch feature");
        const scene = sceneNow(before, "git switch feature");
        expect(scene.pills.get("p:head")!.changed).toBe(false);
    });

    it("does not mark HEAD as new when the first commit gives it a place", () => {
        fs.writeFile("/a.txt", "a");
        run("git add a.txt");
        const before = takeSnapshot(repo);
        run('git commit -m "first"');
        const scene = sceneNow(before, "git commit");
        expect(scene.pills.get("p:head")!.changed).toBe(false);
        expect(scene.pills.get("p:branch:main")!.changed).toBe(true);
    });

    it("marks HEAD as new in a repository that was just created", () => {
        fs = new FileSystem();
        repo = new GitRepository(fs);
        cp = new CommandProcessor(fs, repo, new ProgressManager());
        const before = takeSnapshot(repo);
        run("git init");
        fs.writeFile("/a.txt", "a");
        run("git add a.txt");
        run('git commit -m "first"');
        expect(sceneNow(before, "git clone").pills.get("p:head")!.changed).toBe(true);
    });

    it("lists tags and remote-tracking branches as pills", () => {
        commit("one");
        run("git tag v1");
        const scene = sceneNow();
        const tag = scene.pills.get("p:tag:v1")!;
        expect(tag.kind).toBe("tag");
        expect(tag.y).toBe(nodeOf(scene, 1).y - PILL_H / 2);
    });

    it("never lets two pills in a row overlap", () => {
        commit("one");
        run("git branch alpha");
        run("git branch beta");
        run("git tag v1");
        const pills = [...sceneNow().pills.values()].sort((a, b) => a.x - b.x);
        for (let i = 1; i < pills.length; i++) {
            expect(pills[i]!.x).toBeGreaterThanOrEqual(pills[i - 1]!.x + pills[i - 1]!.width);
        }
    });
});

describe("edgePath", () => {
    it("is a straight line inside a lane", () => {
        expect(edgePath({ x: 10, y: 0 }, { x: 10, y: 100 }, false)).toBe("M 10 0 L 10 100");
    });

    it("bends a fork near the parent and a merge near the child", () => {
        const fork = edgePath({ x: 10, y: 0 }, { x: 40, y: 200 }, false);
        const merge = edgePath({ x: 40, y: 0 }, { x: 10, y: 200 }, true);
        expect(fork.endsWith("L 40 200")).toBe(true);
        expect(merge.startsWith("M 40 0 L 40")).toBe(true);
    });
});
