import { describe, expect, it } from "vitest";

import {
    EGG_COINS,
    EGG_SCORE,
    LEVEL_COINS,
    LEVEL_SCORE,
    MAX_COIN_MULTIPLIER,
    MINIGAME_COINS,
    SEASONAL_EVENTS,
    SHOP_PRICES,
    STAGE_LEVELS,
    maxEarnableCoins,
    seasonalCoinMultiplierAt,
} from "../src/catalog";
import { balanceOf, deriveState, foldEvents, ledgerKey } from "../src/ledger";
import type { ClientEvent, LedgerRow } from "../src/types";

/**
 * The anti-cheat, exercised the way an attacker would.
 *
 * These are the tests that matter most in the project. The claim the whole account system rests on
 * is that a client cannot mint coins, and a claim like that is worth nothing unless something
 * fails when it stops being true.
 */

const T0 = Date.parse("2026-01-01T00:00:00.000Z");
const DAY = 24 * 60 * 60 * 1000;

function fold(events: ClientEvent[], overrides: Partial<Parameters<typeof foldEvents>[0]> = {}) {
    return foldEvents({
        existing: [],
        events,
        now: T0 + 30 * DAY,
        accountCreatedAt: T0,
        eggAlreadyAwarded: false,
        imported: false,
        ...overrides,
    });
}

const at = (offsetMs = DAY) => new Date(T0 + offsetMs).toISOString();

const level = (stage: string, lvl: number, offset?: number): ClientEvent => ({
    kind: "level",
    stage,
    level: lvl,
    at: at(offset),
});
const purchase = (itemId: string, offset?: number): ClientEvent => ({ kind: "purchase", itemId, at: at(offset) });
const minigame = (gameId: string, offset?: number): ClientEvent => ({ kind: "minigame", gameId, at: at(offset) });
const egg = (offset?: number): ClientEvent => ({ kind: "egg", at: at(offset) });

/** Every level the game defines, as events. The most an honest player could ever submit. */
function everyLevel(): ClientEvent[] {
    return Object.entries(STAGE_LEVELS).flatMap(([stage, levels]) => levels.map(lvl => level(stage, lvl)));
}

describe("the client cannot mint coins", () => {
    it("caps an account at the catalog maximum even when it claims the entire game at once", () => {
        const { accepted } = fold([...everyLevel(), ...Object.keys(MINIGAME_COINS).map(id => minigame(id)), egg()]);

        expect(balanceOf(accepted)).toBe(maxEarnableCoins());
    });

    it("cannot exceed the ceiling by replaying the same facts many times over", () => {
        const spam = Array.from({ length: 40 }, () => level("intro", 1));
        const { accepted, rejected } = fold(spam);

        // One accepted, thirty-nine recognised as the same fact already banked.
        expect(accepted).toHaveLength(1);
        expect(rejected).toHaveLength(39);
        expect(rejected.every(r => r.reason === "already_applied")).toBe(true);
        expect(balanceOf(accepted)).toBe(LEVEL_COINS);
    });

    it("keeps the maximum earnable below the cost of the whole shop, so the ceiling is load-bearing", () => {
        const shopTotal = Object.values(SHOP_PRICES).reduce((sum, price) => sum + price, 0);
        expect(maxEarnableCoins()).toBeLessThan(shopTotal);
    });

    it("keeps it below the regular shop too, since a limited theme is never refused for want of coins", () => {
        // The limited themes cost whatever the balance can still cover, so counting them toward
        // "the whole shop" would prove nothing: the permanent items alone must outprice the game.
        const limited = new Set(SEASONAL_EVENTS.map(event => event.themeItem));
        const regularTotal = Object.entries(SHOP_PRICES)
            .filter(([id]) => !limited.has(id))
            .reduce((sum, [, price]) => sum + price, 0);
        expect(maxEarnableCoins()).toBeLessThan(regularTotal);
    });

    it("leaves a player who earned everything at the standard rate unable to buy every permanent item", () => {
        const limited = new Set(SEASONAL_EVENTS.map(event => event.themeItem));
        const earnEverything = [...everyLevel(), ...Object.keys(MINIGAME_COINS).map(id => minigame(id)), egg()];
        const buyEverything = Object.keys(SHOP_PRICES)
            .filter(id => !limited.has(id))
            .map(id => purchase(id, 2 * DAY));
        expect(earnEverything.every(event => seasonalCoinMultiplierAt(Date.parse(event.at)) === 1)).toBe(true);

        const { accepted, rejected } = fold([...earnEverything, ...buyEverything]);

        expect(rejected.some(r => r.reason === "unaffordable")).toBe(true);
        expect(balanceOf(accepted)).toBeGreaterThanOrEqual(0);
    });

    it("builds the ledger key itself, so two spellings of one fact cannot both pay", () => {
        expect(ledgerKey(level("intro", 3))).toBe("level:intro:3");
        expect(ledgerKey(purchase("golden-terminal"))).toBe("purchase:golden-terminal");
        expect(ledgerKey(egg())).toBe("egg:gitgud");
    });
});

