import type {
    CommitInfo,
    Explanation,
    GraphDiff,
    GraphLayout,
    HeadRef,
    LaneRole,
    RepoSnapshot,
    WorkState,
} from "~/lib/graph/types";
import { branchRole } from "~/lib/graph/legend";

/**
 * Geometry of the living graph: turns a layout (rows and lanes) and a snapshot (refs, messages)
 * into positioned things to draw. Positions are in canvas pixels at zoom 1. Nothing here touches
 * the DOM, so the motion engine can interpolate between any two scenes.
 */

export const ROW_H = 50;
export const COL_W = 34;
export const NODE_R = 15;
export const PAD_X = 22;
export const PAD_TOP = 34;
export const PAD_BOTTOM = 30;
/** Room between the last lane and the labels; ref-move arrows curve through it. */
export const GUTTER = 30;
export const PILL_H = 22;
const PILL_GAP = 5;
const PILL_BORDER = 2;
const PILL_PAD = 7;
const PILL_ICON = 12;
const PILL_ICON_GAP = 4;
const TEXT_GAP = 10;
/** Messages are cut at this many characters on the canvas; the full text is in the details. */
export const MESSAGE_CHARS = 36;
/** Average width of a sans character at 12px, for sizing the canvas around messages. */
const SANS_CHAR_W = 6.4;

export const laneX = (lane: number): number => PAD_X + NODE_R + lane * COL_W;
export const rowY = (row: number): number => PAD_TOP + row * ROW_H;

export type PillKind = "head" | "branch" | "tag" | "remote";

export interface SceneNode {
    /** Element key: `n:<commit id>`, or `n:draft` for the next-commit placeholder. */
    key: string;
    id: string;
    kind: "commit" | "draft";
    x: number;
    y: number;
    role: LaneRole;
    ghost: boolean;
    label: string;
    merge: boolean;
    /** HEAD resolves to this commit. */
    head: boolean;
    /** First parent, where a new commit grows out of. */
    parent: string | null;
    commit: CommitInfo | null;
    /** Explain mode: created by the last step. */
    isNew: boolean;
    /** Explain mode: the commit this one is a rebased or cherry-picked copy of. */
    copyOf: string | null;
    /**
     * The draft's files, from the snapshot this scene shows: the before view, or a draft fading
     * out after a commit, tells its own state, not the repository's current one. Null on commits.
     */
    work: WorkState | null;
}

export interface ScenePill {
    /** Element key: `p:head`, `p:branch:main`, `p:tag:v1`, `p:remote:origin/main`; ghosts `p:ghost:…`. */
    key: string;
    /** The ref this pill names, without the `p:` and `ghost:` prefixes (`branch:main`). */
    ref: string;
    kind: PillKind;
    name: string;
    /** The commit whose row the pill sits in (`draft` for the next-commit row). */
    commitId: string;
    x: number;
    /** Top edge. */
    y: number;
    width: number;
    role: LaneRole;
    /** Branch HEAD is on. */
    current: boolean;
    /** HEAD pill: HEAD points at a commit, not a branch. */
    detached: boolean;
    /** Explain mode: where the ref was before the last step. */
    ghost: boolean;
    /**
     * Explain mode: the ref was created or moved by the last step. HEAD only counts when the
     * repository itself is new: a switch or a move is not a new HEAD.
     */
    changed: boolean;
    /** Explain mode: a ghost of a deleted ref. */
    deleted: boolean;
}

export interface SceneText {
    /** Element key: `t:<commit id>` or `t:draft`. */
    key: string;
    id: string;
    x: number;
    /** Centre line of the row. */
    y: number;
    ghost: boolean;
    draft: boolean;
}

export interface SceneEdge {
    /** `e:<child>><parent>`, or `e:draft` for the dashed link from the next commit to HEAD. */
    key: string;
    child: string;
    parent: string;
    role: LaneRole;
    ghost: boolean;
    merge: boolean;
    draft: boolean;
}

/** A dashed arrow from a ref's old position (ghost pill) to its new one. */
export interface SceneArrow {
    key: string;
    from: { x: number; y: number };
    to: { x: number; y: number };
    head: boolean;
}

