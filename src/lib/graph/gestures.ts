import { GitRepository } from "~/models/GitRepository";
import type { ActionTone, CommitInfo, GraphAction, GraphGesture, RepoOperation, RepoSnapshot } from "./types";

/**
 * What the graph's gestures and tap menus can do, as real command lines.
 *
 * Dragging HEAD, a branch label or a commit onto something, or tapping a commit, a branch or HEAD,
 * never changes the repository directly: it offers one or more `GraphAction`s, and the one the
 * player picks runs through the terminal like a typed command. So the player always sees the
 * command a gesture stands for, it can fail like a typed one, and it counts for the level.
 *
 * Every decision is made from the snapshot alone, and follows what real Git would do with the
 * command: an action that Git would refuse for a reason the graph can already see is not offered,
 * and an action that makes commits unreachable is flagged as dangerous and says so in its hint.
 * Uncommitted changes are the one exception: Git's "commit or stash them" is a lesson of its own.
 */

export interface ActionContext {
    snapshot: RepoSnapshot;
    /** Card ids the level deals (getLevelHand): the spelling a level checks for wins. */
    levelCards?: ReadonlySet<string>;
}

// ── Action kinds ─────────────────────────────────────────────────────────────────────────────

/**
 * One kind of command. The kind is the action's id (with `-2`, `-3` … when a list holds it more
 * than once, since the UI keys rows by id) and names its translation keys,
 * `graph.action.<kind>.label` and `graph.action.<kind>.hint`.
 */
type ActionKind =
    | "switch"
    | "checkout"
    | "detach"
    | "checkout-detach"
    | "switch-create"
    | "checkout-create"
    | "branch-create"
    | "cherry-pick"
    | "revert"
    | "reset-soft"
    | "reset"
    | "reset-hard"
    | "merge"
    | "merge-ff"
    | "rebase"
    | "rebase-onto"
    | "rebase-interactive"
    | "branch-force"
    | "branch-delete"
    | "branch-force-delete"
    | "branch-rename"
    | "tag"
    | "show";

/**
 * A hint for a special case of an action, at `graph.action.<kind>.hint<Variant>`. The command is
 * the same; what it does to this repository is not, and the hint has to say what really happens.
 *  - Lost:        commits that nothing else reaches become unreachable (the action is dangerous)
 *  - FastForward: the branch only moves forward; no merge commit, nothing replayed
 *  - UpToDate:    there is nothing to merge or replay; Git says so and changes nothing
 *  - Merge:       a switch that is the first half of merging the dragged branch
 *  - Upstream:    `git branch -d` checks the branch's upstream, which has every commit HEAD lacks
 */
type HintVariant = "Lost" | "FastForward" | "UpToDate" | "Merge" | "Upstream";

interface KindInfo {
    /** Cards from the visual deck that spell this command; a level dealing one prefers it. */
    cards: string[];
    /** Colour from the Git legend, the same as the card's: cyan branching, coral undo, grape the rest. */
    tone: ActionTone;
}

const KINDS: Record<ActionKind, KindInfo> = {
    switch: { cards: ["switch"], tone: "cyan" },
    checkout: { cards: ["checkout"], tone: "cyan" },
    detach: { cards: [], tone: "cyan" },
    "checkout-detach": { cards: ["checkout"], tone: "cyan" },
    "switch-create": { cards: ["switch-create"], tone: "cyan" },
    "checkout-create": { cards: ["checkout-create"], tone: "cyan" },
    "branch-create": { cards: ["branch-create", "branch-at"], tone: "cyan" },
    "cherry-pick": { cards: ["cherry-pick"], tone: "cyan" },
    revert: { cards: ["revert"], tone: "coral" },
    "reset-soft": { cards: ["reset-soft"], tone: "coral" },
    reset: { cards: ["reset"], tone: "coral" },
    "reset-hard": { cards: ["reset-hard"], tone: "coral" },
    merge: { cards: ["merge"], tone: "cyan" },
    "merge-ff": { cards: [], tone: "cyan" },
    rebase: { cards: ["rebase"], tone: "cyan" },
    "rebase-onto": { cards: ["rebase-onto"], tone: "cyan" },
    "rebase-interactive": { cards: ["rebase-interactive"], tone: "cyan" },
    "branch-force": { cards: [], tone: "cyan" },
    "branch-delete": { cards: ["branch-delete"], tone: "coral" },
    "branch-force-delete": { cards: ["branch-force-delete"], tone: "coral" },
    "branch-rename": { cards: [], tone: "cyan" },
    tag: { cards: ["tag"], tone: "grape" },
    show: { cards: ["show"], tone: "grape" },
};

