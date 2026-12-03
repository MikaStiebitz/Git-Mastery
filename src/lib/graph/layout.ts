import { branchRole, remoteBranchRole } from "./legend";
import type { CommitInfo, GraphLayout, LaneRole, LayoutInput, PlacedCommit, PlacedDraft, PlacedEdge } from "./types";

/**
 * Rows and lanes for the living commit graph.
 *
 * The layout has one job above all others: to stay put. The player learns Git by watching what a
 * command changes, so a command that leaves history alone must not move a single commit, and a
 * command that adds a commit must only add it. That rules out laying lanes out from HEAD
 * downwards the way `git log --graph` does, where every checkout reshuffles the picture.
 *
 * Rows. One commit per row in creation order (seq), oldest on top: a new commit is always the new
 * bottom row, and a row only changes when an older commit disappears.
 *
 * Chains. Every commit belongs to one chain, a piece of first-parent line drawn in one lane. The
 * trunk (the first of main, master, trunk, develop, dev; else origin/main and so on; else the local
 * branch whose line comes first below) takes its first-parent line first. Then every line end, a
 * commit that no commit continues as its first parent, walks its first-parent line down to the
 * first commit that is already taken (the fork point). Line ends go in the order of their lines,
 * compared from the root: the line that stays on older commits for longer comes first, and a line
 * that continues another comes before it. Ghosts do the same once every live commit has its lane.
 *
 * So the chains depend on the commits alone, and on which branch is the trunk: not on HEAD, and
 * not on where the other refs point. Creating, moving or deleting a ref changes no chain as long as
 * no commit appears or disappears. A commit lengthens exactly one line, which keeps its place in the
 * order, so who draws which commit survives every commit.
 *
 * Colours do follow the refs, by the Git legend: a commit takes the role of the first ref that
 * reaches it when the trunk, the local branches, the remote-tracking branches, and then tags and
 * detached commits (what nothing builds on) walk their first-parent lines in that order; what no ref
 * reaches is the side history of a merge, drawn as a feature. So a lane can change colour where a
 * branch ends and detached or fetched commits continue it.
 *
 * HEAD plays no part at all except for the draft, so `git switch` only moves the HEAD marker.
 *
 * Lanes. The trunk owns lane 0. Every other chain reserves its lane from its fork point down to
 * where it ends and takes the lowest lane >= 1 that it does not share with another reservation,
 * so no line ever runs through another chain's commits. Chains get their lanes in order of birth
 * (their oldest commit), so a new chain can never push an older one aside. A chain ends at the
 * merge that takes its tip in; a chain nobody merged can still grow, so it keeps its lane to the
 * bottom (that is what keeps two parallel branches apart and lets a branch grow without bumping a
 * younger one). A chain that is merged and then continued reserves its lane in pieces split at
 * the merge: a continuation made after the merge stays in the same lane when that lane is free.
 * Commits that were already there when a merge took in the commit below them (a branch stacked on
 * a merged one) have to leave the lane, or the merge line would seem to start at them; they get
 * their new lane as if they were born at that merge, so nothing else moves. Ghost lines get their
 * lanes the same way once every live line has one, so they never take lane 0 or a live line's lane.
 */

/** Branch names that make a branch the trunk, strongest first. */
const TRUNK_NAMES: readonly string[] = ["main", "master", "trunk", "develop", "dev"];

interface Chain {
    /** Tip first, down the first-parent line to just above the fork point. */
    ids: string[];
    ghost: boolean;
}

/** Rows a chain, or a piece of one, keeps free in its lane. `end` is Infinity while it may grow. */
interface Span {
    chain: Chain;
    start: number;
    end: number;
}

/** A piece of a chain between two merges of it, laid out on its own. */
interface Segment extends Span {
    /** Oldest commit first. */
    ids: string[];
    /** Row of the oldest commit. */
    birth: number;
    /**
     * When the segment gets its lane: its birth, or for commits that were already there when a
     * merge took in the commit before them, that merge. Never earlier than the previous segment's.
     */
    turn: number;
    /** Its commits sit above the merge line of the previous segment, so it cannot share its lane. */
    displaced: boolean;
    previous: Segment | null;
    lane: number;
}

interface Placement {
    order: string[];
    rowOf: Map<string, number>;
    laneOf: Map<string, number>;
    roleOf: Map<string, LaneRole>;
    chainOf: Map<string, Chain>;
    /** Reservations by lane. */
    spans: Span[][];
    /** At least one live commit is placed. */
    hasLive: boolean;
}

type PlaceInput = Pick<LayoutInput, "commits" | "branches" | "remoteBranches" | "tags" | "ghosts">;

