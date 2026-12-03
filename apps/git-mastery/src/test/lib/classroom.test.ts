import { afterEach, describe, expect, it, vi } from "vitest";

import { allStages } from "~/levels";
import {
    CODE_ALPHABET,
    ACTIVE_CLASS_EVENT,
    CODE_LENGTH,
    DEFAULT_GRAPH_POLICY,
    catalogLevel,
    classGraphPolicy,
    classLevelStates,
    classProgress,
    classHref,
    cleanLevelRefs,
    completedRefs,
    courseLevelRefs,
    dueState,
    formatCode,
    getActiveClass,
    inviteUrl,
    isValidCode,
    levelCatalog,
    levelCompletionCounts,
    levelHref,
    levelRef,
    memberDoneCount,
    nextClassLevel,
    normalizeCode,
    parseLevelRef,
    setActiveClass,
    stageLevelRefs,
    subscribeActiveClass,
    type ActiveClass,
} from "~/lib/classroom";
import type { MemberProgress } from "~/lib/classroomApi";

describe("level refs", () => {
    it("parses a known ref into both stage spellings", () => {
        expect(parseLevelRef("teamwork/2")).toEqual({
            ref: "teamwork/2",
            stageId: "teamwork",
            stageKey: "TeamWork",
            level: 2,
        });
    });

    it("rejects malformed refs and levels this build does not have", () => {
        for (const ref of [
            "",
            "intro",
            "intro/",
            "intro/0",
            "intro/01",
            "Intro/1",
            "intro/999",
            "nope/1",
            "intro/1/2",
        ]) {
            expect(parseLevelRef(ref)).toBeNull();
        }
        expect(parseLevelRef("__proto__/1")).toBeNull();
        expect(parseLevelRef("constructor/1")).toBeNull();
    });

    it("builds refs from either spelling of a stage", () => {
        expect(levelRef("TeamWork", 3)).toBe("teamwork/3");
        expect(levelRef("teamwork", 3)).toBe("teamwork/3");
    });

    it("links to the level page the game already serves", () => {
        expect(levelHref("teamwork/2")).toBe("/teamwork?stage=TeamWork&level=2");
        expect(levelHref("nope/1")).toBeNull();
    });
});

describe("the level catalog", () => {
    it("contains every level of every stage exactly once", () => {
        const fromCatalog = levelCatalog().flatMap(course =>
            course.stages.flatMap(stage => stage.levels.map(l => l.ref)),
        );
        const fromGame = Object.values(allStages).flatMap(stage =>
            Object.keys(stage.levels).map(level => `${stage.id.toLowerCase()}/${level}`),
        );

        expect(new Set(fromCatalog).size).toBe(fromCatalog.length);
        expect([...fromCatalog].sort()).toEqual([...fromGame].sort());
    });

    it("groups stages by course in teaching order", () => {
        const courses = levelCatalog();
        expect(courses.map(c => c.id)).toEqual(["beginner", "advanced", "pro"]);
        expect(courses[0]!.stages[0]!.stageKey).toBe("Intro");
        expect(courses[0]!.nameKey).toBe("difficulty.beginner");
    });

    it("every catalog entry parses back and carries translation keys", () => {
        for (const course of levelCatalog()) {
            for (const stage of course.stages) {
                for (const level of stage.levels) {
                    expect(parseLevelRef(level.ref)).not.toBeNull();
                    expect(level.nameKey).toMatch(/\.name$/);
                    expect(catalogLevel(level.ref)).toBe(level);
                }
            }
        }
    });

    it("lists a stage's and a course's refs in order", () => {
        expect(stageLevelRefs("Intro")).toEqual(stageLevelRefs("intro"));
        expect(stageLevelRefs("intro")[0]).toBe("intro/1");
        expect(stageLevelRefs("nope")).toEqual([]);
        expect(courseLevelRefs("beginner")[0]).toBe("intro/1");
        expect(courseLevelRefs("beginner")).toEqual(expect.arrayContaining(stageLevelRefs("remote")));
    });

    it("cleans refs: unknown and duplicate entries go, order stays", () => {
        expect(cleanLevelRefs(["files/2", "nope/1", "intro/1", "files/2", "intro/99"])).toEqual(["files/2", "intro/1"]);
    });
});

