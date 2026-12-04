import { describe, expect, it } from "vitest";

import { nextInClass } from "~/components/classroom/student/nextInClass";
import type { ActiveClass } from "~/lib/classroom";

function activeClass(overrides: Partial<ActiveClass> = {}): ActiveClass {
    return {
        id: 7,
        name: "10b Informatik",
        levels: ["intro/1", "intro/2", "branches/1"],
        sequential: false,
        graphVisible: true,
        graphInteractive: true,
        visualMode: true,
        ...overrides,
    };
}

describe("nextInClass", () => {
    it("has no say without an active class", () => {
        expect(nextInClass(null, "Intro", 1, {})).toBeNull();
    });

    it("has no say for a level outside the class", () => {
        expect(nextInClass(activeClass(), "Merge", 1, {})).toBeNull();
    });

    it("continues with the next class level, in the game's stage spelling", () => {
        expect(nextInClass(activeClass(), "Intro", 1, {})).toEqual({ kind: "level", stageKey: "Intro", level: 2 });
    });

    it("crosses into another stage when the class does", () => {
        expect(nextInClass(activeClass(), "Intro", 2, { Intro: [1] })).toEqual({
            kind: "level",
            stageKey: "Branches",
            level: 1,
        });
    });

    it("skips class levels that are already done and wraps round to one that was skipped", () => {
        const active = activeClass({ levels: ["intro/1", "intro/2", "intro/3"] });
        expect(nextInClass(active, "Intro", 2, { Intro: [3] })).toEqual({ kind: "level", stageKey: "Intro", level: 1 });
    });

    it("counts the level just cleared even before the save has caught up", () => {
        const active = activeClass({ levels: ["intro/1", "intro/2"] });
        expect(nextInClass(active, "Intro", 2, { Intro: [1] })).toEqual({
            kind: "finished",
            href: "/classroom/class/?id=7&done=1",
        });
    });

    it("finishes a teacher's preview in the preview", () => {
        const active = activeClass({ levels: ["intro/1"], preview: true });
        expect(nextInClass(active, "Intro", 1, {})).toEqual({
            kind: "finished",
            href: "/classroom/class/?id=7&preview=1&done=1",
        });
    });

    describe("a class played in order", () => {
        const levels = ["intro/1", "intro/2", "intro/3", "branches/1"];

        it("walks on to the following level like any class", () => {
            const active = activeClass({ levels, sequential: true });
            expect(nextInClass(active, "Intro", 1, {})).toEqual({ kind: "level", stageKey: "Intro", level: 2 });
        });

        it("goes back to the first unfinished level after one was cleared out of turn", () => {
            // intro/2 was played from the stage map while intro/1 is still open: jumping on to
            // intro/3 would walk past a level the class page still shows as locked.
            const active = activeClass({ levels, sequential: true });
            expect(nextInClass(active, "Intro", 2, {})).toEqual({ kind: "level", stageKey: "Intro", level: 1 });
        });

        it("leaves a free class to carry on after the level just cleared", () => {
            const active = activeClass({ levels, sequential: false });
            expect(nextInClass(active, "Intro", 2, {})).toEqual({ kind: "level", stageKey: "Intro", level: 3 });
        });
    });
});