/** An action before it gets its final id and position. */
interface Draft {
    kind: ActionKind;
    command: string;
    params: Record<string, string>;
    danger?: boolean;
    variant?: HintVariant;
    needs?: GraphAction["needs"];
}

/** Branches a drop on a commit (or a commit's menu) offers to switch to; more would crowd the menu. */
const MAX_COMMIT_SWITCHES = 3;
/** Branches HEAD's menu offers to switch to. */
const MAX_HEAD_SWITCHES = 6;

const deals = (ctx: ActionContext, card: string): boolean => ctx.levelCards?.has(card) ?? false;

/** Operations that stop half-way and wait for the player to continue or abort them. */
const STOPPING: ReadonlySet<RepoOperation | null> = new Set(["merge", "rebase", "cherry-pick", "revert"]);

/**
 * Whether Git is in the middle of something it will not leave by itself: a stopped merge, rebase,
 * cherry-pick or revert, or unmerged paths (a `git stash pop` that conflicted).
 */
const midOperation = (snapshot: RepoSnapshot): boolean =>
    STOPPING.has(snapshot.operation) || snapshot.work.conflicted.length > 0;

/**
 * What Git refuses in the middle of an operation: moving HEAD ("cannot switch branch while
 * merging"), starting another merge, rebase, cherry-pick or revert ("you have unmerged files"), and
 * a soft reset ("Cannot do a soft reset in the middle of a merge"). Naming commits, moving or
 * deleting other branches, showing a commit and a mixed or hard reset still work.
 */
const REFUSED_MID_OPERATION: ReadonlySet<ActionKind> = new Set([
    "switch",
    "checkout",
    "detach",
    "checkout-detach",
    "switch-create",
    "checkout-create",
    "merge",
    "merge-ff",
    "rebase",
    "rebase-onto",
    "rebase-interactive",
    "cherry-pick",
    "revert",
    "reset-soft",
]);

/**
 * Turn drafts into actions. Actions whose command the level deals as a card move to the front
 * (keeping their order otherwise), because that is the command the level is waiting for. Ids stay
 * unique within the list, since the UI keys and arms rows by id. In the middle of an operation,
 * what Git refuses there is left out.
 */
function finish(drafts: Draft[], ctx: ActionContext): GraphAction[] {
    const allowed = midOperation(ctx.snapshot)
        ? drafts.filter(draft => !REFUSED_MID_OPERATION.has(draft.kind))
        : drafts;
    const dealt = (draft: Draft) => KINDS[draft.kind].cards.some(card => deals(ctx, card));
    const ordered = [...allowed.filter(dealt), ...allowed.filter(draft => !dealt(draft))];
    const seen = new Map<ActionKind, number>();
    return ordered.map(draft => {
        const count = (seen.get(draft.kind) ?? 0) + 1;
        seen.set(draft.kind, count);
        const danger = draft.danger ?? false;
        const action: GraphAction = {
            id: count === 1 ? draft.kind : `${draft.kind}-${count}`,
            command: draft.command,
            labelKey: `graph.action.${draft.kind}.label`,
            hintKey: `graph.action.${draft.kind}.hint${draft.variant ?? ""}`,
            params: { ...draft.params },
            // Anything that throws work away is coral, whatever the command usually is.
            tone: danger ? "coral" : KINDS[draft.kind].tone,
            danger,
        };
        if (draft.needs) action.needs = draft.needs;
        return action;
    });
}

// ── Command spelling ─────────────────────────────────────────────────────────────────────────

/**
 * Quote a value only when it has to be. Ref names may legally contain characters a shell (and the
 * terminal's `;` / `&&` splitting) would read as syntax, so anything beyond the plain set is
 * single-quoted; a value with a single quote in it is double-quoted with `"`, `\`, `$` and `` ` ``
 * escaped, which is what the command parser undoes.
 */
function quoteArg(value: string): string {
    if (/^[\p{L}\p{N}._/@%+=,-]+$/u.test(value)) return value;
    if (!value.includes("'")) return `'${value}'`;
    return `"${value.replace(/["\\$`]/g, "\\$&")}"`;
}

const SWITCH_FAMILY = ["switch", "switch-create"];
const CHECKOUT_FAMILY = ["checkout", "checkout-create"];

