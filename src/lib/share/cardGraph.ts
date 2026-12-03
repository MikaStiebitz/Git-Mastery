/**
 * The commit graph a share card draws: the player's own repository at the moment they shared it.
 *
 * A card has room for a handful of commits, not a whole history, so this takes the newest few and
 * re-packs their lanes. It is plain data and has no canvas in it, which is what makes the layout
 * testable without a browser.
 */

/** The Git legend: grape is `main`, cyan a feature branch, coral a fix. Same rules as GitGraph. */
export type LaneRole = "main" | "feature" | "fix";

const MAIN_BRANCH = /^(main|master|trunk)$/i;
const FIX_BRANCH = /(^|[/_-])(fix|hotfix|bugfix|bug|patch|revert)/i;

export function branchRole(branch: string): LaneRole {
    if (MAIN_BRANCH.test(branch)) return "main";
    if (FIX_BRANCH.test(branch)) return "fix";
    return "feature";
}

const ROLE_RANK: Record<LaneRole, number> = { main: 3, fix: 2, feature: 1 };

/** What a card needs to know about a repository. Built from GitRepository by `snapshotRepository`. */
export interface SnapshotCommit {
    message: string;
    timestamp: Date;
    parents: string[];
    /** Creation order from GitRepository: a child always has a higher seq than its parents. */
    seq?: number;
}

export interface RepositorySnapshot {
    commits: Record<string, SnapshotCommit>;
    /** Branch name → tip commit id. */
    branchHeads: Record<string, string>;
    /** The checked-out branch, or null when HEAD is detached. */
    currentBranch: string | null;
    /** The commit HEAD points at, or null on an unborn branch. */
    headCommitId: string | null;
}

export interface CardGraphNode {
    id: string;
    shortId: string;
    message: string;
    /** 0 is the oldest commit on the card; history grows downwards. */
    row: number;
    lane: number;
    branches: string[];
    isHead: boolean;
    isMerge: boolean;
}

export interface CardGraphEdge {
    fromId: string;
    toId: string;
    /** The child (newer) end. */
    fromRow: number;
    fromLane: number;
    /** The parent (older) end. -1 when the parent is older than anything on the card. */
    toRow: number;
    toLane: number;
    /**
     * Which parent of the child this is. 0 is the first parent, the line the child continues;
     * anything higher is a branch merged in. A lane change on a first-parent edge is a branch
     * leaving, on any other edge a branch arriving, and the two are drawn differently.
     */
    parentIndex: number;
}

export interface CardGraph {
    nodes: CardGraphNode[];
    edges: CardGraphEdge[];
    /** Role of each lane, by lane index. */
    lanes: LaneRole[];
    rows: number;
    /** Older commits exist that the card does not show. */
    truncated: boolean;
    /** Checked-out branch, or null when HEAD is detached. */
    headBranch: string | null;
}

/** Minimal surface of GitRepository this module reads, so tests can hand in a plain object. */
export interface SnapshotSource {
    getAllCommits(): Record<string, { message: string; timestamp: Date; parents: string[]; seq?: number }>;
    getBranchHeads(): Record<string, string>;
    getBranchName(): string | null;
    getHeadCommitId(): string | null;
}

export function snapshotRepository(repo: SnapshotSource): RepositorySnapshot {
    const commits: Record<string, SnapshotCommit> = {};
    for (const [id, commit] of Object.entries(repo.getAllCommits())) {
        commits[id] = {
            message: commit.message,
            timestamp: commit.timestamp,
            parents: [...commit.parents],
            seq: commit.seq,
        };
    }
    return {
        commits,
        branchHeads: repo.getBranchHeads(),
        currentBranch: repo.getBranchName(),
        headCommitId: repo.getHeadCommitId(),
    };
}

/** First line of a commit message: that is what `git log --oneline` shows, and all a card has room for. */
function subjectOf(message: string): string {
    return message.split("\n")[0]?.trim() ?? "";
}

/**
 * Oldest first, and never a child before its parent.
 *
 * GitRepository numbers commits in creation order (`seq`), which already is such an order. A
 * snapshot without it falls back to the timestamp, with Kahn's algorithm keeping parents first
 * when two commits share a millisecond.
 */
