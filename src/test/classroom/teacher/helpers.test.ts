import { describe, expect, it } from "vitest";

import {
    dateInputValue,
    endOfLocalDay,
    formatDate,
    pluralKey,
    relativeTime,
} from "~/components/classroom/teacher/format";
import { sortMembers } from "~/components/classroom/teacher/progress";
import { AUTO_REFRESH_MS, IDLE_STOP_MS, shouldAutoRefresh } from "~/components/classroom/teacher/autoRefresh";
import {
    cleanName,
    sameSettings,
    settingsFromDetail,
    settingsPatch,
    type SettingsValues,
} from "~/components/classroom/teacher/settings";
import type { MemberProgress, TeacherClassDetail } from "~/lib/classroomApi";

const NOW = Date.parse("2026-12-03T12:00:00Z");
const ago = (ms: number) => new Date(NOW - ms).toISOString();
const MIN = 60_000;
const HOUR = 60 * MIN;
const DAY = 24 * HOUR;

describe("relativeTime", () => {
    it("says now for anything under a minute, and for clock skew into the future", () => {
        expect(relativeTime(ago(0), NOW, "en")).toBe("now");
        expect(relativeTime(ago(59_000), NOW, "en")).toBe("now");
        expect(relativeTime(new Date(NOW + 5 * MIN).toISOString(), NOW, "en")).toBe("now");
    });

    it("picks the largest whole unit", () => {
        expect(relativeTime(ago(5 * MIN), NOW, "en")).toBe("5 minutes ago");
        expect(relativeTime(ago(3 * HOUR), NOW, "en")).toBe("3 hours ago");
        expect(relativeTime(ago(DAY), NOW, "en")).toBe("yesterday");
        expect(relativeTime(ago(3 * DAY), NOW, "en")).toBe("3 days ago");
        expect(relativeTime(ago(14 * DAY), NOW, "en")).toBe("2 weeks ago");
        expect(relativeTime(ago(90 * DAY), NOW, "en")).toBe("3 months ago");
        expect(relativeTime(ago(800 * DAY), NOW, "en")).toBe("2 years ago");
    });

    it("speaks the reader's language", () => {
        expect(relativeTime(ago(5 * MIN), NOW, "de")).toBe("vor 5 Minuten");
        expect(relativeTime(ago(DAY), NOW, "de")).toBe("gestern");
    });

    it("returns an empty string for garbage", () => {
        expect(relativeTime("not a date", NOW, "en")).toBe("");
    });
});

describe("formatDate", () => {
    it("formats in the reader's language and ignores garbage", () => {
        expect(formatDate("2026-12-03T12:00:00Z", "en", { year: "numeric", month: "long", timeZone: "UTC" })).toBe(
            "December 2026",
        );
        expect(formatDate("2026-12-03T12:00:00Z", "de", { year: "numeric", month: "long", timeZone: "UTC" })).toBe(
            "Dezember 2026",
        );
        expect(formatDate("nope", "en")).toBe("");
    });
});

describe("deadline dates", () => {
    it("stores a picked day as its last local millisecond", () => {
        const iso = endOfLocalDay("2026-12-12")!;
        const date = new Date(iso);
        expect([date.getFullYear(), date.getMonth(), date.getDate()]).toEqual([2026, 11, 12]);
        expect([date.getHours(), date.getMinutes(), date.getSeconds(), date.getMilliseconds()]).toEqual([
            23, 59, 59, 999,
        ]);
    });

    it("round-trips through the date input", () => {
        expect(dateInputValue(endOfLocalDay("2027-02-28"))).toBe("2027-02-28");
        expect(dateInputValue(null)).toBe("");
        expect(dateInputValue("garbage")).toBe("");
    });

    it("rejects empty, malformed and impossible dates", () => {
        for (const value of ["", "2026-2-1", "2026-02-30", "2026-13-01", "12.12.2026"]) {
            expect(endOfLocalDay(value)).toBeNull();
        }
    });
});

describe("pluralKey", () => {
    const has = (key: string) => key.endsWith(".one") || key.endsWith(".other");

    it("picks the language's plural form", () => {
        expect(pluralKey("en", "x", 1, has)).toBe("x.one");
        expect(pluralKey("en", "x", 0, has)).toBe("x.other");
        expect(pluralKey("de", "x", 2, has)).toBe("x.other");
    });

    it("falls back to .other for forms a file does not define", () => {
        // Arabic has a "few" form; a file with only one/other still gets a string.
        expect(pluralKey("ar", "x", 3, has)).toBe("x.other");
    });
});

function member(username: string, done: string[], lastActiveAt: string | null = null): MemberProgress {
    return {
        username,
        joinedAt: ago(30 * DAY),
        lastActiveAt,
        current: null,
        completed: Object.fromEntries(done.map(ref => [ref, { at: ago(DAY), stars: 1 }])),
    };
}