describe("purchases are priced and paid for", () => {
    it("refuses a purchase the balance cannot cover", () => {
        const { accepted, rejected } = fold([level("intro", 1), purchase("git-legend")]);

        expect(accepted).toHaveLength(1);
        expect(rejected).toEqual([{ key: "purchase:git-legend", reason: "unaffordable" }]);
    });

    it("charges the catalog price, not anything the client says", () => {
        const events = [...everyLevel().slice(0, 12), purchase("golden-terminal")];
        const { accepted } = fold(events);

        const row = accepted.find(r => r.key === "purchase:golden-terminal");
        expect(row?.coinsDelta).toBe(-SHOP_PRICES["golden-terminal"]!);
        expect(balanceOf(accepted)).toBe(12 * LEVEL_COINS - 100);
    });

    it("never lets a balance go negative, however the batch is ordered", () => {
        const everything = [...everyLevel(), ...Object.keys(SHOP_PRICES).map(id => purchase(id))];
        const { accepted } = fold(everything);

        expect(balanceOf(accepted)).toBeGreaterThanOrEqual(0);
    });

    it("charges an item bought on two devices exactly once", () => {
        const first = fold([...everyLevel().slice(0, 12), purchase("golden-terminal")]);
        const second = foldEvents({
            existing: first.accepted,
            events: [purchase("golden-terminal")],
            now: T0 + 30 * DAY,
            accountCreatedAt: T0,
            eggAlreadyAwarded: false,
            imported: false,
        });

        expect(second.accepted).toHaveLength(0);
        expect(second.rejected).toEqual([{ key: "purchase:golden-terminal", reason: "already_applied" }]);
        expect(balanceOf(first.accepted)).toBe(20);
    });
});

describe("the double-reward window is the server's to grant", () => {
    it("ignores what the client claims about its own window", () => {
        // No double-xp purchase in the ledger, so nothing may be doubled.
        const { accepted } = fold([level("intro", 1)]);
        expect(accepted[0]?.multiplier).toBe(1);
        expect(accepted[0]?.coinsDelta).toBe(LEVEL_COINS);
    });

    it("doubles only events inside the window the purchase opened", () => {
        const earned = everyLevel().slice(0, 13); // 130 coins, enough for the 120 item
        const { accepted } = fold([
            ...earned,
            purchase("double-xp", DAY),
            level("mastery", 1, DAY + 60_000), // inside the window
            level("mastery", 2, DAY + 8 * DAY), // eight days later, window closed
        ]);

        expect(accepted.find(r => r.key === "level:mastery:1")?.multiplier).toBe(2);
        expect(accepted.find(r => r.key === "level:mastery:2")?.multiplier).toBe(1);
    });

    it("prices an imported batch at 1x even inside a window, so an import cannot double the game", () => {
        const { accepted } = fold(
            [...everyLevel().slice(0, 13), purchase("double-xp", DAY), level("mastery", 1, DAY + 1)],
            {
                imported: true,
            },
        );

        expect(accepted.every(row => row.multiplier === 1)).toBe(true);
    });
});

describe("timestamps cannot be used to rewrite history", () => {
    it("floors a claim at the account's creation", () => {
        const { accepted } = fold([{ kind: "level", stage: "intro", level: 1, at: "2019-01-01T00:00:00.000Z" }]);

        expect(Date.parse(accepted[0]!.occurredAt)).toBeGreaterThanOrEqual(T0);
    });

    it("caps a claim at the server's own clock", () => {
        const now = T0 + 5 * DAY;
        const { accepted } = fold([{ kind: "level", stage: "intro", level: 1, at: "2099-01-01T00:00:00.000Z" }], {
            now,
        });

        expect(Date.parse(accepted[0]!.occurredAt)).toBeLessThanOrEqual(now);
    });

    it("moves time forward only, so a later event cannot be backdated before an earlier one", () => {
        const { accepted } = fold([level("intro", 1, 10 * DAY), level("intro", 2, DAY)]);

        const first = Date.parse(accepted[0]!.occurredAt);
        const second = Date.parse(accepted[1]!.occurredAt);
        expect(second).toBeGreaterThanOrEqual(first);
    });
});

