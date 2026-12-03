import { describe, expect, it } from "vitest";
import { FileSystem } from "~/models/FileSystem";
import { GitRepository } from "~/models/GitRepository";
import { ProgressManager } from "~/models/ProgressManager";
import { CommandProcessor } from "~/models/CommandProcessor";
import { LevelManager } from "~/models/LevelManager";
import { didCommandFail, isMistake } from "~/models/commandOutcome";
import { splitChainedCommands, splitCommandRespectingQuotes } from "~/commands/base/CommandParser";
import { findCardForCommand, getLevelHand } from "~/lib/visualCards";
import { translations } from "~/translations";
import { EMPTY_SNAPSHOT, snapshotSignature, takeSnapshot } from "~/lib/graph/snapshot";
import {
    branchActions,
    commitActions,
    fillName,
    gestureActions,
    headActions,
    isAncestorIn,
    isValidRefName,
    type ActionContext,
} from "~/lib/graph/gestures";
import type { CommitInfo, GraphAction, GraphGesture, HeadRef, RepoSnapshot } from "~/lib/graph/types";
import en from "~/translations/en/graphActions";
import de from "~/translations/de/graphActions";

// ── Tracking every action any test produced ──────────────────────────────────────────────────

/** Every action any test saw, so the translation and card checks at the end cover all of them. */
const produced: GraphAction[] = [];

const track = (actions: GraphAction[]): GraphAction[] => {
    produced.push(...actions);
    return actions;
};
const gesture = (g: GraphGesture, ctx: ActionContext) => track(gestureActions(g, ctx));
const commitMenu = (id: string, ctx: ActionContext) => track(commitActions(id, ctx));
const branchMenu = (name: string, ctx: ActionContext) => track(branchActions(name, ctx));
const headMenu = (ctx: ActionContext) => track(headActions(ctx));

const ids = (actions: GraphAction[]): string[] => actions.map(action => action.id);
const commands = (actions: GraphAction[]): string[] => actions.map(action => action.command);
/** The kind of an action: its id without the `-2` a repeated kind gets. */
const kindOf = (action: GraphAction): string => action.id.replace(/-\d+$/, "");

// ── Hand-built snapshots ─────────────────────────────────────────────────────────────────────

type CommitSpec = [id: string, parents: string[], extra?: Partial<CommitInfo>];

/** Commits in creation order: seq counts from 1, the short id is the id padded to 7 hex-ish chars. */
function commitsOf(specs: CommitSpec[]): Record<string, CommitInfo> {
    return Object.fromEntries(
        specs.map(([id, parents, extra], index) => [
            id,
            {
                id,
                shortId: `${id}0f1e2d`.slice(0, 7),
                parents,
                message: `commit ${id}`,
                author: "Sam",
                timestamp: (index + 1) * 1000,
                seq: index + 1,
                isMerge: parents.length > 1,
                patchId: `patch-${id}`,
                ...extra,
            },
        ]),
    );
}

function snap(
    specs: CommitSpec[],
    refs: {
        branches: Record<string, string>;
        head: HeadRef;
        tags?: Record<string, string>;
        remoteBranches?: Record<string, string>;
    },
): RepoSnapshot {
    return {
        initialized: true,
        commits: commitsOf(specs),
        branches: refs.branches,
        remoteBranches: refs.remoteBranches ?? {},
        tags: refs.tags ?? {},
        head: refs.head,
        work: { staged: [], modified: [], untracked: [], conflicted: [] },
        stashCount: 0,
        operation: null,
    };
}

const sha = (id: string): string => `${id}0f1e2d`.slice(0, 7);
const onBranch = (name: string, id: string | null): HeadRef => ({ kind: "branch", name, id });
const detachedAt = (id: string): HeadRef => ({ kind: "detached", id });
const ctxOf = (snapshot: RepoSnapshot, ...cards: string[]): ActionContext =>
    cards.length > 0 ? { snapshot, levelCards: new Set(cards) } : { snapshot };

/**
 *   a ─ b ─ c          main
 *        ╲
 *         d ─ e        feature
 */
const BASE: CommitSpec[] = [
    ["a", []],
    ["b", ["a"]],
    ["c", ["b"]],
    ["d", ["b"]],
    ["e", ["d"]],
];
const base = (head: HeadRef = onBranch("main", "c"), extra: Partial<Parameters<typeof snap>[1]> = {}) =>
    snap(BASE, { branches: { main: "c", feature: "e" }, head, ...extra });

// ── isAncestorIn ─────────────────────────────────────────────────────────────────────────────

describe("isAncestorIn", () => {
    const s = snap([...BASE, ["m", ["c", "e"]]], { branches: { main: "m" }, head: onBranch("main", "m") });

    it("is true for the same commit, also an unknown one", () => {
        expect(isAncestorIn(s, "c", "c")).toBe(true);
        expect(isAncestorIn(s, "zzz", "zzz")).toBe(true);
    });

    it("follows every parent, not only the first", () => {
        expect(isAncestorIn(s, "a", "e")).toBe(true);
        expect(isAncestorIn(s, "d", "m")).toBe(true);
        expect(isAncestorIn(s, "e", "m")).toBe(true);
    });

    it("is false the other way round, across lines and for unknown commits", () => {
        expect(isAncestorIn(s, "e", "a")).toBe(false);
        expect(isAncestorIn(s, "c", "e")).toBe(false);
        expect(isAncestorIn(s, "zzz", "e")).toBe(false);
        expect(isAncestorIn(s, "a", "zzz")).toBe(false);
    });
});

// ── Gestures ─────────────────────────────────────────────────────────────────────────────────

describe("moveHead onto a branch", () => {
    it("means nothing when HEAD is already on that branch, or the branch does not exist", () => {
        expect(gesture({ type: "moveHead", to: { kind: "branch", name: "main" } }, ctxOf(base()))).toEqual([]);
        expect(gesture({ type: "moveHead", to: { kind: "branch", name: "nope" } }, ctxOf(base()))).toEqual([]);
    });

    it("switches to the branch, as one harmless action that runs straight away", () => {
        const actions = gesture({ type: "moveHead", to: { kind: "branch", name: "feature" } }, ctxOf(base()));
        expect(actions).toEqual([
            {
                id: "switch",
                command: "git switch feature",
                labelKey: "graph.action.switch.label",
                hintKey: "graph.action.switch.hint",
                params: { branch: "feature" },
                tone: "cyan",
                danger: false,
            },
        ]);
    });

    it("spells it the way the level deals it", () => {
        const to = { type: "moveHead", to: { kind: "branch", name: "feature" } } as const;
        expect(commands(gesture(to, ctxOf(base(), "checkout")))).toEqual(["git checkout feature"]);
        expect(ids(gesture(to, ctxOf(base(), "checkout")))).toEqual(["checkout"]);
        // A level dealing both, or neither, gets the modern command.
        expect(commands(gesture(to, ctxOf(base(), "checkout", "switch")))).toEqual(["git switch feature"]);
        expect(commands(gesture(to, ctxOf(base(), "merge")))).toEqual(["git switch feature"]);
        // A level that teaches the checkout family stays with it.
        expect(commands(gesture(to, ctxOf(base(), "checkout-create")))).toEqual(["git checkout feature"]);
        expect(commands(gesture(to, ctxOf(base(), "checkout-create", "switch-create")))).toEqual([
            "git switch feature",
        ]);
    });

    it("works from a detached HEAD and from an unborn branch", () => {
        const detached = base(detachedAt("b"));
        expect(commands(gesture({ type: "moveHead", to: { kind: "branch", name: "main" } }, ctxOf(detached)))).toEqual([
            "git switch main",
        ]);
        const unborn = base(onBranch("orphan", null));
        expect(commands(gesture({ type: "moveHead", to: { kind: "branch", name: "main" } }, ctxOf(unborn)))).toEqual([
            "git switch main",
        ]);
    });
});

/**
 *   a ─ b ─ c          main
 *        ╲   ╲
 *         ╲   x        (detached HEAD, no ref)
 *          d ─ e       feature
 */
const ORPHAN: CommitSpec[] = [...BASE, ["x", ["c"]]];
const orphan = (extra: Partial<Parameters<typeof snap>[1]> = {}) =>
    snap(ORPHAN, { branches: { main: "c", feature: "e" }, head: detachedAt("x"), ...extra });

describe("leaving a detached HEAD", () => {
    it("is dangerous when commits only HEAD reaches would be left behind", () => {
        const [toFeature] = gesture({ type: "moveHead", to: { kind: "branch", name: "feature" } }, ctxOf(orphan()));
        expect(toFeature).toMatchObject({
            command: "git switch feature",
            danger: true,
            tone: "coral",
            hintKey: "graph.action.switch.hintLost",
        });
        // Even its own parent's branch does not keep x.
        const [toMain] = gesture({ type: "moveHead", to: { kind: "branch", name: "main" } }, ctxOf(orphan()));
        expect(toMain).toMatchObject({ danger: true });
        const toCommit = gesture({ type: "moveHead", to: { kind: "commit", id: "a" } }, ctxOf(orphan()));
        expect(toCommit).toMatchObject([{ id: "detach", danger: true, hintKey: "graph.action.detach.hintLost" }]);
    });

    it("is harmless when a ref still reaches the commit", () => {
        const tagged = orphan({ tags: { keep: "x" } });
        expect(gesture({ type: "moveHead", to: { kind: "branch", name: "feature" } }, ctxOf(tagged))).toMatchObject([
            { danger: false, hintKey: "graph.action.switch.hint" },
        ]);
        const remote = orphan({ remoteBranches: { "origin/x": "x" } });
        expect(headMenu(ctxOf(remote)).every(action => !action.danger)).toBe(true);
        const onMain = base(detachedAt("b"));
        expect(headMenu(ctxOf(onMain)).every(action => !action.danger)).toBe(true);
    });

    it("warns in the checkout spelling too", () => {
        expect(
            gesture({ type: "moveHead", to: { kind: "commit", id: "e" } }, ctxOf(orphan(), "checkout")),
        ).toMatchObject([
            { id: "checkout", danger: true, hintKey: "graph.action.checkout.hintLost" },
            { id: "checkout-detach", danger: true, hintKey: "graph.action.checkout-detach.hintLost" },
        ]);
    });
});

