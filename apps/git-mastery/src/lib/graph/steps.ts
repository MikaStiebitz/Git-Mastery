import { snapshotSignature } from "./snapshot";
import type { GraphStep, RepoSnapshot } from "./types";

/** A typed line whose commands are still running: the graph records them as one step. */
export interface LineStep {
    before: RepoSnapshot;
    /** The commands that ran so far, chained the way the line chains them. */
    command: string;
    failed: boolean;
    /** How the line chains the command now running to the one before it: " && " or "; ". */
    separator: string;
}

/**
 * Whether the graph keeps showing `shown` instead of `next`: the player has not watched `shown`
 * yet, it changed the repository, and `next` left the repository just as `shown` did (a
 * `git status`, a typo). Otherwise a quick look would hide the change the graph has news about.
 */
export function keepsUnseenChange(shown: GraphStep | null, next: GraphStep, seen: number): boolean {
    if (!shown || shown.id <= seen) return false;
    const after = snapshotSignature(shown.after);
    return after !== snapshotSignature(shown.before) && after === snapshotSignature(next.after);
}
