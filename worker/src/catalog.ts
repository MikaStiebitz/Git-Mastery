/**
 * The economy, as the server understands it.
 *
 * This is the only place rewards and prices exist on the server, and the client never sends a
 * number that any of these replace. A sync request says "I cleared intro/3" and this table
 * decides what that was worth, which is why editing a coin balance in localStorage has nowhere
 * to go — there is no field on the wire that carries one.
 *
 * It necessarily duplicates values that live in the game's own source. That duplication is
 * checked, not trusted: `apps/git-mastery/src/test/worker/catalog-parity.test.ts` imports the real
 * level registry, minigame registry and shop, and fails CI if this file drifts from any of them.
 * Add a level or an item without updating this file and the test tells you, in the same run that
 * would otherwise have shipped silent `unknown` rejections.
 */

/** Score and coins awarded for clearing any level. `ProgressManager.completeLevel`'s default. */
export const LEVEL_SCORE = 10;
export const LEVEL_COINS = 10;

/**
 * Every level the game defines, keyed by lowercase stage id.
 *
 * Lowercase is load-bearing. The game's `allStages` keys are capitalised ("Intro", "TeamWork")
 * and are what reach `completedLevels`, while each stage's own `id` is lowercase. Ledger keys
 * use the lowercase form throughout so one level cannot be banked twice under two spellings.
 */
export const STAGE_LEVELS: Readonly<Record<string, readonly number[]>> = Object.freeze({
    intro: [1, 2, 3, 4, 5],
    files: [1, 2, 3, 4, 5],
    branches: [1, 2, 3, 4, 5, 6],
    merge: [1, 2, 3, 4],
    rebase: [1, 2, 3, 4, 5],
    remote: [1, 2, 3, 4, 5],
    workflow: [1, 2, 3, 4, 5],
    teamwork: [1, 2, 3, 4, 5],
    reset: [1, 2, 3, 4, 5],
    stash: [1, 2, 3, 4],
    advanced: [1, 2, 3, 4, 5],
    archaeology: [1, 2, 3, 4],
    mastery: [1, 2, 3, 4],
});

/**
 * The stages of each course, by lowercase stage id. The leaderboard needs them to say who has
 * finished a whole course, and `apps/git-mastery/src/test/worker/catalog-parity.test.ts` checks
 * them against `apps/git-mastery/src/config/difficulties.ts`.
 */
export const DIFFICULTY_STAGES: Readonly<Record<string, readonly string[]>> = Object.freeze({
    beginner: ["intro", "files", "branches", "remote"],
    advanced: ["merge", "workflow", "teamwork", "reset", "stash"],
    pro: ["rebase", "advanced", "archaeology", "mastery"],
});

/**
 * The score from which the Maintainer rank (and its achievement) applies. See
 * `apps/git-mastery/src/lib/ranks.ts`.
 */
export const MAINTAINER_MIN_SCORE = 420;

/**
 * Coins a minigame pays, once.
 *
 * These are the numbers the arcade advertises. The client used to pass a gameplay score here
 * instead — a time-dependent figure far larger than the advertised reward — so these values are
 * also the fix for a pre-existing coin leak, not just a server-side mirror.
 */
export const MINIGAME_COINS: Readonly<Record<string, number>> = Object.freeze({
    "branch-master": 10,
    "graph-puzzle": 25,
    "commit-champion": 20,
    "merge-master": 30,
    "reflog-rescue": 30,
});