type Ref = readonly [name: string, tip: string];

const compareText = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** Earlier first-parent line first: the older commit at the first difference, else the longer line. */
function compareLines(a: readonly number[], b: readonly number[]): number {
    const shared = Math.min(a.length, b.length);
    for (let i = 0; i < shared; i++) {
        if (a[i] !== b[i]) return a[i]! - b[i]!;
    }
    return b.length - a.length;
}

function isFree(spans: Span[][], lane: number, start: number, end: number, ignore?: Chain): boolean {
    return !(spans[lane] ?? []).some(span => span.chain !== ignore && span.start <= end && start <= span.end);
}

/** The lowest lane besides the trunk's that no reservation touches between `start` and `end`. */
function lowestFreeLane(spans: Span[][], start: number, end: number): number {
    let lane = 1;
    while (!isFree(spans, lane, start, end)) lane++;
    return lane;
}

/** Remote-tracking refs of `origin` before those of other remotes. */
const originFirst = ([a]: Ref, [b]: Ref): number =>
    Number(!a.startsWith("origin/")) - Number(!b.startsWith("origin/")) || compareText(a, b);

function place({ commits, branches, remoteBranches, tags, ghosts }: PlaceInput): Placement {
    const order = Object.keys(commits).sort((a, b) => commits[a]!.seq - commits[b]!.seq || compareText(a, b));
    const rowOf = new Map(order.map((id, row) => [id, row]));
    const row = (id: string): number => rowOf.get(id)!;
    const ghost = new Set(order.filter(id => ghosts?.has(id)));
    const isLive = (id: string): boolean => rowOf.has(id) && !ghost.has(id);
    const firstParent = (id: string): string | undefined => {
        const parent = commits[id]?.parents[0];
        return parent !== undefined && rowOf.has(parent) ? parent : undefined;
    };

    // Who builds on whom.
    const hasLiveChild = new Set<string>();
    /** Commits that a commit of the same kind (live or ghost) continues as its first parent. */
    const continued = new Set<string>();
    const mergeChildren = new Map<string, string[]>();
    for (const id of order) {
        commits[id]!.parents.forEach((parent, index, parents) => {
            if (!rowOf.has(parent)) return;
            if (!ghost.has(id)) hasLiveChild.add(parent);
            if (index === 0 && ghost.has(id) === ghost.has(parent)) continued.add(parent);
            // A parent listed twice gets one edge, from its first mention (see layoutGraph): a
            // repeated first parent is no merge line and must not end its line's reservation.
            if (index > 0 && parents.indexOf(parent) === index) {
                const children = mergeChildren.get(parent);
                if (children) children.push(id);
                else mergeChildren.set(parent, [id]);
            }
        });
    }
    /** Rows of the commits that take `id` in as a second or later parent. */
    const mergeRows = (id: string, liveOnly: boolean): number[] =>
        (mergeChildren.get(id) ?? []).filter(child => !liveOnly || !ghost.has(child)).map(row);

    const lines = new Map<string, number[]>();
    const lineOf = (tip: string): number[] => {
        let line = lines.get(tip);
        if (!line) {
            line = [];
            const seen = new Set<string>();
            for (let id: string | undefined = tip; id !== undefined && !seen.has(id); id = firstParent(id)) {
                seen.add(id);
                line.push(row(id));
            }
            line.reverse();
            lines.set(tip, line);
        }
        return line;
    };
    const byLine = (refs: readonly Ref[]): Ref[] =>
        [...refs].sort(([nameA, a], [nameB, b]) => compareLines(lineOf(a), lineOf(b)) || compareText(nameA, nameB));

    /** Hands `tip` and its first-parent line to `owner`, down to the first commit someone else has. */
    const walk = <T>(owners: Map<string, T>, owner: T, tip: string, isGhost: boolean): string[] => {
        const ids: string[] = [];
        for (
            let id: string | undefined = tip;
            id !== undefined && !owners.has(id) && ghost.has(id) === isGhost;
            id = firstParent(id)
        ) {
            owners.set(id, owner);
            ids.push(id);
        }
        return ids;
    };

    const liveRefs = (record: Record<string, string>): Ref[] => Object.entries(record).filter(([, id]) => isLive(id));
    const locals = liveRefs(branches);
    const remotes = liveRefs(remoteBranches);
    const trunk = pickTrunk(locals, remotes, byLine);

    // Chains.
    const chainOf = new Map<string, Chain>();
    const live: Chain[] = [];
    const dead: Chain[] = [];
    const claim = (tip: string, isGhost: boolean): Chain | null => {
        const chain: Chain = { ids: [], ghost: isGhost };
        chain.ids = walk(chainOf, chain, tip, isGhost);
        if (chain.ids.length === 0) return null;
        (isGhost ? dead : live).push(chain);
        return chain;
    };
    const claimLines = (isGhost: boolean): void => {
        const ends = order.filter(id => ghost.has(id) === isGhost && !continued.has(id));
        for (const [, tip] of byLine(ends.map(id => [id, id]))) claim(tip, isGhost);
        // Every commit lies on the line of some line end; this only guards against a parent cycle.
        for (let i = order.length - 1; i >= 0; i--) {
            const id = order[i]!;
            if (ghost.has(id) === isGhost && !chainOf.has(id)) claim(id, isGhost);
        }
    };
    let lane0 = trunk ? claim(trunk.tip, false) : null;
    claimLines(false);
    // Without any branch, the first chain stands in for the trunk.
    lane0 ??= live[0] ?? null;
    claimLines(true);

    // Colours.
    const roleOf = new Map<string, LaneRole>();
    if (trunk) walk(roleOf, trunk.role, trunk.tip, false);
    for (const [name, tip] of byLine(locals)) walk(roleOf, branchRole(name), tip, false);
    for (const [name, tip] of byLine(remotes)) walk(roleOf, remoteBranchRole(name), tip, false);
    for (const [, tip] of liveRefs(tags)) walk(roleOf, "detached", tip, false);
    for (const id of order) if (isLive(id) && !hasLiveChild.has(id)) walk(roleOf, "detached", id, false);
    for (const id of order) if (!roleOf.has(id)) roleOf.set(id, ghost.has(id) ? "ghost" : "feature");

    // Lanes.
    const spans: Span[][] = [];
    const laneOf = new Map<string, number>();
    const reserve = (lane: number, span: Span, ids: readonly string[]): void => {
        (spans[lane] ??= []).push({ chain: span.chain, start: span.start, end: span.end });
        for (const id of ids) laneOf.set(id, lane);
    };
    const forkRow = (chain: Chain): number => {
        const oldest = chain.ids[chain.ids.length - 1]!;
        return row(firstParent(oldest) ?? oldest);
    };

    if (lane0) reserve(0, { chain: lane0, start: forkRow(lane0), end: Infinity }, lane0.ids);

    /** A chain cut after every commit that a merge takes in, oldest piece first. */
    const segmentsOf = (chain: Chain): Segment[] => {
        const segments: Segment[] = [];
        let start = forkRow(chain);
        let previous: Segment | null = null;
        let ids: string[] = [];
        for (let i = chain.ids.length - 1; i >= 0; i--) {
            const id = chain.ids[i]!;
            ids.push(id);
            // A ghost merge of a live commit is not reserved: ghosts never move live commits.
            const merged = mergeRows(id, !chain.ghost);
            if (merged.length === 0 && i > 0) continue;
            // A live line nobody merged may still grow; a ghost line never does.
            const end = merged.length > 0 ? Math.max(row(id), ...merged) : chain.ghost ? row(id) : Infinity;
            const birth = row(ids[0]!);
            const displaced = previous !== null && birth <= previous.end;
            const turn = Math.max(previous?.turn ?? 0, displaced ? previous!.end : birth);
            const segment: Segment = { chain, ids, start, end, birth, turn, displaced, previous, lane: -1 };
            segments.push(segment);
            previous = segment;
            start = row(id);
            ids = [];
        }
        return segments;
    };
    const assignLanes = (segments: Segment[]): void => {
        // A displaced continuation waits for its turn until the merge that displaced it, so moving
        // it aside never pushes a chain that was already laid out at that point.
        segments.sort((a, b) => a.turn - b.turn || a.birth - b.birth);
        for (const segment of segments) {
            // A continuation keeps its chain's lane when nothing else is there, so a merged branch
            // that goes on growing stays on its rail.
            const preferred = segment.displaced ? undefined : segment.previous?.lane;
            const keep =
                preferred !== undefined &&
                isFree(spans, preferred, segment.start, segment.end, segment.chain) &&
                isFree(spans, preferred, segment.birth, segment.end);
            segment.lane = keep ? preferred : lowestFreeLane(spans, segment.start, segment.end);
            reserve(segment.lane, segment, segment.ids);
        }
    };
    assignLanes(live.filter(chain => chain !== lane0).flatMap(segmentsOf));
    // Ghosts only take what the live lines left free, and are cut at merges like live lines, so a
    // lost merge's line never runs through the lost commits stacked on the commit it took in.
    assignLanes(dead.flatMap(segmentsOf));

    return { order, rowOf, laneOf, roleOf, chainOf, spans, hasLive: live.length > 0 };
}