export interface Scene {
    nodes: Map<string, SceneNode>;
    pills: Map<string, ScenePill>;
    texts: Map<string, SceneText>;
    edges: Map<string, SceneEdge>;
    arrows: SceneArrow[];
    width: number;
    height: number;
    /** x where row labels start. */
    labelX: number;
    laneCount: number;
}

export const EMPTY_SCENE: Scene = {
    nodes: new Map(),
    pills: new Map(),
    texts: new Map(),
    edges: new Map(),
    arrows: [],
    width: 0,
    height: 0,
    labelX: 0,
    laneCount: 0,
};

/** Width of a ref pill: border, padding, optional icon and `chars` monospace characters. */
export function pillWidth(kind: PillKind, name: string, charW: number): number {
    const icon = kind === "head" ? 0 : PILL_ICON + PILL_ICON_GAP;
    const text = kind === "head" ? "HEAD".length : name.length;
    return Math.ceil(PILL_BORDER * 2 + PILL_PAD * 2 + icon + text * charW);
}

/** Where explain mode puts its marks: what the last step created, moved and left behind. */
export interface SceneAnnotations {
    diff: GraphDiff;
    explanation: Explanation;
    /** The snapshot before the step: where moved refs used to be. */
    before: RepoSnapshot;
}

export interface SceneInput {
    layout: GraphLayout;
    snapshot: RepoSnapshot;
    /** Commits that only exist in an earlier snapshot (ghosts): the layout places them too. */
    extraCommits?: Record<string, CommitInfo>;
    annotations?: SceneAnnotations | null;
    /** Measured width of one character of the pill font (11px mono). */
    charW: number;
    label: (commit: { seq: number }) => string;
}

const BRANCH_ORDER = (current: string | null) => (a: string, b: string) => {
    if (a === current) return -1;
    if (b === current) return 1;
    const roleA = branchRole(a) === "main" ? 0 : 1;
    const roleB = branchRole(b) === "main" ? 0 : 1;
    if (roleA !== roleB) return roleA - roleB;
    return a < b ? -1 : a > b ? 1 : 0;
};

const headCommit = (head: HeadRef): string | null => head.id;