describe("sortMembers", () => {
    const levels = ["intro/1", "intro/2", "intro/3"];
    const members = [
        member("zoe", ["intro/1"], ago(HOUR)),
        member("Émile", ["intro/1", "intro/2"]),
        member("adam", ["intro/1"], ago(DAY)),
        member("bea", ["intro/1", "intro/2", "intro/3"], ago(2 * DAY)),
        member("carl", []),
    ];

    it("sorts by name the way a class list reads, ignoring case and accents", () => {
        expect(sortMembers(members, levels, "name", "en").map(m => m.username)).toEqual([
            "adam",
            "bea",
            "carl",
            "Émile",
            "zoe",
        ]);
    });

    it("sorts by progress, then by who was active last, then by name", () => {
        expect(sortMembers(members, levels, "progress", "en").map(m => m.username)).toEqual([
            "bea",
            "Émile",
            "zoe",
            "adam",
            "carl",
        ]);
    });

    it("only counts levels that are part of the class", () => {
        const outside = member("dan", ["files/1", "files/2", "files/3", "files/4"]);
        expect(sortMembers([outside, members[0]!], levels, "progress", "en")[0]!.username).toBe("zoe");
    });

    it("does not reorder its input", () => {
        const copy = [...members];
        sortMembers(members, levels, "progress", "en");
        expect(members).toEqual(copy);
    });
});

describe("settings", () => {
    const detail: TeacherClassDetail = {
        id: 7,
        code: "ABCDEFGH",
        name: "10b Informatik",
        note: "",
        levels: [],
        sequential: false,
        joinOpen: true,
        dueAt: endOfLocalDay("2026-12-12"),
        graphVisible: true,
        graphInteractive: true,
        visualMode: true,
        createdAt: ago(DAY),
        updatedAt: ago(DAY),
        members: [],
    };
    const saved = settingsFromDetail(detail);

    it("reads the deadline as the picked day", () => {
        expect(saved.due).toBe("2026-12-12");
    });

    it("cleans names like the Worker does", () => {
        expect(cleanName("  10b \n  Informatik ")).toBe("10b Informatik");
    });

    it("compares every field", () => {
        expect(sameSettings(saved, { ...saved })).toBe(true);
        for (const change of [
            { name: "x" },
            { note: "x" },
            { due: "" },
            { sequential: true },
            { joinOpen: false },
            { graphVisible: false },
            { graphInteractive: false },
        ]) {
            expect(sameSettings(saved, { ...saved, ...change } as SettingsValues)).toBe(false);
        }
    });

    it("patches only what changed", () => {
        expect(settingsPatch(saved, saved)).toEqual({});
        expect(settingsPatch({ ...saved, name: "  Neue   Klasse " }, saved)).toEqual({ name: "Neue Klasse" });
        expect(settingsPatch({ ...saved, note: " Bis Freitag! \n" }, saved)).toEqual({ note: "Bis Freitag!" });
        expect(settingsPatch({ ...saved, sequential: true, joinOpen: false }, saved)).toEqual({
            sequential: true,
            joinOpen: false,
        });
        expect(settingsPatch({ ...saved, graphInteractive: false }, saved)).toEqual({ graphInteractive: false });
        expect(settingsPatch({ ...saved, visualMode: false }, saved)).toEqual({ visualMode: false });
        expect(settingsPatch({ ...saved, graphVisible: false, graphInteractive: false }, saved)).toEqual({
            graphVisible: false,
            graphInteractive: false,
        });
    });

    it("reads the graph settings from the class", () => {
        expect(settingsFromDetail({ ...detail, graphVisible: false, graphInteractive: true })).toMatchObject({
            graphVisible: false,
            graphInteractive: true,
        });
    });

    it("sends a cleared deadline as null and a new one as the end of that day", () => {
        expect(settingsPatch({ ...saved, due: "" }, saved)).toEqual({ dueAt: null });
        expect(settingsPatch({ ...saved, due: "2027-01-15" }, saved)).toEqual({ dueAt: endOfLocalDay("2027-01-15") });
    });
});

describe("refreshing the progress on its own", () => {
    // A load and a touch just now, on a visible page; each case moves one of them.
    const at = (overrides: Partial<Parameters<typeof shouldAutoRefresh>[0]> = {}) =>
        shouldAutoRefresh({ now: NOW, lastLoadAt: NOW, lastInteractionAt: NOW, visible: true, ...overrides });

    it("happens every three minutes", () => {
        expect(AUTO_REFRESH_MS).toBe(3 * MIN);
        expect(at()).toBe(false);
        expect(at({ lastLoadAt: NOW - AUTO_REFRESH_MS + 1 })).toBe(false);
        expect(at({ lastLoadAt: NOW - AUTO_REFRESH_MS })).toBe(true);
        expect(at({ lastLoadAt: NOW - 5 * HOUR })).toBe(true);
    });

    it("never happens while the page is hidden", () => {
        expect(at({ lastLoadAt: NOW - HOUR, visible: false })).toBe(false);
    });

    it("stops an hour and a half after the last touch, however stale the data", () => {
        expect(IDLE_STOP_MS).toBe(90 * MIN);
        expect(at({ lastLoadAt: NOW - HOUR, lastInteractionAt: NOW - IDLE_STOP_MS + 1 })).toBe(true);
        expect(at({ lastLoadAt: NOW - HOUR, lastInteractionAt: NOW - IDLE_STOP_MS })).toBe(false);
        expect(at({ lastLoadAt: NOW - DAY, lastInteractionAt: NOW - DAY })).toBe(false);
    });

    it("carries on as soon as someone touches the page again", () => {
        expect(at({ lastLoadAt: NOW - DAY, lastInteractionAt: NOW })).toBe(true);
    });
});
