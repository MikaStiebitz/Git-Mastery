/**
 * The ledger: pricing events and deriving state from them.
 *
 * Both functions here are pure — no D1, no Worker globals, no clock of their own. That is
 * deliberate: the entire anti-cheat surface is therefore table-driven unit tests over forged
 * batches, with no Miniflare and no database.
 *
 * The rule the whole design rests on: a client states *what it did*, and this file decides *what
 * that was worth*. The ledger key is built here, never accepted from the wire. If a client could
 * choose its own key, the `PRIMARY KEY (user_id, key)` that caps the economy would be capping
 * nothing, because the same level could be banked under a thousand different keys.
 */

import {
    DOUBLE_XP_DURATION_MS,
    DOUBLE_XP_ITEM,
    EGG_COINS,
    EGG_ID,
    EGG_SCORE,
    LEVEL_COINS,
    LEVEL_SCORE,
    isKnownItem,
    isKnownLevel,
    isLimitedItem,
    isKnownMinigame,
    itemPrice,
    minigameCoins,
    seasonalCoinMultiplierAt,
} from "./catalog";
import type { ClientEvent, Cursor, LedgerRow, RejectionReason, ServerState } from "./types";

/** Build the ledger key for an event. The server's job, never the client's. */
export function ledgerKey(event: ClientEvent): string {
    switch (event.kind) {
        case "level":
            return `level:${event.stage}:${event.level}`;
        case "minigame":
            return `minigame:${event.gameId}`;
        case "purchase":
            return `purchase:${event.itemId}`;
        case "egg":
            return `egg:${EGG_ID}`;
    }
}

function subjectOf(event: ClientEvent): string {
    switch (event.kind) {
        case "level":
            return `${event.stage}/${event.level}`;
        case "minigame":
            return event.gameId;
        case "purchase":
            return event.itemId;
        case "egg":
            return EGG_ID;
    }
}

export interface FoldInput {
    /** Rows already in the ledger, ascending by seq. */
    existing: readonly LedgerRow[];
    /** Validated new events, in the order the client sent them. */
    events: readonly ClientEvent[];
    /** Server clock, epoch ms. */
    now: number;
    /** Account creation, epoch ms. Floors every claimed timestamp. */
    accountCreatedAt: number;
    /**
     * Whether the egg has ever been awarded to this account, including before a cloud reset.
     * A reset clears the ledger so the game can be replayed, but the egg must not re-pay.
     */
    eggAlreadyAwarded: boolean;
    /**
     * True when this batch imports progress made before the account existed. Imported events
     * are priced at multiplier 1 no matter what window their timestamp falls in: the import path
     * is the one place a client asserts history against an account with nothing to clamp
     * against, so it does not get to assert a doubled history too.
     */
    imported: boolean;
}

export interface FoldResult {
    accepted: LedgerRow[];
    rejected: { key: string; reason: RejectionReason }[];
}

/** Coins currently held, from frozen per-row deltas. */
export function balanceOf(rows: readonly LedgerRow[]): number {
    return rows.reduce((sum, row) => sum + row.coinsDelta, 0);
}

function scoreOf(rows: readonly LedgerRow[]): number {
    return rows.reduce((sum, row) => sum + row.scoreDelta, 0);
}

/**
 * When the double-reward window opened, if it ever did.
 *
 * Derived from the accepted purchase row, never from the client's own `doubleXpUntil`, which is
 * display state and is overwritten on every sync.
 */
function doubleXpStart(rows: readonly LedgerRow[]): number | null {
    for (const row of rows) {
        if (row.kind === "purchase" && row.subject === DOUBLE_XP_ITEM) {
            const ms = Date.parse(row.occurredAt);
            if (Number.isFinite(ms)) return ms;
        }
    }
    return null;
}

/** The Double XP multiplier: 2 inside the window the purchase opened. Applies to score and coins. */
function multiplierAt(effectiveAt: number, windowStart: number | null, imported: boolean): 1 | 2 {
    if (imported || windowStart === null) return 1;
    return effectiveAt >= windowStart && effectiveAt < windowStart + DOUBLE_XP_DURATION_MS ? 2 : 1;
}