describe("class progress", () => {
    const levels = ["files/2", "intro/1", "branches/3", "intro/2"];

    it("reads the game's progress under either stage spelling", () => {
        expect(completedRefs({ Intro: [1, 2], files: [2], Branches: [0, -1] })).toEqual(
            new Set(["intro/1", "intro/2", "files/2"]),
        );
    });

    it("counts done levels and finds the next one in class order", () => {
        const progress = classProgress(levels, new Set(["intro/1", "files/2"]));
        expect(progress).toEqual({ done: 2, total: 4, ratio: 0.5, next: "branches/3" });
    });

    it("reports an empty class as 0 of 0 with nothing next", () => {
        expect(classProgress([], new Set())).toEqual({ done: 0, total: 0, ratio: 0, next: null });
    });

    it("ignores levels the game no longer has", () => {
        expect(classProgress(["intro/1", "gone/1"], new Set(["intro/1"]))).toMatchObject({
            done: 1,
            total: 1,
            next: null,
        });
    });

    it("opens every level when the class is not sequential", () => {
        const states = classLevelStates(levels, new Set(["intro/1"]), false);
        expect(states.every(s => s.unlocked)).toBe(true);
        expect(states.filter(s => s.isNext).map(s => s.ref)).toEqual(["files/2"]);
    });

    it("unlocks only up to the first unfinished level when sequential", () => {
        const states = classLevelStates(levels, new Set(["files/2"]), true);
        expect(states.map(s => [s.ref, s.unlocked, s.isNext])).toEqual([
            ["files/2", true, false],
            ["intro/1", true, true],
            ["branches/3", false, false],
            ["intro/2", false, false],
        ]);
    });

    it("keeps completed levels open for a replay even behind a gap", () => {
        const states = classLevelStates(levels, new Set(["intro/2"]), true);
        expect(states.find(s => s.ref === "intro/2")).toMatchObject({ completed: true, unlocked: true });
        expect(states.find(s => s.ref === "branches/3")).toMatchObject({ unlocked: false });
    });
});

describe("next level inside a class", () => {
    const levels = ["files/2", "intro/1", "branches/3"];

    it("is null outside the class, so the course order applies", () => {
        expect(nextClassLevel(levels, "intro/3", new Set())).toBeNull();
    });

    it("goes to the next unfinished class level", () => {
        expect(nextClassLevel(levels, "files/2", new Set(["files/2"]))).toBe("intro/1");
        expect(nextClassLevel(levels, "files/2", new Set(["files/2", "intro/1"]))).toBe("branches/3");
    });

    it("wraps around to a level that was skipped", () => {
        expect(nextClassLevel(levels, "branches/3", new Set(["branches/3", "intro/1"]))).toBe("files/2");
    });

    it("never sends the student back to the level just played", () => {
        expect(nextClassLevel(levels, "intro/1", new Set(["files/2", "branches/3"]))).toBe("finished");
    });

    it("reports a finished class", () => {
        expect(nextClassLevel(levels, "branches/3", new Set(levels))).toBe("finished");
    });
});

describe("teacher figures", () => {
    const levels = ["intro/1", "intro/2", "gone/1"];
    const members: Pick<MemberProgress, "completed">[] = [
        { completed: { "intro/1": { at: "x", stars: 3 }, "intro/2": { at: "x", stars: 1 } } },
        { completed: { "intro/1": { at: "x", stars: 2 }, "files/1": { at: "x", stars: 2 } } },
        { completed: {} },
    ];

    it("counts each member's finished class levels", () => {
        expect(members.map(m => memberDoneCount(m, levels))).toEqual([2, 1, 0]);
    });

    it("counts per level how many members finished it", () => {
        expect(levelCompletionCounts(levels, members)).toEqual({ "intro/1": 2, "intro/2": 1 });
    });
});

describe("deadlines", () => {
    const now = new Date("2026-12-03T12:00:00Z");

    it("classifies a deadline relative to now", () => {
        expect(dueState(null, now)).toBe("none");
        expect(dueState("not a date", now)).toBe("none");
        expect(dueState("2026-12-01T12:00:00Z", now)).toBe("overdue");
        expect(dueState("2026-12-05T12:00:00Z", now)).toBe("soon");
        expect(dueState("2026-12-20T12:00:00Z", now)).toBe("upcoming");
    });
});

