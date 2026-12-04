import {
    classHref,
    classLevelStates,
    completedRefs,
    levelRef,
    nextClassLevel,
    parseLevelRef,
    type ActiveClass,
} from "~/lib/classroom";

export type ClassNextStep =
    /** Play this level next. `stageKey` is the capitalised key the game state uses ("TeamWork"). */
    | { kind: "level"; stageKey: string; level: number }
    /** Every class level is done: go back to the class page, which celebrates it. */
    | { kind: "finished"; href: string };

/**
 * What `next` means after clearing a level while a class is active, or `null` when the class has
 * no say and the course's own order applies (no active class, or the level is not one of its
 * levels).
 *
 * The decision is kept here, away from the game context, so it can be tested without a game.
 *
 * A sequential class always continues at its first unfinished level. Usually that is simply the
 * one after the level just cleared; it differs only when a class level was cleared out of turn
 * (from the home stage map, say), and then jumping ahead would walk straight past the levels the
 * class page still shows as locked.
 */
export function nextInClass(
    active: ActiveClass | null,
    currentStage: string,
    currentLevel: number,
    completedLevels: Record<string, readonly number[]>,
): ClassNextStep | null {
    if (!active) return null;

    const current = levelRef(currentStage, currentLevel);
    // The level being left has just been cleared, whether or not the save has caught up yet.
    const done = completedRefs(completedLevels);
    done.add(current);

    const next = nextClassLevel(active.levels, current, done);
    if (next === null) return null;

    if (next === "finished") {
        // A teacher trying the class as a student finishes in the preview, not on the dashboard.
        const params: Record<string, string> = active.preview ? { preview: "1", done: "1" } : { done: "1" };
        return { kind: "finished", href: classHref(active.id, params) };
    }

    const target = active.sequential
        ? (classLevelStates(active.levels, done, true).find(state => state.isNext)?.ref ?? next)
        : next;
    const parsed = parseLevelRef(target);
    return parsed ? { kind: "level", stageKey: parsed.stageKey, level: parsed.level } : null;
}