describe("the easter egg pays once, ever", () => {
    it("pays the first time", () => {
        const { accepted } = fold([egg()]);
        expect(accepted[0]?.coinsDelta).toBe(EGG_COINS);
    });

    it("refuses a second claim in the same ledger", () => {
        const { accepted, rejected } = fold([egg(), egg()]);
        expect(accepted).toHaveLength(1);
        expect(rejected[0]?.reason).toBe("already_applied");
    });

    // A cloud reset clears the ledger so the game can be replayed and level coins re-earned.
    // The egg must not come with it, or resetting becomes a coin farm.
    it("refuses a claim after a reset wiped the ledger but the account was already credited", () => {
        const { accepted, rejected } = fold([egg()], { eggAlreadyAwarded: true });
        expect(accepted).toHaveLength(0);
        expect(rejected).toEqual([{ key: "egg:gitgud", reason: "egg_already_awarded" }]);
    });
});

describe("content this Worker has not heard of yet", () => {
    // The site and the Worker deploy separately. A rejected fact is one the client stops
    // retrying, so refusing an unknown level would silently delete real progress on every release.
    it("records an unknown level rather than refusing it, at no reward", () => {
        const { accepted, rejected } = fold([level("timetravel", 1)]);

        expect(rejected).toHaveLength(0);
        expect(accepted).toHaveLength(1);
        expect(accepted[0]?.coinsDelta).toBe(0);
        expect(accepted[0]?.scoreDelta).toBe(0);
    });

    it("records an unknown purchase rather than taking the item back off the player", () => {
        const { accepted } = fold([purchase("rainbow-terminal")]);

        expect(accepted).toHaveLength(1);
        expect(accepted[0]?.coinsDelta).toBe(0);
    });

    it("pays nothing for an unknown minigame", () => {
        const { accepted } = fold([minigame("speedrun-simulator")]);
        expect(accepted[0]?.coinsDelta).toBe(0);
    });
});

describe("a rejected event never poisons the rest of the batch", () => {
    it("still banks the level completions sent alongside an unaffordable purchase", () => {
        const { accepted, rejected } = fold([level("intro", 1), purchase("git-legend"), level("intro", 2)]);

        expect(accepted.map(r => r.key)).toEqual(["level:intro:1", "level:intro:2"]);
        expect(rejected).toHaveLength(1);
    });
});

describe("derived state", () => {
    const rows = (): LedgerRow[] =>
        fold([level("intro", 1), level("intro", 2), level("files", 1), minigame("branch-master"), egg()]).accepted;

    it("reports sums over the ledger, never a stored number", () => {
        const state = deriveState(rows(), null, {}, new Date(T0));

        expect(state.completedLevels).toEqual({ intro: [1, 2], files: [1] });
        expect(state.completedMinigames).toEqual(["branch-master"]);
        expect(state.gitGudActivated).toBe(true);
        expect(state.coins).toBe(3 * LEVEL_COINS + 10 + EGG_COINS);
        expect(state.score).toBe(3 * 10 + EGG_COINS);
    });

    it("defaults the cursor to the first level when the account has none", () => {
        const state = deriveState([], null, {}, new Date(T0));
        expect(state.currentStage).toBe("intro");
        expect(state.currentLevel).toBe(1);
    });

    it("derives the double-reward expiry from the purchase, not from the client", () => {
        const accepted = fold([...everyLevel().slice(0, 13), purchase("double-xp", DAY)]).accepted;
        const state = deriveState(accepted, null, {}, new Date(T0));

        expect(state.doubleXpUntil).toBe(new Date(T0 + DAY + 7 * DAY).toISOString());
    });
});

/**
 * Seasonal events double coins, and only coins, for every fact whose effective time falls inside a
 * window. The client applies the same rule when the player earns, so these cases are the contract a
 * signed-in balance depends on: if the Worker priced any of them differently, the number in the
 * navbar would jump the moment the cloud answered.
 */
