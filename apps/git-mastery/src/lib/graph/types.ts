/**
 * The living commit graph: shared types.
 *
 * The graph rework splits into pure, testable pieces that the React layer only renders:
 *
 *   snapshot.ts  — reads everything the graph shows out of a GitRepository (RepoSnapshot)
 *   diff.ts      — what one command changed between two snapshots (GraphDiff)
 *   explain.ts   — the one-sentence story of that change, plus the list of changes (Explanation)
 *   layout.ts    — rows and lanes for every commit, stable across checkouts (GraphLayout)
 *   gestures.ts  — what dragging HEAD, a branch or a commit onto something means (GestureOption)
 *
 * Nothing in this folder imports React; everything works on plain data, so every piece can be
 * tested against the real Git engine (CommandProcessor + GitRepository).
 */

// ── Snapshot ─────────────────────────────────────────────────────────────────────────────────

/** One commit as the graph knows it. */
export interface CommitInfo {
    id: string;
    /** Unique abbreviation, as `git log --oneline` prints it (GitRepository.abbrev). */
    shortId: string;
    parents: string[];
    /** Subject line only (first line of the message). */
    message: string;
    author: string;
    /** Milliseconds since epoch. */
    timestamp: number;
    /**
     * Creation order (GitRepository's `seq`): a child always has a higher seq than its parents.
     * The graph labels a commit `C{seq}`, so a label never changes while the commit exists.
     */
    seq: number;
    isMerge: boolean;
    /** Git's patch id (GitRepository.patchId): equal for a commit and its rebased/cherry-picked copy. */
    patchId: string;
}

/** Where HEAD is: on a branch (possibly unborn, then `id` is null), or detached on a commit. */
export type HeadRef = { kind: "branch"; name: string; id: string | null } | { kind: "detached"; id: string };

/** A multi-step operation that is waiting for the player. */
export type RepoOperation = "merge" | "rebase" | "cherry-pick" | "revert" | "bisect";

/** The working directory and the staging area, as path lists (repository-relative, sorted). */
export interface WorkState {
    /** Paths whose staged version differs from HEAD (index column of `git status --porcelain`). */
    staged: string[];
    /** Tracked paths whose working copy differs from the index (modified or deleted). */
    modified: string[];
    /** Untracked paths. */
    untracked: string[];
    /** Unmerged paths (conflicts). */
    conflicted: string[];
    /**
     * Staged paths that the next commit deletes (`git rm`, or a deleted file that was staged): a
     * subset of `staged`. Optional so hand-built snapshots can leave it out; missing means none.
     */
    removed?: string[];
}

/** Everything the graph and the explanation need to know about a repository at one moment. */
export interface RepoSnapshot {
    initialized: boolean;
    /** Every commit reachable from a local branch, a remote-tracking branch, a tag or HEAD. */
    commits: Record<string, CommitInfo>;
    /** Local branch name → commit id. */
    branches: Record<string, string>;
    /** Remote-tracking branch ("origin/main") → commit id. */
    remoteBranches: Record<string, string>;
    /** Tag name → commit id it points at. */
    tags: Record<string, string>;
    /**
     * Local branch → its configured upstream, named the way Git writes it in a revision
     * ("origin/main", or "main" for a local upstream). Optional so hand-built snapshots can leave
     * it out; missing means no branch has one.
     */
    upstreams?: Record<string, string>;
    head: HeadRef;
    work: WorkState;
    stashCount: number;
    operation: RepoOperation | null;
}

// ── Diff ─────────────────────────────────────────────────────────────────────────────────────

/**
 * How a ref moved between two snapshots.
 *  - forward:   the old commit is an ancestor of the new one (commit, fast-forward, pull)
 *  - backward:  the new commit is an ancestor of the old one (reset to an older commit)
 *  - rewritten: neither is an ancestor of the other (rebase, amend, reset to another line)
 */
export type RefMoveKind = "created" | "deleted" | "forward" | "backward" | "rewritten";

export interface RefMove {
    name: string;
    /** Commit before the step; null when the ref was created. */
    from: string | null;
    /** Commit after the step; null when the ref was deleted. */
    to: string | null;
    kind: RefMoveKind;
}