/**
 * Whether to spell a HEAD-moving command with `git checkout`. The card for this very operation
 * decides; a level dealing both or neither gets the modern `git switch`, unless it deals neither
 * but teaches the checkout family (then the player is learning checkout, so stay with it).
 */
function useCheckout(ctx: ActionContext, modernCard: string | null, checkoutCard: string): boolean {
    const modern = modernCard !== null && deals(ctx, modernCard);
    const legacy = deals(ctx, checkoutCard);
    if (modern !== legacy) return legacy;
    if (modern) return false;
    return CHECKOUT_FAMILY.some(card => deals(ctx, card)) && !SWITCH_FAMILY.some(card => deals(ctx, card));
}

function switchDraft(ctx: ActionContext, branch: string, extra: Partial<Draft> = {}): Draft {
    const checkout = useCheckout(ctx, "switch", "checkout");
    return {
        kind: checkout ? "checkout" : "switch",
        command: `git ${checkout ? "checkout" : "switch"} ${quoteArg(branch)}`,
        params: { branch },
        ...extra,
    };
}

function detachDraft(ctx: ActionContext, commit: CommitInfo): Draft {
    // `git switch --detach` has no card; only `git checkout <commit>` does.
    const checkout = useCheckout(ctx, null, "checkout");
    return {
        kind: checkout ? "checkout-detach" : "detach",
        command: checkout ? `git checkout ${commit.shortId}` : `git switch --detach ${commit.shortId}`,
        params: { commit: label(commit), sha: commit.shortId },
        ...lossOf(leavesHeadBehind(ctx.snapshot, commit.id)),
    };
}

/**
 * A new branch where HEAD is. Normally created and switched to in one go; a level that only deals
 * `git branch <name>` gets exactly that, because that is the command it checks for. So does the
 * middle of an operation, where Git refuses to switch.
 */
function createAtHeadDraft(ctx: ActionContext, commit: CommitInfo): Draft {
    const params = { commit: label(commit), sha: commit.shortId };
    const plainOnly =
        midOperation(ctx.snapshot) ||
        (deals(ctx, "branch-create") && !deals(ctx, "switch-create") && !deals(ctx, "checkout-create"));
    if (plainOnly) return { kind: "branch-create", command: "git branch {name}", params, needs: "branchName" };
    const checkout = useCheckout(ctx, "switch-create", "checkout-create");
    return {
        kind: checkout ? "checkout-create" : "switch-create",
        command: checkout ? "git checkout -b {name}" : "git switch -c {name}",
        params,
        needs: "branchName",
    };
}

const RESET_FLAGS = { "reset-soft": "--soft ", reset: "", "reset-hard": "--hard " } as const;

/** Moving the checked-out branch with `git reset`; only --hard throws work (uncommitted changes) away. */
function resetDraft(kind: keyof typeof RESET_FLAGS, branch: string, commit: CommitInfo): Draft {
    return {
        kind,
        command: `git reset ${RESET_FLAGS[kind]}${commit.shortId}`,
        params: { branch, commit: label(commit), sha: commit.shortId },
        danger: kind === "reset-hard",
    };
}

/** Every reset option, gentlest first: soft keeps the changes staged, mixed keeps them in the files. */
const resetDrafts = (branch: string, commit: CommitInfo): Draft[] =>
    (["reset-soft", "reset", "reset-hard"] as const).map(kind => resetDraft(kind, branch, commit));

/** The danger flag and hint variant of an action that may strand commits. */
const lossOf = (lost: boolean): Pick<Draft, "danger" | "variant"> =>
    lost ? { danger: true, variant: "Lost" } : { danger: false };

// ── History ──────────────────────────────────────────────────────────────────────────────────

/**
 * Ancestor sets per commit, per snapshot. A drag asks about every commit as a possible target, and
 * each answer needs the same few histories, so they are worked out once. Snapshots are values
 * (takeSnapshot builds a new one each time), so keying on the commits record is safe.
 */
const ANCESTRY = new WeakMap<Record<string, CommitInfo>, Map<string, ReadonlySet<string>>>();

function ancestry(snapshot: RepoSnapshot, id: string): ReadonlySet<string> {
    let cache = ANCESTRY.get(snapshot.commits);
    if (!cache) {
        cache = new Map();
        ANCESTRY.set(snapshot.commits, cache);
    }
    const known = cache.get(id);
    if (known) return known;
    const seen = new Set<string>();
    const queue = [id];
    while (queue.length > 0) {
        const next = queue.pop()!;
        if (seen.has(next)) continue;
        seen.add(next);
        snapshot.commits[next]?.parents.forEach(parent => queue.push(parent));
    }
    cache.set(id, seen);
    return seen;
}