function pickTrunk(
    locals: readonly Ref[],
    remotes: readonly Ref[],
    byLine: (refs: readonly Ref[]) => Ref[],
): { tip: string; role: LaneRole } | null {
    for (const name of TRUNK_NAMES) {
        const local = locals.find(([branch]) => branch === name);
        if (local) return { tip: local[1], role: branchRole(name) };
    }
    for (const name of TRUNK_NAMES) {
        const [remote] = remotes.filter(([ref]) => ref.slice(ref.indexOf("/") + 1) === name).sort(originFirst);
        if (remote) return { tip: remote[1], role: remoteBranchRole(remote[0]) };
    }
    const [local] = byLine(locals);
    if (local) return { tip: local[1], role: branchRole(local[0]) };
    const [remote] = byLine(remotes);
    return remote ? { tip: remote[1], role: remoteBranchRole(remote[0]) } : null;
}

/**
 * The draft sits where the next commit will land: the layout is worked out once more with that
 * commit added, so the placeholder turns into the real commit without a jump. Only if that spot
 * would put the draft's line through something drawn now (a ghost) does it take the lowest free
 * lane instead.
 */
function placeDraft(input: LayoutInput, placement: Placement): PlacedDraft {
    const { order, rowOf, laneOf, chainOf, spans } = placement;
    const row = order.length;
    const head = input.head;
    const role: LaneRole = head.kind === "branch" ? branchRole(head.name) : "detached";
    const parent = head.id !== null && rowOf.has(head.id) ? head.id : null;
    if (parent === null) {
        // An unborn branch: the next commit is a new root.
        return { row, lane: placement.hasLive ? lowestFreeLane(spans, row, row) : 0, parent, role };
    }

    let next = "~draft";
    while (next in input.commits) next += "~";
    const seq = Math.max(...Object.values(input.commits).map(commit => commit.seq)) + 1;
    const nextCommit: CommitInfo = {
        ...input.commits[parent]!,
        id: next,
        shortId: next,
        parents: [parent],
        seq,
        isMerge: false,
    };
    const simulated = place({
        ...input,
        commits: { ...input.commits, [next]: nextCommit },
        branches: head.kind === "branch" ? { ...input.branches, [head.name]: next } : input.branches,
    });
    const lane = simulated.laneOf.get(next)!;

    const headRow = rowOf.get(parent)!;
    const clear =
        lane === laneOf.get(parent)
            ? isFree(spans, lane, headRow, row, chainOf.get(parent)) &&
              !order.some(id => laneOf.get(id) === lane && rowOf.get(id)! > headRow)
            : isFree(spans, lane, headRow, row);
    return { row, lane: clear ? lane : lowestFreeLane(spans, headRow, row), parent, role };
}

