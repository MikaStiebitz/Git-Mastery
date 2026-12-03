import type { CommitInfo, GraphGesture, RepoSnapshot } from "./types";

/**
 * What a drop on the graph means. The canvas reports what was dragged (HEAD, a branch label, a
 * commit) and what it landed on; this turns the pair into a gesture the action builder knows.
 * A pair that means nothing returns null, and the canvas never offers it as a target.
 */

/** Something that can be dragged on the graph. */
export type DragSource = { type: "head" } | { type: "branch"; name: string } | { type: "commit"; id: string };

/** Something a drag can land on, as the canvas marks it with `data-drop`. */
export type DropKey = `commit:${string}` | `branch:${string}` | "head";

/** Every commit reachable from `tip` through any parent. */
export function historyOf(commits: Record<string, CommitInfo>, tip: string | undefined): Set<string> | null {
    if (!tip) return null;
    const seen = new Set<string>();
    const queue = [tip];
    while (queue.length > 0) {
        const id = queue.pop()!;
        if (seen.has(id)) continue;
        seen.add(id);
        commits[id]?.parents.forEach(parent => queue.push(parent));
    }
    return seen;
}

/** What a drop means: the thing dragged, and what it landed on. */
export function gestureFor(source: DragSource, target: DropKey, snapshot: RepoSnapshot): GraphGesture | null {
    const current = snapshot.head.kind === "branch" ? snapshot.head.name : null;
    if (target === "head") {
        if (source.type === "commit") return { type: "commitOntoHead", commit: source.id };
        if (source.type === "branch" && current && source.name !== current) {
            return { type: "branchOntoBranch", source: source.name, target: current };
        }
        return null;
    }
    if (target.startsWith("commit:")) {
        const id = target.slice("commit:".length);
        if (source.type === "head") return { type: "moveHead", to: { kind: "commit", id } };
        if (source.type === "branch") return { type: "moveBranch", branch: source.name, to: id };
        // A commit dropped on the commit HEAD is on: bring it here.
        if (source.type === "commit" && snapshot.head.id === id && source.id !== id) {
            return { type: "commitOntoHead", commit: source.id };
        }
        return null;
    }
    const name = target.slice("branch:".length);
    if (source.type === "head") return { type: "moveHead", to: { kind: "branch", name } };
    if (source.type === "branch")
        return source.name === name ? null : { type: "branchOntoBranch", source: source.name, target: name };
    return name === current ? { type: "commitOntoHead", commit: source.id } : null;
}
