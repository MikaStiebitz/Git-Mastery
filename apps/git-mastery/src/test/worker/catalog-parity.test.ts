import { readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { describe, it, expect } from "vitest";

import { allStages } from "~/levels";
import { MINIGAMES } from "~/components/minigames/registry";
import { SEASONAL_EVENTS, coinMultiplier } from "~/lib/seasonalEvents";
import { maxScore as reflogRescueMaxScore } from "~/lib/reflogRescue";
import {
    LEVEL_COINS,
    LEVEL_SCORE,
    MAX_COIN_MULTIPLIER,
    MINIGAME_COINS,
    MINIGAME_SCORE_CEILING,
    SHOP_PRICES,
    STAGE_LEVELS,
    maxEarnableCoins,
} from "../../../../../worker/src/catalog";

/** The app's own folder (apps/git-mastery) and the repository root, independent of the test's cwd. */
const APP_ROOT = resolve(__dirname, "../../..");
const REPO_ROOT = resolve(APP_ROOT, "../..");

/**
 * The Worker's economy has to be the game's economy.
 *
 * The account server prices every reward from its own hardcoded table, because a client that could
 * state a price could state any price. The cost of that decision is that the table exists twice —
 * once in the game, once in `worker/src/catalog.ts` — and a copy that drifts is worse than no copy
 * at all: a level the server has not heard of records a real completion at no reward, and a shop
 * item it does not know is handed out free.
 *
 * So the duplication is checked rather than trusted. Add a level, a stage, a minigame or a shop
 * item without updating the Worker and this fails, in the same CI run that would otherwise have
 * shipped it.
 */

/** Shop prices, read from the component that renders them. */
function shopPricesFromSource(): Record<string, number> {
    // Read as text rather than imported: Shop.tsx builds its list inside a React component, with
    // JSX icons and `t()` calls that need a rendering context this test has no reason to create.
    const source = readFileSync(join(APP_ROOT, "src/components/Shop.tsx"), "utf8");

    const prices: Record<string, number> = {};
    const entry = /id:\s*"([a-z0-9-]+)"[\s\S]{0,400}?price:\s*(\d+)/g;
    let match: RegExpExecArray | null;
    while ((match = entry.exec(source)) !== null) {
        prices[match[1]!] = Number(match[2]);
    }
    return prices;
}

describe("the Worker's catalog matches the game", () => {
    it("knows every stage, with exactly the levels that stage defines", () => {
        const fromGame: Record<string, number[]> = {};
        for (const stage of Object.values(allStages)) {
            fromGame[stage.id] = Object.keys(stage.levels)
                .map(Number)
                .sort((a, b) => a - b);
        }

        const fromCatalog = Object.fromEntries(
            Object.entries(STAGE_LEVELS).map(([stage, levels]) => [stage, [...levels]]),
        );

        expect(fromCatalog).toEqual(fromGame);
    });

    it("knows every minigame, at the coins the arcade advertises", () => {
        const fromGame = Object.fromEntries(MINIGAMES.map(game => [game.id, game.coins]));
        expect({ ...MINIGAME_COINS }).toEqual(fromGame);
    });

    it("knows every shop item, at the price the shop charges", () => {
        const fromShop = shopPricesFromSource();

        // A sanity check on the regex itself: if Shop.tsx is ever restructured so that this stops
        // matching, the test must fail loudly rather than silently comparing two empty objects.
        expect(Object.keys(fromShop).length).toBeGreaterThan(5);
        expect({ ...SHOP_PRICES }).toEqual(fromShop);
    });

    it("caps Reflog Rescue at the highest score its rules can produce", () => {
        // The ceiling clamps leaderboard claims. Below the real maximum it would clamp a perfect
        // run; above it, it would accept a score no run can reach.
        expect(MINIGAME_SCORE_CEILING["reflog-rescue"]).toBe(reflogRescueMaxScore());
    });

    it("pays a level what ProgressManager pays a level", () => {
        // `completeLevel(stage, level, score = 10)` is called without an explicit score everywhere
        // in the app, so the default is the real per-level award.
        expect(LEVEL_SCORE).toBe(10);
        expect(LEVEL_COINS).toBe(10);
    });
});

describe("the economy ceiling", () => {
    /**
     * The number that makes the whole design work: a finite key space means a finite maximum, so
     * the cap is arithmetic rather than something anyone has to enforce. Pinned here so a pricing
     * change that widens it has to be a deliberate edit to this line.
     */
    it("is 785 coins, below the 805 the permanent shop costs and the 1,045 of the whole shop", () => {
        const shopTotal = Object.values(SHOP_PRICES).reduce((sum, price) => sum + price, 0);

        expect(maxEarnableCoins()).toBe(785);
        // 805 for the permanent items plus 3 x 80 for the limited seasonal themes.
        expect(shopTotal).toBe(1045);
        expect(maxEarnableCoins()).toBeLessThan(shopTotal);
    });

    it("stays below the permanent items alone, without counting the limited themes", () => {
        // A limited theme is on sale a few weeks a year, and the Worker charges it no more than the
        // balance can cover, so it cannot be what keeps a full-price player from owning everything.
        const limited = new Set<string>(SEASONAL_EVENTS.map(event => event.themeId));
        const regularTotal = Object.entries(SHOP_PRICES)
            .filter(([id]) => !limited.has(id))
            .reduce((sum, [, price]) => sum + price, 0);

        expect(limited.size).toBe(3);
        expect(regularTotal).toBe(805);
        expect(maxEarnableCoins()).toBeLessThan(regularTotal);
    });

    it("is stated correctly in the Worker README", () => {
        const readme = readFileSync(join(REPO_ROOT, "worker/README.md"), "utf8");
        const prose = readme.replace(/\s+/g, " ");
        const shopTotal = Object.values(SHOP_PRICES).reduce((sum, price) => sum + price, 0);

        expect(prose).toContain(
            `the most an account can ever mint at the standard rate is ${maxEarnableCoins()} coins`,
        );
        expect(prose).toContain(`The whole shop costs ${shopTotal.toLocaleString("en-US")},`);
        const limited = new Set<string>(SEASONAL_EVENTS.map(event => event.themeId));
        const regularTotal = Object.entries(SHOP_PRICES)
            .filter(([id]) => !limited.has(id))
            .reduce((sum, [, price]) => sum + price, 0);
        expect(prose).toContain(`the permanent items alone cost ${regularTotal.toLocaleString("en-US")}.`);
        // No stale coin total may linger anywhere in it. Numbers are read whole, thousands
        // separators included, so "1,430 coins" is 1430 and not 430; any total it states has to be
        // the ceiling itself or a whole multiple of it (what a doubled window would mint).
        const totals = [...prose.matchAll(/(?<![\d,.])(\d{1,3}(?:,\d{3})+|\d+)[- ]coins?\b/g)].map(match =>
            Number(match[1]!.replaceAll(",", "")),
        );
        expect(totals.filter(total => total > 100 && total % maxEarnableCoins() !== 0)).toEqual([]);
    });

    it("never pays a row more than twice its base, so twice the base game is the absolute ceiling", () => {
        // Double XP and a seasonal event each double coins; together they still only double. Checked
        // against the game's own rule, which is what pays the coins before the Worker re-prices them.
        expect(MAX_COIN_MULTIPLIER).toBe(2);
        for (const doubleXp of [false, true]) {
            for (const seasonal of [false, true]) {
                expect(coinMultiplier(doubleXp, seasonal)).toBeLessThanOrEqual(MAX_COIN_MULTIPLIER);
            }
        }
        expect(coinMultiplier(true, true)).toBe(MAX_COIN_MULTIPLIER);
    });

    it("counts 62 levels across 13 stages", () => {
        expect(Object.keys(STAGE_LEVELS)).toHaveLength(13);
        expect(Object.values(STAGE_LEVELS).flat()).toHaveLength(62);
    });
});

describe("the reflog easter egg's credits", () => {
    it("names as many mini games as the arcade has", () => {
        // The stage and level counts are computed in the component; this one is a literal there so
        // the layout does not import every game, and is checked here instead.
        const source = readFileSync(join(APP_ROOT, "src/components/ReflogDialog.tsx"), "utf8");
        expect(source).toContain(`${MINIGAMES.length} mini games`);
    });
});