/**
 * The coin multiplier: the larger of Double XP's and the seasonal event's at the same instant.
 *
 * The larger, not the product, so an event never stacks with Double XP into 4x and no row can be
 * worth more than `MAX_COIN_MULTIPLIER` times its base. Imported history is 1 regardless, for the
 * reason `FoldInput.imported` gives. The game applies this exact rule when the coins are earned
 * (`coinMultiplier` in `apps/git-mastery/src/lib/seasonalEvents.ts`), so an ordinary sync leaves a
 * signed-in balance where it was. It can still move when the time a fact is priced at is not the
 * time it was earned: imported history, or a fact the watermark clamps across a window's edge — a
 * second device that synced on 1 January, a device clock running ahead of the server's at a
 * window's start. The clamp wins on purpose; pricing by the claimed time instead would let any fact
 * be backdated into any event since the account was created.
 */
function coinMultiplierAt(effectiveAt: number, doubleXp: 1 | 2, imported: boolean): 1 | 2 {
    if (imported) return 1;
    return doubleXp === 2 || seasonalCoinMultiplierAt(effectiveAt) === 2 ? 2 : 1;
}

/**
 * Apply a batch of events to a ledger.
 *
 * Events are independent, so a rejected one is skipped and the rest still apply — a purchase
 * that no longer fits the balance must not void the level completions sent alongside it.
 */
export function foldEvents(input: FoldInput): FoldResult {
    const seen = new Set(input.existing.map(row => row.key));
    const rows: LedgerRow[] = [...input.existing];

    let balance = balanceOf(input.existing);
    let windowStart = doubleXpStart(input.existing);
    let eggAwarded = input.eggAlreadyAwarded || input.existing.some(row => row.kind === "egg");

    // Time only moves forward: each event is clamped to at least the last one's effective time,
    // at least the account's creation, and at most now.
    let watermark = input.existing.reduce((latest, row) => {
        const ms = Date.parse(row.occurredAt);
        return Number.isFinite(ms) && ms > latest ? ms : latest;
    }, input.accountCreatedAt);

    const accepted: LedgerRow[] = [];
    const rejected: { key: string; reason: RejectionReason }[] = [];

    for (const event of input.events) {
        const key = ledgerKey(event);

        if (seen.has(key)) {
            // A replay. The client treats this as success and drops it from its outbox: whichever
            // device got there first already banked it, and it was banked exactly once.
            rejected.push({ key, reason: "already_applied" });
            continue;
        }

        if (event.kind === "egg" && eggAwarded) {
            rejected.push({ key, reason: "egg_already_awarded" });
            continue;
        }

        const claimed = Date.parse(event.at);
        const effectiveAt = Math.min(Math.max(Number.isFinite(claimed) ? claimed : watermark, watermark), input.now);
        // Score follows Double XP only: XP feeds the leaderboard, and where someone ranks should
        // not depend on the month they played in. Coins follow Double XP or a seasonal event.
        const scoreMultiplier = multiplierAt(effectiveAt, windowStart, input.imported);
        const coinMultiplier = coinMultiplierAt(effectiveAt, scoreMultiplier, input.imported);

        let scoreDelta = 0;
        let coinsDelta = 0;

        switch (event.kind) {
            case "level": {
                // An unrecognised level is recorded at zero reward rather than refused. The site
                // and the Worker deploy separately, so during that window a real completion would
                // otherwise be rejected — and a rejected fact is one the client stops retrying.
                // Costing a player ten coins for a day is recoverable; deleting a level they
                // actually finished is not.
                if (isKnownLevel(event.stage, event.level)) {
                    scoreDelta = LEVEL_SCORE * scoreMultiplier;
                    coinsDelta = LEVEL_COINS * coinMultiplier;
                }
                break;
            }
            case "minigame": {
                if (isKnownMinigame(event.gameId)) {
                    coinsDelta = (minigameCoins(event.gameId) ?? 0) * coinMultiplier;
                }
                break;
            }
            case "purchase": {
                // Same forward-compatibility rule, with the sign reversed: an item this Worker has
                // not heard of is granted at no cost rather than refused, so a newly shipped
                // cosmetic is not taken back off a player who bought it. The window is a deploy
                // apart and the leak is one cosmetic item.
                const price = isKnownItem(event.itemId) ? (itemPrice(event.itemId) ?? 0) : 0;
                // A limited theme is never refused for want of coins: it costs what the balance can
                // still cover, up to its price. The client only sells one to a player who could pay,
                // so a shortfall here means the two sides priced the coins differently — an imported
                // December save is priced at 1x, or a fact was clamped out of its event's window —
                // and refusing would delete a theme that cannot be bought again until the event
                // comes back next year. A regular item can simply be bought again, so it is refused
                // as before. The balance still never goes below zero and purchases only ever remove
                // coins, so neither the ceiling nor the leaderboard moves; the most a forged request
                // gains is a cosmetic for less, the same order of leak as the unknown-item rule above.
                const charge = isLimitedItem(event.itemId) ? Math.min(price, Math.max(balance, 0)) : price;
                if (balance - charge < 0) {
                    rejected.push({ key, reason: "unaffordable" });
                    continue;
                }
                // Guarded rather than a bare `-charge`, which yields -0 for a free item and would
                // put a negative zero in an INTEGER column.
                coinsDelta = charge > 0 ? -charge : 0;
                break;
            }
            case "egg": {
                scoreDelta = EGG_SCORE * scoreMultiplier;
                coinsDelta = EGG_COINS * coinMultiplier;
                break;
            }
        }

        const row: LedgerRow = {
            key,
            kind: event.kind,
            subject: subjectOf(event),
            scoreDelta,
            coinsDelta,
            // The coin multiplier, i.e. what `coinsDelta` was priced at. Before seasonal events
            // score and coins always shared one multiplier, so every existing row already means
            // exactly this; score needs no column of its own because `scoreDelta` is stored frozen.
            multiplier: coinMultiplier,
            occurredAt: new Date(effectiveAt).toISOString(),
            imported: input.imported,
        };

        accepted.push(row);
        rows.push(row);
        seen.add(key);
        balance += coinsDelta;
        watermark = effectiveAt;
        if (event.kind === "egg") eggAwarded = true;
        if (event.kind === "purchase" && event.itemId === DOUBLE_XP_ITEM && windowStart === null) {
            windowStart = effectiveAt;
        }
    }

    return { accepted, rejected };
}