/** Whether `ancestor` is in the history of `descendant`, through any parent; a commit is its own ancestor. */
export function isAncestorIn(snapshot: RepoSnapshot, ancestor: string, descendant: string): boolean {
    return ancestor === descendant || ancestry(snapshot, descendant).has(ancestor);
}

/** Whether a commit is reachable from any of `roots`. */
function reachableFrom(snapshot: RepoSnapshot, id: string, roots: Iterable<string | null | undefined>): boolean {
    for (const root of roots) {
        if (root && isAncestorIn(snapshot, id, root)) return true;
    }
    return false;
}

/** The tips of every ref except the local branch `except`: what keeps commits alive. */
function refTips(snapshot: RepoSnapshot, except?: string): string[] {
    return [
        ...Object.entries(snapshot.branches)
            .filter(([name]) => name !== except)
            .map(([, id]) => id),
        ...Object.values(snapshot.remoteBranches),
        ...Object.values(snapshot.tags),
    ];
}

/**
 * Whether moving HEAD to `target` strands commits: HEAD is detached on a commit that no ref (and
 * not the new HEAD) reaches. Git warns "you are leaving N commits behind" for exactly this.
 */
function leavesHeadBehind(snapshot: RepoSnapshot, target: string | null): boolean {
    const { head } = snapshot;
    if (head.kind !== "detached") return false;
    return !reachableFrom(snapshot, head.id, [...refTips(snapshot), target]);
}

/** Whether moving or deleting `branch` makes its commits unreachable (`newTip`: where it goes, if anywhere). */
function branchLosesCommits(snapshot: RepoSnapshot, branch: string, newTip: string | null): boolean {
    const tip = snapshot.branches[branch];
    if (!tip) return false;
    return !reachableFrom(snapshot, tip, [...refTips(snapshot, branch), snapshot.head.id, newTip]);
}

/** Whether two commits share any history at all (Git refuses to merge unrelated histories). */
function related(snapshot: RepoSnapshot, a: string, b: string): boolean {
    const mine = ancestry(snapshot, a);
    for (const id of ancestry(snapshot, b)) if (mine.has(id)) return true;
    return false;
}

/**
 * What `git merge <theirs>` does on `ours`, the way Git decides it: nothing when theirs is already
 * contained, a fast-forward when ours is behind (or unborn), a merge commit otherwise.
 */
function mergeRelation(
    snapshot: RepoSnapshot,
    ours: string | null,
    theirs: string,
): "upToDate" | "fastForward" | "merge" | "unrelated" {
    if (ours === null) return "fastForward";
    if (isAncestorIn(snapshot, theirs, ours)) return "upToDate";
    if (isAncestorIn(snapshot, ours, theirs)) return "fastForward";
    return related(snapshot, ours, theirs) ? "merge" : "unrelated";
}

/**
 * Whether the first-parent line from `tip` down to `base` has no merge commit. Git only answers
 * "is up to date" when the branch sits on the upstream with linear history (is_linear_history in
 * builtin/rebase.c); with a merge on top it replays the commits and drops the merge.
 */
function linearOnTop(snapshot: RepoSnapshot, base: string, tip: string): boolean {
    let id: string | undefined = tip;
    while (id !== undefined && id !== base) {
        const parents: string[] = snapshot.commits[id]?.parents ?? [];
        if (parents.length > 1) return false;
        id = parents[0];
    }
    return true;
}

/**
 * What `git rebase <upstream>` does to a branch at `tip`: nothing when the upstream is already in
 * its history and nothing but plain commits sit on top of it ("Current branch is up to date"); a
 * plain move to the upstream when the branch has no commit to replay, either none of its own or
 * only ones whose patch the upstream already has (Git skips those as "previously applied");
 * otherwise a replay of its commits as copies.
 */
function rebaseVariant(snapshot: RepoSnapshot, tip: string, upstream: string): HintVariant | undefined {
    if (isAncestorIn(snapshot, upstream, tip) && linearOnTop(snapshot, upstream, tip)) return "UpToDate";
    const ours = ancestry(snapshot, tip);
    const theirs = ancestry(snapshot, upstream);
    const onlyIn = (side: ReadonlySet<string>, other: ReadonlySet<string>): CommitInfo[] =>
        [...side].flatMap(id => {
            const commit = snapshot.commits[id];
            return commit && !commit.isMerge && !other.has(id) ? [commit] : [];
        });
    const applied = new Set(onlyIn(theirs, ours).map(commit => commit.patchId));
    return onlyIn(ours, theirs).every(commit => applied.has(commit.patchId)) ? "FastForward" : undefined;
}