describe("join codes", () => {
    it("uses an alphabet without look-alike characters", () => {
        for (const ch of "ILO01") expect(CODE_ALPHABET).not.toContain(ch);
        expect(new Set(CODE_ALPHABET).size).toBe(CODE_ALPHABET.length);
    });

    it("normalises what people type", () => {
        expect(normalizeCode(" abcd-efgh ")).toBe("ABCDEFGH");
        expect(normalizeCode("ab cd ef gh")).toBe("ABCDEFGH");
        expect(normalizeCode("äbc")).toBe("BC");
    });

    it("validates length and alphabet", () => {
        expect(isValidCode("ABCDEFGH")).toBe(true);
        expect(isValidCode("ABCDEFG")).toBe(false);
        expect(isValidCode("ABCDEFGI")).toBe(false);
        expect(isValidCode("ABCDEFG0")).toBe(false);
        expect(CODE_LENGTH).toBe(8);
    });

    it("formats a code in two readable halves", () => {
        expect(formatCode("ABCDEFGH")).toBe("ABCD-EFGH");
        expect(formatCode("ABC")).toBe("ABC");
    });

    it("builds the invite link under the site's base path", () => {
        expect(inviteUrl("ABCDEFGH", { origin: "https://gitmastery.me", pathname: "/classroom/class/" })).toBe(
            "https://gitmastery.me/classroom/join/?code=ABCDEFGH",
        );
        expect(inviteUrl("ABCDEFGH", { origin: "https://x.github.io", pathname: "/Git-Mastery/classroom/" })).toBe(
            "https://x.github.io/Git-Mastery/classroom/join/?code=ABCDEFGH",
        );
    });

    it("links to a class page", () => {
        expect(classHref(7)).toBe("/classroom/class/?id=7");
        expect(classHref(7, { tab: "levels" })).toBe("/classroom/class/?id=7&tab=levels");
    });
});

/** A class as the class page remembers it, with the game's own graph behaviour unless overridden. */
function activeClass(overrides: Partial<ActiveClass> = {}): ActiveClass {
    return {
        id: 3,
        name: "10b",
        levels: ["intro/1", "teamwork/2"],
        sequential: true,
        graphVisible: true,
        graphInteractive: true,
        visualMode: true,
        ...overrides,
    };
}

describe("the active class", () => {
    afterEach(() => sessionStorage.clear());

    it("round-trips through sessionStorage", () => {
        setActiveClass(activeClass({ levels: ["intro/1"], graphInteractive: false }));
        expect(getActiveClass()).toEqual({
            id: 3,
            name: "10b",
            levels: ["intro/1"],
            sequential: true,
            graphVisible: true,
            graphInteractive: false,
            visualMode: true,
            preview: false,
        });
        setActiveClass(null);
        expect(getActiveClass()).toBeNull();
    });

    it("rejects anything that is not a well-formed class", () => {
        for (const raw of [
            "{",
            "null",
            '{"id":"3"}',
            '{"id":0,"name":"x","levels":[],"sequential":false}',
            '{"id":1,"name":"x","levels":[1],"sequential":false}',
        ]) {
            sessionStorage.setItem("gm-active-class", raw);
            expect(getActiveClass()).toBeNull();
        }
    });

    it("reads a class stored before the graph settings existed as showing a clickable graph", () => {
        sessionStorage.setItem("gm-active-class", '{"id":3,"name":"10b","levels":["intro/1"],"sequential":false}');
        expect(getActiveClass()).toMatchObject({ graphVisible: true, graphInteractive: true, visualMode: true });
    });

    it("reads anything but an explicit false as on", () => {
        for (const value of ['"false"', "0", "null", '"no"', "{}"]) {
            sessionStorage.setItem(
                "gm-active-class",
                `{"id":3,"name":"10b","levels":[],"sequential":false,"graphVisible":${value},"graphInteractive":${value},"visualMode":${value}}`,
            );
            expect(getActiveClass(), value).toMatchObject({
                graphVisible: true,
                graphInteractive: true,
                visualMode: true,
            });
        }
        sessionStorage.setItem(
            "gm-active-class",
            '{"id":3,"name":"10b","levels":[],"sequential":false,"graphVisible":false,"graphInteractive":false,"visualMode":false}',
        );
        expect(getActiveClass()).toMatchObject({ graphVisible: false, graphInteractive: false, visualMode: false });
    });

    it("announces every change, so what shows the class can follow", () => {
        const heard = vi.fn();
        const unsubscribe = subscribeActiveClass(heard);
        setActiveClass(activeClass());
        setActiveClass(null);
        expect(heard).toHaveBeenCalledTimes(2);

        unsubscribe();
        setActiveClass(activeClass());
        expect(heard).toHaveBeenCalledTimes(2);

        // The event's name is part of the contract: anything can listen for it on `window`.
        const raw = vi.fn();
        window.addEventListener(ACTIVE_CLASS_EVENT, raw);
        setActiveClass(null);
        window.removeEventListener(ACTIVE_CLASS_EVENT, raw);
        expect(raw).toHaveBeenCalledTimes(1);
    });
});