export interface GraphDiff {
    /** The repository came into existence in this step (git init / git clone). */
    initialized: boolean;
    /** Commit ids reachable after but not before, oldest first (by seq). */
    added: string[];
    /** Commit ids reachable before but not after, oldest first (by seq). */
    lost: string[];
    /**
     * Added commit id → the existing or lost commit it is a copy of (same patch id and same subject):
     * what a rebase, a cherry-pick or an `--amend` without a message change leaves behind.
     */
    copies: Record<string, string>;
    /** Local branches that changed, sorted by name. A rename is reported in `renamed` instead. */
    branches: RefMove[];
    /** A branch that vanished and a new one that appeared on the same commit in the same step. */
    renamed: { from: string; to: string; id: string }[];
    remoteBranches: RefMove[];
    tags: RefMove[];
    /** null when HEAD neither moved nor switched. */
    head: {
        before: HeadRef;
        after: HeadRef;
        /** HEAD now resolves to a different commit. */
        moved: boolean;
        /** HEAD now names a different branch, or went from a branch to detached or back. */
        switched: boolean;
    } | null;
    work: {
        /** Newly staged paths. */
        staged: string[];
        /** Paths that are no longer staged. */
        unstaged: string[];
        /** Paths that newly differ in the working tree (modified, deleted or untracked). */
        changed: string[];
        /** Paths that no longer differ in the working tree. */
        cleaned: string[];
    };
    /** Change in the number of stash entries (+1 after `git stash`, -1 after `git stash pop`). */
    stash: number;
    operation: { before: RepoOperation | null; after: RepoOperation | null } | null;
    /** Conflicted paths after the step. */
    conflicts: string[];
    /** Something the graph draws changed: commits, branches, remote branches, tags or HEAD. */
    graphChanged: boolean;
    /** The staging area or the working tree changed. */
    workChanged: boolean;
}

// ── Explanation ──────────────────────────────────────────────────────────────────────────────

export type ExplainKind =
    | "init"
    | "clone"
    | "failed"
    | "conflict"
    | "initialCommit"
    | "commit"
    | "detachedCommit"
    | "amend"
    | "merge"
    | "fastForward"
    | "rebase"
    | "rebaseTodo"
    | "cherryPick"
    | "revert"
    | "reset"
    | "branchForce"
    | "pull"
    | "fetch"
    | "push"
    | "createSwitch"
    | "branchCreate"
    | "switch"
    | "detach"
    | "branchDelete"
    | "branchRename"
    | "tagCreate"
    | "tagDelete"
    | "stashPush"
    | "stashPop"
    | "abort"
    | "stage"
    | "unstage"
    | "discard"
    | "worktree"
    | "readOnly"
    | "other";

/**
 * A value inside an explanation sentence. The UI renders each one as a styled token: a commit as
 * its `C4` label in its lane colour, a branch as a pill, a file in mono.
 */
export type ExplainToken =
    | { type: "commit"; id: string }
    | { type: "branch"; name: string }
    | { type: "remote"; name: string }
    | { type: "tag"; name: string }
    | { type: "file"; path: string }
    | { type: "count"; value: number }
    /** Literal text that is never translated (a command, `HEAD`). */
    | { type: "code"; value: string };

/** One structural change, listed under the sentence and highlighted on the graph. */
export type ExplainChip =
    | { type: "newCommit"; id: string; copyOf?: string }
    | { type: "lostCommit"; id: string }
    | { type: "branch"; move: RefMove }
    | { type: "remote"; move: RefMove }
    | { type: "tag"; move: RefMove }
    | { type: "renamed"; from: string; to: string; id: string }
    | { type: "head"; from: HeadRef; to: HeadRef }
    | { type: "staged"; paths: string[] }
    | { type: "unstaged"; paths: string[] }
    | { type: "worktree"; paths: string[] }
    /** Files that appeared in the working directory and Git does not track yet. */
    | { type: "created"; paths: string[] }
    | { type: "stash"; delta: number }
    | { type: "conflict"; paths: string[] };

/** Colour of the story, from the Git legend: lime worked, coral danger/undo, grape info. */
export type ExplainTone = "success" | "info" | "danger" | "neutral";