function mergeVariant(relation: ReturnType<typeof mergeRelation>): HintVariant | undefined {
    if (relation === "upToDate") return "UpToDate";
    if (relation === "fastForward") return "FastForward";
    return undefined;
}

/**
 * Whether `git cherry-pick <commit>` onto HEAD can make a commit. Git stops with "the previous
 * cherry-pick is now empty" (and leaves a cherry-pick in progress) when the change is already
 * there: an empty commit, or one whose patch HEAD's history already has (an earlier cherry-pick or
 * rebase copy, recognised by patch id). A merge commit needs `-m`, which the graph does not teach.
 */
function canCherryPick(snapshot: RepoSnapshot, commit: CommitInfo): boolean {
    const headId = snapshot.head.id;
    if (!headId || commit.isMerge || commit.patchId === "") return false;
    if (isAncestorIn(snapshot, commit.id, headId)) return false;
    for (const id of ancestry(snapshot, headId)) {
        const other = snapshot.commits[id];
        if (other && !other.isMerge && other.patchId === commit.patchId) return false;
    }
    return true;
}

/**
 * Whether `git branch -d` deletes the branch at `tip`. Git checks that it is merged into its
 * upstream when one is configured and exists, else into HEAD (branch_merged in builtin/branch.c,
 * and the engine's BranchCommand). `upstream` is set when only the upstream has all its commits,
 * so the hint can say what keeps them.
 */
function deleteCheck(snapshot: RepoSnapshot, branch: string, tip: string): { safe: boolean; upstream?: string } {
    const headId = snapshot.head.id;
    const inHead = headId !== null && isAncestorIn(snapshot, tip, headId);
    const upstream = snapshot.upstreams && own(snapshot.upstreams, branch);
    // A remote upstream is a remote-tracking branch; a local one (`git branch -u main`) a branch.
    const upstreamTip = upstream && (own(snapshot.remoteBranches, upstream) ?? tipOf(snapshot, upstream));
    if (!upstream || !upstreamTip) return { safe: inHead };
    if (!isAncestorIn(snapshot, tip, upstreamTip)) return { safe: false };
    return inHead ? { safe: true } : { safe: true, upstream };
}

// ── Reading the snapshot ─────────────────────────────────────────────────────────────────────

/** The commit's graph label, `C{seq}`, which never changes while the commit exists. */
const label = (commit: CommitInfo): string => `C${commit.seq}`;

/**
 * A record's entry for a name or id the UI hands in. Only the record's own entries count: an
 * unknown name like `constructor` must not find a member of Object.prototype.
 */
const own = <T>(record: Record<string, T>, key: string): T | undefined =>
    Object.hasOwn(record, key) ? record[key] : undefined;

/** A branch's tip, or a commit, by a name or id the UI hands in. */
const tipOf = (snapshot: RepoSnapshot, branch: string): string | undefined => own(snapshot.branches, branch);
const commitOf = (snapshot: RepoSnapshot, id: string): CommitInfo | undefined => own(snapshot.commits, id);

/** The checked-out branch, or null when HEAD is detached. */
const currentBranch = (snapshot: RepoSnapshot): string | null =>
    snapshot.head.kind === "branch" ? snapshot.head.name : null;

/** How the receiving end of HEAD is named in a sentence: its branch, or HEAD itself. */
const headName = (snapshot: RepoSnapshot): string => currentBranch(snapshot) ?? "HEAD";

/** Local branches pointing at a commit, in name order. */
const branchesAt = (snapshot: RepoSnapshot, id: string): string[] =>
    Object.keys(snapshot.branches)
        .filter(name => snapshot.branches[name] === id)
        .sort();

/** Switching to each branch at `id` that is not checked out. */
function switchesAt(ctx: ActionContext, id: string, max: number): Draft[] {
    const current = currentBranch(ctx.snapshot);
    return branchesAt(ctx.snapshot, id)
        .filter(name => name !== current)
        .slice(0, max)
        .map(name => switchDraftLosing(ctx, name));
}