/**
 * Lays out every commit of `input` (ghosts included) in rows and lanes, with the edges between
 * them and, when `input.draft` is set, the placeholder for the next commit after HEAD.
 *
 * The result depends on HEAD only through the draft: without a draft, any `head` gives the same
 * layout. Ghosts never take lane 0 and never change the lane of a live commit.
 */
export function layoutGraph(input: LayoutInput): GraphLayout {
    const placement = place(input);
    const { order, rowOf, laneOf, roleOf, chainOf } = placement;

    const commits: Record<string, PlacedCommit> = {};
    for (const id of order) {
        const ghost = chainOf.get(id)!.ghost;
        commits[id] = { id, row: rowOf.get(id)!, lane: laneOf.get(id)!, role: roleOf.get(id)!, ghost };
    }

    const edges: PlacedEdge[] = [];
    for (const child of order) {
        const seen = new Set<string>();
        input.commits[child]!.parents.forEach((parent, index) => {
            if (!rowOf.has(parent) || seen.has(parent)) return;
            seen.add(parent);
            const from = commits[child]!;
            const to = commits[parent]!;
            const ghost = from.ghost || to.ghost;
            const merge = index > 0;
            // A merge line has the colour of the side line it brings in.
            const role: LaneRole = ghost ? "ghost" : merge ? to.role : from.role;
            edges.push({ id: `${child}>${parent}`, child, parent, role, ghost, merge });
        });
    }

    const draft = input.draft ? placeDraft(input, placement) : null;
    let laneCount = draft ? draft.lane + 1 : 0;
    for (const id of order) laneCount = Math.max(laneCount, commits[id]!.lane + 1);

    return { commits, order, edges, laneCount, rowCount: order.length + (draft ? 1 : 0), draft };
}