describe("moveHead onto a commit", () => {
    it("detaches HEAD at a commit no branch points at", () => {
        const actions = gesture({ type: "moveHead", to: { kind: "commit", id: "b" } }, ctxOf(base()));
        expect(actions).toEqual([
            {
                id: "detach",
                command: `git switch --detach ${sha("b")}`,
                labelKey: "graph.action.detach.label",
                hintKey: "graph.action.detach.hint",
                params: { commit: "C2", sha: sha("b") },
                tone: "cyan",
                danger: false,
            },
        ]);
    });

    it("offers the branches there first, then detaching", () => {
        const actions = gesture({ type: "moveHead", to: { kind: "commit", id: "e" } }, ctxOf(base()));
        expect(commands(actions)).toEqual(["git switch feature", `git switch --detach ${sha("e")}`]);
    });

    it("detaches with git checkout when the level deals checkout", () => {
        const actions = gesture(
            { type: "moveHead", to: { kind: "commit", id: "b" } },
            ctxOf(base(), "checkout", "switch"),
        );
        expect(actions).toMatchObject([{ id: "checkout-detach", command: `git checkout ${sha("b")}` }]);
    });

    it("means nothing where HEAD already is", () => {
        expect(gesture({ type: "moveHead", to: { kind: "commit", id: "c" } }, ctxOf(base()))).toEqual([]);
        expect(gesture({ type: "moveHead", to: { kind: "commit", id: "b" } }, ctxOf(base(detachedAt("b"))))).toEqual(
            [],
        );
        expect(gesture({ type: "moveHead", to: { kind: "commit", id: "nope" } }, ctxOf(base()))).toEqual([]);
    });

    it("offers another branch at HEAD's own commit, but no detaching there", () => {
        const s = snap(BASE, { branches: { main: "c", other: "c", feature: "e" }, head: onBranch("main", "c") });
        expect(commands(gesture({ type: "moveHead", to: { kind: "commit", id: "c" } }, ctxOf(s)))).toEqual([
            "git switch other",
        ]);
        const detached = base(detachedAt("c"));
        expect(commands(gesture({ type: "moveHead", to: { kind: "commit", id: "c" } }, ctxOf(detached)))).toEqual([
            "git switch main",
        ]);
    });

    it("lists at most three branches, by name, with unique ids", () => {
        const s = snap(BASE, {
            branches: { main: "c", zeta: "e", alpha: "e", feature: "e", beta: "e" },
            head: onBranch("main", "c"),
        });
        const actions = gesture({ type: "moveHead", to: { kind: "commit", id: "e" } }, ctxOf(s));
        expect(commands(actions)).toEqual([
            "git switch alpha",
            "git switch beta",
            "git switch feature",
            `git switch --detach ${sha("e")}`,
        ]);
        expect(ids(actions)).toEqual(["switch", "switch-2", "switch-3", "detach"]);
    });
});

/**
 *   a ─ b ─ c ─ g      main ─ next
 *        ╲
 *         d ─ e        feature
 */
const AHEAD: CommitSpec[] = [...BASE, ["g", ["c"]]];
const ahead = (head: HeadRef = onBranch("main", "c"), extra: Partial<Parameters<typeof snap>[1]> = {}) =>
    snap(AHEAD, { branches: { main: "c", next: "g", feature: "e" }, head, ...extra });

describe("moveBranch: the checked-out branch", () => {
    it("means nothing when the branch is already there", () => {
        expect(gesture({ type: "moveBranch", branch: "main", to: "c" }, ctxOf(base()))).toEqual([]);
        expect(gesture({ type: "moveBranch", branch: "nope", to: "c" }, ctxOf(base()))).toEqual([]);
        expect(gesture({ type: "moveBranch", branch: "main", to: "nope" }, ctxOf(base()))).toEqual([]);
    });

    it("resets back into its history, gentlest first, only --hard dangerous", () => {
        const actions = gesture({ type: "moveBranch", branch: "main", to: "a" }, ctxOf(base()));
        expect(actions.map(a => [a.id, a.command, a.danger, a.tone])).toEqual([
            ["reset-soft", `git reset --soft ${sha("a")}`, false, "coral"],
            ["reset", `git reset ${sha("a")}`, false, "coral"],
            ["reset-hard", `git reset --hard ${sha("a")}`, true, "coral"],
        ]);
        expect(actions[0]!.params).toEqual({ branch: "main", commit: "C1", sha: sha("a") });
    });

    it("puts the reset the level deals first", () => {
        const g = { type: "moveBranch", branch: "main", to: "a" } as const;
        expect(ids(gesture(g, ctxOf(base(), "reset-hard")))).toEqual(["reset-hard", "reset-soft", "reset"]);
        expect(ids(gesture(g, ctxOf(base(), "reset")))).toEqual(["reset", "reset-soft", "reset-hard"]);
    });

    it("resets over to another line", () => {
        const actions = gesture({ type: "moveBranch", branch: "main", to: "e" }, ctxOf(base()));
        expect(ids(actions)).toEqual(["reset-soft", "reset", "reset-hard"]);
    });

    it("fast-forwards to a commit ahead, with a hard reset as the dangerous alternative", () => {
        const actions = gesture({ type: "moveBranch", branch: "main", to: "g" }, ctxOf(ahead()));
        expect(actions.map(a => [a.id, a.command, a.danger])).toEqual([
            ["merge-ff", `git merge --ff-only ${sha("g")}`, false],
            ["reset-hard", `git reset --hard ${sha("g")}`, true],
        ]);
        expect(actions[0]!.params).toEqual({ branch: "main", commit: "C6", sha: sha("g") });
        expect(ids(gesture({ type: "moveBranch", branch: "main", to: "g" }, ctxOf(ahead(), "reset-hard")))).toEqual([
            "reset-hard",
            "merge-ff",
        ]);
    });
});

describe("moveBranch: another branch", () => {
    it("moves it with git branch -f, dangerous when its own commits become unreachable", () => {
        const actions = gesture({ type: "moveBranch", branch: "feature", to: "a" }, ctxOf(base()));
        expect(actions).toEqual([
            {
                id: "branch-force",
                command: `git branch -f feature ${sha("a")}`,
                labelKey: "graph.action.branch-force.label",
                hintKey: "graph.action.branch-force.hintLost",
                params: { branch: "feature", commit: "C1", sha: sha("a") },
                tone: "coral",
                danger: true,
            },
        ]);
    });

    it("is harmless when something else still reaches the old tip", () => {
        const g = { type: "moveBranch", branch: "feature", to: "a" } as const;
        const harmless = { danger: false, tone: "cyan", hintKey: "graph.action.branch-force.hint" };
        expect(gesture(g, ctxOf(base(onBranch("main", "c"), { tags: { v1: "e" } })))).toMatchObject([harmless]);
        expect(gesture(g, ctxOf(base(onBranch("main", "c"), { remoteBranches: { "origin/f": "e" } })))).toMatchObject([
            harmless,
        ]);
        expect(gesture(g, ctxOf(base(detachedAt("e"))))).toMatchObject([harmless]);
        const twoBranches = snap(BASE, {
            branches: { main: "c", feature: "e", copy: "e" },
            head: onBranch("main", "c"),
        });
        expect(gesture(g, ctxOf(twoBranches))).toMatchObject([harmless]);
    });

    it("is harmless when the branch moves forward, since its old tip stays in its history", () => {
        const s = snap(BASE, { branches: { main: "c", feature: "d" }, head: onBranch("main", "c") });
        // e is only in the snapshot through a tag here; moving feature onto it loses nothing.
        const tagged = { ...s, tags: { t: "e" } };
        expect(gesture({ type: "moveBranch", branch: "feature", to: "e" }, ctxOf(tagged))).toMatchObject([
            { command: `git branch -f feature ${sha("e")}`, danger: false },
        ]);
    });

    it("quotes a branch name the terminal would split", () => {
        const s = snap(BASE, { branches: { main: "c", "a;b": "e" }, head: onBranch("main", "c") });
        expect(commands(gesture({ type: "moveBranch", branch: "a;b", to: "d" }, ctxOf(s)))).toEqual([
            `git branch -f 'a;b' ${sha("d")}`,
        ]);
    });
});

describe("branchOntoBranch", () => {
    it("means nothing for the same branch or an unknown one", () => {
        expect(gesture({ type: "branchOntoBranch", source: "main", target: "main" }, ctxOf(base()))).toEqual([]);
        expect(gesture({ type: "branchOntoBranch", source: "nope", target: "main" }, ctxOf(base()))).toEqual([]);
        expect(gesture({ type: "branchOntoBranch", source: "feature", target: "nope" }, ctxOf(base()))).toEqual([]);
    });

    it("merges a branch dropped onto the checked-out one, then offers the rebase", () => {
        const actions = gesture({ type: "branchOntoBranch", source: "feature", target: "main" }, ctxOf(base()));
        expect(actions).toEqual([
            {
                id: "merge",
                command: "git merge feature",
                labelKey: "graph.action.merge.label",
                hintKey: "graph.action.merge.hint",
                params: { source: "feature", current: "main" },
                tone: "cyan",
                danger: false,
            },
            {
                id: "rebase",
                command: "git rebase feature",
                labelKey: "graph.action.rebase.label",
                hintKey: "graph.action.rebase.hint",
                params: { current: "main", target: "feature" },
                tone: "cyan",
                danger: false,
            },
        ]);
    });

    it("rebases the checked-out branch dragged onto another, then offers the merge", () => {
        const actions = gesture({ type: "branchOntoBranch", source: "main", target: "feature" }, ctxOf(base()));
        expect(actions.map(a => [a.id, a.command, a.params])).toEqual([
            ["rebase", "git rebase feature", { current: "main", target: "feature" }],
            ["merge", "git merge feature", { source: "feature", current: "main" }],
        ]);
    });

    it("rebases in one step when neither branch is checked out, or switches to the target to merge", () => {
        const actions = gesture(
            { type: "branchOntoBranch", source: "feature", target: "main" },
            ctxOf(base(detachedAt("a"))),
        );
        expect(actions.map(a => [a.id, a.command, a.hintKey, a.params, a.danger])).toEqual([
            [
                "rebase-onto",
                "git rebase main feature",
                "graph.action.rebase-onto.hint",
                { branch: "feature", target: "main" },
                false,
            ],
            [
                "switch",
                "git switch main",
                "graph.action.switch.hintMerge",
                { branch: "main", source: "feature" },
                false,
            ],
        ]);
        // A level that deals checkout (and not the two-branch rebase) gets its switch first.
        expect(
            gesture(
                { type: "branchOntoBranch", source: "feature", target: "main" },
                ctxOf(base(detachedAt("a")), "checkout"),
            ),
        ).toMatchObject([{ id: "checkout", hintKey: "graph.action.checkout.hintMerge" }, { id: "rebase-onto" }]);
    });

    it("warns when neither is checked out and the detached HEAD has commits of its own", () => {
        const actions = gesture({ type: "branchOntoBranch", source: "feature", target: "main" }, ctxOf(orphan()));
        expect(actions.map(a => [a.id, a.danger, a.hintKey])).toEqual([
            ["rebase-onto", true, "graph.action.rebase-onto.hintLost"],
            ["switch", true, "graph.action.switch.hintLost"],
        ]);
    });

    it("says beforehand when there is nothing to merge or replay", () => {
        // old sits on b, which main already contains: merging it changes nothing, and main already
        // sits on top of it.
        const s = snap(BASE, { branches: { main: "c", old: "b" }, head: onBranch("main", "c") });
        expect(
            gesture({ type: "branchOntoBranch", source: "old", target: "main" }, ctxOf(s)).map(a => a.hintKey),
        ).toEqual(["graph.action.merge.hintUpToDate", "graph.action.rebase.hintUpToDate"]);
        // Rebasing main onto old: old is already in main's history.
        expect(
            gesture({ type: "branchOntoBranch", source: "main", target: "old" }, ctxOf(s)).map(a => a.hintKey),
        ).toEqual(["graph.action.rebase.hintUpToDate", "graph.action.merge.hintUpToDate"]);
        const neither = { ...s, head: detachedAt("a") } as RepoSnapshot;
        expect(
            gesture({ type: "branchOntoBranch", source: "main", target: "old" }, ctxOf(neither)).map(a => a.hintKey),
        ).toEqual(["graph.action.rebase-onto.hintUpToDate", "graph.action.switch.hintMerge"]);
    });

    it("says when a merge or rebase only moves the branch forward", () => {
        const g = { type: "branchOntoBranch", source: "next", target: "main" } as const;
        expect(gesture(g, ctxOf(ahead())).map(a => a.hintKey)).toEqual([
            "graph.action.merge.hintFastForward",
            "graph.action.rebase.hintFastForward",
        ]);
        // git rebase next main: main has nothing of its own, so it moves up to next.
        const back = { type: "branchOntoBranch", source: "main", target: "next" } as const;
        expect(gesture(back, ctxOf(ahead(detachedAt("a"))))).toMatchObject([
            { command: "git rebase next main", hintKey: "graph.action.rebase-onto.hintFastForward" },
            { command: "git switch next", hintKey: "graph.action.switch.hintMerge" },
        ]);
        // git rebase main next: next already sits on main.
        expect(gesture(g, ctxOf(ahead(detachedAt("a")))).map(a => a.hintKey)).toEqual([
            "graph.action.rebase-onto.hintUpToDate",
            "graph.action.switch.hintMerge",
        ]);
    });

    it("counts commits whose patch the target already has as nothing to replay", () => {
        // feature's d and e were cherry-picked onto main as d2 and e2.
        const s = snap([...BASE, ["d2", ["c"], { patchId: "patch-d" }], ["e2", ["d2"], { patchId: "patch-e" }]], {
            branches: { main: "e2", feature: "e" },
            head: onBranch("feature", "e"),
        });
        expect(
            gesture({ type: "branchOntoBranch", source: "feature", target: "main" }, ctxOf(s)).map(a => a.hintKey),
        ).toEqual(["graph.action.rebase.hintFastForward", "graph.action.merge.hint"]);
    });

    it("puts the command the level deals first", () => {
        const g = { type: "branchOntoBranch", source: "feature", target: "main" } as const;
        expect(ids(gesture(g, ctxOf(base(), "rebase")))).toEqual(["rebase", "merge"]);
        expect(ids(gesture(g, ctxOf(base(), "merge", "rebase")))).toEqual(["merge", "rebase"]);
        expect(ids(gesture(g, ctxOf(base(detachedAt("a")), "switch", "merge")))).toEqual(["switch", "rebase-onto"]);
    });

    it("also offers the two-branch rebase onto the checked-out branch where the level deals it", () => {
        const actions = gesture(
            { type: "branchOntoBranch", source: "feature", target: "main" },
            ctxOf(base(), "rebase-onto"),
        );
        expect(actions.map(a => [a.id, a.command, a.params])).toEqual([
            ["rebase-onto", "git rebase main feature", { branch: "feature", target: "main" }],
            ["merge", "git merge feature", { source: "feature", current: "main" }],
            ["rebase", "git rebase feature", { current: "main", target: "feature" }],
        ]);
        expect(
            ids(gesture({ type: "branchOntoBranch", source: "main", target: "feature" }, ctxOf(base(), "rebase-onto"))),
        ).toEqual(["rebase", "merge"]);
    });

    it("never offers to merge unrelated histories, which Git refuses", () => {
        const s = snap([...BASE, ["r", []], ["s", ["r"]]], {
            branches: { main: "c", pages: "s" },
            head: onBranch("main", "c"),
        });
        expect(ids(gesture({ type: "branchOntoBranch", source: "pages", target: "main" }, ctxOf(s)))).toEqual([
            "rebase",
        ]);
        expect(ids(gesture({ type: "branchOntoBranch", source: "main", target: "pages" }, ctxOf(s)))).toEqual([
            "rebase",
        ]);
        const neither = { ...s, head: detachedAt("a") } as RepoSnapshot;
        expect(ids(gesture({ type: "branchOntoBranch", source: "pages", target: "main" }, ctxOf(neither)))).toEqual([
            "rebase-onto",
        ]);
    });
});