/**
 * The highest score each minigame can produce, derived from the game's own rules.
 *
 * Minigame high scores are reported by the client and the Worker cannot replay a run, so a score
 * is a claim. What the Worker can do is refuse a claim no run could have produced: a value above
 * these is clamped to them. That turns "anyone can post 100,000" into "anyone can post a perfect
 * run" — the same bound the ledger puts on levels — and it is the reason an arcade leaderboard is
 * defensible at all.
 *
 * Derivations (all from the components in `apps/git-mastery/src/components/minigames`):
 * - branch-master:    8 questions x 10, doubled, plus up to 60 s left     = 160 + 60  = 220
 * - commit-champion:  5 messages x 15 plus up to 90 s left                = 75 + 90   = 165
 * - merge-master:     3 conflicts x 25 plus half of up to 120 s left      = 75 + 60   = 135
 * - graph-puzzle:     5 puzzles x (20 + up to 10 time bonus)              = 150
 * - reflog-rescue:    5 rounds x (30 + up to 10 time bonus)               = 200
 *                     (`maxScore()` in `apps/git-mastery/src/lib/reflogRescue.ts`, which the
 *                     parity test compares)
 *
 * A game that gains points or rounds must raise its ceiling here, or its best scores are clamped.
 */
export const MINIGAME_SCORE_CEILING: Readonly<Record<string, number>> = Object.freeze({
    "branch-master": 220,
    "commit-champion": 165,
    "merge-master": 135,
    "graph-puzzle": 150,
    "reflog-rescue": 200,
});

/**
 * Shop prices. Spent as a negative `coins_delta`.
 *
 * The three limited terminal themes are priced like everything else. The game only offers each one
 * while its seasonal event runs (see `SEASONAL_EVENTS`), but this table deliberately does not refuse
 * one bought outside its window: it is cosmetic, an honest client already gates it, and an offline
 * outbox can deliver a purchase made on 31 December several days into January. Refusing that would
 * take a bought theme back off a player who did nothing wrong, to stop a cheat that gains nothing.
 */
export const SHOP_PRICES: Readonly<Record<string, number>> = Object.freeze({
    "dark-terminal": 25,
    "matrix-terminal": 50,
    "golden-terminal": 100,
    "git-mascot": 75,
    "victory-sound": 40,
    "double-xp": 120,
    "emoji-commits": 35,
    "pro-tips": 60,
    "git-legend": 300,
    "frost-terminal": 80,
    "confetti-terminal": 80,
    "lantern-terminal": 80,
});

/** The `git gud` terminal easter egg. Awarded once ever, guarded across cloud resets. */
export const EGG_ID = "gitgud";
export const EGG_SCORE = 50;
export const EGG_COINS = 50;

/** Item whose purchase opens a double-reward window, and how long that window lasts. */
export const DOUBLE_XP_ITEM = "double-xp";
export const DOUBLE_XP_DURATION_MS = 7 * 24 * 60 * 60 * 1000;

/**
 * The most any row's coins are ever multiplied by. Double XP doubles; a seasonal event doubles; the
 * two together still double, because the ledger takes the larger of them rather than the product.
 * That is what keeps the true ceiling at `MAX_COIN_MULTIPLIER * maxEarnableCoins()` — the same
 * ceiling Double XP alone always implied — instead of letting an event quietly widen it to 4x.
 */
export const MAX_COIN_MULTIPLIER = 2;

/**
 * Seasonal events: yearly windows of whole UTC days, start and end inclusive, during which coins
 * (never score) are doubled. `[month, day]` with months 1–12.
 *
 * A copy of `SEASONAL_EVENTS` in the game's `apps/git-mastery/src/lib/seasonalEvents.ts`, which
 * decides when the client pays double. The two must agree to the millisecond or a signed-in
 * player's balance jumps on sync, so `apps/git-mastery/src/test/worker/seasonal-parity.test.ts`
 * compares the tables and walks both implementations across two years of instants.
 */
export interface SeasonalWindow {
    readonly id: string;
    readonly start: readonly [month: number, day: number];
    readonly end: readonly [month: number, day: number];
    /** The limited terminal theme sold during the event; an ordinary `SHOP_PRICES` entry. */
    readonly themeItem: string;
}

