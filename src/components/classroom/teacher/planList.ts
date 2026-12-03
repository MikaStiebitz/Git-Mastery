import { CLASS_LIMITS, type LevelRef } from "~/lib/classroomApi";

/**
 * The class plan as a list: every edit the level picker can make, kept apart from React and
 * dnd-kit so the rules (no duplicates, the Worker's limit, where an insert lands) live in one
 * tested place instead of being re-derived inside drag handlers.
 *
 * Every function leaves its input alone. An edit that changes nothing returns the input itself,
 * so a caller can compare by reference and skip a state update.
 */

export type Plan = readonly LevelRef[];

export interface AddResult {
    plan: Plan;
    /** The refs that were actually inserted, in the order they now appear. */
    added: LevelRef[];
    /** New refs that did not fit under the limit and were left out. */
    overflow: number;
}

function clampIndex(index: number, length: number): number {
    if (!Number.isFinite(index)) return length;
    return Math.min(Math.max(Math.trunc(index), 0), length);
}

/** Keep the first occurrence of every ref, in order. The Worker does the same on save. */
export function dedupePlan(refs: readonly LevelRef[]): Plan {
    const seen = new Set<LevelRef>();
    const out: LevelRef[] = [];
    for (const ref of refs) {
        if (seen.has(ref)) continue;
        seen.add(ref);
        out.push(ref);
    }
    return out.length === refs.length ? refs : out;
}

/**
 * Insert `refs` at `at` (clamped; the end by default), skipping anything already in the plan or
 * repeated within `refs`, and stopping at the limit. The first refs win when only some fit,
 * because they are the ones the teacher sees first in the library.
 */
export function insertLevels(
    plan: Plan,
    refs: readonly LevelRef[],
    at: number = plan.length,
    limit: number = CLASS_LIMITS.levelsMax,
): AddResult {
    const present = new Set(plan);
    const fresh: LevelRef[] = [];
    for (const ref of refs) {
        if (present.has(ref)) continue;
        present.add(ref);
        fresh.push(ref);
    }

    const room = Math.max(0, limit - plan.length);
    const added = fresh.slice(0, room);
    const overflow = fresh.length - added.length;
    if (added.length === 0) return { plan, added, overflow };

    const index = clampIndex(at, plan.length);
    return { plan: [...plan.slice(0, index), ...added, ...plan.slice(index)], added, overflow };
}

/** One level at a position: a click on "add" appends, a drop from the library lands where it fell. */
export function insertLevel(
    plan: Plan,
    ref: LevelRef,
    at: number = plan.length,
    limit: number = CLASS_LIMITS.levelsMax,
): AddResult {
    return insertLevels(plan, [ref], at, limit);
}

export function removeLevel(plan: Plan, ref: LevelRef): Plan {
    const index = plan.indexOf(ref);
    if (index === -1) return plan;
    return [...plan.slice(0, index), ...plan.slice(index + 1)];
}

/**
 * Move the item at `from` so that it ends up at index `to` (clamped), like dnd-kit's
 * `arrayMove`. An index outside the plan, or a move onto itself, changes nothing.
 */
export function moveLevel(plan: Plan, from: number, to: number): Plan {
    if (!Number.isInteger(from) || from < 0 || from >= plan.length) return plan;
    const target = clampIndex(to, plan.length - 1);
    if (target === from) return plan;
    const next = [...plan];
    const [item] = next.splice(from, 1);
    next.splice(target, 0, item!);
    return next;
}

/** The move-up / move-down buttons: one step (or `delta` steps) for a ref, stopping at the ends. */
export function moveLevelBy(plan: Plan, ref: LevelRef, delta: number): Plan {
    const from = plan.indexOf(ref);
    if (from === -1) return plan;
    return moveLevel(plan, from, from + delta);
}

/** Order matters: the same levels in another order is a different plan. */
export function samePlan(a: Plan, b: Plan): boolean {
    return a.length === b.length && a.every((ref, index) => ref === b[index]);
}

export function isPlanFull(plan: Plan, limit: number = CLASS_LIMITS.levelsMax): boolean {
    return plan.length >= limit;
}

/** How much of one stage (its refs, in order) is already in the plan. */
export function stageCoverage(plan: Plan, stageRefs: readonly LevelRef[]): { inPlan: number; total: number } {
    const present = new Set(plan);
    return { inPlan: stageRefs.filter(ref => present.has(ref)).length, total: stageRefs.length };
}

export interface PlanDiff {
    added: number;
    removed: number;
    /** The levels both plans share are in a different order. */
    reordered: boolean;
}

/** What the save bar reports, in the spirit of `git diff --stat`: +added −removed, and whether it moved. */
export function planDiff(base: Plan, next: Plan): PlanDiff {
    const before = new Set(base);
    const after = new Set(next);
    const kept = next.filter(ref => before.has(ref));
    const keptBefore = base.filter(ref => after.has(ref));
    return {
        added: next.filter(ref => !before.has(ref)).length,
        removed: base.filter(ref => !after.has(ref)).length,
        reordered: !samePlan(kept, keptBefore),
    };
}