/**
 * Fold the ledger into the shape the client adopts.
 *
 * `score` and `coins` are sums over frozen deltas, so there is no materialised balance to drift
 * from the rows and no cache to invalidate. That is affordable only because a ledger is bounded
 * at one row per level, minigame, shop item and egg, well under a hundred rows at today's
 * content. It would be the wrong choice for an unbounded event stream.
 */
export function deriveState(
    rows: readonly LedgerRow[],
    cursor: Cursor | null,
    bests: Readonly<Record<string, number>>,
    now: Date,
    levelStars: Readonly<Record<string, number>> = {},
): ServerState {
    // A Map, not an object literal, and this is not stylistic. A stage named `constructor` would
    // make `levels[stage] ??= []` read `Object.prototype.constructor` — truthy, so the assignment
    // is skipped — and then call `.push` on a function, throwing. An unrecognised stage has to be
    // inert data, and in a Map it is.
    const levelsByStage = new Map<string, number[]>();
    const purchasedItems: string[] = [];
    const completedMinigames: string[] = [];
    let gitGudActivated = false;

    for (const row of rows) {
        switch (row.kind) {
            case "level": {
                const [stage, level] = row.subject.split("/");
                const parsed = Number.parseInt(level ?? "", 10);
                if (stage && Number.isInteger(parsed)) {
                    const existing = levelsByStage.get(stage);
                    if (existing) existing.push(parsed);
                    else levelsByStage.set(stage, [parsed]);
                }
                break;
            }
            case "purchase":
                purchasedItems.push(row.subject);
                break;
            case "minigame":
                completedMinigames.push(row.subject);
                break;
            case "egg":
                gitGudActivated = true;
                break;
        }
    }

    // Back to a plain object only at the boundary, for JSON, with a null prototype so a hostile
    // stage name still cannot reach Object.prototype on the way out.
    const completedLevels = Object.create(null) as Record<string, number[]>;
    for (const [stage, levels] of levelsByStage) {
        completedLevels[stage] = levels.sort((a, b) => a - b);
    }

    const windowStart = doubleXpStart(rows);
    const doubleXpUntil = windowStart === null ? null : new Date(windowStart + DOUBLE_XP_DURATION_MS).toISOString();

    return {
        completedLevels,
        currentStage: cursor?.stage ?? "intro",
        currentLevel: cursor?.level ?? 1,
        score: scoreOf(rows),
        coins: balanceOf(rows),
        purchasedItems,
        completedMinigames,
        minigameScores: { ...bests },
        doubleXpUntil,
        gitGudActivated,
        levelStars: { ...levelStars },
        serverTime: now.toISOString(),
    };
}