describe("commitOntoHead", () => {
    it("cherry-picks a commit HEAD does not have", () => {
        expect(gesture({ type: "commitOntoHead", commit: "e" }, ctxOf(base()))).toEqual([
            {
                id: "cherry-pick",
                command: `git cherry-pick ${sha("e")}`,
                labelKey: "graph.action.cherry-pick.label",
                hintKey: "graph.action.cherry-pick.hint",
                params: { commit: "C5", sha: sha("e"), current: "main" },
                tone: "cyan",
                danger: false,
            },
        ]);
        expect(gesture({ type: "commitOntoHead", commit: "c" }, ctxOf(base(detachedAt("e"))))).toMatchObject([
            { params: { current: "HEAD" } },
        ]);
    });

    it("means nothing for HEAD's own history or an unborn HEAD", () => {
        expect(gesture({ type: "commitOntoHead", commit: "b" }, ctxOf(base()))).toEqual([]);
        expect(gesture({ type: "commitOntoHead", commit: "c" }, ctxOf(base()))).toEqual([]);
        expect(gesture({ type: "commitOntoHead", commit: "e" }, ctxOf(base(onBranch("orphan", null))))).toEqual([]);
        expect(gesture({ type: "commitOntoHead", commit: "nope" }, ctxOf(base()))).toEqual([]);
    });

    it("means nothing when the cherry-pick would come out empty, or needs -m for a merge", () => {
        const s = snap(
            [...BASE, ["c2", ["c"], { patchId: "patch-e" }], ["empty", ["e"], { patchId: "" }], ["m", ["e", "a"]]],
            { branches: { main: "c2", feature: "m", other: "empty" }, head: onBranch("main", "c2") },
        );
        // e's change is already on main (as c2).
        expect(gesture({ type: "commitOntoHead", commit: "e" }, ctxOf(s))).toEqual([]);
        expect(gesture({ type: "commitOntoHead", commit: "empty" }, ctxOf(s))).toEqual([]);
        expect(gesture({ type: "commitOntoHead", commit: "m" }, ctxOf(s))).toEqual([]);
        expect(ids(gesture({ type: "commitOntoHead", commit: "d" }, ctxOf(s)))).toEqual(["cherry-pick"]);
    });
});

/**
 *   a ─ b ─ m          main (m merges side)
 *    ╲     ╱
 *      c               side;  base on a
 */
const SIDE_MERGE: CommitSpec[] = [
    ["a", []],
    ["b", ["a"]],
    ["c", ["a"]],
    ["m", ["b", "c"]],
];

describe("rebasing a branch with a merge on top", () => {
    // Git only answers "Current branch is up to date" when the branch sits on the upstream with
    // linear history (is_linear_history in builtin/rebase.c). With a merge on top it replays the
    // commits and drops the merge, even though the upstream is in the branch's history. (Checked
    // against Git 2.43. The engine still answers "up to date" when the oldest replayed commit
    // already sits on the upstream, as onto `base` here, which is why this is a hand-built test.)
    const s = snap(SIDE_MERGE, { branches: { main: "m", side: "c", base: "a" }, head: onBranch("main", "m") });

    it("replays instead of promising that nothing happens", () => {
        for (const target of ["side", "base"]) {
            expect(gesture({ type: "branchOntoBranch", source: "main", target }, ctxOf(s))[0]).toMatchObject({
                command: `git rebase ${target}`,
                hintKey: "graph.action.rebase.hint",
            });
            expect(
                gesture(
                    { type: "branchOntoBranch", source: "main", target },
                    ctxOf({ ...s, head: detachedAt("b") }),
                )[0],
            ).toMatchObject({ command: `git rebase ${target} main`, hintKey: "graph.action.rebase-onto.hint" });
        }
        expect(branchMenu("side", ctxOf(s)).find(a => a.id === "rebase")).toMatchObject({
            hintKey: "graph.action.rebase.hint",
        });
    });

    it("still says up to date for linear history on top, and merging stays up to date", () => {
        const linear = { ...s, branches: { main: "b", base: "a", side: "c" }, head: onBranch("main", "b") };
        expect(gesture({ type: "branchOntoBranch", source: "main", target: "base" }, ctxOf(linear))[0]).toMatchObject({
            hintKey: "graph.action.rebase.hintUpToDate",
        });
        expect(gesture({ type: "branchOntoBranch", source: "side", target: "main" }, ctxOf(s))[0]).toMatchObject({
            command: "git merge side",
            hintKey: "graph.action.merge.hintUpToDate",
        });
    });

    it("moves to the upstream when the only commit of its own is a merge, which a rebase drops", () => {
        // main is a merge of b and a, both already in up's history.
        const t = snap(
            [
                ["a", []],
                ["b", ["a"]],
                ["u", ["b"]],
                ["m", ["b", "a"]],
            ],
            { branches: { main: "m", up: "u" }, head: onBranch("main", "m") },
        );
        expect(gesture({ type: "branchOntoBranch", source: "main", target: "up" }, ctxOf(t))[0]).toMatchObject({
            command: "git rebase up",
            hintKey: "graph.action.rebase.hintFastForward",
        });
    });
});

/**
 *   a ─ b ─ c ─ o       main (o merges b, x and y: three parents)
 *    ╲ ╲   ╱ ╱
 *     ╲  x  ╱           left
 *       y               right
 */
const OCTOPUS: CommitSpec[] = [
    ["a", []],
    ["b", ["a"]],
    ["x", ["a"]],
    ["y", ["a"]],
    ["o", ["b", "x", "y"]],
];

describe("an octopus merge with three parents", () => {
    const s = snap(OCTOPUS, { branches: { main: "o", left: "x", right: "y" }, head: onBranch("main", "o") });

    it("counts every parent as history, the third one too", () => {
        expect(isAncestorIn(s, "y", "o")).toBe(true);
        expect(isAncestorIn(s, "a", "o")).toBe(true);
        expect(isAncestorIn(s, "o", "y")).toBe(false);
        expect(gesture({ type: "commitOntoHead", commit: "y" }, ctxOf(s))).toEqual([]);
        expect(gesture({ type: "branchOntoBranch", source: "right", target: "main" }, ctxOf(s))[0]).toMatchObject({
            hintKey: "graph.action.merge.hintUpToDate",
        });
        // right is merged into HEAD through the third parent, so -d deletes it.
        expect(branchMenu("right", ctxOf(s)).at(-1)).toMatchObject({ command: "git branch -d right", danger: false });
    });

    it("reverts a commit that came in through the third parent, but never the merge itself", () => {
        expect(ids(commitMenu("y", ctxOf(s)))).toContain("revert");
        expect(ids(commitMenu("o", ctxOf(s)))).not.toContain("revert");
        const onLeft = { ...s, head: onBranch("left", "x") };
        expect(ids(commitMenu("o", ctxOf(onLeft)))).not.toContain("cherry-pick");
        expect(gesture({ type: "commitOntoHead", commit: "o" }, ctxOf(onLeft))).toEqual([]);
    });

    it("resets back into the second or third parent's line, and fast-forwards a parent to the merge", () => {
        expect(ids(gesture({ type: "moveBranch", branch: "main", to: "y" }, ctxOf(s)))).toEqual([
            "reset-soft",
            "reset",
            "reset-hard",
        ]);
        const onRight = { ...s, head: onBranch("right", "y") };
        expect(commands(gesture({ type: "moveBranch", branch: "right", to: "o" }, ctxOf(onRight)))).toEqual([
            `git merge --ff-only ${sha("o")}`,
            `git reset --hard ${sha("o")}`,
        ]);
    });
});