function chronological(commits: Record<string, SnapshotCommit>): string[] {
    const ids = Object.keys(commits);
    const key = (id: string) => commits[id]!.seq ?? commits[id]!.timestamp.getTime();
    const pending = new Map(ids.map(id => [id, commits[id]!.parents.filter(p => p in commits).length]));
    const children = new Map<string, string[]>();
    for (const id of ids) {
        for (const parent of commits[id]!.parents) {
            if (parent in commits) children.set(parent, [...(children.get(parent) ?? []), id]);
        }
    }
    const ready = ids.filter(id => pending.get(id) === 0);
    const order: string[] = [];
    while (ready.length > 0) {
        ready.sort((a, b) => key(a) - key(b) || a.localeCompare(b));
        const id = ready.shift()!;
        order.push(id);
        for (const child of children.get(id) ?? []) {
            const left = pending.get(child)! - 1;
            pending.set(child, left);
            if (left === 0) ready.push(child);
        }
    }
    // A cycle cannot happen in Git; if a corrupt snapshot had one, keep its commits rather than drop them.
    for (const id of ids) if (!order.includes(id)) order.push(id);
    return order;
}

/**
 * Lanes by first-parent line, the way people draw Git on a whiteboard: `main` runs straight down
 * lane 0, and every other branch gets its own lane from the commit where it left.
 *
 * Lines are claimed in order of importance — the trunk, then HEAD, then fixes, then features,
 * then whatever history is left (a merged branch whose name was deleted) — and each line walks
 * back along first parents until it reaches a commit an earlier line already owns.
 */
function assignLanes(
    snapshot: RepositorySnapshot,
    order: string[],
): { laneOf: Map<string, number>; roleOf: Map<number, LaneRole> } {
    const laneOf = new Map<string, number>();
    const roleOf = new Map<number, LaneRole>();
    const tips = Object.entries(snapshot.branchHeads)
        .filter(([, id]) => id in snapshot.commits)
        .sort(([a], [b]) => byBranchImportance(a, b));

    const headId = snapshot.headCommitId && snapshot.headCommitId in snapshot.commits ? snapshot.headCommitId : null;
    const starts: { id: string; role: LaneRole }[] = [];
    for (const [name, id] of tips) if (branchRole(name) === "main") starts.push({ id, role: "main" });
    // The checked-out branch comes next. A detached HEAD waits until the branches have claimed their
    // lines: checked out in the middle of a branch, it would otherwise split that branch in two.
    if (headId && snapshot.currentBranch) starts.push({ id: headId, role: branchRole(snapshot.currentBranch) });
    for (const [name, id] of tips) starts.push({ id, role: branchRole(name) });
    if (headId && !snapshot.currentBranch) starts.push({ id: headId, role: "feature" });
    for (const id of [...order].reverse()) starts.push({ id, role: "feature" });

    let next = 0;
    for (const start of starts) {
        if (laneOf.has(start.id)) continue;
        const lane = next++;
        // With no trunk branch at all, the first line still reads as the trunk.
        roleOf.set(lane, lane === 0 && start.role === "feature" && tips.length === 0 ? "main" : start.role);
        let id: string | undefined = start.id;
        while (id !== undefined && id in snapshot.commits && !laneOf.has(id)) {
            laneOf.set(id, lane);
            id = snapshot.commits[id]!.parents[0];
        }
    }
    return { laneOf, roleOf };
}

export function layoutCardGraph(snapshot: RepositorySnapshot, maxCommits = 6): CardGraph | null {
    const order = chronological(snapshot.commits);
    if (order.length === 0 || maxCommits < 1) return null;

    const { laneOf, roleOf } = assignLanes(snapshot, order);
    const shown = order.slice(-maxCommits);
    const rowOf = new Map(shown.map((id, row) => [id, row]));

    // Lanes the card actually uses — a shown commit's, or the one an edge leaves the card through —
    // packed left to right so a branch that closed long ago does not leave an empty column.
    const used = new Set<number>();
    for (const id of shown) {
        used.add(laneOf.get(id)!);
        for (const parent of snapshot.commits[id]!.parents) {
            const lane = laneOf.get(parent);
            if (lane !== undefined) used.add(lane);
        }
    }
    const packed = [...used].sort((a, b) => a - b);
    const lane = (id: string) => Math.max(0, packed.indexOf(laneOf.get(id) ?? 0));

    const labels = new Map<string, string[]>();
    for (const [name, id] of Object.entries(snapshot.branchHeads)) labels.set(id, [...(labels.get(id) ?? []), name]);

    const nodes: CardGraphNode[] = shown.map((id, row) => {
        const commit = snapshot.commits[id]!;
        return {
            id,
            shortId: id.substring(0, 7),
            message: subjectOf(commit.message),
            row,
            lane: lane(id),
            branches: [...(labels.get(id) ?? [])].sort(byBranchImportance),
            isHead: snapshot.headCommitId === id,
            isMerge: commit.parents.length > 1,
        };
    });

    const edges: CardGraphEdge[] = [];
    for (const node of nodes) {
        snapshot.commits[node.id]!.parents.forEach((parent, parentIndex) => {
            if (!(parent in snapshot.commits)) return;
            edges.push({
                fromId: node.id,
                toId: parent,
                fromRow: node.row,
                fromLane: node.lane,
                toRow: rowOf.get(parent) ?? -1,
                toLane: lane(parent),
                parentIndex,
            });
        });
    }

    return {
        nodes,
        edges,
        lanes: packed.map(original => roleOf.get(original) ?? "feature"),
        rows: nodes.length,
        truncated: order.length > shown.length,
        headBranch: snapshot.currentBranch,
    };
}

