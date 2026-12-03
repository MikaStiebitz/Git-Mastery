import { describe, it, expect, beforeEach } from "vitest";
import { ProgressManager } from "~/models/ProgressManager";

/**
 * Characterisation tests for the progression economy.
 *
 * Two jobs. The first group pins the invariants that must survive any economy redesign — awards are
 * idempotent, you cannot spend what you do not have, and everything round-trips through
 * localStorage. The second group documents the current earn behaviour, including the defects, so the
 * redesign has to consciously change them rather than change them by accident.
 */
/**
 * A real in-memory localStorage, installed only for this file.
 *
 * ProgressManager wraps every storage access in try/catch and carries on in memory when it fails,
 * which is why the rest of the suite runs without one — but persistence is exactly what is under
 * test here, so it needs a store that actually stores. Installed locally rather than in the shared
 * setup so the other 700-odd tests keep the environment they were written against.
 */
function installLocalStorage(): Storage {
    const data = new Map<string, string>();
    const store: Storage = {
        get length() {
            return data.size;
        },
        clear: () => data.clear(),
        getItem: (key: string) => data.get(key) ?? null,
        key: (index: number) => [...data.keys()][index] ?? null,
        removeItem: (key: string) => void data.delete(key),
        setItem: (key: string, value: string) => void data.set(key, String(value)),
    };
    Object.defineProperty(globalThis, "localStorage", { value: store, configurable: true, writable: true });
    return store;
}

