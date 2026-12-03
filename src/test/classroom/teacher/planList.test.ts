import { describe, expect, it } from "vitest";

import {
    dedupePlan,
    insertLevel,
    insertLevels,
    isPlanFull,
    moveLevel,
    moveLevelBy,
    planDiff,
    removeLevel,
    samePlan,
    stageCoverage,
    type Plan,
} from "~/components/classroom/teacher/planList";
import { CLASS_LIMITS } from "~/lib/classroomApi";

const PLAN: Plan = Object.freeze(["intro/1", "intro/2", "merge/1", "rebase/3"]);

describe("dedupePlan", () => {
    it("keeps the first occurrence of each ref, in order", () => {
        expect(dedupePlan(["a/1", "b/1", "a/1", "c/1", "b/1"])).toEqual(["a/1", "b/1", "c/1"]);
    });

    it("returns the input itself when there is nothing to remove", () => {
        expect(dedupePlan(PLAN)).toBe(PLAN);
        const empty: Plan = [];
        expect(dedupePlan(empty)).toBe(empty);
    });
});

describe("insertLevels", () => {
    it("appends at the end by default", () => {
        const result = insertLevels(PLAN, ["files/1", "files/2"]);
        expect(result.plan).toEqual([...PLAN, "files/1", "files/2"]);
        expect(result.added).toEqual(["files/1", "files/2"]);
        expect(result.overflow).toBe(0);
    });

    it("inserts at a position, keeping the inserted refs in their given order", () => {
        expect(insertLevels(PLAN, ["files/1", "files/2"], 1).plan).toEqual([
            "intro/1",
            "files/1",
            "files/2",
            "intro/2",
            "merge/1",
            "rebase/3",
        ]);
        expect(insertLevels(PLAN, ["files/1"], 0).plan[0]).toBe("files/1");
    });

    it("clamps an index outside the plan to the nearest end", () => {
        expect(insertLevels(PLAN, ["files/1"], -5).plan[0]).toBe("files/1");
        expect(insertLevels(PLAN, ["files/1"], 99).plan.at(-1)).toBe("files/1");
        expect(insertLevels(PLAN, ["files/1"], Number.NaN).plan.at(-1)).toBe("files/1");
        expect(insertLevels(PLAN, ["files/1"], 1.7).plan[1]).toBe("files/1");
    });

    it("skips refs already in the plan and repeats within the input", () => {
        const result = insertLevels(PLAN, ["intro/2", "files/1", "files/1", "merge/1", "files/2"]);
        expect(result.added).toEqual(["files/1", "files/2"]);
        expect(result.plan).toEqual([...PLAN, "files/1", "files/2"]);
    });

    it("returns the same plan when nothing is new", () => {
        const result = insertLevels(PLAN, ["intro/1", "merge/1"]);
        expect(result.plan).toBe(PLAN);
        expect(result.added).toEqual([]);
        expect(result.overflow).toBe(0);
    });

    it("stops at the limit and reports what did not fit, first refs first", () => {
        const result = insertLevels(PLAN, ["files/1", "files/2", "files/3"], undefined, 6);
        expect(result.added).toEqual(["files/1", "files/2"]);
        expect(result.overflow).toBe(1);
        expect(result.plan).toHaveLength(6);
    });

    it("adds nothing to a full plan", () => {
        const result = insertLevels(PLAN, ["files/1"], 0, 4);
        expect(result.plan).toBe(PLAN);
        expect(result.overflow).toBe(1);
    });

    it("uses the Worker's level limit by default", () => {
        const full = Array.from({ length: CLASS_LIMITS.levelsMax }, (_, i) => `stage/${i + 1}`);
        expect(insertLevels(full, ["extra/1"]).overflow).toBe(1);
        expect(insertLevels(full.slice(1), ["extra/1"]).added).toEqual(["extra/1"]);
    });

    it("never mutates its input", () => {
        const before = [...PLAN];
        insertLevels(PLAN, ["files/1"], 2);
        expect(PLAN).toEqual(before);
    });
});

describe("insertLevel", () => {
    it("adds one ref at the end or at a position", () => {
        expect(insertLevel(PLAN, "files/1").plan.at(-1)).toBe("files/1");
        expect(insertLevel(PLAN, "files/1", 2).plan).toEqual(["intro/1", "intro/2", "files/1", "merge/1", "rebase/3"]);
    });

    it("leaves a ref that is already in the plan where it is", () => {
        const result = insertLevel(PLAN, "merge/1", 0);
        expect(result.plan).toBe(PLAN);
        expect(result.added).toEqual([]);
    });

    it("works on an empty plan", () => {
        expect(insertLevel([], "intro/1", 3).plan).toEqual(["intro/1"]);
    });
});

describe("removeLevel", () => {
    it("removes the ref and keeps the order of the rest", () => {
        expect(removeLevel(PLAN, "intro/2")).toEqual(["intro/1", "merge/1", "rebase/3"]);
        expect(removeLevel(PLAN, "intro/1")).toEqual(["intro/2", "merge/1", "rebase/3"]);
        expect(removeLevel(PLAN, "rebase/3")).toEqual(["intro/1", "intro/2", "merge/1"]);
    });

    it("returns the same plan for a ref that is not in it", () => {
        expect(removeLevel(PLAN, "files/9")).toBe(PLAN);
    });
});

