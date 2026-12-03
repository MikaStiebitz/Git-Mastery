import { describe, expect, it } from "vitest";

import {
    SEASONAL_EVENTS,
    activeEventAt,
    coinMultiplier,
    eventForTheme,
    findEvent,
    formatCount,
    formatEventDate,
    formatMultiplier,
    formatTimeLeft,
    gitAgeAt,
    lastDayOf,
    nextWindow,
    seasonalBonus,
    seasonalCoinMultiplierAt,
    seasonalOffer,
    timeLeftParts,
    windowAt,
    windowInYear,
    windowProgress,
    type SeasonalEvent,
} from "~/lib/seasonalEvents";

/**
 * Seasonal events are calendar arithmetic, and calendar arithmetic is where off-by-one bugs live:
 * the last millisecond of a window, the first millisecond after it, the night a window crosses
 * New Year. These pin every edge, in UTC, because UTC is what the Worker prices in.
 */

const utc = (iso: string) => Date.parse(iso);
const DAY = 24 * 60 * 60 * 1000;

describe("the event calendar", () => {
    it("defines Code Freeze, Git Birthday and Open Source October, each with its own limited theme", () => {
        expect(SEASONAL_EVENTS.map(event => event.id).sort()).toEqual([
            "code-freeze",
            "git-birthday",
            "open-source-october",
        ]);
        const themes = SEASONAL_EVENTS.map(event => event.themeId);
        expect(new Set(themes).size).toBe(themes.length);
    });

    it("never lets two events overlap, so a day is never doubled twice over", () => {
        // Walk two whole years hour by hour; at most one event may be live at any instant.
        for (let t = utc("2026-01-01T00:00:00Z"); t < utc("2028-01-01T00:00:00Z"); t += 60 * 60 * 1000) {
            const live = SEASONAL_EVENTS.filter(event => windowAt(event, t) !== null);
            expect(live.length).toBeLessThanOrEqual(1);
        }
    });

    it("starts Git Birthday on the anniversary of Git's first commit", () => {
        expect(findEvent("git-birthday")?.start).toEqual({ month: 4, day: 7 });
    });

    it("finds an event by its limited theme", () => {
        expect(eventForTheme("frost-terminal")?.id).toBe("code-freeze");
        expect(eventForTheme("golden-terminal")).toBeUndefined();
    });
});

describe("event windows are whole UTC days, start and end inclusive", () => {
    const cases: [string, string, string | null][] = [
        // [label, instant, expected live event]
        ["the last millisecond before Code Freeze", "2026-11-30T23:59:59.999Z", null],
        ["the first millisecond of Code Freeze", "2026-12-01T00:00:00.000Z", "code-freeze"],
        ["the day this feature shipped", "2026-12-03T12:00:00.000Z", "code-freeze"],
        ["the last millisecond of Code Freeze", "2026-12-31T23:59:59.999Z", "code-freeze"],
        ["New Year, UTC", "2027-01-01T00:00:00.000Z", null],
        ["the day before Git's birthday", "2027-04-06T23:59:59.999Z", null],
        ["Git's birthday", "2027-04-07T00:00:00.000Z", "git-birthday"],
        ["the last day of the birthday week", "2027-04-13T23:59:59.999Z", "git-birthday"],
        ["the day after the birthday week", "2027-04-14T00:00:00.000Z", null],
        ["the first of October", "2027-10-01T00:00:00.000Z", "open-source-october"],
        ["Halloween night", "2027-10-31T23:59:59.999Z", "open-source-october"],
        ["the first of November", "2027-11-01T00:00:00.000Z", null],
        ["midsummer", "2027-06-21T12:00:00.000Z", null],
    ];

    it.each(cases)("%s (%s) → %s", (_label, iso, expected) => {
        expect(activeEventAt(utc(iso))?.event.id ?? null).toBe(expected);
    });

    it("judges by UTC, not by the player's wall clock", () => {
        // 00:30 on New Year's Day in Berlin is still 23:30 on 31 December in UTC.
        const berlinNewYear = Date.parse("2027-01-01T00:30:00+01:00");
        expect(activeEventAt(berlinNewYear)?.event.id).toBe("code-freeze");
    });

    it("reports the window it found, end exclusive", () => {
        const live = activeEventAt(utc("2026-12-03T12:00:00Z"));
        expect(live?.window).toEqual({ start: utc("2026-12-01T00:00:00Z"), end: utc("2027-01-01T00:00:00Z") });
    });
});