describe("the commit graph inside a class", () => {
    afterEach(() => sessionStorage.clear());

    const shown = { visible: true, interactive: true, visualMode: true };
    const viewOnly = { visible: true, interactive: false, visualMode: true };
    const hidden = { visible: false, interactive: false, visualMode: false };
    const noCards = { visible: true, interactive: true, visualMode: false };

    it("is the game's own (shown, clickable) without a class", () => {
        expect(classGraphPolicy("Intro", 1, null)).toEqual(shown);
        // Read from the tab when no class is passed.
        expect(classGraphPolicy("Intro", 1)).toEqual(shown);
    });

    it("follows the class on the class's levels, in either stage spelling", () => {
        const active = activeClass({ graphInteractive: false });
        expect(classGraphPolicy("Intro", 1, active)).toEqual(viewOnly);
        expect(classGraphPolicy("intro", 1, active)).toEqual(viewOnly);
        expect(classGraphPolicy("TeamWork", 2, active)).toEqual(viewOnly);
    });

    it("is the game's own on a level outside the class", () => {
        const active = activeClass({ graphVisible: false });
        expect(classGraphPolicy("Intro", 2, active)).toEqual(shown);
        expect(classGraphPolicy("Merge", 1, active)).toEqual(shown);
    });

    it("takes the cards board off on its own, whatever the graph does", () => {
        expect(classGraphPolicy("Intro", 1, activeClass({ visualMode: false }))).toEqual(noCards);
        expect(classGraphPolicy("Intro", 1, activeClass({ visualMode: false, graphInteractive: false }))).toEqual({
            visible: true,
            interactive: false,
            visualMode: false,
        });
        // A view-only graph keeps the cards, unless the teacher turned them off as well.
        expect(classGraphPolicy("Intro", 1, activeClass({ graphInteractive: false }))).toEqual(viewOnly);
    });

    it("is never clickable, nor playable with cards, while it is hidden, whatever the class keeps for later", () => {
        expect(classGraphPolicy("Intro", 1, activeClass({ graphVisible: false, graphInteractive: true }))).toEqual(
            hidden,
        );
        expect(classGraphPolicy("Intro", 1, activeClass({ graphVisible: false, graphInteractive: false }))).toEqual(
            hidden,
        );
        expect(classGraphPolicy("Intro", 1, activeClass({ graphVisible: false, visualMode: false }))).toEqual(hidden);
        expect(classGraphPolicy("Intro", 1, activeClass())).toEqual(shown);
    });

    it("reads the class remembered for the tab when none is passed", () => {
        setActiveClass(activeClass({ graphVisible: false }));
        expect(classGraphPolicy("Intro", 1)).toEqual(hidden);
        expect(classGraphPolicy("Intro", 1, null)).toEqual(shown);
    });

    it("answers with shared objects, so an unchanged policy compares equal by identity", () => {
        const active = activeClass({ graphInteractive: false });
        expect(classGraphPolicy("Intro", 1, active)).toBe(classGraphPolicy("TeamWork", 2, active));
        expect(classGraphPolicy("Merge", 1, active)).toBe(DEFAULT_GRAPH_POLICY);
        expect(Object.isFrozen(classGraphPolicy("Intro", 1, active))).toBe(true);
    });
});
