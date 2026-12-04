import type { MemberProgress, StudentClassSummary } from "@mastery/account";
import { afterEach, describe, expect, it } from "vitest";

import { COURSES, courseLevels } from "~/content";
import {
    cachedClassFor,
    classCourses,
    errorKey,
    forgetClass,
    gitJoinUrl,
    joinPath,
    joinUrl,
    memberCourseStats,
    ownClassProgress,
    readClassCache,
    rememberClasses,
    rememberJoined,
    relativeTime,
} from "~/lib/classroom";
import { EMPTY_PROGRESS } from "~/lib/progress";

import { SQL_LEVEL_IDS } from "../../../../worker/src/catalogs/sql";

const T = "2026-03-02T09:00:00.000Z";

function summary(id: number, name: string, levels: string[] = [...SQL_LEVEL_IDS]): StudentClassSummary {
    return { id, app: "sql", name, teacher: "Frau_Lehmann", note: "", levels, dueAt: null, joinedAt: T };
}

afterEach(() => localStorage.clear());

describe("classCourses", () => {
    it("splits the whole SQL catalog into the two courses, in course order", () => {
        const groups = classCourses(SQL_LEVEL_IDS);
        expect(groups.map(group => group.course.id)).toEqual(COURSES.map(course => course.id));
        for (const group of groups) {
            expect(group.entries.map(entry => entry.level.id)).toEqual(
                courseLevels(group.course).map(entry => entry.level.id),
            );
        }
    });

    it("keeps only the class's levels, in the course's order, and drops ids the game does not know", () => {
        const groups = classCourses(["where", "no-such-level", "select-all"]);
        expect(groups).toHaveLength(1);
        expect(groups[0]!.entries.map(entry => entry.level.id)).toEqual(["select-all", "where"]);
        expect(classCourses([])).toEqual([]);
    });
});

describe("memberCourseStats", () => {
    it("counts what a learner finished in one course, their stars and where they are", () => {
        const [beginner, advanced] = classCourses(SQL_LEVEL_IDS);
        const member: MemberProgress = {
            username: "anna",
            joinedAt: T,
            lastActiveAt: T,
            current: "where",
            completed: {
                "select-all": { at: T, stars: 3 },
                distinct: { at: T, stars: 2 },
                "group-by": { at: T, stars: 1 },
            },
        };
        const inBeginner = memberCourseStats(member, beginner!);
        expect(inBeginner).toMatchObject({ done: 2, total: beginner!.entries.length, stars: 5 });
        expect(inBeginner.current?.level.id).toBe("where");
        const inAdvanced = memberCourseStats(member, advanced!);
        expect(inAdvanced).toMatchObject({ done: 1, stars: 1, current: undefined });
    });
});

describe("ownClassProgress", () => {
    it("says how far this device is on the class's levels and what comes next", () => {
        const progress = { ...EMPTY_PROGRESS, levels: { "select-all": { stars: 3 as const, at: T } } };
        const own = ownClassProgress(["select-all", "pick-columns"], progress);
        expect(own).toMatchObject({ done: 1, total: 2 });
        expect(own.next?.level.id).toBe("pick-columns");
    });
});

describe("links", () => {
    it("carries the code as a query parameter, which a static export can serve", () => {
        expect(joinPath("ABCDEFGH")).toBe("/classroom/join/?code=ABCDEFGH");
        expect(joinUrl("ABCDEFGH", "https://sql.example")).toBe("https://sql.example/classroom/join/?code=ABCDEFGH");
        expect(gitJoinUrl("ABCDEFGH")).toBe("https://gitmastery.me/classroom/join/?code=ABCDEFGH");
    });
});

describe("errorKey", () => {
    it("has a sentence for each code the Worker answers, and a general one for the rest", () => {
        expect(errorKey({ code: "class_closed" })).toBe("classroom.error.class_closed");
        expect(errorKey({ code: "member_of_classes" })).toBe("classroom.error.member_of_classes");
        expect(errorKey({ code: "unknown_app" })).toBe("classroom.error.server_outdated");
        expect(errorKey({ code: "teapot" })).toBe("classroom.error.unknown");
        expect(errorKey({ code: "toString" })).toBe("classroom.error.unknown");
    });
});

describe("relativeTime", () => {
    const now = Date.parse("2026-03-05T09:00:00.000Z");
    it("says how long ago in the active language", () => {
        expect(relativeTime("2026-03-02T09:00:00.000Z", now, "en")).toBe("3 days ago");
        expect(relativeTime("2026-03-02T09:00:00.000Z", now, "de")).toBe("vor 3 Tagen");
        expect(relativeTime("2026-03-05T08:00:00.000Z", now, "en")).toBe("1 hour ago");
        expect(relativeTime("2026-03-05T08:59:40.000Z", now, "en")).toBe("now");
    });
});

describe("the class bar's cache", () => {
    it("remembers the classes per account and never shows them to another one", () => {
        rememberClasses("anna", [summary(1, "SQL 9a")]);
        expect(cachedClassFor(readClassCache(), "anna")?.name).toBe("SQL 9a");
        expect(cachedClassFor(readClassCache(), "bob")).toBeNull();
        expect(cachedClassFor(readClassCache(), null)).toBeNull();
    });

    it("puts a class just joined first and drops a class just left", () => {
        rememberClasses("anna", [summary(1, "SQL 9a")]);
        rememberJoined("anna", summary(2, "Info-AG"));
        expect(cachedClassFor(readClassCache(), "anna")?.id).toBe(2);
        forgetClass(2);
        expect(cachedClassFor(readClassCache(), "anna")?.id).toBe(1);
        forgetClass(1);
        expect(cachedClassFor(readClassCache(), "anna")).toBeNull();
    });

    it("reads a damaged cache as no class", () => {
        localStorage.setItem("sql-mastery-classes", "{not json");
        expect(cachedClassFor(readClassCache(), "anna")).toBeNull();
        localStorage.setItem("sql-mastery-classes", JSON.stringify({ username: "anna", classes: [{ id: "x" }] }));
        expect(cachedClassFor(readClassCache(), "anna")).toBeNull();
    });
});