describe("a seasonal event doubles coins, never score", () => {
    const iso = (value: string) => new Date(value).toISOString();

    /** Fold one batch for an account created long before any of these instants, as of `now`. */
    function foldSeason(events: ClientEvent[], { now = "2028-01-01T00:00:00Z", imported = false } = {}) {
        return foldEvents({
            existing: [],
            events,
            now: Date.parse(now),
            accountCreatedAt: Date.parse("2025-01-01T00:00:00Z"),
            eggAlreadyAwarded: false,
            imported,
        });
    }

    const levelAt = (when: string, stage = "intro", lvl = 1): ClientEvent => ({
        kind: "level",
        stage,
        level: lvl,
        at: iso(when),
    });

    describe("at the edges of every window, in UTC", () => {
        const cases: [string, string, 1 | 2][] = [
            ["the last millisecond before Code Freeze", "2026-11-30T23:59:59.999Z", 1],
            ["the first millisecond of Code Freeze", "2026-12-01T00:00:00.000Z", 2],
            ["the middle of Code Freeze", "2026-12-15T12:00:00.000Z", 2],
            ["the last millisecond of Code Freeze", "2026-12-31T23:59:59.999Z", 2],
            ["New Year, the year wrap", "2027-01-01T00:00:00.000Z", 1],
            ["the day before Git's birthday", "2027-04-06T23:59:59.999Z", 1],
            ["Git's birthday", "2027-04-07T00:00:00.000Z", 2],
            ["the last day of the birthday week", "2027-04-13T23:59:59.999Z", 2],
            ["the day after the birthday week", "2027-04-14T00:00:00.000Z", 1],
            ["the first of October", "2027-10-01T00:00:00.000Z", 2],
            ["the last millisecond of October", "2027-10-31T23:59:59.999Z", 2],
            ["the first of November", "2027-11-01T00:00:00.000Z", 1],
            ["midsummer", "2027-06-21T12:00:00.000Z", 1],
        ];

        it.each(cases)("a level cleared at %s (%s) pays coins x%i and score x1", (_label, when, multiplier) => {
            const { accepted } = foldSeason([levelAt(when)]);

            expect(accepted[0]?.coinsDelta).toBe(LEVEL_COINS * multiplier);
            expect(accepted[0]?.scoreDelta).toBe(LEVEL_SCORE);
            expect(accepted[0]?.multiplier).toBe(multiplier);
        });
    });

    it("doubles a minigame's coins inside a window", () => {
        const { accepted } = foldSeason([
            { kind: "minigame", gameId: "merge-master", at: iso("2026-12-10T00:00:00Z") },
        ]);

        expect(accepted[0]?.coinsDelta).toBe(MINIGAME_COINS["merge-master"]! * 2);
        expect(accepted[0]?.scoreDelta).toBe(0);
    });

    it("doubles the egg's coins but not its score", () => {
        const { accepted } = foldSeason([{ kind: "egg", at: iso("2027-10-20T00:00:00Z") }]);

        expect(accepted[0]?.coinsDelta).toBe(EGG_COINS * 2);
        expect(accepted[0]?.scoreDelta).toBe(EGG_SCORE);
    });

    it("charges a purchase its normal price inside a window", () => {
        const { accepted } = foldSeason([
            ...["intro", "files", "branches"].flatMap(stage =>
                [1, 2, 3, 4].map(lvl => levelAt("2026-12-02T00:00:00Z", stage, lvl)),
            ),
            { kind: "purchase", itemId: "frost-terminal", at: iso("2026-12-03T00:00:00Z") },
        ]);

        expect(accepted.find(row => row.kind === "purchase")?.coinsDelta).toBe(-SHOP_PRICES["frost-terminal"]!);
    });

    // A limited theme is cosmetic, an honest client only offers it during its event, and an offline
    // outbox can deliver a purchase made on 31 December days into January. Refusing it would take a
    // bought theme back off a player who did nothing wrong; accepting it costs nothing.
    it("accepts a limited theme bought outside its window, at its normal price", () => {
        const { accepted, rejected } = foldSeason([
            ...[1, 2, 3, 4].map(lvl => levelAt("2027-06-01T00:00:00Z", "intro", lvl)),
            ...[1, 2, 3, 4].map(lvl => levelAt("2027-06-01T00:00:00Z", "files", lvl)),
            { kind: "purchase", itemId: "lantern-terminal", at: iso("2027-06-02T00:00:00Z") },
        ]);

        expect(rejected).toEqual([]);
        expect(accepted.find(row => row.kind === "purchase")?.coinsDelta).toBe(-SHOP_PRICES["lantern-terminal"]!);
    });

    /**
     * A limited theme cannot be bought again until its event comes back, so the Worker never refuses
     * one for want of coins: it charges what the balance still covers. These are the two honest ways
     * the balance can fall short of what the game showed when the player bought it.
     */
    describe("never takes back a limited theme the player paid for", () => {
        it("keeps Frost from a December save merged into a new account, though its 1x history cannot cover it", () => {
            // Locally: four levels at 2x = 80 coins, all spent on Frost. Imported history is 1x: 40.
            const { accepted, rejected } = foldSeason(
                [
                    ...[1, 2, 3, 4].map(lvl => levelAt("2026-12-10T00:00:00Z", "intro", lvl)),
                    { kind: "purchase", itemId: "frost-terminal", at: iso("2026-12-10T00:10:00Z") },
                ],
                { imported: true },
            );

            expect(rejected).toEqual([]);
            expect(accepted.find(row => row.kind === "purchase")?.coinsDelta).toBe(-4 * LEVEL_COINS);
            expect(balanceOf(accepted)).toBe(0);
            expect(deriveState(accepted, null, {}, new Date()).purchasedItems).toEqual(["frost-terminal"]);
        });

        it("keeps a theme bought offline on New Year's Eve after another device synced on New Year's Day", () => {
            // Device B synced a level at 00:05 on 1 January. Device A then delivers what it did offline
            // at 22:00 the evening before, paid at 2x locally. The watermark clamps A's facts to after
            // B's, out of Code Freeze — the documented case where a signed-in balance moves — but the
            // theme A bought with those coins stays A's.
            const existing: LedgerRow[] = [
                {
                    key: "level:intro:1",
                    kind: "level",
                    subject: "intro/1",
                    scoreDelta: LEVEL_SCORE,
                    coinsDelta: LEVEL_COINS,
                    multiplier: 1,
                    occurredAt: iso("2027-01-01T00:05:00Z"),
                    imported: false,
                },
            ];
            const { accepted, rejected } = foldEvents({
                existing,
                events: [
                    ...[2, 3, 4].map(lvl => levelAt("2026-12-31T22:00:00Z", "intro", lvl)),
                    { kind: "purchase", itemId: "frost-terminal", at: iso("2026-12-31T22:30:00Z") },
                ],
                now: Date.parse("2027-01-02T00:00:00Z"),
                accountCreatedAt: Date.parse("2026-06-01T00:00:00Z"),
                eggAlreadyAwarded: false,
                imported: false,
            });

            const levels = accepted.filter(row => row.kind === "level");
            expect(levels.every(row => row.occurredAt === iso("2027-01-01T00:05:00Z"))).toBe(true);
            expect(levels.every(row => row.coinsDelta === LEVEL_COINS)).toBe(true);
            expect(rejected).toEqual([]);
            expect(accepted.find(row => row.kind === "purchase")?.coinsDelta).toBe(-4 * LEVEL_COINS);
            expect(balanceOf([...existing, ...accepted])).toBe(0);
        });

        it("charges the full price whenever the balance covers it", () => {
            const { accepted } = foldSeason([
                ...[1, 2, 3, 4].map(lvl => levelAt("2026-12-10T00:00:00Z", "intro", lvl)),
                levelAt("2026-12-10T00:00:00Z", "files", 1),
                { kind: "purchase", itemId: "frost-terminal", at: iso("2026-12-10T00:10:00Z") },
            ]);

            expect(accepted.find(row => row.kind === "purchase")?.coinsDelta).toBe(-SHOP_PRICES["frost-terminal"]!);
            expect(balanceOf(accepted)).toBe(5 * LEVEL_COINS * 2 - SHOP_PRICES["frost-terminal"]!);
        });

        it("hands one over for nothing to an empty purse, as a plain zero and never below it", () => {
            const { accepted } = foldSeason([
                { kind: "purchase", itemId: "confetti-terminal", at: iso("2027-04-08T00:00:00Z") },
            ]);

            // Object.is, because -0 would land in an INTEGER column as a negative zero.
            expect(Object.is(accepted[0]?.coinsDelta, 0)).toBe(true);
        });

        it("still refuses a regular item the same imported history cannot cover, since it can be bought again", () => {
            const { rejected } = foldSeason(
                [
                    ...[1, 2, 3, 4].map(lvl => levelAt("2026-12-10T00:00:00Z", "intro", lvl)),
                    { kind: "purchase", itemId: "golden-terminal", at: iso("2026-12-10T00:10:00Z") },
                ],
                { imported: true },
            );

            expect(rejected).toEqual([{ key: "purchase:golden-terminal", reason: "unaffordable" }]);
        });
    });

    describe("does not stack with Double XP", () => {
        // Thirteen levels earned before December pay for the 120-coin item.
        const savings = [
            ...[1, 2, 3, 4].map(lvl => levelAt("2026-11-01T00:00:00Z", "intro", lvl)),
            ...[1, 2, 3, 4].map(lvl => levelAt("2026-11-01T00:00:00Z", "files", lvl)),
            ...[1, 2, 3, 4, 5].map(lvl => levelAt("2026-11-01T00:00:00Z", "branches", lvl)),
        ];

        it.each([
            ["Double XP alone", "2026-11-20T00:00:00Z", "2026-11-21T00:00:00Z", 2, 2],
            ["an event alone", "2026-11-01T00:00:00Z", "2026-12-20T00:00:00Z", 1, 2],
            ["both at once", "2026-12-02T00:00:00Z", "2026-12-03T00:00:00Z", 2, 2],
        ] as const)("%s: score x%i, coins x%i", (_label, boughtAt, playedAt, scoreX, coinsX) => {
            const { accepted } = foldSeason([
                ...savings,
                { kind: "purchase", itemId: "double-xp", at: iso(boughtAt) },
                levelAt(playedAt, "mastery", 1),
            ]);
            const row = accepted.find(r => r.key === "level:mastery:1");

            expect(row?.scoreDelta).toBe(LEVEL_SCORE * scoreX);
            expect(row?.coinsDelta).toBe(LEVEL_COINS * coinsX);
            // The stored multiplier is the coin multiplier: what this row's coins were priced at.
            expect(row?.multiplier).toBe(coinsX);
        });
    });

    it("prices an imported batch at 1x even when its timestamps fall inside a window", () => {
        const { accepted } = foldSeason(
            [levelAt("2026-12-10T00:00:00Z"), { kind: "egg", at: iso("2026-12-10T00:00:00Z") }],
            {
                imported: true,
            },
        );

        expect(accepted.every(row => row.multiplier === 1)).toBe(true);
        expect(balanceOf(accepted)).toBe(LEVEL_COINS + EGG_COINS);
    });

    describe("a timestamp cannot be moved into a window", () => {
        it("floors a claim backdated into an event that ended before the account existed", () => {
            const { accepted } = foldEvents({
                existing: [],
                events: [levelAt("2026-12-15T00:00:00Z")],
                now: Date.parse("2027-02-01T00:00:00Z"),
                accountCreatedAt: Date.parse("2027-01-05T00:00:00Z"),
                eggAlreadyAwarded: false,
                imported: false,
            });

            expect(accepted[0]?.coinsDelta).toBe(LEVEL_COINS);
        });

        it("caps a claim dated into an event that has not started yet", () => {
            const { accepted } = foldSeason([levelAt("2026-12-15T00:00:00Z")], { now: "2026-11-20T00:00:00Z" });

            expect(accepted[0]?.coinsDelta).toBe(LEVEL_COINS);
        });
    });

    it("keeps the absolute ceiling at twice the base game, even for the whole game inside a window under Double XP", () => {
        const december = "2026-12-05T00:00:00Z";
        const levels = Object.entries(STAGE_LEVELS).flatMap(([stage, list]) =>
            list.map(lvl => levelAt(december, stage, lvl)),
        );
        // Enough levels to afford Double XP first, then everything else inside both windows at once.
        const { accepted } = foldSeason([
            ...levels.slice(0, 6),
            { kind: "purchase", itemId: "double-xp", at: iso(december) },
            ...levels.slice(6),
            ...Object.keys(MINIGAME_COINS).map(gameId => ({ kind: "minigame" as const, gameId, at: iso(december) })),
            { kind: "egg", at: iso(december) },
        ]);

        expect(accepted.every(row => row.multiplier <= MAX_COIN_MULTIPLIER)).toBe(true);
        expect(balanceOf(accepted) + SHOP_PRICES["double-xp"]!).toBe(MAX_COIN_MULTIPLIER * maxEarnableCoins());
    });

    it("prices every instant the same way the windows say", () => {
        for (const event of SEASONAL_EVENTS) {
            const [month, day] = event.start;
            const start = Date.UTC(2027, month - 1, day);
            expect(seasonalCoinMultiplierAt(start)).toBe(2);
            expect(seasonalCoinMultiplierAt(start - 1)).toBe(1);
        }
    });
});