describe("a window that crosses New Year", () => {
    // None of today's events wraps, but a "Code Freeze" from 20 December to 6 January easily
    // could, and the arithmetic has to be right before anyone reaches for it.
    const wrapping: SeasonalEvent = {
        id: "code-freeze",
        start: { month: 12, day: 20 },
        end: { month: 1, day: 6 },
        themeId: "frost-terminal",
    };

    it("opens in December and closes in January of the next year", () => {
        expect(windowInYear(wrapping, 2026)).toEqual({
            start: utc("2026-12-20T00:00:00Z"),
            end: utc("2027-01-07T00:00:00Z"),
        });
    });

    it.each([
        ["2026-12-19T23:59:59.999Z", false],
        ["2026-12-20T00:00:00.000Z", true],
        ["2026-12-31T23:59:59.999Z", true],
        ["2027-01-01T00:00:00.000Z", true],
        ["2027-01-06T23:59:59.999Z", true],
        ["2027-01-07T00:00:00.000Z", false],
    ])("at %s is live: %s", (iso, live) => {
        expect(windowAt(wrapping, utc(iso)) !== null).toBe(live);
        expect(activeEventAt(utc(iso), [wrapping]) !== null).toBe(live);
    });

    it("finds the January half of the window that opened the previous December", () => {
        expect(windowAt(wrapping, utc("2027-01-03T00:00:00Z"))).toEqual({
            start: utc("2026-12-20T00:00:00Z"),
            end: utc("2027-01-07T00:00:00Z"),
        });
    });
});

describe("the next window", () => {
    const birthday = findEvent("git-birthday")!;

    it("is the live window while the event runs", () => {
        expect(nextWindow(birthday, utc("2027-04-09T00:00:00Z")).start).toBe(utc("2027-04-07T00:00:00Z"));
    });

    it("is later this year before the event", () => {
        expect(nextWindow(birthday, utc("2027-02-01T00:00:00Z")).start).toBe(utc("2027-04-07T00:00:00Z"));
    });

    it("is next year once this year's has passed", () => {
        expect(nextWindow(birthday, utc("2026-12-03T00:00:00Z")).start).toBe(utc("2027-04-07T00:00:00Z"));
        expect(nextWindow(birthday, utc("2027-04-14T00:00:00Z")).start).toBe(utc("2028-04-07T00:00:00Z"));
    });
});

describe("the coin multiplier", () => {
    it("doubles coins inside an event and nowhere else", () => {
        expect(seasonalCoinMultiplierAt(utc("2026-12-15T00:00:00Z"))).toBe(2);
        expect(seasonalCoinMultiplierAt(utc("2026-11-15T00:00:00Z"))).toBe(1);
    });

    it.each([
        [false, false, 1],
        [true, false, 2],
        [false, true, 2],
        // Not 4: an event does not stack with the Double XP item, so 2x stays the ceiling.
        [true, true, 2],
    ] as const)("double XP %s, event %s → %s×", (doubleXp, event, expected) => {
        expect(coinMultiplier(doubleXp, event)).toBe(expected);
    });
});

describe("what the shop does with a limited theme", () => {
    const frost = findEvent("code-freeze")!;
    const december = utc("2026-12-10T00:00:00Z");
    const june = utc("2027-06-10T00:00:00Z");

    it("sells it while its event runs", () => {
        expect(seasonalOffer(frost, false, december)).toBe("on-sale");
    });

    it("keeps it out of sale, as a teaser, the rest of the year", () => {
        expect(seasonalOffer(frost, false, june)).toBe("teaser");
    });

    it("keeps a bought one owned forever, in and out of season", () => {
        expect(seasonalOffer(frost, true, december)).toBe("owned");
        expect(seasonalOffer(frost, true, june)).toBe("owned");
    });
});