/**
 * The newest `rows` commits of a graph, for a card with less room than the graph has commits.
 * Lines to commits that drop off become lines into older history, like any other off-card parent.
 */
export function trimCardGraph(graph: CardGraph, rows: number): CardGraph {
    const keep = Math.max(1, Math.floor(rows));
    if (graph.rows <= keep) return graph;
    const drop = graph.rows - keep;
    return {
        ...graph,
        nodes: graph.nodes.filter(node => node.row >= drop).map(node => ({ ...node, row: node.row - drop })),
        edges: graph.edges
            .filter(edge => edge.fromRow >= drop)
            .map(edge => ({
                ...edge,
                fromRow: edge.fromRow - drop,
                toRow: edge.toRow >= drop ? edge.toRow - drop : -1,
            })),
        rows: keep,
        truncated: true,
    };
}

/**
 * Lanes for merge lines that cannot use the lane they come from.
 *
 * A branch merged in is drawn down the lane of the commit that was merged, then curves into the
 * merge. When that lane carries on with other commits before the merge (the branch kept going, or
 * another branch took over its line), the line would run through them, and the card would show
 * the wrong commit being merged. Such a line gets a lane of its own to the right of the graph;
 * lines whose rows do not overlap share one.
 *
 * Returns that lane for each such edge, by edge index, and the number of lanes the drawing needs.
 */
export function routeMerges(graph: CardGraph): { via: Map<number, number>; laneCount: number } {
    const rowsIn = new Map<number, number[]>();
    for (const node of graph.nodes) rowsIn.set(node.lane, [...(rowsIn.get(node.lane) ?? []), node.row]);

    const base = Math.max(1, graph.lanes.length);
    const routes: { top: number; bottom: number }[][] = [];
    const via = new Map<number, number>();
    graph.edges.forEach((edge, index) => {
        if (edge.parentIndex === 0 || edge.fromLane === edge.toLane) return;
        const top = edge.toRow;
        const bottom = edge.fromRow;
        const blocked = (rowsIn.get(edge.toLane) ?? []).some(row => row > top && row < bottom);
        if (!blocked) return;
        let lane = routes.findIndex(spans => spans.every(span => span.bottom <= top || bottom <= span.top));
        if (lane === -1) {
            lane = routes.length;
            routes.push([]);
        }
        routes[lane]!.push({ top, bottom });
        via.set(index, base + lane);
    });
    return { via, laneCount: base + routes.length };
}

/** Labels on one commit, most important first: the trunk, then fixes, then features, then by name. */
function byBranchImportance(a: string, b: string): number {
    return ROLE_RANK[branchRole(b)] - ROLE_RANK[branchRole(a)] || a.localeCompare(b);
}

/**
 * The commands the player typed, oldest first, read back from the terminal transcript.
 *
 * The transcript echoes every command as `$ <command>`; everything else is Git's output. The
 * helper `next` and `clear` never shape a repository, so they are left out.
 */
export function commandsFromTranscript(lines: readonly string[]): string[] {
    const commands: string[] = [];
    for (const line of lines) {
        if (!line.startsWith("$ ")) continue;
        const command = line.slice(2).trim();
        if (!command || /^(next|clear)$/i.test(command)) continue;
        commands.push(command);
    }
    return commands;
}