describe("names and ids the snapshot does not have", () => {
    it("means nothing, also for names that Object.prototype has", () => {
        for (const name of ["nope", "constructor", "toString", "__proto__", "hasOwnProperty"]) {
            const ctx = ctxOf(base());
            expect(gesture({ type: "moveHead", to: { kind: "branch", name } }, ctx), name).toEqual([]);
            expect(gesture({ type: "moveHead", to: { kind: "commit", id: name } }, ctx), name).toEqual([]);
            expect(gesture({ type: "moveBranch", branch: name, to: "a" }, ctx), name).toEqual([]);
            expect(gesture({ type: "moveBranch", branch: "feature", to: name }, ctx), name).toEqual([]);
            expect(gesture({ type: "branchOntoBranch", source: name, target: "main" }, ctx), name).toEqual([]);
            expect(gesture({ type: "branchOntoBranch", source: "feature", target: name }, ctx), name).toEqual([]);
            expect(gesture({ type: "commitOntoHead", commit: name }, ctx), name).toEqual([]);
            expect(commitMenu(name, ctx), name).toEqual([]);
            expect(branchMenu(name, ctx), name).toEqual([]);
        }
    });

    it("offers nothing before git init", () => {
        const ctx = ctxOf(EMPTY_SNAPSHOT);
        expect(headMenu(ctx)).toEqual([]);
        expect(branchMenu("main", ctx)).toEqual([]);
        expect(gesture({ type: "moveHead", to: { kind: "branch", name: "main" } }, ctx)).toEqual([]);
    });
});

// ── Menus ────────────────────────────────────────────────────────────────────────────────────

describe("commitActions", () => {
    it("offers everything for a commit on another line", () => {
        const actions = commitMenu("e", ctxOf(base()));
        expect(actions.map(a => [a.id, a.command])).toEqual([
            ["switch", "git switch feature"],
            ["detach", `git switch --detach ${sha("e")}`],
            ["branch-create", `git branch {name} ${sha("e")}`],
            ["cherry-pick", `git cherry-pick ${sha("e")}`],
            ["reset-soft", `git reset --soft ${sha("e")}`],
            ["reset", `git reset ${sha("e")}`],
            ["reset-hard", `git reset --hard ${sha("e")}`],
            ["tag", `git tag {name} ${sha("e")}`],
            ["show", `git show ${sha("e")}`],
        ]);
        expect(actions.find(a => a.id === "branch-create")).toMatchObject({ needs: "branchName" });
        expect(actions.find(a => a.id === "tag")).toMatchObject({ needs: "tagName" });
        expect(actions.filter(a => a.danger).map(a => a.id)).toEqual(["reset-hard"]);
        expect(actions.filter(a => !a.needs).every(a => !a.command.includes("{name}"))).toBe(true);
    });

    it("offers building on and undoing HEAD's own commit", () => {
        const actions = commitMenu("c", ctxOf(base()));
        expect(actions.map(a => [a.id, a.command])).toEqual([
            ["detach", `git switch --detach ${sha("c")}`],
            ["switch-create", "git switch -c {name}"],
            ["revert", "git revert HEAD"],
            ["tag", "git tag {name}"],
            ["show", `git show ${sha("c")}`],
        ]);
        expect(actions.find(a => a.id === "revert")!.params).toEqual({ commit: "C3", sha: sha("c"), current: "main" });
    });

    it("offers reverting and resetting to an older commit", () => {
        expect(ids(commitMenu("b", ctxOf(base())))).toEqual([
            "detach",
            "branch-create",
            "revert",
            "reset-soft",
            "reset",
            "reset-hard",
            "tag",
            "show",
        ]);
    });

    it("moves the checked-out branch forward to a commit ahead with a fast-forward, as dragging does", () => {
        expect(ids(commitMenu("g", ctxOf(ahead())))).toEqual([
            "switch",
            "detach",
            "branch-create",
            "cherry-pick",
            "merge-ff",
            "reset-hard",
            "tag",
            "show",
        ]);
    });

    it("offers an interactive rebase only in a level that deals it", () => {
        const actions = commitMenu("b", ctxOf(base(), "rebase-interactive"));
        expect(actions[0]).toMatchObject({ id: "rebase-interactive", command: `git rebase -i ${sha("b")}` });
        expect(ids(commitMenu("c", ctxOf(base(), "rebase-interactive")))).not.toContain("rebase-interactive");
        expect(ids(commitMenu("e", ctxOf(base(), "rebase-interactive")))).not.toContain("rebase-interactive");
    });

    it("never resets or detaches from a detached HEAD's own commit", () => {
        const actions = commitMenu("b", ctxOf(base(detachedAt("b"))));
        expect(ids(actions)).toEqual(["switch-create", "revert", "tag", "show"]);
        expect(ids(commitMenu("a", ctxOf(base(detachedAt("b")))))).toEqual([
            "detach",
            "branch-create",
            "revert",
            "tag",
            "show",
        ]);
    });

    it("leaves out reverting and cherry-picking a merge commit", () => {
        const s = snap([...BASE, ["m", ["c", "e"]]], {
            branches: { main: "m", feature: "e" },
            head: onBranch("main", "m"),
        });
        expect(ids(commitMenu("m", ctxOf(s)))).toEqual(["detach", "switch-create", "tag", "show"]);
        const other = { ...s, branches: { main: "c", merged: "m" }, head: onBranch("main", "c") } as RepoSnapshot;
        expect(ids(commitMenu("m", ctxOf(other)))).not.toContain("cherry-pick");
    });

    it("spells new branches the way the level deals them", () => {
        expect(commitMenu("c", ctxOf(base(), "checkout-create")).find(a => a.needs === "branchName")).toMatchObject({
            id: "checkout-create",
            command: "git checkout -b {name}",
        });
        expect(commitMenu("c", ctxOf(base(), "branch-create")).find(a => a.needs === "branchName")).toMatchObject({
            id: "branch-create",
            command: "git branch {name}",
            hintKey: "graph.action.branch-create.hint",
        });
        expect(
            commitMenu("c", ctxOf(base(), "branch-create", "switch-create")).find(a => a.needs === "branchName"),
        ).toMatchObject({ id: "switch-create" });
    });

    it("puts the commands the level deals first", () => {
        expect(ids(commitMenu("e", ctxOf(base(), "cherry-pick", "show")))).toEqual([
            "cherry-pick",
            "show",
            "switch",
            "detach",
            "branch-create",
            "reset-soft",
            "reset",
            "reset-hard",
            "tag",
        ]);
        expect(commitMenu("e", ctxOf(base(), "checkout")).slice(0, 2)).toMatchObject([
            { id: "checkout", command: "git checkout feature" },
            { id: "checkout-detach", command: `git checkout ${sha("e")}` },
        ]);
    });

    it("is empty for an unknown commit", () => {
        expect(commitMenu("nope", ctxOf(base()))).toEqual([]);
    });
});

describe("branchActions", () => {
    it("offers switching, merging, rebasing and deleting another branch", () => {
        const actions = branchMenu("feature", ctxOf(base()));
        expect(actions.map(a => [a.id, a.command, a.danger])).toEqual([
            ["switch", "git switch feature", false],
            ["merge", "git merge feature", false],
            ["rebase", "git rebase feature", false],
            ["branch-force-delete", "git branch -D feature", true],
        ]);
        expect(actions[3]).toMatchObject({
            hintKey: "graph.action.branch-force-delete.hintLost",
            params: { branch: "feature", current: "main" },
            tone: "coral",
        });
    });

    it("offers rebasing the branch onto the current one where the level deals the two-branch rebase", () => {
        expect(ids(branchMenu("feature", ctxOf(base(), "rebase-onto")))).toEqual([
            "rebase-onto",
            "switch",
            "merge",
            "rebase",
            "branch-force-delete",
        ]);
        expect(branchMenu("feature", ctxOf(base(), "rebase-onto"))[0]!.command).toBe("git rebase main feature");
        expect(ids(branchMenu("feature", ctxOf(base(detachedAt("a")), "rebase-onto")))).not.toContain("rebase-onto");
    });

    it("deletes a merged branch with -d", () => {
        const s = snap(BASE, { branches: { main: "c", old: "b" }, head: onBranch("main", "c") });
        expect(branchMenu("old", ctxOf(s)).map(a => [a.id, a.command, a.danger])).toEqual([
            ["switch", "git switch old", false],
            ["merge", "git merge old", false],
            ["rebase", "git rebase old", false],
            ["branch-delete", "git branch -d old", false],
        ]);
    });

    it("needs -D for a branch HEAD does not contain, but it is harmless when other refs keep its commits", () => {
        const s = base(onBranch("main", "c"), { tags: { v1: "e" } });
        expect(branchMenu("feature", ctxOf(s)).at(-1)).toMatchObject({
            id: "branch-force-delete",
            command: "git branch -D feature",
            danger: false,
            tone: "coral",
            hintKey: "graph.action.branch-force-delete.hint",
        });
    });

    it("checks -d against the branch's configured upstream, else HEAD, as Git does", () => {
        // A same-named remote branch that is behind is not an upstream unless configured as one.
        const behind = snap(BASE, {
            branches: { main: "c", old: "b" },
            remoteBranches: { "origin/old": "a" },
            head: onBranch("main", "c"),
        });
        expect(branchMenu("old", ctxOf(behind)).at(-1)).toMatchObject({
            command: "git branch -d old",
            hintKey: "graph.action.branch-delete.hint",
        });
        // Tracking origin/old, -d checks that instead, and it lacks b: HEAD still keeps it.
        expect(branchMenu("old", ctxOf({ ...behind, upstreams: { old: "origin/old" } })).at(-1)).toMatchObject({
            command: "git branch -D old",
            danger: false,
            hintKey: "graph.action.branch-force-delete.hint",
        });
        // An upstream that is gone counts as none.
        expect(branchMenu("old", ctxOf({ ...behind, upstreams: { old: "origin/gone" } })).at(-1)).toMatchObject({
            command: "git branch -d old",
        });
    });

    it("deletes with -d when only the upstream has the branch's commits, and says so", () => {
        const pushed = base(onBranch("main", "c"), { remoteBranches: { "origin/feature": "e" } });
        expect(branchMenu("feature", ctxOf(pushed)).at(-1)).toMatchObject({ command: "git branch -D feature" });
        const tracking = { ...pushed, upstreams: { feature: "origin/feature" } };
        expect(branchMenu("feature", ctxOf(tracking)).at(-1)).toMatchObject({
            command: "git branch -d feature",
            danger: false,
            hintKey: "graph.action.branch-delete.hintUpstream",
            params: { branch: "feature", current: "main", upstream: "origin/feature" },
        });
        // A local upstream (`git branch -u main old`) is a branch, and HEAD need not have it.
        const local = snap(BASE, { branches: { main: "c", old: "b" }, head: detachedAt("a") });
        expect(branchMenu("old", ctxOf({ ...local, upstreams: { old: "main" } })).at(-1)).toMatchObject({
            command: "git branch -d old",
            params: { upstream: "main" },
        });
    });

    it("offers no merge or rebase from a detached HEAD", () => {
        expect(ids(branchMenu("feature", ctxOf(base(detachedAt("e")))))).toEqual(["switch", "branch-delete"]);
        expect(branchMenu("feature", ctxOf(base(detachedAt("e"))))[1]!.params).toEqual({
            branch: "feature",
            current: "HEAD",
        });
    });

    it("offers a new branch and a rename for the checked-out branch", () => {
        const actions = branchMenu("main", ctxOf(base()));
        expect(actions).toEqual([
            {
                id: "switch-create",
                command: "git switch -c {name}",
                labelKey: "graph.action.switch-create.label",
                hintKey: "graph.action.switch-create.hint",
                params: { commit: "C3", sha: sha("c") },
                tone: "cyan",
                danger: false,
                needs: "branchName",
            },
            {
                id: "branch-rename",
                command: "git branch -m {name}",
                labelKey: "graph.action.branch-rename.label",
                hintKey: "graph.action.branch-rename.hint",
                params: { branch: "main" },
                tone: "cyan",
                danger: false,
                needs: "branchName",
            },
        ]);
        expect(commands(branchMenu("main", ctxOf(base(), "checkout-create")))).toEqual([
            "git checkout -b {name}",
            "git branch -m {name}",
        ]);
    });

    it("is empty for an unknown branch", () => {
        expect(branchMenu("nope", ctxOf(base()))).toEqual([]);
    });
});

