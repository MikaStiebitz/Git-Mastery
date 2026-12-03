/**
 * The emergency finder's content model.
 *
 * Everything a reader sees in prose comes from translation keys derived from the situation's
 * slug (see `rescueKeys`), so all six languages stay in step and the parity test catches a
 * missing string. What stays here is language-independent: the commands, the text Git prints,
 * the graph of what happens, and where to practise.
 */

/** The groups on the index page, in display order. */
export const RESCUE_CATEGORIES = ["setup", "commits", "undo", "conflicts", "branches", "remote", "history"] as const;
export type RescueCategory = (typeof RESCUE_CATEGORIES)[number];

/**
 * Why a command needs a warning. Both are real, different risks: one loses work on your machine,
 * the other changes history that other people already have.
 */
export type RescueDanger = "discards" | "rewrites";

export type RescueStep =
    /**
     * A command to type. Example values the reader must replace are wrapped in braces, e.g.
     * `git revert {a1b2c3d}`; the braces are shown as a marked span and never copied.
     */
    | { kind: "command"; run: string; danger?: RescueDanger }
    /** Something to do that is not a shell command (edit a file, revoke a key). Text only. */
    | { kind: "action" }
    /** Keys to press inside an editor, shown as keycaps rather than as a shell command. */
    | { kind: "keys"; keys: string[] };

export interface RescueVariant {
    /**
     * Stable id, part of every translation key of this variant. "local" and "pushed" share their
     * toggle labels across all situations; any other id brings its own label key.
     */
    id: string;
    steps: RescueStep[];
    /** Draws what the fix does to the history. Falls back to the situation's graph. */
    graph?: GraphChange;
}

/** A level that makes the player run this fix for real. */
export interface RescuePractice {
    /** Key in `allStages` ("Reset", not "reset"): it is what progress is stored under. */
    stage: string;
    level: number;
}

export interface RescueSituation {
    slug: string;
    category: RescueCategory;
    /** The fix, in one or more ways. More than one variant shows a toggle. */
    variants: RescueVariant[];
    /** What Git prints, verbatim, when this happens. English, as Git prints it by default. */
    gitSays?: string;
    /** The command that printed `gitSays`, shown as the prompt line above it. */
    gitSaysCommand?: string;
    graph?: GraphChange;
    /**
     * Where to try the fix: a level that makes the player run it, or the playground when the
     * simulator can recreate the situation but no level covers it. Left out when the simulator
     * cannot reproduce it at all, rather than sending people somewhere that does not help.
     */
    practice?: RescuePractice | "playground";
    /** The command that best stands for the fix, shown beside the entry in the list. */
    signature: string;
    /** Language-independent search words: flags, error fragments, common misspellings. */
    terms?: string[];
    related: string[];
    /** The situation has a warning callout (`rescue.<slug>.warning`). */
    warning?: boolean;
}

// ─── Mini commit graphs ────────────────────────────────────────────────────

/** 0 is the main line at the bottom; 1 and 2 are branches drawn above it. */
export type GraphLane = 0 | 1 | 2;

export interface GraphCommit {
    /** Short label drawn inside the node ("C", "C′"). Unique within a snapshot. */
    id: string;
    lane: GraphLane;
    /** Horizontal slot, from 0. Time runs left to right. */
    col: number;
    parents?: string[];
    /** Colour of the line it belongs to, when that differs from its row (origin/main drawn above). */
    tint?: GraphLane;
    /**
     * "new": created by the fix (lime, the colour of a commit that worked).
     * "gone": no branch reaches it any more. Drawn as a ghost, because it is not deleted yet:
     * the reflog still knows it, which is the whole point of several entries.
     */
    state?: "new" | "gone";
}

export interface GraphRef {
    name: string;
    /** Commit id the ref points to. */
    at: string;
    /** "remote" draws an outlined pill (origin/main), "tag" a squared one. */
    kind?: "branch" | "remote" | "tag";
}

export interface GraphSnapshot {
    commits: GraphCommit[];
    refs: GraphRef[];
    /** A branch name (attached HEAD) or a commit id (detached HEAD). */
    head: string;
}

export interface GraphChange {
    before: GraphSnapshot;
    after: GraphSnapshot;
}