describe("ProgressManager", () => {
    const STORAGE_KEY = "git-game-progress";

    beforeEach(() => {
        installLocalStorage();
    });

    // Pinned outside every seasonal event. The base economy below would otherwise depend on the
    // day the suite runs: in December, Code Freeze doubles every coin.
    const OFF_SEASON = new Date("2026-06-15T12:00:00.000Z");
    const fresh = () => new ProgressManager(() => OFF_SEASON);

    describe("invariants that must survive any redesign", () => {
        it("starts a new player at zero", () => {
            const pm = fresh();

            expect(pm.getProgress().score).toBe(0);
            expect(pm.getCoins()).toBe(0);
            expect(pm.getProgress().completedLevels).toEqual({});
        });

        it("awards a level only once, however often it is completed", () => {
            const pm = fresh();

            pm.completeLevel("Intro", 1);
            const afterFirst = { score: pm.getProgress().score, coins: pm.getCoins() };
            pm.completeLevel("Intro", 1);
            pm.completeLevel("Intro", 1);

            expect(pm.getProgress().score).toBe(afterFirst.score);
            expect(pm.getCoins()).toBe(afterFirst.coins);
            expect(pm.getProgress().completedLevels.Intro).toEqual([1]);
        });

        it("records each completed level once per stage", () => {
            const pm = fresh();

            pm.completeLevel("Intro", 1);
            pm.completeLevel("Intro", 2);
            pm.completeLevel("Files", 1);

            expect(pm.getProgress().completedLevels).toEqual({ Intro: [1, 2], Files: [1] });
            expect(pm.isLevelCompleted("Intro", 2)).toBe(true);
            expect(pm.isLevelCompleted("Files", 2)).toBe(false);
        });

        it("refuses to spend more than the player has", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1);
            const before = pm.getCoins();

            expect(pm.spendPoints(before + 1)).toBe(false);
            expect(pm.getCoins()).toBe(before);
        });

        it("spends exactly what was asked for when affordable", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1);
            const before = pm.getCoins();

            expect(pm.spendPoints(before)).toBe(true);
            expect(pm.getCoins()).toBe(0);
        });

        // Spending is what separates coins from a lifetime score: buying must never cost progress.
        it("never reduces the lifetime score when coins are spent", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1);
            const score = pm.getProgress().score;

            pm.spendPoints(pm.getCoins());

            expect(pm.getProgress().score).toBe(score);
        });

        it("owns a purchased item exactly once", () => {
            const pm = fresh();

            expect(pm.purchaseItem("dark-terminal")).toBe(true);
            expect(pm.purchaseItem("dark-terminal")).toBe(false);
            expect(pm.getPurchasedItems().filter(i => i === "dark-terminal")).toHaveLength(1);
            expect(pm.isPurchased("dark-terminal")).toBe(true);
        });

        it("awards a minigame only once", () => {
            const pm = fresh();

            pm.completeMinigame("branch-master", 20);
            const afterFirst = pm.getCoins();
            pm.completeMinigame("branch-master", 20);

            expect(pm.getCoins()).toBe(afterFirst);
            expect(pm.isMinigameCompleted("branch-master")).toBe(true);
        });

        it("round-trips every field through localStorage", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1);
            pm.purchaseItem("dark-terminal");
            pm.setCurrentLevel("Files", 3);

            const reloaded = new ProgressManager();

            expect(reloaded.getProgress().score).toBe(pm.getProgress().score);
            expect(reloaded.getCoins()).toBe(pm.getCoins());
            expect(reloaded.getProgress().completedLevels).toEqual(pm.getProgress().completedLevels);
            expect(reloaded.getPurchasedItems()).toEqual(pm.getPurchasedItems());
            expect(reloaded.getProgress().currentStage).toBe("Files");
            expect(reloaded.getProgress().currentLevel).toBe(3);
        });

        it("resets everything back to a new player", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1);
            pm.purchaseItem("dark-terminal");

            pm.resetProgress();

            expect(pm.getProgress().score).toBe(0);
            expect(pm.getCoins()).toBe(0);
            expect(pm.getProgress().completedLevels).toEqual({});
            expect(pm.getPurchasedItems()).toEqual([]);
        });

        it("survives a corrupted save without throwing", () => {
            localStorage.setItem(STORAGE_KEY, "{not json");

            expect(() => new ProgressManager()).not.toThrow();
        });

        it("keeps a balance spent down to exactly zero at zero after a reload", () => {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ completedLevels: {}, score: 10, coins: 0 }));

            expect(new ProgressManager(() => OFF_SEASON).getCoins()).toBe(0);
        });

        it("does not mint coins when an item that costs the whole balance is bought", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1);
            pm.completeLevel("Intro", 2);
            // The shop spends first, then records the item: here the price is the whole balance.
            expect(pm.spendPoints(pm.getCoins())).toBe(true);
            pm.purchaseItem("frost-terminal");
            expect(pm.getCoins()).toBe(0);

            const reloaded = new ProgressManager(() => OFF_SEASON);
            reloaded.completeLevel("Intro", 3);

            expect(reloaded.getCoins()).toBe(10);
        });

        it("still gives a save from before coins existed its score as coins", () => {
            localStorage.setItem(STORAGE_KEY, JSON.stringify({ completedLevels: {}, score: 40 }));

            expect(new ProgressManager(() => OFF_SEASON).getCoins()).toBe(40);
        });
    });

    describe("level stars", () => {
        it("keeps a clean run's three stars and implies one for a plain clear", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1, 10, 3);
            pm.completeLevel("Intro", 2);

            expect(pm.getLevelStars("Intro", 1)).toBe(3);
            expect(pm.getLevelStars("Intro", 2)).toBe(1);
            expect(pm.getLevelStars("Intro", 3)).toBe(0);
        });

        it("stores nothing for a one-star run, since completion already implies it", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1, 10, 1);
            expect(pm.getStoredStars()).toEqual({});
        });

        it("only ever raises a result, so a sloppy replay cannot take stars away", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1, 10, 3);

            expect(pm.recordStars("Intro", 1, 2)).toBe(false);
            expect(pm.getLevelStars("Intro", 1)).toBe(3);

            pm.completeLevel("Intro", 2, 10, 2);
            expect(pm.recordStars("Intro", 2, 3)).toBe(true);
            expect(pm.getLevelStars("Intro", 2)).toBe(3);
        });

        it("pays no extra score or coins for stars", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1, 10, 3);
            expect(pm.getProgress().score).toBe(10);
            expect(pm.getCoins()).toBe(10);
        });

        it("does not queue anything for upload: stars are not ledger facts", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1, 10, 3);
            expect(pm.getOutbox().map(event => event.kind)).toEqual(["level"]);
        });

        it("round-trips through localStorage", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1, 10, 3);
            expect(fresh().getLevelStars("Intro", 1)).toBe(3);
        });

        it("is cleared by a reset", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1, 10, 3);
            pm.resetProgress();
            expect(pm.getStoredStars()).toEqual({});
        });

        it("keeps the better of local and server results when adopting server state", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1, 10, 3);
            pm.completeLevel("Intro", 2, 10, 2);

            pm.applyServerState({
                completedLevels: { intro: [1, 2] },
                currentStage: "intro",
                currentLevel: 1,
                score: 20,
                coins: 20,
                purchasedItems: [],
                completedMinigames: [],
                minigameScores: {},
                doubleXpUntil: null,
                gitGudActivated: false,
                levelStars: { "intro/2": 3, "intro/1": 2 },
            });

            expect(pm.getStoredStars()).toEqual({ "intro/1": 3, "intro/2": 3 });
        });

        it("can be wiped on its own for a cloud reset", () => {
            const pm = fresh();
            pm.completeLevel("Intro", 1, 10, 3);
            pm.clearStars();
            expect(pm.getStoredStars()).toEqual({});
        });
    });

    describe("current earn behaviour (documents what the economy rework must change)", () => {
        // XP and coins are the same number from the same trigger, so "XP" carries no information
        // that "every coin ever earned" does not already carry.
        it("awards an identical amount to score and coins", () => {
            const pm = fresh();

            pm.completeLevel("Intro", 1);

            expect(pm.getProgress().score).toBe(pm.getCoins());
        });

        it("awards 10 of each per level by default", () => {
            const pm = fresh();

            pm.completeLevel("Intro", 1);

            expect(pm.getProgress().score).toBe(10);
            expect(pm.getCoins()).toBe(10);
        });

        it("gives minigames coins but no score", () => {
            const pm = fresh();

            pm.completeMinigame("branch-master", 20);

            expect(pm.getCoins()).toBe(20);
            expect(pm.getProgress().score).toBe(0);
        });

        // The item is called "Double XP" but multiplies coin income too — including minigame coins,
        // which carry no XP at all. That makes it a coin multiplier bought with coins.
        it("doubles coins as well as score while the boost is active", () => {
            const pm = fresh();
            pm.activateDoubleXp();

            pm.completeLevel("Intro", 1);

            expect(pm.getProgress().score).toBe(20);
            expect(pm.getCoins()).toBe(20);
        });

        it("doubles minigame coins while the boost is active, despite awarding no XP", () => {
            const pm = fresh();
            pm.activateDoubleXp();

            pm.completeMinigame("branch-master", 20);

            expect(pm.getCoins()).toBe(40);
            expect(pm.getProgress().score).toBe(0);
        });
    });

    describe("seasonal events double coins, never score", () => {
        // XP feeds the leaderboard, which should not depend on when someone happened to play.
        // Coins are the shop currency, and that is what an event pays double.
        const CODE_FREEZE = new Date("2026-12-10T12:00:00.000Z");
        const at = (date: Date) => new ProgressManager(() => date);

        it("pays a level double coins and normal score while an event runs", () => {
            const pm = at(CODE_FREEZE);
            pm.completeLevel("Intro", 1);

            expect(pm.getCoins()).toBe(20);
            expect(pm.getProgress().score).toBe(10);
        });

        it("doubles minigame coins while an event runs", () => {
            const pm = at(CODE_FREEZE);
            pm.completeMinigame("branch-master", 10, 180);

            expect(pm.getCoins()).toBe(20);
            expect(pm.getProgress().score).toBe(0);
            // The cosmetic high score is the gameplay number, untouched by the event.
            expect(pm.getMinigameScore("branch-master")).toBe(180);
        });

        it("doubles the easter egg's coins but not its score", () => {
            const pm = at(CODE_FREEZE);
            expect(pm.eggReward()).toEqual({ score: 50, coins: 100 });

            pm.activateGitGud();

            expect(pm.getProgress().score).toBe(50);
            expect(pm.getCoins()).toBe(100);
        });

        // The Double XP item and an event do not stack: the larger multiplier applies, so a
        // level never pays more than 2x anything, which is the ceiling the account Worker assumes.
        it.each([
            ["neither", false, false, 10, 10],
            ["Double XP only", true, false, 20, 20],
            ["an event only", false, true, 10, 20],
            ["both at once", true, true, 20, 20],
        ] as const)("with %s a level pays %i score and %i coins", (_label, doubleXp, event, score, coins) => {
            const pm = at(event ? CODE_FREEZE : OFF_SEASON);
            if (doubleXp) pm.activateDoubleXp();

            pm.completeLevel("Intro", 1);

            expect(pm.getProgress().score).toBe(score);
            expect(pm.getCoins()).toBe(coins);
            expect(pm.getCoinMultiplier()).toBe(doubleXp || event ? 2 : 1);
        });

        it("follows the clock across both edges of the window", () => {
            let now = new Date("2026-11-30T23:59:59.999Z");
            const pm = new ProgressManager(() => now);

            pm.completeLevel("Intro", 1);
            expect(pm.getCoins()).toBe(10);

            now = new Date("2026-12-01T00:00:00.000Z");
            pm.completeLevel("Intro", 2);
            expect(pm.getCoins()).toBe(30);

            now = new Date("2027-01-01T00:00:00.000Z");
            pm.completeLevel("Intro", 3);
            expect(pm.getCoins()).toBe(40);
        });

        it("still pays a replayed level nothing, event or not", () => {
            const pm = at(CODE_FREEZE);
            pm.completeLevel("Intro", 1);
            pm.completeLevel("Intro", 1);

            expect(pm.getCoins()).toBe(20);
        });

        // The Worker prices a synced fact by its timestamp. Stamping it with the same clock that
        // priced it locally is what keeps a signed-in balance from jumping on the next sync.
        it("stamps the outbox with the clock that priced the reward", () => {
            const pm = at(CODE_FREEZE);
            pm.completeLevel("Intro", 1);
            pm.completeMinigame("graph-puzzle", 25);
            pm.activateGitGud();

            expect(pm.getOutbox().map(event => event.at)).toEqual([
                CODE_FREEZE.toISOString(),
                CODE_FREEZE.toISOString(),
                CODE_FREEZE.toISOString(),
            ]);
        });

        it("names the running event for the UI, and nothing outside one", () => {
            expect(at(CODE_FREEZE).getActiveSeasonalEvent()?.event.id).toBe("code-freeze");
            expect(fresh().getActiveSeasonalEvent()).toBeNull();
            expect(fresh().getCoinMultiplier()).toBe(1);
        });

        // The reflog's coffee egg prints "+50 coins" per brew, so a gift pays its face value.
        it("hands over a gift at face value, under an event and Double XP alike", () => {
            const pm = at(CODE_FREEZE);
            pm.activateDoubleXp();

            pm.grantCoins(50);
            expect(pm.getCoins()).toBe(50);

            pm.addCoins(50);
            expect(pm.getCoins()).toBe(150);
        });

        it("prices a purchase normally during an event", () => {
            const pm = at(CODE_FREEZE);
            pm.completeLevel("Intro", 1);
            pm.completeLevel("Intro", 2);

            expect(pm.spendPoints(25)).toBe(true);
            expect(pm.getCoins()).toBe(15);
        });
    });
});