describe("headActions", () => {
    it("switches to every other branch, with unique ids", () => {
        const s = snap(BASE, { branches: { main: "c", feature: "e", fix: "d" }, head: onBranch("main", "c") });
        const actions = headMenu(ctxOf(s));
        expect(actions.map(a => [a.id, a.command])).toEqual([
            ["switch", "git switch feature"],
            ["switch-2", "git switch fix"],
        ]);
    });

    it("lists at most six branches", () => {
        const branches = Object.fromEntries(["main", "b1", "b2", "b3", "b4", "b5", "b6", "b7"].map(n => [n, "c"]));
        const actions = headMenu(ctxOf(snap(BASE, { branches, head: onBranch("main", "c") })));
        expect(commands(actions)).toEqual(["b1", "b2", "b3", "b4", "b5", "b6"].map(n => `git switch ${n}`));
    });

    it("offers every branch from a detached HEAD, dangerous when it strands commits", () => {
        expect(headMenu(ctxOf(orphan())).map(a => [a.command, a.danger])).toEqual([
            ["git switch feature", true],
            ["git switch main", true],
        ]);
        expect(commands(headMenu(ctxOf(orphan(), "checkout")))).toEqual(["git checkout feature", "git checkout main"]);
    });

    it("is empty before git init", () => {
        expect(
            headMenu(ctxOf({ ...base(), initialized: false, commits: {}, branches: {}, head: onBranch("main", null) })),
        ).toEqual([]);
    });
});

describe("in the middle of a merge, rebase, cherry-pick or revert", () => {
    /** Kinds Git refuses until the operation is finished or aborted. */
    const REFUSED = [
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
    ];
    const conflicted = { staged: [], modified: [], untracked: [], conflicted: ["f.txt"] };
    const stopped = (operation: RepoSnapshot["operation"], work = conflicted): RepoSnapshot => ({
        ...base(),
        operation,
        work,
    });

    it.each(["merge", "rebase", "cherry-pick", "revert"] as const)(
        "offers nothing Git refuses while a %s is stopped",
        operation => {
            // Resolved or not: the operation itself is what Git refuses to leave.
            for (const snapshot of [stopped(operation), stopped(operation, { ...conflicted, conflicted: [] })]) {
                const ctx = ctxOf(snapshot, "switch-create", "checkout", "rebase-interactive", "rebase-onto");
                const all = [
                    ...headMenu(ctx),
                    ...branchMenu("main", ctx),
                    ...branchMenu("feature", ctx),
                    ...["a", "b", "c", "d", "e"].flatMap(id => commitMenu(id, ctx)),
                    ...["a", "b", "d", "e"].flatMap(id => [
                        ...gesture({ type: "moveHead", to: { kind: "commit", id } }, ctx),
                        ...gesture({ type: "moveBranch", branch: "main", to: id }, ctx),
                        ...gesture({ type: "commitOntoHead", commit: id }, ctx),
                    ]),
                    ...gesture({ type: "moveHead", to: { kind: "branch", name: "feature" } }, ctx),
                    ...gesture({ type: "branchOntoBranch", source: "feature", target: "main" }, ctx),
                    ...gesture({ type: "branchOntoBranch", source: "main", target: "feature" }, ctx),
                ];
                expect(all.map(kindOf).filter(kind => REFUSED.includes(kind))).toEqual([]);
                expect(new Set(all.map(kindOf))).toEqual(
                    new Set([
                        "branch-create",
                        "branch-rename",
                        "branch-force-delete",
                        "reset",
                        "reset-hard",
                        "tag",
                        "show",
                    ]),
                );
            }
        },
    );

    it("keeps naming, showing and hard or mixed resets, and creates a branch without switching", () => {
        const ctx = ctxOf(stopped("merge"));
        expect(headMenu(ctx)).toEqual([]);
        expect(gesture({ type: "moveHead", to: { kind: "branch", name: "feature" } }, ctx)).toEqual([]);
        expect(branchMenu("main", ctx).map(a => [a.id, a.command])).toEqual([
            ["branch-create", "git branch {name}"],
            ["branch-rename", "git branch -m {name}"],
        ]);
        expect(commands(commitMenu("a", ctx))).toEqual([
            `git branch {name} ${sha("a")}`,
            `git reset ${sha("a")}`,
            `git reset --hard ${sha("a")}`,
            `git tag {name} ${sha("a")}`,
            `git show ${sha("a")}`,
        ]);
        expect(commands(commitMenu("c", ctx))).toEqual(["git branch {name}", "git tag {name}", `git show ${sha("c")}`]);
    });

    it("treats unmerged paths without an operation (a conflicted stash pop) the same way", () => {
        const ctx = ctxOf(stopped(null));
        expect(headMenu(ctx)).toEqual([]);
        expect(gesture({ type: "branchOntoBranch", source: "feature", target: "main" }, ctx)).toEqual([]);
        expect(ids(commitMenu("e", ctx))).toEqual(["branch-create", "reset", "reset-hard", "tag", "show"]);
    });

    it("still offers everything during a bisect, which expects HEAD to move", () => {
        const ctx = ctxOf(stopped("bisect", { ...conflicted, conflicted: [] }));
        expect(commands(headMenu(ctx))).toEqual(["git switch feature"]);
    });
});

// ── Names ────────────────────────────────────────────────────────────────────────────────────

describe("fillName", () => {
    const create = branchActions("main", ctxOf(base()))[0]!;

    it("fills in a plain name as it is", () => {
        expect(fillName(create, "topic")).toBe("git switch -c topic");
        expect(fillName(create, "feature/login-2")).toBe("git switch -c feature/login-2");
        expect(fillName(create, "grüße")).toBe("git switch -c grüße");
        const tag = commitActions("e", ctxOf(base())).find(a => a.id === "tag")!;
        expect(fillName(tag, "v1.0")).toBe(`git tag v1.0 ${sha("e")}`);
    });

    it("quotes a name the terminal would otherwise split, so it arrives as one word", () => {
        for (const name of ["a;b", "x&&y", "it's", `say"hi"`, `both"'`, "a$&b", "a|b", "#tag", "", "{x}"]) {
            const command = fillName(create, name);
            expect(splitChainedCommands(command)).toEqual([command]);
            expect(splitCommandRespectingQuotes(command)).toEqual(["git", "switch", "-c", name]);
        }
        expect(fillName(create, "a;b")).toBe("git switch -c 'a;b'");
        expect(fillName(create, "it's")).toBe(`git switch -c "it's"`);
    });
});

describe("isValidRefName", () => {
    it("accepts exactly what Git accepts for a branch or tag name", () => {
        const names = [
            "feature",
            "feature/login",
            "v1.0",
            "fix-123",
            "grüße",
            "",
            "two words",
            "-x",
            "a..b",
            "a~1",
            "a^",
            "a:b",
            "a?",
            "a*",
            "a[",
            "a\\b",
            "/a",
            "a/",
            "a//b",
            "a@{1}",
            ".hidden",
            "a.",
            "a/.b",
            "x.lock",
            "@",
            "HEAD",
        ];
        for (const name of names) {
            expect(isValidRefName(name), name).toBe(GitRepository.branchNameProblem(name) === null);
        }
        expect(names.filter(isValidRefName)).toEqual(["feature", "feature/login", "v1.0", "fix-123", "grüße"]);
    });
});

// ── The real engine ──────────────────────────────────────────────────────────────────────────

/** What the terminal treats as a failed command. */
const isError = (line: string): boolean => /^(fatal|error):|is not a git command|command not found/.test(line);

class Session {
    readonly fs = new FileSystem();
    readonly repo = new GitRepository(this.fs);
    readonly cp = new CommandProcessor(this.fs, this.repo, new ProgressManager());

    constructor() {
        this.run("git init");
    }

    /** Runs commands as setup and fails the test if one of them errors. */
    run(...commands: string[]): void {
        for (const command of commands) {
            const out = this.cp.processCommand(command);
            if (out.some(isError)) throw new Error(`${command}\n${out.join("\n")}`);
        }
    }

    /** A new file, staged and committed. */
    commit(file: string, message: string): void {
        this.fs.writeFile(`/${file}`, `${message}\n`);
        this.run(`git add ${file}`, `git commit -m "${message}"`);
    }

    snapshot(): RepoSnapshot {
        return takeSnapshot(this.repo);
    }
}

interface Scenario {
    name: string;
    build: () => Session;
    levelCards?: string[];
    /** Fewer distinct commands than usual exist in a tiny repository. */
    minRuns?: number;
}

/** C1 ─ C2 ─ C5 main (tag v1 on C1), C2 ─ C3 ─ C4 feature, HEAD on main. */
function diverged(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.commit("b.txt", "C2");
    s.run("git switch -c feature");
    s.commit("f1.txt", "C3");
    s.commit("f2.txt", "C4");
    s.run("git switch main");
    s.commit("c.txt", "C5");
    s.run("git tag v1 HEAD~2");
    return s;
}

/** main C1 ─ C2; feature C2 ─ C3 ─ C4 (ahead of main); fix C1 ─ C5; done on C1 (merged). HEAD on main. */
function threeLines(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.commit("b.txt", "C2");
    s.run("git switch -c feature");
    s.commit("f1.txt", "C3");
    s.commit("f2.txt", "C4");
    s.run("git switch -c fix main~1");
    s.commit("x.txt", "C5");
    s.run("git branch done main~1", "git switch main");
    return s;
}

/** main C1 ─ C2 ─ C3, feature C2 ─ C4, HEAD detached on C5, a commit on top of C2 that no ref holds. */
function orphanCommit(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.commit("b.txt", "C2");
    s.commit("c.txt", "C3");
    s.run("git switch -c feature main~1");
    s.commit("f.txt", "C4");
    s.run("git switch --detach main~1");
    s.commit("d.txt", "C5");
    return s;
}

/**
 * main C1 (pushed) ─ C2 ─ M4 merging feature C3 (pushed); hotfix C1 ─ C5, cherry-picked onto main
 * as C6. HEAD on main.
 */
function mergedAndPicked(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.run("git remote add origin https://github.com/octocat/Hello-World.git", "git push -u origin main");
    s.commit("b.txt", "C2");
    s.run("git switch -c feature");
    s.commit("f.txt", "C3");
    s.run("git push -u origin feature", "git switch main", "git merge feature");
    s.run("git switch -c hotfix main~2");
    s.commit("h.txt", "C5");
    s.run("git switch main", "git cherry-pick hotfix");
    return s;
}