describe("time left, in human units", () => {
    it.each([
        [28 * DAY + 3 * 60 * 60 * 1000, { value: 29, unit: "day" }],
        [2 * DAY, { value: 2, unit: "day" }],
        [DAY + 1, { value: 2, unit: "day" }],
        [DAY, { value: 24, unit: "hour" }],
        [5 * 60 * 60 * 1000 + 1, { value: 6, unit: "hour" }],
        [60 * 60 * 1000, { value: 60, unit: "minute" }],
        [90 * 1000, { value: 2, unit: "minute" }],
        // Rounded up, so a running event never claims "0 minutes left".
        [1, { value: 1, unit: "minute" }],
    ] as const)("%i ms → %o", (ms, expected) => {
        expect(timeLeftParts(ms)).toEqual(expected);
    });

    it("never goes below one minute or negative", () => {
        expect(timeLeftParts(0)).toEqual({ value: 0, unit: "minute" });
        expect(timeLeftParts(-5000)).toEqual({ value: 0, unit: "minute" });
    });

    it("spells the unit in the player's language", () => {
        expect(formatTimeLeft(28 * DAY, "en")).toBe("28 days");
        expect(formatTimeLeft(28 * DAY, "de")).toBe("28 Tage");
        expect(formatTimeLeft(DAY + 1, "tr")).toBe("2 gün");
        expect(formatTimeLeft(3 * 60 * 60 * 1000, "es")).toBe("3 horas");
        expect(formatTimeLeft(3 * 60 * 60 * 1000, "pt-BR")).toBe("3 horas");
        expect(formatTimeLeft(60 * 1000, "en")).toBe("1 minute");
    });

    // Every other number in the game is Latin, so Persian's "۲۸" would sit next to a "200" balance.
    it("writes Latin digits in every language, Persian and Hindi included", () => {
        expect(formatTimeLeft(28 * DAY, "fa")).toContain("28");
        expect(formatTimeLeft(28 * DAY, "fa")).not.toMatch(/[۰-۹]/);
        expect(formatTimeLeft(28 * DAY, "hi")).toContain("28");
    });
});

describe("event dates, in the player's language", () => {
    it("formats a UTC day without drifting into the neighbouring day", () => {
        // 31 December 00:00 UTC is still 30 December in New York; the event's last day is the 31st.
        expect(formatEventDate(utc("2026-12-31T00:00:00Z"), "en")).toBe("December 31");
        expect(formatEventDate(utc("2026-12-31T00:00:00Z"), "de")).toBe("31. Dezember");
        expect(formatEventDate(utc("2027-04-07T00:00:00Z"), "es")).toBe("7 de abril");
        expect(formatEventDate(utc("2027-04-07T00:00:00Z"), "pt-BR")).toBe("7 de abril");
    });

    it("keeps Persian dates Gregorian and in Latin digits", () => {
        const date = formatEventDate(utc("2026-12-31T00:00:00Z"), "fa");
        expect(date).toContain("31");
        expect(date).not.toMatch(/[۰-۹]/);
        expect(formatEventDate(utc("2005-04-07T00:00:00Z"), "fa", true)).toContain("2005");
    });
});

describe("the banner's progress rail", () => {
    const window = { start: utc("2026-12-01T00:00:00Z"), end: utc("2027-01-01T00:00:00Z") };

    it("runs from 0 at the first instant to 1 at the end, clamped outside", () => {
        expect(windowProgress(window, window.start)).toBe(0);
        expect(windowProgress(window, window.end)).toBe(1);
        expect(windowProgress(window, window.start - DAY)).toBe(0);
        expect(windowProgress(window, window.end + DAY)).toBe(1);
        expect(windowProgress(window, window.start + (window.end - window.start) / 2)).toBeCloseTo(0.5);
    });

    it("names the last day, not the midnight after it", () => {
        expect(lastDayOf(window)).toBe(utc("2026-12-31T00:00:00Z"));
    });
});

describe("small formatting helpers", () => {
    it("writes the multiplier in the same Latin digits as the coin amount beside it", () => {
        expect(formatMultiplier(2, "en")).toBe("2×");
        expect(formatMultiplier(2, "fa")).toBe("2×");
        expect(formatCount(21, "fa")).toBe("21");
    });

    it("counts Git's age from its first commit in 2005", () => {
        const birthday = findEvent("git-birthday")!;
        expect(gitAgeAt(windowInYear(birthday, 2027))).toBe(22);
    });
});

/**
 * The terminal's "Code Freeze: +20 coins instead of +10" line credits the event, so it must only
 * appear when the event is what doubled the payout. Under Double XP the coins were doubled anyway,
 * and thanking the event would contradict "the two don't stack".
 */
describe("crediting the event for a payout", () => {
    it.each([
        ["an event alone doubled it", 20, 2, { seasonal: true, doubleXp: false }, { coins: 20, base: 10 }],
        ["Double XP doubled it too", 20, 2, { seasonal: true, doubleXp: true }, null],
        ["Double XP alone doubled it", 20, 2, { seasonal: false, doubleXp: true }, null],
        ["nothing doubled it", 10, 1, { seasonal: false, doubleXp: false }, null],
        ["nothing was earned (a replay)", 0, 2, { seasonal: true, doubleXp: false }, null],
    ] as const)("%s → %o", (_label, earned, multiplier, state, expected) => {
        expect(seasonalBonus(earned, multiplier, state)).toEqual(expected);
    });
});