/** Build the positioned scene for one repository state. */
export function buildScene(input: SceneInput): Scene {
    const { layout, snapshot, annotations, charW, label } = input;
    const commits: Record<string, CommitInfo> = { ...(input.extraCommits ?? {}), ...snapshot.commits };
    const laneCount = Math.max(layout.laneCount, 1);
    const labelX = laneX(laneCount - 1) + NODE_R + GUTTER;
    const headId = headCommit(snapshot.head);
    const added = new Set(annotations?.diff.added ?? []);
    const copies = annotations?.diff.copies ?? {};

    const nodes = new Map<string, SceneNode>();
    const texts = new Map<string, SceneText>();
    const edges = new Map<string, SceneEdge>();
    const pills = new Map<string, ScenePill>();
    const arrows: SceneArrow[] = [];

    for (const placed of Object.values(layout.commits)) {
        const commit = commits[placed.id];
        if (!commit) continue;
        nodes.set(`n:${placed.id}`, {
            key: `n:${placed.id}`,
            id: placed.id,
            kind: "commit",
            x: laneX(placed.lane),
            y: rowY(placed.row),
            role: placed.role,
            ghost: placed.ghost,
            label: label(commit),
            merge: commit.isMerge,
            head: !placed.ghost && placed.id === headId,
            parent: commit.parents[0] ?? null,
            commit,
            isNew: added.has(placed.id),
            copyOf: copies[placed.id] ?? null,
            work: null,
        });
    }

    if (layout.draft) {
        nodes.set("n:draft", {
            key: "n:draft",
            id: "draft",
            kind: "draft",
            x: laneX(layout.draft.lane),
            y: rowY(layout.draft.row),
            role: layout.draft.role,
            ghost: false,
            label: "+",
            merge: false,
            head: false,
            parent: layout.draft.parent,
            commit: null,
            isNew: false,
            copyOf: null,
            work: snapshot.work,
        });
    }

    for (const edge of layout.edges) {
        edges.set(`e:${edge.id}`, {
            key: `e:${edge.id}`,
            child: edge.child,
            parent: edge.parent,
            role: edge.role,
            ghost: edge.ghost,
            merge: edge.merge,
            draft: false,
        });
    }
    if (layout.draft?.parent) {
        edges.set("e:draft", {
            key: "e:draft",
            child: "draft",
            parent: layout.draft.parent,
            role: layout.draft.role,
            ghost: false,
            merge: false,
            draft: true,
        });
    }

    // ── Pills, row by row ────────────────────────────────────────────────────────────────────
    const currentBranch = snapshot.head.kind === "branch" ? snapshot.head.name : null;
    type PillDraft = Omit<ScenePill, "x" | "y" | "width">;
    const rows = new Map<string, PillDraft[]>();
    const addPill = (pill: PillDraft) => {
        const list = rows.get(pill.commitId) ?? [];
        list.push(pill);
        rows.set(pill.commitId, list);
    };
    const changedRefs = new Set<string>();
    if (annotations) {
        const { diff } = annotations;
        diff.branches.forEach(move => move.to && changedRefs.add(`branch:${move.name}`));
        diff.renamed.forEach(rename => changedRefs.add(`branch:${rename.to}`));
        diff.remoteBranches.forEach(move => move.to && changedRefs.add(`remote:${move.name}`));
        diff.tags.forEach(move => move.to && changedRefs.add(`tag:${move.name}`));
        if (diff.head && diff.initialized) changedRefs.add("head");
    }

    // The row a ref lives in: its commit, or the draft row for HEAD on a branch with no commits yet.
    const rowOf = (id: string | null): string | null => {
        if (id && nodes.has(`n:${id}`)) return id;
        return null;
    };

    const branchNames = Object.keys(snapshot.branches).sort(BRANCH_ORDER(currentBranch));
    const headRow = rowOf(headId) ?? (layout.draft && headId === null ? "draft" : null);
    if (headRow) {
        addPill({
            key: "p:head",
            ref: "head",
            kind: "head",
            name: "HEAD",
            commitId: headRow,
            role: "main",
            current: false,
            detached: snapshot.head.kind === "detached",
            ghost: false,
            changed: changedRefs.has("head"),
            deleted: false,
        });
    }
    for (const name of branchNames) {
        const row = rowOf(snapshot.branches[name] ?? null);
        if (!row) continue;
        addPill({
            key: `p:branch:${name}`,
            ref: `branch:${name}`,
            kind: "branch",
            name,
            commitId: row,
            role: branchRole(name),
            current: name === currentBranch,
            detached: false,
            ghost: false,
            changed: changedRefs.has(`branch:${name}`),
            deleted: false,
        });
    }
    // An unborn branch has no commit to sit on; its name rides along with HEAD on the draft row.
    if (currentBranch && headId === null && headRow === "draft") {
        addPill({
            key: `p:branch:${currentBranch}`,
            ref: `branch:${currentBranch}`,
            kind: "branch",
            name: currentBranch,
            commitId: "draft",
            role: branchRole(currentBranch),
            current: true,
            detached: false,
            ghost: false,
            changed: false,
            deleted: false,
        });
    }
    for (const name of Object.keys(snapshot.tags).sort()) {
        const row = rowOf(snapshot.tags[name] ?? null);
        if (!row) continue;
        addPill({
            key: `p:tag:${name}`,
            ref: `tag:${name}`,
            kind: "tag",
            name,
            commitId: row,
            role: "detached",
            current: false,
            detached: false,
            ghost: false,
            changed: changedRefs.has(`tag:${name}`),
            deleted: false,
        });
    }
    for (const name of Object.keys(snapshot.remoteBranches).sort()) {
        const row = rowOf(snapshot.remoteBranches[name] ?? null);
        if (!row) continue;
        addPill({
            key: `p:remote:${name}`,
            ref: `remote:${name}`,
            kind: "remote",
            name,
            commitId: row,
            role: branchRole(name),
            current: false,
            detached: false,
            ghost: false,
            changed: changedRefs.has(`remote:${name}`),
            deleted: false,
        });
    }

    // Ghost pills: where moved or deleted refs were before the step. A ref that stayed in the same
    // row (HEAD switching between two branches on one commit) just slides sideways instead.
    const ghostPairs: { ghostKey: string; liveKey: string | null; head: boolean }[] = [];
    if (annotations) {
        const { diff, before } = annotations;
        const ghost = (
            kind: PillKind,
            name: string,
            fromId: string | null,
            toId: string | null,
            deleted: boolean,
        ): void => {
            const fromRow = rowOf(fromId);
            if (!fromRow) return;
            if (!deleted && rowOf(toId) === fromRow) return;
            const ref = kind === "head" ? "head" : `${kind}:${name}`;
            const ghostKey = `p:ghost:${ref}`;
            addPill({
                key: ghostKey,
                ref,
                kind,
                name,
                commitId: fromRow,
                role: kind === "head" ? "main" : kind === "tag" ? "detached" : branchRole(name),
                current: false,
                detached: kind === "head" && before.head.kind === "detached",
                ghost: true,
                changed: false,
                deleted,
            });
            ghostPairs.push({ ghostKey, liveKey: deleted ? null : `p:${ref}`, head: kind === "head" });
        };
        for (const move of diff.branches) {
            if (move.kind === "created") continue;
            ghost("branch", move.name, move.from, move.to, move.kind === "deleted");
        }
        for (const rename of diff.renamed) ghost("branch", rename.from, rename.id, null, true);
        for (const move of diff.remoteBranches) {
            if (move.kind === "created") continue;
            ghost("remote", move.name, move.from, move.to, move.kind === "deleted");
        }
        for (const move of diff.tags) {
            if (move.kind === "created") continue;
            ghost("tag", move.name, move.from, move.to, move.kind === "deleted");
        }
        if (diff.head && diff.head.moved) ghost("head", "HEAD", diff.head.before.id, diff.head.after.id, false);
    }

    // Lay each row out left to right. Ghosts come first: they stand where the moved refs stood,
    // and their arrows leave through the gutter on the left. A ref that moved here comes first
    // among the live pills for the same reason, so no arrow runs underneath another label.
    const movedKeys = new Set(ghostPairs.flatMap(pair => (pair.liveKey ? [pair.liveKey] : [])));
    const beforeHead = before(annotations)?.head;
    const rowRight = new Map<string, number>();
    /** Where an arrow attaches to a pill: HEAD in front of its branch moves with it as one group. */
    const anchorX = new Map<string, number>();
    for (const [commitId, list] of rows) {
        const node = nodes.get(`n:${commitId}`);
        if (!node) continue;

        const ghosts = list.filter(p => p.ghost);
        const ghostHead = ghosts.find(p => p.kind === "head");
        if (ghostHead && beforeHead?.kind === "branch") {
            const ghostBranch = ghosts.find(p => p.kind === "branch" && p.name === beforeHead.name);
            if (ghostBranch) {
                ghosts.splice(ghosts.indexOf(ghostHead), 1);
                ghosts.splice(ghosts.indexOf(ghostBranch), 0, ghostHead);
            }
        }

        const live = list.filter(p => !p.ghost);
        const headPill = live.find(p => p.kind === "head");
        const currentPill = live.find(p => p.kind === "branch" && p.current);
        // HEAD sits right in front of the branch it is attached to.
        const pair = [headPill, currentPill].filter((p): p is PillDraft => p !== undefined);
        const rest = live.filter(p => !pair.includes(p));
        const moved = rest.filter(p => movedKeys.has(p.key));
        const quiet = rest.filter(p => !movedKeys.has(p.key));
        const pairMoved = pair.some(p => movedKeys.has(p.key));
        const ordered = [
            ...ghosts,
            ...(pairMoved || moved.length === 0 ? [...pair, ...moved] : [...moved, ...pair]),
            ...quiet,
        ];

        let x = labelX;
        const y = node.y - PILL_H / 2;
        ordered.forEach((pill, index) => {
            const width = pillWidth(pill.kind, pill.name, charW);
            pills.set(pill.key, { ...pill, x, y, width });
            const previous = ordered[index - 1];
            const grouped = pill.kind === "branch" && previous?.kind === "head" && previous.ghost === pill.ghost;
            anchorX.set(pill.key, grouped ? anchorX.get(previous.key)! : x);
            x += width + PILL_GAP;
        });
        rowRight.set(commitId, x);
    }

    // Arrows from each ghost to its live pill. HEAD that rode along with its branch shares the
    // branch's arrow: two parallel arrows would read as two separate moves.
    const headRodeAlong =
        annotations?.diff.head?.before.kind === "branch" &&
        annotations.diff.head.after.kind === "branch" &&
        annotations.diff.head.before.name === annotations.diff.head.after.name;
    for (const pair of ghostPairs) {
        if (pair.head && headRodeAlong) continue;
        const from = pills.get(pair.ghostKey);
        const to = pair.liveKey ? pills.get(pair.liveKey) : undefined;
        if (!from || !to) continue;
        arrows.push({
            key: `a:${pair.ghostKey}`,
            from: { x: anchorX.get(from.key) ?? from.x, y: from.y + PILL_H / 2 },
            to: { x: anchorX.get(to.key) ?? to.x, y: to.y + PILL_H / 2 },
            head: pair.head,
        });
    }

    // ── Row texts: hash and message after the pills ─────────────────────────────────────────
    let width = labelX;
    for (const node of nodes.values()) {
        const startX = (rowRight.get(node.id) ?? labelX) + (rowRight.has(node.id) ? TEXT_GAP - PILL_GAP : 0);
        texts.set(`t:${node.id}`, {
            key: `t:${node.id}`,
            id: node.id,
            x: startX,
            y: node.y,
            ghost: node.ghost,
            draft: node.kind === "draft",
        });
        const messageChars = node.commit ? Math.min(node.commit.message.length, MESSAGE_CHARS) : 26;
        const hashWidth = node.commit ? (node.commit.shortId.length + 1) * charW : 0;
        const extra = node.ghost || node.copyOf ? 120 : 0;
        width = Math.max(width, startX + hashWidth + messageChars * SANS_CHAR_W + extra + PAD_X);
    }

    const rowCount = Math.max(layout.rowCount, 1);
    const height = rowY(rowCount - 1) + PAD_BOTTOM;

    return { nodes, pills, texts, edges, arrows, width: Math.ceil(width), height, labelX, laneCount };
}