/** main C1 ─ M5 merging one (C2) and two (C3) in one commit with three parents; three C1 ─ C4. */
function octopus(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.run("git branch one", "git branch two", "git branch three");
    for (const [branch, label] of [
        ["one", "C2"],
        ["two", "C3"],
        ["three", "C4"],
    ] as const) {
        s.run(`git switch ${branch}`);
        s.commit(`${branch}.txt`, label);
    }
    s.run("git switch main", "git merge one two");
    return s;
}

/** main C1 ─ C3 ─ M4 merging side (C1 ─ C2): rebasing main onto side replays C3 and drops M4. */
function sideMerge(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.run("git switch -c side");
    s.commit("s.txt", "C2");
    s.run("git switch main");
    s.commit("m.txt", "C3");
    s.run("git merge side");
    return s;
}

/**
 * Slashes in branch names: feature/login C1 ─ C2 (pushed with -u), fix/old on C1, fix/bug-1 on
 * main's C4 (checked out). C3 is kept only by the tag `keep`.
 */
function slashes(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.run("git remote add origin https://github.com/octocat/Hello-World.git", "git branch fix/old");
    s.run("git switch -c feature/login");
    s.commit("l.txt", "C2");
    s.run("git push -u origin feature/login", "git switch -c tmp main");
    s.commit("t.txt", "C3");
    s.run("git tag keep", "git switch main", "git branch -D tmp");
    s.commit("m.txt", "C4");
    s.run("git switch -c fix/bug-1");
    return s;
}

/** main was pushed at C2 and reset to C1, so only origin/main has C2; side C1 ─ C3. */
function remoteAhead(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.commit("b.txt", "C2");
    s.run("git remote add origin https://github.com/octocat/Hello-World.git", "git push -u origin main");
    s.run("git reset --hard HEAD~1", "git switch -c side");
    s.commit("s.txt", "C3");
    s.run("git switch main");
    return s;
}

/** Two histories without a common commit: main C1 ─ C2, and pages C3 (an orphan branch). */
function unrelated(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.commit("b.txt", "C2");
    s.run("git switch --orphan pages");
    s.commit("p.txt", "C3");
    s.run("git switch main");
    return s;
}

/** HEAD detached on C4, on top of C3 that only the tag v1 keeps; main on C2. */
function detachedOnTag(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.commit("b.txt", "C2");
    s.run("git switch --detach HEAD");
    s.commit("c.txt", "C3");
    s.run("git tag v1");
    s.commit("d.txt", "C4");
    return s;
}

/** Branch names the terminal would split or expand unless quoted. */
function oddNames(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.run(`git switch -c "it's"`);
    s.commit("b.txt", "C2");
    s.run("git switch -c 'a;b' main");
    s.commit("c.txt", "C3");
    s.run("git branch 'x&&y' main", `git branch '#1' "it's"`, "git branch 'ü/$HOME' main", "git switch main");
    s.commit("d.txt", "C4");
    return s;
}

const SCENARIOS: Scenario[] = [
    { name: "two lines, on main", build: diverged },
    {
        name: "two lines, on feature",
        build: () => {
            const s = diverged();
            s.run("git switch feature");
            return s;
        },
    },
    { name: "three lines, one behind, one merged", build: threeLines },
    { name: "a detached HEAD with a commit of its own", build: orphanCommit },
    { name: "merged, pushed and cherry-picked", build: mergedAndPicked },
    {
        name: "a level that teaches checkout",
        build: diverged,
        levelCards: ["checkout", "checkout-create", "rebase-interactive", "reset-hard", "rebase"],
    },
    {
        name: "a level that teaches the two-branch rebase",
        build: diverged,
        levelCards: ["rebase-onto"],
    },
    {
        name: "an unborn branch next to others",
        build: () => {
            const s = diverged();
            s.run("git switch --orphan fresh");
            return s;
        },
    },
    {
        name: "a detached HEAD in a level that teaches checkout",
        build: orphanCommit,
        levelCards: ["checkout", "switch-create"],
    },
    {
        name: "a level that teaches git branch",
        build: () => {
            const s = threeLines();
            s.run("git switch --detach fix");
            return s;
        },
        levelCards: ["branch-create", "checkout", "merge", "tag"],
    },
    { name: "an octopus merge with three parents", build: octopus },
    {
        name: "an octopus merge, from one of its parents",
        build: () => {
            const s = octopus();
            s.run("git switch one");
            return s;
        },
    },
    { name: "a merge on top of the branch it merged", build: sideMerge },
    { name: "slashes in branch names, a commit only a tag keeps", build: slashes },
    { name: "a commit only a remote-tracking branch has", build: remoteAhead },
    { name: "unrelated histories", build: unrelated },
    {
        name: "a lone root commit with two branches",
        build: () => {
            const s = new Session();
            s.commit("a.txt", "C1");
            s.run("git branch other");
            return s;
        },
        minRuns: 5,
    },
    { name: "a detached HEAD on top of a commit only a tag keeps", build: detachedOnTag },
    { name: "the same, in a level that teaches checkout", build: detachedOnTag, levelCards: ["checkout"] },
    { name: "branch names that need quoting", build: oddNames },
    {
        name: "branch names that need quoting, one checked out",
        build: () => {
            const s = oddNames();
            s.run(`git switch "it's"`);
            return s;
        },
    },
];

/** Where an action comes from, named by commit labels and branch names so it carries over to a rebuilt repository. */
interface Source {
    name: string;
    actions: (snapshot: RepoSnapshot, ctx: ActionContext) => GraphAction[];
}

const labelOf = (commit: CommitInfo): string => `C${commit.seq}`;

function idOf(snapshot: RepoSnapshot, label: string): string {
    const commit = Object.values(snapshot.commits).find(c => labelOf(c) === label);
    if (!commit) throw new Error(`no commit ${label}`);
    return commit.id;
}

/** Every gesture and menu on a snapshot. */
function allSources(snapshot: RepoSnapshot): Source[] {
    const labels = Object.values(snapshot.commits).map(labelOf);
    const branches = Object.keys(snapshot.branches);
    const sources: Source[] = [{ name: "HEAD menu", actions: (_, ctx) => headMenu(ctx) }];
    for (const label of labels) {
        sources.push(
            { name: `menu of ${label}`, actions: (s, ctx) => commitMenu(idOf(s, label), ctx) },
            {
                name: `HEAD onto ${label}`,
                actions: (s, ctx) => gesture({ type: "moveHead", to: { kind: "commit", id: idOf(s, label) } }, ctx),
            },
            {
                name: `${label} onto HEAD`,
                actions: (s, ctx) => gesture({ type: "commitOntoHead", commit: idOf(s, label) }, ctx),
            },
        );
        for (const branch of branches) {
            sources.push({
                name: `${branch} onto ${label}`,
                actions: (s, ctx) => gesture({ type: "moveBranch", branch, to: idOf(s, label) }, ctx),
            });
        }
    }
    for (const branch of branches) {
        sources.push(
            { name: `menu of ${branch}`, actions: (_, ctx) => branchMenu(branch, ctx) },
            {
                name: `HEAD onto ${branch}`,
                actions: (_, ctx) => gesture({ type: "moveHead", to: { kind: "branch", name: branch } }, ctx),
            },
        );
        for (const target of branches) {
            sources.push({
                name: `${branch} onto ${target}`,
                actions: (_, ctx) => gesture({ type: "branchOntoBranch", source: branch, target }, ctx),
            });
        }
    }
    return sources;
}

/** The names a player types when an action needs one. */
const TYPED: Record<NonNullable<GraphAction["needs"]>, string> = {
    branchName: "topic",
    tagName: "v9",
    fileName: "notes.txt",
};

/** Commits reachable before and not after: what the step made unreachable. */
const lostCommits = (before: RepoSnapshot, after: RepoSnapshot): string[] =>
    Object.keys(before.commits).filter(id => !(id in after.commits));

/** Kinds that never make a commit unreachable unless they say so (danger + hintLost). */
const KEEPS_COMMITS = new Set([
    "switch",
    "checkout",
    "detach",
    "checkout-detach",
    "switch-create",
    "checkout-create",
    "branch-create",
    "cherry-pick",
    "revert",
    "merge",
    "merge-ff",
    "branch-force",
    "branch-delete",
    "branch-force-delete",
    "branch-rename",
    "tag",
    "show",
]);

/** The commits only `tip` has compared with `upstream`, without merges: what a rebase replays. */
function ownCommits(snapshot: RepoSnapshot, tip: string, upstream: string): CommitInfo[] {
    return Object.values(snapshot.commits).filter(
        c => !c.isMerge && isAncestorIn(snapshot, c.id, tip) && !isAncestorIn(snapshot, c.id, upstream),
    );
}

/** Checks that the command did what the action's label and hint promise. */
function expectEffect(action: GraphAction, before: RepoSnapshot, after: RepoSnapshot, typed: string | null): void {
    const kind = kindOf(action);
    const p = action.params;
    const variant = action.hintKey.slice(`graph.action.${kind}.hint`.length);
    const target = p.commit ? idOf(before, p.commit) : null;
    const headBranch = after.head.kind === "branch" ? after.head.name : null;

    const lost = lostCommits(before, after);
    if (variant === "Lost") expect(lost.length, "a Lost action loses commits").toBeGreaterThan(0);
    else if (KEEPS_COMMITS.has(kind)) expect(lost, "keeps every commit").toEqual([]);
    expect(action.danger).toBe(variant === "Lost" || kind === "reset-hard");

    const expectRebased = (branch: string, upstream: string) => {
        const oldTip = before.branches[branch]!;
        const upstreamTip = before.branches[upstream]!;
        const newTip = after.branches[branch]!;
        expect(headBranch).toBe(branch);
        expect(isAncestorIn(after, upstreamTip, newTip)).toBe(true);
        if (variant === "UpToDate") expect(newTip).toBe(oldTip);
        else if (variant === "FastForward") expect(newTip).toBe(upstreamTip);
        else {
            // Every commit of its own came over as a copy with the same patch and a new id, except
            // those whose patch the upstream already had (Git skips them as previously applied).
            const applied = new Set(ownCommits(before, upstreamTip, oldTip).map(c => c.patchId));
            const copies = ownCommits(after, newTip, upstreamTip);
            const originals = ownCommits(before, oldTip, upstreamTip).filter(c => !applied.has(c.patchId));
            expect(originals.length).toBeGreaterThan(0);
            expect(copies.map(c => c.patchId).sort()).toEqual(originals.map(c => c.patchId).sort());
            expect(copies.some(c => originals.some(o => o.id === c.id))).toBe(false);
        }
    };

    switch (kind) {
        case "switch":
        case "checkout":
            expect(after.head).toEqual({ kind: "branch", name: p.branch, id: before.branches[p.branch!] });
            break;
        case "detach":
        case "checkout-detach":
            expect(after.head).toEqual({ kind: "detached", id: target });
            break;
        case "switch-create":
        case "checkout-create":
            expect(after.head).toEqual({ kind: "branch", name: typed, id: before.head.id });
            break;
        case "branch-create":
            expect(after.branches[typed!]).toBe(target);
            expect(after.head).toEqual(before.head);
            break;
        case "cherry-pick":
        case "revert": {
            const created = after.commits[after.head.id!]!;
            expect(created.parents).toEqual([before.head.id]);
            expect(after.head.kind).toBe(before.head.kind);
            if (headBranch) expect(after.branches[headBranch]).toBe(created.id);
            if (kind === "cherry-pick") expect(created.patchId).toBe(before.commits[target!]!.patchId);
            else expect(created.message).toBe(`Revert "${before.commits[target!]!.message}"`);
            break;
        }
        case "reset-soft":
        case "reset":
        case "reset-hard":
            expect(after.head).toEqual({ kind: "branch", name: p.branch, id: target });
            if (kind === "reset-soft") expect(after.work.staged.length).toBeGreaterThan(0);
            if (kind === "reset") {
                expect(after.work.staged).toEqual([]);
                expect(after.work.modified.length + after.work.untracked.length).toBeGreaterThan(0);
            }
            if (kind === "reset-hard") expect([...after.work.staged, ...after.work.modified]).toEqual([]);
            break;
        case "merge": {
            const ours = before.branches[p.current!]!;
            const theirs = before.branches[p.source!]!;
            const tip = after.branches[p.current!]!;
            expect(headBranch).toBe(p.current);
            expect(isAncestorIn(after, theirs, tip)).toBe(true);
            if (variant === "UpToDate") expect(tip).toBe(ours);
            else if (variant === "FastForward") expect(tip).toBe(theirs);
            else expect(after.commits[tip]!.parents).toEqual([ours, theirs]);
            break;
        }
        case "merge-ff":
            expect(after.head).toEqual({ kind: "branch", name: p.branch, id: target });
            break;
        case "rebase":
            expectRebased(p.current!, p.target!);
            break;
        case "rebase-onto":
            expectRebased(p.branch!, p.target!);
            break;
        case "rebase-interactive":
            expect(after.operation).toBe("rebase");
            break;
        case "branch-force":
            expect(after.branches[p.branch!]).toBe(target);
            expect(after.head).toEqual(before.head);
            break;
        case "branch-delete":
        case "branch-force-delete":
            expect(p.branch! in after.branches).toBe(false);
            expect(after.head).toEqual(before.head);
            break;
        case "branch-rename":
            expect(p.branch! in after.branches).toBe(false);
            expect(after.branches[typed!]).toBe(before.branches[p.branch!]);
            expect(after.head).toEqual({ kind: "branch", name: typed, id: before.head.id });
            break;
        case "tag":
            expect(after.tags[typed!]).toBe(target);
            break;
        case "show":
            expect(snapshotSignature(after)).toBe(snapshotSignature(before));
            break;
        default:
            throw new Error(`no effect check for ${action.id}`);
    }
}

