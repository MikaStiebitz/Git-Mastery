import { describe, expect, it } from "vitest";
import {
    CLICK_SNOOZE_DAYS,
    MIN_COMPLETED_LEVELS,
    afterClick,
    afterShown,
    freshState,
    isNudgeDue,
    snoozeDaysAfter,
    type NudgeInput,
} from "~/lib/support/nudge";

const DAY = 24 * 60 * 60 * 1000;
const start = new Date("2026-12-04T10:00:00Z");
const later = (ms: number) => new Date(start.getTime() + ms);

function input(overrides: Partial<NudgeInput> = {}): NudgeInput {
    return {
        completedLevels: MIN_COMPLETED_LEVELS,
        isSupporter: false,
        inClass: false,
        state: freshState(start),
        now: later(11 * 60 * 1000),
        ...overrides,
    };
}

describe("support nudge schedule", () => {
    it("waits until the player solved a handful of levels", () => {
        expect(isNudgeDue(input({ completedLevels: MIN_COMPLETED_LEVELS - 1 }))).toBe(false);
        expect(isNudgeDue(input())).toBe(true);
    });

    it("leaves the first minutes of a visit alone", () => {
        expect(isNudgeDue(input({ now: later(5 * 60 * 1000) }))).toBe(false);
        expect(isNudgeDue(input({ now: later(10 * 60 * 1000) }))).toBe(true);
    });

    it("never asks a supporter or a pupil in a class", () => {
        expect(isNudgeDue(input({ isSupporter: true }))).toBe(false);
        expect(isNudgeDue(input({ inClass: true }))).toBe(false);
    });

    it("counts every showing, answered or not, and waits longer each time", () => {
        expect([1, 2, 3, 4, 5, 6, 40].map(snoozeDaysAfter)).toEqual([2, 5, 10, 21, 30, 30, 30]);

        let state = freshState(start);
        let now = later(11 * 60 * 1000);
        const gaps: number[] = [];
        for (let i = 0; i < 6; i++) {
            expect(isNudgeDue(input({ state, now }))).toBe(true);
            state = afterShown(state, now);
            const until = Date.parse(state.snoozeUntil!);
            gaps.push(Math.round((until - now.getTime()) / DAY));
            // One minute before the snooze ends it is still quiet; at the end it is due again.
            expect(isNudgeDue(input({ state, now: new Date(until - 60_000) }))).toBe(false);
            now = new Date(until);
        }
        expect(gaps).toEqual([2, 5, 10, 21, 30, 30]);
        expect(state.shown).toBe(6);
    });

    it("gives a player who opened a sponsor link two months of peace", () => {
        const shown = afterShown(freshState(start), later(11 * 60 * 1000));
        const followed = afterClick(shown, later(12 * 60 * 1000));
        const until = Date.parse(followed.snoozeUntil!);
        expect(Math.round((until - later(12 * 60 * 1000).getTime()) / DAY)).toBe(CLICK_SNOOZE_DAYS);
        expect(followed.shown).toBe(1);
    });
});