export interface Explanation {
    kind: ExplainKind;
    /**
     * Translation key of the one-sentence explanation, e.g. `graph.explain.commit`. Placeholders in
     * the translated text are written `{name}` and filled from `params`.
     */
    key: string;
    params: Record<string, ExplainToken>;
    chips: ExplainChip[];
    tone: ExplainTone;
}

// ── Layout ───────────────────────────────────────────────────────────────────────────────────

/**
 * What a lane stands for, from the Git legend: grape `main`, cyan a feature branch, coral a fix
 * branch. `detached` is history no branch owns (detached HEAD, tags, remote-only); `ghost` is a
 * commit that just became unreachable.
 */
export type LaneRole = "main" | "feature" | "fix" | "detached" | "ghost";

export interface PlacedCommit {
    id: string;
    /** 0 = oldest = top. Rows are unique: one commit per row, ordered by seq. */
    row: number;
    /** 0 = trunk. */
    lane: number;
    role: LaneRole;
    ghost: boolean;
}

export interface PlacedEdge {
    /** `${child}>${parent}` */
    id: string;
    child: string;
    parent: string;
    role: LaneRole;
    ghost: boolean;
    /** The edge to a second or later parent of a merge commit. */
    merge: boolean;
}

/** The "next commit" placeholder: what the staging area will become. */
export interface PlacedDraft {
    row: number;
    lane: number;
    /** The commit HEAD points at (the draft's parent), or null on an unborn branch. */
    parent: string | null;
    role: LaneRole;
}

export interface GraphLayout {
    commits: Record<string, PlacedCommit>;
    /** Commit ids by row, top (oldest) to bottom (newest). */
    order: string[];
    edges: PlacedEdge[];
    laneCount: number;
    /** Rows in use, including the draft row. */
    rowCount: number;
    draft: PlacedDraft | null;
}

export interface LayoutInput {
    /** Every commit to place, ghosts included. */
    commits: Record<string, CommitInfo>;
    branches: Record<string, string>;
    remoteBranches: Record<string, string>;
    tags: Record<string, string>;
    head: HeadRef;
    /** Commits to place as ghosts: drawn, but owning no branch's lane. */
    ghosts?: ReadonlySet<string>;
    /** Place a draft node for the next commit after HEAD. */
    draft?: boolean;
}

// ── Gestures ─────────────────────────────────────────────────────────────────────────────────

/** Something the player did to the graph with the pointer (or the keyboard equivalent). */
export type GraphGesture =
    /** HEAD dropped onto a branch or a commit. */
    | { type: "moveHead"; to: { kind: "branch"; name: string } | { kind: "commit"; id: string } }
    /** A branch label dropped onto a commit. */
    | { type: "moveBranch"; branch: string; to: string }
    /** A branch label dropped onto another branch label (or onto HEAD, which means its branch). */
    | { type: "branchOntoBranch"; source: string; target: string }
    /** A commit dropped onto HEAD (or the checked-out branch, or the commit HEAD is on). */
    | { type: "commitOntoHead"; commit: string };

export type ActionTone = "grape" | "lime" | "cyan" | "coral";

/** One command a gesture or a menu can run. */
export interface GraphAction {
    /** Stable id, e.g. "merge", "rebase", "reset-hard". */
    id: string;
    /**
     * The exact command line. May contain `{name}` where the player still has to type a value
     * (`needs` says what); every other value is already filled in.
     */
    command: string;
    /** Translation key of the short label ("Merge feature into main"). */
    labelKey: string;
    /** Translation key of the one-line consequence ("Creates a merge commit with two parents"). */
    hintKey: string;
    /** Values for `{placeholders}` in the label and hint, already display-ready (branch names, `C4`). */
    params: Record<string, string>;
    tone: ActionTone;
    /** Throws work away or moves history backwards: the UI always asks before running it. */
    danger: boolean;
    /** The player has to type this before the command can run. */
    needs?: "branchName" | "tagName" | "fileName";
}

// ── Steps ────────────────────────────────────────────────────────────────────────────────────

/** One command the player ran, with the repository before and after it: what explain mode tells. */
export interface GraphStep {
    /** Increases with every recorded step, so the graph can tell a new step from a re-render. */
    id: number;
    /** The command line as it ran (normalised: `Git Status` → `git status`). */
    command: string;
    before: RepoSnapshot;
    after: RepoSnapshot;
    /** The command printed an error. */
    failed: boolean;
}