/** Every kind and text a scenario ran, so the last test can check none was left untested. */
const ranKinds = new Set<string>();
const ranTexts = new Set<string>();

describe("every action runs on the real engine and does what it says", () => {
    for (const scenario of SCENARIOS) {
        it(
            scenario.name,
            () => {
                const ctxFor = (snapshot: RepoSnapshot): ActionContext => ({
                    snapshot,
                    levelCards: new Set(scenario.levelCards ?? []),
                });
                const first = scenario.build().snapshot();
                const seen = new Set<string>();
                let ran = 0;

                for (const source of allSources(first)) {
                    const listed = source.actions(first, ctxFor(first));
                    listed.forEach((action, index) => {
                        // Many gestures offer the same command; running each once is enough.
                        const key = `${action.command}|${action.hintKey}`;
                        if (seen.has(key)) return;
                        seen.add(key);

                        // A fresh copy: commit ids differ (they hash a timestamp), labels and names do not.
                        const session = scenario.build();
                        const before = session.snapshot();
                        const again = source.actions(before, ctxFor(before));
                        expect(ids(again), source.name).toEqual(ids(listed));
                        const twin = again[index]!;
                        expect(twin.hintKey).toBe(action.hintKey);

                        const typed = twin.needs ? TYPED[twin.needs] : null;
                        const command = typed ? fillName(twin, typed) : twin.command;
                        const out = session.cp.processCommand(command);
                        const where = `${scenario.name} / ${source.name} / ${command}\n${out.join("\n")}`;
                        expect(out.filter(isError), where).toEqual([]);

                        const after = session.snapshot();
                        try {
                            expectEffect(twin, before, after, typed);
                        } catch (error) {
                            throw new Error(`${where}\n${(error as Error).message}`);
                        }
                        ranKinds.add(kindOf(twin));
                        ranTexts.add(twin.labelKey).add(twin.hintKey);
                        ran++;
                    });
                }
                expect(ran).toBeGreaterThan(scenario.minRuns ?? 10);
            },
            60_000,
        );
    }

    it("covered every kind of action and every hint", () => {
        expect([...ranKinds].sort()).toEqual(
            [
                "branch-create",
                "branch-delete",
                "branch-force",
                "branch-force-delete",
                "branch-rename",
                "checkout",
                "checkout-create",
                "checkout-detach",
                "cherry-pick",
                "detach",
                "merge",
                "merge-ff",
                "rebase",
                "rebase-interactive",
                "rebase-onto",
                "reset",
                "reset-hard",
                "reset-soft",
                "revert",
                "show",
                "switch",
                "switch-create",
                "tag",
            ].sort(),
        );
        // Every special case too: each hint variant was run and checked at least once.
        expect(Object.keys(en).filter(key => !ranTexts.has(key))).toEqual([]);
    });

    it("offers nothing in a repository without commits", () => {
        const snapshot = new Session().snapshot();
        expect(snapshot.head).toEqual({ kind: "branch", name: "main", id: null });
        for (const source of allSources(snapshot)) {
            expect(source.actions(snapshot, { snapshot }), source.name).toEqual([]);
        }
        const ctx = { snapshot };
        expect(branchMenu("main", ctx)).toEqual([]);
        expect(gesture({ type: "moveHead", to: { kind: "branch", name: "main" } }, ctx)).toEqual([]);
        expect(gesture({ type: "branchOntoBranch", source: "main", target: "main" }, ctx)).toEqual([]);
    });
});

// ── The real engine, in the middle of an operation ──────────────────────────────────────────

/** main C1 ─ C2 ─ C4, feature C2 ─ C3, side C1 ─ C5, tag v1 on C2, HEAD on main. C3 and C4 both change f.txt. */
function forked(): Session {
    const s = new Session();
    s.commit("a.txt", "C1");
    s.commit("f.txt", "C2");
    s.run("git tag v1", "git switch -c feature");
    s.commit("f.txt", "C3");
    s.run("git switch main");
    s.commit("f.txt", "C4");
    s.run("git switch -c side main~2");
    s.commit("s.txt", "C5");
    s.run("git switch main");
    return s;
}

/** `forked()` (plus `extra`), then `command`, which stops on a conflict in f.txt. */
const stoppedBy = (command: string, extra?: (s: Session) => void) => (): Session => {
    const s = forked();
    extra?.(s);
    s.cp.processCommand(command);
    expect(s.snapshot().work.conflicted, command).toEqual(["f.txt"]);
    return s;
};

const STOPPED: Scenario[] = [
    { name: "a merge stopped on a conflict", build: stoppedBy("git merge feature") },
    {
        name: "a merge whose resolution matches HEAD, so nothing is staged",
        build: () => {
            const s = stoppedBy("git merge feature")();
            s.fs.writeFile("/f.txt", "C4\n");
            s.run("git add f.txt");
            return s;
        },
    },
    {
        name: "a merge without a conflict, stopped by --no-commit",
        build: () => {
            const s = forked();
            s.run("git merge --no-commit --no-ff side");
            expect(s.snapshot().operation).toBe("merge");
            return s;
        },
    },
    { name: "a rebase stopped on a conflict", build: stoppedBy("git rebase feature") },
    { name: "a cherry-pick stopped on a conflict", build: stoppedBy("git cherry-pick feature") },
    {
        name: "a revert stopped on a conflict",
        build: stoppedBy("git revert HEAD~1", s => s.commit("f.txt", "C6")),
    },
    {
        name: "a stash pop that conflicted",
        build: () => {
            const s = forked();
            s.fs.writeFile("/f.txt", "stashed\n");
            s.run("git stash");
            s.commit("f.txt", "C6");
            s.cp.processCommand("git stash pop");
            expect(s.snapshot()).toMatchObject({ operation: null, work: { conflicted: ["f.txt"] } });
            return s;
        },
    },
    {
        name: "the merge conflict, in a level that teaches checkout",
        build: stoppedBy("git merge feature"),
        levelCards: ["checkout", "checkout-create"],
    },
];

describe("in the middle of an operation, every action runs on the real engine without an error", () => {
    for (const scenario of STOPPED) {
        it(scenario.name, () => {
            const ctxFor = (snapshot: RepoSnapshot): ActionContext => ({
                snapshot,
                levelCards: new Set(scenario.levelCards ?? []),
            });
            const first = scenario.build().snapshot();
            const seen = new Set<string>();
            for (const source of allSources(first)) {
                source.actions(first, ctxFor(first)).forEach((action, index) => {
                    if (seen.has(action.command)) return;
                    seen.add(action.command);
                    const session = scenario.build();
                    const twin = source.actions(session.snapshot(), ctxFor(session.snapshot()))[index]!;
                    const command = twin.needs ? fillName(twin, TYPED[twin.needs]) : twin.command;
                    const out = session.cp.processCommand(command);
                    const where = `${scenario.name} / ${source.name} / ${command}\n${out.join("\n")}`;
                    expect(isMistake(out, command), where).toBe(false);
                });
            }
            // Naming, showing and the hard reset are still there.
            expect(seen.size, scenario.name).toBeGreaterThan(5);
        });
    }
});

describe("deleting a branch with an upstream, on the real engine", () => {
    /** A repository with one commit and a remote to push to. */
    const withRemote = (): Session => {
        const s = new Session();
        s.commit("a.txt", "C1");
        s.run("git remote add origin https://github.com/octocat/Hello-World.git");
        return s;
    };

    /** The branch menu's delete row, run: it has to work and remove the branch. */
    const deleteRow = (s: Session, branch: string): GraphAction => {
        const row = branchMenu(branch, { snapshot: s.snapshot() }).at(-1)!;
        s.run(row.command);
        expect(branch in s.snapshot().branches).toBe(false);
        return row;
    };

    it("forces it when the upstream lacks commits HEAD has, which -d refuses", () => {
        const s = withRemote();
        s.run("git push -u origin main", "git switch -c fix origin/main");
        s.commit("f.txt", "C2");
        s.run("git switch main", "git merge fix");
        expect(s.snapshot().upstreams).toEqual({ fix: "origin/main", main: "origin/main" });
        expect(s.cp.processCommand("git branch -d fix")[0]).toBe("error: the branch 'fix' is not fully merged");
        expect(deleteRow(s, "fix")).toMatchObject({
            command: "git branch -D fix",
            danger: false,
            hintKey: "graph.action.branch-force-delete.hint",
        });
    });

    it("deletes with -d when the upstream has every commit HEAD lacks, and names it", () => {
        const s = withRemote();
        s.run("git switch -c feat");
        s.commit("f.txt", "C2");
        s.run("git push -u origin feat", "git switch main");
        expect(deleteRow(s, "feat")).toMatchObject({
            command: "git branch -d feat",
            hintKey: "graph.action.branch-delete.hintUpstream",
            params: { upstream: "origin/feat" },
        });
        expect(Object.keys(s.snapshot().commits)).toHaveLength(2);
    });

    it("checks HEAD for a branch pushed without -u, which has no upstream", () => {
        const s = withRemote();
        s.run("git switch -c feat");
        s.commit("f.txt", "C2");
        s.run("git push origin feat");
        s.commit("g.txt", "C3");
        s.run("git switch main", "git merge feat");
        expect(deleteRow(s, "feat")).toMatchObject({
            command: "git branch -d feat",
            hintKey: "graph.action.branch-delete.hint",
        });
    });

    it("follows a local upstream", () => {
        const s = withRemote();
        s.run("git switch -c topic");
        s.commit("t.txt", "C2");
        s.run("git switch main", "git merge topic", "git branch -u main topic", "git switch --detach HEAD~1");
        expect(deleteRow(s, "topic")).toMatchObject({
            command: "git branch -d topic",
            hintKey: "graph.action.branch-delete.hintUpstream",
            params: { upstream: "main", current: "HEAD" },
        });
    });
});