/** A switch to `branch`, dangerous (and saying why) when it strands detached commits. */
function switchDraftLosing(ctx: ActionContext, branch: string, extra: Partial<Draft> = {}): Draft {
    const lost = leavesHeadBehind(ctx.snapshot, ctx.snapshot.branches[branch] ?? null);
    return switchDraft(ctx, branch, lost ? { ...extra, ...lossOf(true) } : extra);
}

// ── Gestures ─────────────────────────────────────────────────────────────────────────────────

/**
 * What a drop means, most likely first. An empty list means the drop means nothing here and the
 * UI does not offer the target. A single harmless option runs straight away; anything else opens
 * a menu.
 */
export function gestureActions(gesture: GraphGesture, ctx: ActionContext): GraphAction[] {
    switch (gesture.type) {
        case "moveHead":
            return gesture.to.kind === "branch"
                ? moveHeadToBranch(gesture.to.name, ctx)
                : moveHeadToCommit(gesture.to.id, ctx);
        case "moveBranch":
            return moveBranch(gesture.branch, gesture.to, ctx);
        case "branchOntoBranch":
            return branchOntoBranch(gesture.source, gesture.target, ctx);
        case "commitOntoHead":
            return commitOntoHead(gesture.commit, ctx);
    }
}

function moveHeadToBranch(branch: string, ctx: ActionContext): GraphAction[] {
    const { snapshot } = ctx;
    if (tipOf(snapshot, branch) === undefined || currentBranch(snapshot) === branch) return [];
    return finish([switchDraftLosing(ctx, branch)], ctx);
}

/**
 * HEAD onto a commit: a branch there is almost always what the player means (HEAD on a branch is
 * where new commits belong), so those come first; detaching is the fallback. Dropping HEAD where
 * it already is means nothing.
 */
function moveHeadToCommit(id: string, ctx: ActionContext): GraphAction[] {
    const { snapshot } = ctx;
    const commit = commitOf(snapshot, id);
    if (!commit) return [];
    const drafts = switchesAt(ctx, id, MAX_COMMIT_SWITCHES);
    if (snapshot.head.id !== id) drafts.push(detachDraft(ctx, commit));
    return finish(drafts, ctx);
}

/**
 * A branch label onto a commit. The checked-out branch moves with HEAD, so that is `git reset` (or
 * a fast-forward merge when the commit is ahead); any other branch moves with `git branch -f`.
 */
function moveBranch(branch: string, id: string, ctx: ActionContext): GraphAction[] {
    const { snapshot } = ctx;
    const tip = tipOf(snapshot, branch);
    const commit = commitOf(snapshot, id);
    if (!tip || !commit || tip === id) return [];

    if (currentBranch(snapshot) !== branch) {
        return finish(
            [
                {
                    kind: "branch-force",
                    command: `git branch -f ${quoteArg(branch)} ${commit.shortId}`,
                    params: { branch, commit: label(commit), sha: commit.shortId },
                    ...lossOf(branchLosesCommits(snapshot, branch, id)),
                },
            ],
            ctx,
        );
    }

    return finish(moveCheckedOutDrafts(snapshot, branch, tip, commit), ctx);
}

/**
 * Moving the checked-out branch from `tip` to `commit`. Ahead of it, a fast-forward moves the
 * branch and the files and refuses to touch changes, with a hard reset as the blunt alternative
 * (a soft or mixed reset forward would show the new commits' changes as staged reversals). Back in
 * its history, or over to another line, only a reset moves the checked-out branch there.
 */
function moveCheckedOutDrafts(snapshot: RepoSnapshot, branch: string, tip: string, commit: CommitInfo): Draft[] {
    if (!isAncestorIn(snapshot, tip, commit.id)) return resetDrafts(branch, commit);
    return [
        {
            kind: "merge-ff",
            command: `git merge --ff-only ${commit.shortId}`,
            params: { branch, commit: label(commit), sha: commit.shortId },
        },
        resetDraft("reset-hard", branch, commit),
    ];
}

/**
 * A branch label onto another: bring the two lines together. Merge and rebase are both offered,
 * starting with the one that works on the checked-out branch the way the drop reads: dropping
 * `source` onto the checked-out `target` merges it in; dragging the checked-out branch onto another
 * rebases it there. When neither is checked out, `git rebase <target> <source>` does it in one
 * step, and switching to `target` is the first step of a merge. A level that deals that two-branch
 * rebase also gets it when the target is checked out (rebase/5 asks for exactly that).
 *
 * When there is nothing to merge or replay, the actions are still offered: Git answering "Already
 * up to date" is a lesson of its own, and the hint says so beforehand.
 */