describe("moveLevel", () => {
    it("moves down and up like arrayMove", () => {
        expect(moveLevel(PLAN, 0, 2)).toEqual(["intro/2", "merge/1", "intro/1", "rebase/3"]);
        expect(moveLevel(PLAN, 3, 0)).toEqual(["rebase/3", "intro/1", "intro/2", "merge/1"]);
        expect(moveLevel(PLAN, 1, 3)).toEqual(["intro/1", "merge/1", "rebase/3", "intro/2"]);
    });

    it("clamps the target to the ends", () => {
        expect(moveLevel(PLAN, 1, 99)).toEqual(["intro/1", "merge/1", "rebase/3", "intro/2"]);
        expect(moveLevel(PLAN, 2, -4)).toEqual(["merge/1", "intro/1", "intro/2", "rebase/3"]);
    });

    it("returns the same plan for a no-op or an invalid source", () => {
        expect(moveLevel(PLAN, 2, 2)).toBe(PLAN);
        expect(moveLevel(PLAN, -1, 0)).toBe(PLAN);
        expect(moveLevel(PLAN, 4, 0)).toBe(PLAN);
        expect(moveLevel(PLAN, 0.5, 2)).toBe(PLAN);
        expect(moveLevel([], 0, 0)).toEqual([]);
    });

    it("keeps every ref exactly once", () => {
        for (let from = 0; from < PLAN.length; from++) {
            for (let to = 0; to < PLAN.length; to++) {
                const moved = moveLevel(PLAN, from, to);
                expect([...moved].sort()).toEqual([...PLAN].sort());
                expect(moved[to]).toBe(PLAN[from]);
            }
        }
    });
});

describe("moveLevelBy", () => {
    it("moves one step up or down", () => {
        expect(moveLevelBy(PLAN, "merge/1", -1)).toEqual(["intro/1", "merge/1", "intro/2", "rebase/3"]);
        expect(moveLevelBy(PLAN, "merge/1", 1)).toEqual(["intro/1", "intro/2", "rebase/3", "merge/1"]);
    });

    it("stops at the ends instead of wrapping", () => {
        expect(moveLevelBy(PLAN, "intro/1", -1)).toBe(PLAN);
        expect(moveLevelBy(PLAN, "rebase/3", 1)).toBe(PLAN);
        expect(moveLevelBy(PLAN, "intro/2", -5)).toEqual(["intro/2", "intro/1", "merge/1", "rebase/3"]);
    });

    it("ignores refs that are not in the plan", () => {
        expect(moveLevelBy(PLAN, "files/1", 1)).toBe(PLAN);
    });
});

describe("samePlan", () => {
    it("compares refs and their order", () => {
        expect(samePlan(PLAN, [...PLAN])).toBe(true);
        expect(samePlan([], [])).toBe(true);
        expect(samePlan(PLAN, [...PLAN].reverse())).toBe(false);
        expect(samePlan(PLAN, PLAN.slice(1))).toBe(false);
    });
});

describe("isPlanFull", () => {
    it("is full at the limit", () => {
        expect(isPlanFull(PLAN, 4)).toBe(true);
        expect(isPlanFull(PLAN, 5)).toBe(false);
        expect(isPlanFull(PLAN)).toBe(false);
    });
});

describe("stageCoverage", () => {
    it("counts how much of a stage is in the plan", () => {
        expect(stageCoverage(PLAN, ["intro/1", "intro/2", "intro/3", "intro/4"])).toEqual({ inPlan: 2, total: 4 });
        expect(stageCoverage([], ["intro/1"])).toEqual({ inPlan: 0, total: 1 });
        expect(stageCoverage(PLAN, [])).toEqual({ inPlan: 0, total: 0 });
    });
});

describe("planDiff", () => {
    it("is empty for the same plan", () => {
        expect(planDiff(PLAN, [...PLAN])).toEqual({ added: 0, removed: 0, reordered: false });
    });

    it("counts additions and removals", () => {
        expect(planDiff(PLAN, ["intro/1", "merge/1", "files/1", "files/2"])).toEqual({
            added: 2,
            removed: 2,
            reordered: false,
        });
    });

    it("notices a new order of the levels both plans share", () => {
        expect(planDiff(PLAN, ["intro/2", "intro/1", "merge/1", "rebase/3"]).reordered).toBe(true);
        // Removing one does not count as reordering the rest.
        expect(planDiff(PLAN, ["intro/1", "merge/1", "rebase/3"]).reordered).toBe(false);
        // Inserting in the middle does not either.
        expect(planDiff(PLAN, ["intro/1", "files/1", "intro/2", "merge/1", "rebase/3"]).reordered).toBe(false);
    });

    it("handles empty plans on either side", () => {
        expect(planDiff([], PLAN)).toEqual({ added: 4, removed: 0, reordered: false });
        expect(planDiff(PLAN, [])).toEqual({ added: 0, removed: 4, reordered: false });
    });
});