export const SEASONAL_EVENTS: readonly SeasonalWindow[] = Object.freeze([
    { id: "git-birthday", start: [4, 7], end: [4, 13], themeItem: "confetti-terminal" },
    { id: "open-source-october", start: [10, 1], end: [10, 31], themeItem: "lantern-terminal" },
    { id: "code-freeze", start: [12, 1], end: [12, 31], themeItem: "frost-terminal" },
]);

export const SEASONAL_COIN_MULTIPLIER = 2;

/**
 * 2 when `ms` falls inside any seasonal window, else 1.
 *
 * Each window is checked in the instant's own UTC year and in the year before, so a window that
 * runs over New Year (none does today) is still found in January. The end bound is the midnight
 * after the last day, which `Date.UTC` produces by rolling day 32 over into the next month.
 */
export function seasonalCoinMultiplierAt(ms: number): 1 | 2 {
    const year = new Date(ms).getUTCFullYear();
    for (const event of SEASONAL_EVENTS) {
        const [startMonth, startDay] = event.start;
        const [endMonth, endDay] = event.end;
        const wraps = endMonth < startMonth || (endMonth === startMonth && endDay < startDay);
        for (const opens of [year - 1, year]) {
            const start = Date.UTC(opens, startMonth - 1, startDay);
            const end = Date.UTC(wraps ? opens + 1 : opens, endMonth - 1, endDay + 1);
            if (ms >= start && ms < end) return SEASONAL_COIN_MULTIPLIER;
        }
    }
    return 1;
}

/**
 * Lookups built once per isolate. `Map.has` is used rather than indexing a plain object so a
 * key of `__proto__` or `constructor` cannot smuggle its way into a truthy hit.
 */
const stageLevelSets = new Map<string, ReadonlySet<number>>(
    Object.entries(STAGE_LEVELS).map(([stage, levels]) => [stage, new Set(levels)]),
);
const minigameIds = new Map(Object.entries(MINIGAME_COINS));
const minigameCeilings = new Map(Object.entries(MINIGAME_SCORE_CEILING));
const shopIds = new Map(Object.entries(SHOP_PRICES));
const limitedItems: ReadonlySet<string> = new Set(SEASONAL_EVENTS.map(event => event.themeItem));

export function isKnownLevel(stage: string, level: number): boolean {
    return stageLevelSets.get(stage)?.has(level) ?? false;
}

export function isKnownMinigame(gameId: string): boolean {
    return minigameIds.has(gameId);
}

export function minigameScoreCeiling(gameId: string): number | undefined {
    return minigameCeilings.get(gameId);
}

export function minigameCoins(gameId: string): number | undefined {
    return minigameIds.get(gameId);
}

export function isKnownItem(itemId: string): boolean {
    return shopIds.has(itemId);
}

export function itemPrice(itemId: string): number | undefined {
    return shopIds.get(itemId);
}

/** A seasonal event's limited theme: sold only while its event runs, so it cannot be bought again. */
export function isLimitedItem(itemId: string): boolean {
    return limitedItems.has(itemId);
}

export function totalLevelCount(): number {
    return Object.values(STAGE_LEVELS).reduce((sum, levels) => sum + levels.length, 0);
}

/**
 * The most coins an account can ever hold at the base rate, ignoring purchases.
 *
 * Worth stating as code because it is the whole point of the ledger: the key space is finite, so
 * this is not a limit that has to be enforced anywhere — it is arithmetic. A property test pins
 * it, so a pricing change that widens the ceiling fails CI instead of shipping. Every row earned
 * under Double XP or a seasonal event is worth at most `MAX_COIN_MULTIPLIER` times its base, so the
 * absolute ceiling is that multiple of this number.
 */
export function maxEarnableCoins(): number {
    const levels = totalLevelCount() * LEVEL_COINS;
    const minigames = Object.values(MINIGAME_COINS).reduce((sum, coins) => sum + coins, 0);
    return levels + minigames + EGG_COINS;
}