function branchOntoBranch(source: string, target: string, ctx: ActionContext): GraphAction[] {
    const { snapshot } = ctx;
    const sourceTip = tipOf(snapshot, source);
    const targetTip = tipOf(snapshot, target);
    if (source === target || !sourceTip || !targetTip) return [];
    const current = currentBranch(snapshot);

    if (current === target) {
        return finish(
            [
                ...mergeDrafts(snapshot, source, target),
                // The dragged branch onto this one, the other way round: only where a level teaches it.
                ...(deals(ctx, "rebase-onto") ? [rebaseOntoDraft(snapshot, source, target)] : []),
                rebaseDraft(snapshot, target, targetTip, source, sourceTip),
            ],
            ctx,
        );
    }
    if (current === source) {
        return finish(
            [rebaseDraft(snapshot, source, sourceTip, target, targetTip), ...mergeDrafts(snapshot, target, source)],
            ctx,
        );
    }

    const drafts = [rebaseOntoDraft(snapshot, source, target)];
    if (mergeRelation(snapshot, targetTip, sourceTip) !== "unrelated") {
        drafts.push(switchDraftLosing(ctx, target, { params: { branch: target, source }, variant: "Merge" }));
    }
    return finish(drafts, ctx);
}

/**
 * `git rebase <target> <source>`: rebase a branch that is not checked out. Git switches to it
 * first, so this leaves HEAD like a switch does.
 */
function rebaseOntoDraft(snapshot: RepoSnapshot, source: string, target: string): Draft {
    const targetTip = snapshot.branches[target]!;
    return {
        kind: "rebase-onto",
        command: `git rebase ${quoteArg(target)} ${quoteArg(source)}`,
        params: { branch: source, target },
        variant: rebaseVariant(snapshot, snapshot.branches[source]!, targetTip),
        ...lossOf(leavesHeadBehind(snapshot, targetTip)),
    };
}

/** `git merge <source>` on the checked-out `current`, unless the histories are unrelated (Git refuses). */
function mergeDrafts(snapshot: RepoSnapshot, source: string, current: string): Draft[] {
    const relation = mergeRelation(snapshot, tipOf(snapshot, current) ?? null, snapshot.branches[source]!);
    if (relation === "unrelated") return [];
    return [
        {
            kind: "merge",
            command: `git merge ${quoteArg(source)}`,
            params: { source, current },
            variant: mergeVariant(relation),
        },
    ];
}

/** `git rebase <upstream>` on the checked-out `current`. */
function rebaseDraft(
    snapshot: RepoSnapshot,
    current: string,
    currentTip: string,
    upstream: string,
    upstreamTip: string,
): Draft {
    return {
        kind: "rebase",
        command: `git rebase ${quoteArg(upstream)}`,
        params: { current, target: upstream },
        variant: rebaseVariant(snapshot, currentTip, upstreamTip),
    };
}

/** A commit onto HEAD: copy its change here, if that makes a new commit. */
function commitOntoHead(id: string, ctx: ActionContext): GraphAction[] {
    const commit = commitOf(ctx.snapshot, id);
    if (!commit || !canCherryPick(ctx.snapshot, commit)) return [];
    return finish([cherryPickDraft(ctx.snapshot, commit)], ctx);
}

function cherryPickDraft(snapshot: RepoSnapshot, commit: CommitInfo): Draft {
    return {
        kind: "cherry-pick",
        command: `git cherry-pick ${commit.shortId}`,
        params: { commit: label(commit), sha: commit.shortId, current: headName(snapshot) },
    };
}

// ── Menus ────────────────────────────────────────────────────────────────────────────────────