function before(annotations: SceneAnnotations | null | undefined): RepoSnapshot | null {
    return annotations?.before ?? null;
}

/**
 * The path of an edge between two node centres. Parents sit above children. A branch leaving its
 * parent bends right below the parent; a merge's second parent bends in right above the merge, so
 * lanes read as straight rails with the turns at the forks and the joins.
 */
export function edgePath(parent: { x: number; y: number }, child: { x: number; y: number }, merge: boolean): string {
    const { x: x1, y: y1 } = parent;
    const { x: x2, y: y2 } = child;
    if (Math.abs(x1 - x2) < 0.5) return `M ${x1} ${y1} L ${x2} ${y2}`;
    const span = Math.max(y2 - y1, 1);
    const bend = Math.min(ROW_H, span);
    if (merge) {
        const top = y2 - bend;
        return `M ${x1} ${y1} L ${x1} ${top} C ${x1} ${top + bend * 0.55} ${x2} ${top + bend * 0.45} ${x2} ${y2}`;
    }
    const bottom = y1 + bend;
    return `M ${x1} ${y1} C ${x1} ${y1 + bend * 0.55} ${x2} ${y1 + bend * 0.45} ${x2} ${bottom} L ${x2} ${y2}`;
}

/** A ref-move arrow: out of the old pill's leading edge, through the gutter, into the new pill. */
export function arrowPath(from: { x: number; y: number }, to: { x: number; y: number }): string {
    const bulge = Math.min(GUTTER - 6, 10 + Math.abs(to.y - from.y) * 0.08);
    const x1 = from.x - 3;
    const x2 = to.x - 5;
    return `M ${x1} ${from.y} C ${x1 - bulge} ${from.y}, ${x2 - bulge} ${to.y}, ${x2} ${to.y}`;
}
