import { describe, expect, it } from "vitest";

import { SEASONAL_EVENTS as GAME_EVENTS, seasonalCoinMultiplierAt as gameMultiplierAt } from "~/lib/seasonalEvents";
import {
    SEASONAL_EVENTS as WORKER_EVENTS,
    SHOP_PRICES,
    seasonalCoinMultiplierAt as workerMultiplierAt,
} from "../../../../../worker/src/catalog";

/**
 * The game and the account Worker must agree on every seasonal window to the millisecond.
 *
 * The game doubles coins the moment they are earned; the Worker re-prices the same fact when it
 * syncs and the client adopts the Worker's total wholesale. If the two disagreed about when
 * December starts, a signed-in player who cleared a level at 00:30 on 1 December would watch their
 * balance drop by ten coins on the next sync. The calendar therefore exists twice, like the rest
 * of the catalog, and this checks the copy instead of trusting it — first the tables, then the two
 * implementations side by side.
 */
describe("the Worker's seasonal calendar matches the game's", () => {
    it("has the same events, windows and limited themes", () => {
        const fromGame = GAME_EVENTS.map(event => ({
            id: event.id,
            start: [event.start.month, event.start.day],
            end: [event.end.month, event.end.day],
            themeItem: event.themeId,
        }));
        const fromWorker = WORKER_EVENTS.map(event => ({
            id: event.id,
            start: [...event.start],
            end: [...event.end],
            themeItem: event.themeItem,
        }));

        expect(fromWorker).toEqual(fromGame);
    });

    it("prices every limited theme as an ordinary shop item", () => {
        for (const event of WORKER_EVENTS) {
            expect(SHOP_PRICES[event.themeItem]).toBeGreaterThan(0);
        }
    });

    it("doubles coins at exactly the same instants, hour by hour across two years", () => {
        const mismatches: string[] = [];
        for (let t = Date.UTC(2026, 0, 1); t < Date.UTC(2028, 0, 1); t += 60 * 60 * 1000) {
            if (gameMultiplierAt(t) !== workerMultiplierAt(t)) mismatches.push(new Date(t).toISOString());
        }
        expect(mismatches).toEqual([]);
    });

    it("agrees on the millisecond either side of every boundary", () => {
        for (const event of GAME_EVENTS) {
            for (const year of [2026, 2027, 2028]) {
                const start = Date.UTC(year, event.start.month - 1, event.start.day);
                const end = Date.UTC(year, event.end.month - 1, event.end.day + 1);
                for (const instant of [start - 1, start, end - 1, end]) {
                    expect(workerMultiplierAt(instant), new Date(instant).toISOString()).toBe(
                        gameMultiplierAt(instant),
                    );
                }
            }
        }
    });
});