/** What a tapped commit offers: moving there, building on it, undoing it, naming it, reading it. */
export function commitActions(commitId: string, ctx: ActionContext): GraphAction[] {
    const { snapshot } = ctx;
    const commit = commitOf(snapshot, commitId);
    if (!commit) return [];
    const headId = snapshot.head.id;
    const current = currentBranch(snapshot);
    const atHead = headId === commitId;
    const params = { commit: label(commit), sha: commit.shortId };
    const drafts: Draft[] = switchesAt(ctx, commitId, MAX_COMMIT_SWITCHES);

    if (!(snapshot.head.kind === "detached" && atHead)) drafts.push(detachDraft(ctx, commit));

    drafts.push(
        atHead
            ? createAtHeadDraft(ctx, commit)
            : {
                  kind: "branch-create",
                  command: `git branch {name} ${commit.shortId}`,
                  params,
                  needs: "branchName",
              },
    );

    if (canCherryPick(snapshot, commit)) drafts.push(cherryPickDraft(snapshot, commit));

    // Reverting a merge needs -m, and reverting an empty commit makes nothing: both are left out.
    if (headId && isAncestorIn(snapshot, commitId, headId) && !commit.isMerge && commit.patchId !== "") {
        drafts.push({
            kind: "revert",
            // Undoing the last commit is `git revert HEAD` everywhere, levels included.
            command: `git revert ${atHead ? "HEAD" : commit.shortId}`,
            params: { ...params, current: headName(snapshot) },
        });
    }

    if (current && headId && !atHead) drafts.push(...moveCheckedOutDrafts(snapshot, current, headId, commit));

    drafts.push({
        kind: "tag",
        // On HEAD's commit the plain `git tag <name>` says the same, and is the spelling levels teach.
        command: atHead ? "git tag {name}" : `git tag {name} ${commit.shortId}`,
        params,
        needs: "tagName",
    });

    if (deals(ctx, "rebase-interactive") && headId && !atHead && isAncestorIn(snapshot, commitId, headId)) {
        drafts.push({
            kind: "rebase-interactive",
            command: `git rebase -i ${commit.shortId}`,
            params: { ...params, current: headName(snapshot) },
        });
    }

    drafts.push({ kind: "show", command: `git show ${commit.shortId}`, params });
    return finish(drafts, ctx);
}

/**
 * What a tapped branch label offers. Another branch: go there, bring it in, build on it, or delete
 * it. The checked-out branch: start a new branch from it, or rename it.
 */
export function branchActions(branch: string, ctx: ActionContext): GraphAction[] {
    const { snapshot } = ctx;
    const tip = tipOf(snapshot, branch);
    const tipCommit = tip ? snapshot.commits[tip] : undefined;
    if (!tip || !tipCommit) return [];
    const current = currentBranch(snapshot);
    const headId = snapshot.head.id;

    if (current === branch) {
        return finish(
            [
                createAtHeadDraft(ctx, tipCommit),
                {
                    kind: "branch-rename",
                    command: "git branch -m {name}",
                    params: { branch },
                    needs: "branchName",
                },
            ],
            ctx,
        );
    }

    const drafts: Draft[] = [switchDraftLosing(ctx, branch)];
    if (current) drafts.push(...mergeDrafts(snapshot, branch, current));
    if (current && headId) {
        drafts.push(rebaseDraft(snapshot, current, headId, branch, tip));
        // Rebasing this branch onto the current one instead: only where a level teaches it.
        if (deals(ctx, "rebase-onto")) drafts.push(rebaseOntoDraft(snapshot, branch, current));
    }

    const params = { branch, current: headName(snapshot) };
    const { safe, upstream } = deleteCheck(snapshot, branch, tip);
    if (safe) {
        drafts.push({
            kind: "branch-delete",
            command: `git branch -d ${quoteArg(branch)}`,
            params: upstream ? { ...params, upstream } : params,
            variant: upstream ? "Upstream" : undefined,
        });
    } else {
        drafts.push({
            kind: "branch-force-delete",
            command: `git branch -D ${quoteArg(branch)}`,
            params,
            ...lossOf(branchLosesCommits(snapshot, branch, null)),
        });
    }
    return finish(drafts, ctx);
}

/** What the HEAD marker offers: switching to another branch. */
export function headActions(ctx: ActionContext): GraphAction[] {
    const current = currentBranch(ctx.snapshot);
    const drafts = Object.keys(ctx.snapshot.branches)
        .sort()
        .filter(name => name !== current)
        .slice(0, MAX_HEAD_SWITCHES)
        .map(name => switchDraftLosing(ctx, name));
    return finish(drafts, ctx);
}

// ── Names ────────────────────────────────────────────────────────────────────────────────────

/** The action's command with the typed name filled in, quoted only if the terminal needs it. */
export function fillName(action: GraphAction, name: string): string {
    // split/join rather than replace(): a `$&` in a name must not become a replacement pattern.
    return action.command.split("{name}").join(quoteArg(name));
}

/**
 * Whether Git accepts `name` for a new branch or tag. This is the engine's own rule (tags use it
 * too), so the name field and the command never disagree.
 */
export function isValidRefName(name: string): boolean {
    return GitRepository.branchNameProblem(name) === null;
}