// ── Real levels ──────────────────────────────────────────────────────────────────────────────

const enTexts = translations.en as Record<string, string>;

/** A level as the game sets it up, played through gestures: the first action must be one the level accepts. */
class LevelRun {
    readonly fs = new FileSystem();
    readonly repo = new GitRepository(this.fs);
    readonly cp = new CommandProcessor(this.fs, this.repo, new ProgressManager());
    readonly levels = new LevelManager();
    completed = false;

    constructor(
        readonly stageId: string,
        readonly levelId: number,
    ) {
        expect(this.levels.setupLevel(stageId, levelId, this.fs, this.repo)).toBe(true);
    }

    /** The context the graph gets in this level: its snapshot and the cards the level deals. */
    ctx(): ActionContext {
        const level = this.levels.getLevel(this.stageId, this.levelId, key => enTexts[key] ?? key)!;
        return { snapshot: takeSnapshot(this.repo), levelCards: new Set(getLevelHand(level).map(card => card.id)) };
    }

    id(label: string): string {
        return idOf(takeSnapshot(this.repo), label);
    }

    /** Runs a command the way the terminal does and checks the level's requirements, like the game. */
    play(command: string): this {
        const output = this.cp.processCommand(command);
        expect(didCommandFail(output, command), `${command}\n${output.join("\n")}`).toBe(false);
        const [cmd, ...args] = splitCommandRespectingQuotes(command);
        if (this.levels.checkLevelCompletion(this.stageId, this.levelId, cmd ?? "", args, this.repo)) {
            this.completed = true;
        }
        if (this.levels.checkStateBasedRequirements(this.stageId, this.levelId, this.repo, this.fs)) {
            this.completed = true;
        }
        return this;
    }
}

describe("real levels can be finished with the first action a gesture offers", () => {
    it("branches/3: HEAD dropped on a branch switches to it", () => {
        const level = new LevelRun("branches", 3);
        const actions = gesture({ type: "moveHead", to: { kind: "branch", name: "feature" } }, level.ctx());
        expect(commands(actions)).toEqual(["git switch feature"]);
        expect(level.play(actions[0]!.command).completed).toBe(true);
    });

    it("branches/4 teaches checkout, so HEAD's menu says git checkout", () => {
        const level = new LevelRun("branches", 4);
        const actions = headMenu(level.ctx());
        expect(commands(actions)).toEqual(["git checkout bugfix", "git checkout feature"]);
        expect(level.play(actions[0]!.command).completed).toBe(true);
    });

    it("branches/5 teaches checkout -b: a new branch from the checked-out one", () => {
        const level = new LevelRun("branches", 5);
        const [create] = branchMenu("main", level.ctx());
        expect(create).toMatchObject({ id: "checkout-create", command: "git checkout -b {name}", needs: "branchName" });
        expect(level.play(fillName(create!, "login-page")).completed).toBe(true);
    });

    it("branches/6: -d for the merged branch, -D (dangerous) for the unmerged one", () => {
        const level = new LevelRun("branches", 6);
        const [merged] = branchMenu("feature/search-filters", level.ctx());
        expect(merged).toMatchObject({ command: "git branch -d feature/search-filters", danger: false });
        level.play(merged!.command);
        const [unmerged] = branchMenu("experiment/new-ui", level.ctx());
        expect(unmerged).toMatchObject({ command: "git branch -D experiment/new-ui", danger: true });
        expect(level.play(unmerged!.command).completed).toBe(true);
    });

    it("merge/1 and merge/2: a branch dropped on the checked-out one merges it (here a fast-forward)", () => {
        for (const [levelId, source, target] of [
            [1, "feature/user-auth", "develop"],
            [2, "develop", "main"],
        ] as const) {
            const level = new LevelRun("merge", levelId);
            const [merge] = gesture({ type: "branchOntoBranch", source, target }, level.ctx());
            expect(merge).toMatchObject({
                command: `git merge ${source}`,
                hintKey: "graph.action.merge.hintFastForward",
            });
            expect(level.play(merge!.command).completed).toBe(true);
        }
    });

    it("rebase/1 and rebase/4: the checked-out branch dragged onto main rebases it", () => {
        for (const levelId of [1, 4]) {
            const level = new LevelRun("rebase", levelId);
            const [rebase] = gesture({ type: "branchOntoBranch", source: "feature", target: "main" }, level.ctx());
            expect(rebase).toMatchObject({ command: "git rebase main", hintKey: "graph.action.rebase.hint" });
            expect(level.play(rebase!.command).completed).toBe(true);
        }
    });

    it("rebase/3: the commit menu offers the interactive rebase the level deals", () => {
        const level = new LevelRun("rebase", 3);
        const [first] = commitMenu(level.id("C1"), level.ctx());
        expect(first).toMatchObject({ id: "rebase-interactive" });
        expect(level.play(first!.command).completed).toBe(true);
    });

    it("rebase/5: a branch dropped on the checked-out main rebases that branch with two arguments", () => {
        const level = new LevelRun("rebase", 5);
        const [first] = gesture(
            { type: "branchOntoBranch", source: "feature/payment-api", target: "main" },
            level.ctx(),
        );
        expect(first).toMatchObject({ command: "git rebase main feature/payment-api" });
        expect(level.play(first!.command).completed).toBe(true);
    });

    it("reset/1 and reset/2: dragging main back offers the reset the level teaches first", () => {
        const soft = new LevelRun("reset", 1);
        const [first] = gesture({ type: "moveBranch", branch: "main", to: soft.id("C4") }, soft.ctx());
        expect(first).toMatchObject({ id: "reset-soft", danger: false });
        soft.play(first!.command);
        expect(soft.levels.getLevel("reset", 1)!.completedRequirements!.length).toBeGreaterThan(0);

        const hard = new LevelRun("reset", 2);
        const [blunt] = gesture({ type: "moveBranch", branch: "main", to: hard.id("C3") }, hard.ctx());
        expect(blunt).toMatchObject({ id: "reset-hard", danger: true });
        hard.play(blunt!.command);
        expect(hard.levels.getLevel("reset", 2)!.completedRequirements!.length).toBeGreaterThan(0);
    });

    it("reset/3: the commit menu resets to a commit by its hash", () => {
        const level = new LevelRun("reset", 3).play("git log");
        const [first] = commitMenu(level.id("C3"), level.ctx());
        expect(first).toMatchObject({
            id: "reset",
            command: `git reset ${takeSnapshot(level.repo).commits[level.id("C3")]!.shortId}`,
        });
        expect(level.play(first!.command).completed).toBe(true);
    });

    it("reset/4: the last commit's menu reverts HEAD", () => {
        const level = new LevelRun("reset", 4).play("git log --oneline");
        const [first] = commitMenu(level.id("C2"), level.ctx());
        expect(first).toMatchObject({ id: "revert", command: "git revert HEAD" });
        expect(level.play(first!.command).completed).toBe(true);
    });
});

// ── Every action, whatever produced it ───────────────────────────────────────────────────────

/** The card a command is an instance of, as the level's requirement matching sees it. */
const EXPECTED_CARD: Record<string, (command: string) => string | undefined> = {
    switch: () => "switch",
    checkout: () => "checkout",
    "checkout-detach": () => "checkout",
    detach: () => undefined,
    "switch-create": () => "switch-create",
    "checkout-create": () => "checkout-create",
    "branch-create": command => (command.split(" ").length === 3 ? "branch-create" : "branch-at"),
    "cherry-pick": () => "cherry-pick",
    revert: () => "revert",
    "reset-soft": () => "reset-soft",
    reset: () => "reset",
    "reset-hard": () => "reset-hard",
    merge: () => "merge",
    "merge-ff": () => undefined,
    rebase: () => "rebase",
    "rebase-onto": () => "rebase-onto",
    "rebase-interactive": () => "rebase-interactive",
    "branch-force": () => undefined,
    "branch-delete": () => "branch-delete",
    "branch-force-delete": () => "branch-force-delete",
    "branch-rename": () => undefined,
    tag: command => (command.split(" ").length === 3 ? "tag" : undefined),
    show: () => "show",
};

describe("every action produced", () => {
    it("produced plenty", () => {
        expect(produced.length).toBeGreaterThan(500);
    });

    it("spells the card a level matches it against", () => {
        for (const action of produced) {
            const command = fillName(action, "topic");
            const expected = EXPECTED_CARD[kindOf(action)];
            expect(expected, action.id).toBeDefined();
            expect(findCardForCommand(command)?.card.id, command).toBe(expected!(command));
        }
    });

    it("has the colour of its card, coral when dangerous, and keeps {name} exactly when it needs one", () => {
        for (const action of produced) {
            const card = findCardForCommand(fillName(action, "topic"))?.card;
            if (action.danger) expect(action.tone, action.command).toBe("coral");
            else if (card) expect(action.tone, action.command).toBe(card.tone);
            expect(action.command.includes("{name}"), action.command).toBe(action.needs !== undefined);
        }
    });

    it("has a label and a hint in English and German, with every placeholder filled", () => {
        for (const action of produced) {
            for (const key of [action.labelKey, action.hintKey]) {
                for (const [language, texts] of [
                    ["en", en],
                    ["de", de],
                ] as const) {
                    const text = (texts as Record<string, string>)[key];
                    expect(text, `${language} ${key}`).toBeDefined();
                    for (const [, name] of text!.matchAll(/\{(\w+)\}/g)) {
                        expect(action.params, `${language} ${key} needs {${name}}`).toHaveProperty(name!);
                    }
                }
            }
        }
    });

    it("uses every text, and English and German have the same keys", () => {
        const used = new Set(produced.flatMap(action => [action.labelKey, action.hintKey]));
        expect(Object.keys(en).sort()).toEqual([...used].sort());
        expect(Object.keys(de).sort()).toEqual(Object.keys(en).sort());
    });

    it("keeps the texts short and free of em dashes", () => {
        for (const texts of [en, de]) {
            for (const [key, text] of Object.entries(texts)) {
                expect(text, key).not.toMatch(/[—–]/);
                if (key.endsWith(".label")) expect(text.split(" ").length, key).toBeLessThanOrEqual(6);
            }
        }
    });

    it("has unique ids within every list", () => {
        // Every list is pushed in one go; re-run the menus here to check them one by one.
        for (const scenario of SCENARIOS) {
            const snapshot = scenario.build().snapshot();
            const ctx = { snapshot, levelCards: new Set(scenario.levelCards ?? []) };
            for (const source of allSources(snapshot)) {
                const list = ids(source.actions(snapshot, ctx));
                expect(new Set(list).size, source.name).toBe(list.length);
            }
        }
    });
});
