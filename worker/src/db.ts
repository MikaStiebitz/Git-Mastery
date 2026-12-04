/**
 * Every D1 access in one place.
 *
 * The functions here are the only code that knows SQL exists; the route handlers work in terms of
 * users, sessions and ledger rows. That boundary is what keeps `ledger.ts` a pure module that can
 * be unit-tested against forged batches with no database at all.
 */

import { nowSeconds } from "./http";
import type {
    AppState,
    AppStars,
    ClassPreview,
    Cursor,
    LedgerRow,
    MemberProgress,
    Role,
    ServerState,
    StudentClassSummary,
    TeacherClassDetail,
    TeacherClassSummary,
} from "./types";
import { unlockedAchievements } from "./achievements";
import {
    ARCADE_TOP_COUNT,
    TOP_COUNT,
    buildSnapshot,
    emptyArcade,
    listedAccountIds,
    type AggregateRow,
    type ArcadeData,
    type ArcadeRow,
    type Profile,
    type Snapshot,
} from "./leaderboard";
import { deriveState } from "./ledger";
import { CLASS_LIMITS, CODE_ATTEMPTS, generateCode, type ClassPatch } from "./classroom";
import { classLevels } from "./apps";

export interface UserRow {
    id: number;
    username: string;
    username_key: string;
    password_hash: string;
    created_at: number;
    username_changed_at: number;
    egg_awarded_at: number;
    role: Role;
}

export interface SessionUser {
    userId: number;
    username: string;
    createdAt: number;
    eggAwardedAt: number;
    /** Read with the session on every request, so a switch applies to the very next call. */
    role: Role;
}

interface EventRecord {
    key: string;
    kind: string;
    subject: string;
    score_delta: number;
    coins_delta: number;
    multiplier: number;
    imported: number;
    occurred_at: number;
}

function toLedgerRow(record: EventRecord): LedgerRow {
    return {
        key: record.key,
        kind: record.kind as LedgerRow["kind"],
        subject: record.subject,
        scoreDelta: record.score_delta,
        coinsDelta: record.coins_delta,
        multiplier: record.multiplier === 2 ? 2 : 1,
        occurredAt: new Date(record.occurred_at * 1000).toISOString(),
        imported: record.imported === 1,
    };
}

const USER_COLUMNS = `id, username, username_key, password_hash, created_at, username_changed_at, egg_awarded_at, role`;

export async function findUserByKey(db: D1Database, usernameKey: string): Promise<UserRow | null> {
    return db
        .prepare(`SELECT ${USER_COLUMNS} FROM users WHERE username_key = ?1 LIMIT 1`)
        .bind(usernameKey)
        .first<UserRow>();
}

export async function findUserById(db: D1Database, userId: number): Promise<UserRow | null> {
    return db.prepare(`SELECT ${USER_COLUMNS} FROM users WHERE id = ?1 LIMIT 1`).bind(userId).first<UserRow>();
}

/**
 * Create a user, a cursor row and a first session in one atomic batch.
 *
 * `batch()` is a genuine SQL transaction in D1 — a failure in any statement rolls the whole
 * sequence back — so a username collision cannot leave a user row without its cursor.
 */
export async function createUser(
    db: D1Database,
    username: string,
    usernameKey: string,
    passwordHash: string,
    tokenHash: string,
    expiresAt: number,
    role: Role,
): Promise<number> {
    const inserted = await db
        .prepare(
            `INSERT INTO users (username, username_key, password_hash, role)
             VALUES (?1, ?2, ?3, ?4)
             ON CONFLICT(username_key) DO NOTHING
             RETURNING id`,
        )
        .bind(username, usernameKey, passwordHash, role)
        .first<{ id: number }>();

    // `ON CONFLICT DO NOTHING` plus a null result is a cleaner signal than catching an exception
    // and pattern-matching its message, and it cannot be confused with a different constraint.
    if (!inserted) return 0;

    await db.batch([
        db.prepare("INSERT INTO cursor (user_id) VALUES (?1)").bind(inserted.id),
        db
            .prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?1, ?2, ?3)")
            .bind(tokenHash, inserted.id, expiresAt),
    ]);

    return inserted.id;
}

export async function createSession(
    db: D1Database,
    userId: number,
    tokenHash: string,
    expiresAt: number,
): Promise<void> {
    await db
        .prepare("INSERT INTO sessions (token_hash, user_id, expires_at) VALUES (?1, ?2, ?3)")
        .bind(tokenHash, userId, expiresAt)
        .run();
}

/**
 * Resolve a bearer token to its owner.
 *
 * `expires_at > unixepoch()` lives in this one query and nowhere else, so there is no second code
 * path through which an expired token could be accepted.
 */
export async function findSessionUser(db: D1Database, tokenHash: string): Promise<SessionUser | null> {
    const row = await db
        .prepare(
            `SELECT u.id AS userId, u.username, u.created_at AS createdAt, u.egg_awarded_at AS eggAwardedAt,
                    u.role
               FROM sessions s JOIN users u ON u.id = s.user_id
              WHERE s.token_hash = ?1 AND s.expires_at > unixepoch()
              LIMIT 1`,
        )
        .bind(tokenHash)
        .first<SessionUser>();
    return row;
}

export async function deleteSession(db: D1Database, tokenHash: string): Promise<void> {
    await db.prepare("DELETE FROM sessions WHERE token_hash = ?1").bind(tokenHash).run();
}

/** Used on a password change, so a device whose token leaked loses it. */
export async function deleteAllSessions(db: D1Database, userId: number): Promise<void> {
    await db.prepare("DELETE FROM sessions WHERE user_id = ?1").bind(userId).run();
}

/** Opportunistic sweep of dead session rows. Cheap, and keeps the index small. */
export async function pruneExpiredSessions(db: D1Database, userId: number): Promise<void> {
    await db.prepare("DELETE FROM sessions WHERE user_id = ?1 AND expires_at <= unixepoch()").bind(userId).run();
}

export async function updatePassword(db: D1Database, userId: number, passwordHash: string): Promise<void> {
    await db.prepare("UPDATE users SET password_hash = ?1 WHERE id = ?2").bind(passwordHash, userId).run();
}

export async function updateUsername(
    db: D1Database,
    userId: number,
    username: string,
    usernameKey: string,
): Promise<boolean> {
    const changed = await db
        .prepare(
            `UPDATE users SET username = ?1, username_key = ?2, username_changed_at = unixepoch()
              WHERE id = ?3
                AND NOT EXISTS (SELECT 1 FROM users WHERE username_key = ?2 AND id <> ?3)
             RETURNING id`,
        )
        .bind(username, usernameKey, userId)
        .first<{ id: number }>();
    return changed !== null;
}

export async function deleteUser(db: D1Database, userId: number): Promise<void> {
    // Cascades to sessions, events, cursor, minigame_best and level_stars, to the classes the account
    // teaches (and through them their members) and to its own memberships. Nothing of the account
    // survives, which is also why there is no archive table: a reset simply deletes the ledger.
    //
    // One account serves every Mastery app, so this also deletes the progress of every other app
    // (app_progress and app_cursor, migration 0006). Each app's delete dialog has to say so.
    await db.prepare("DELETE FROM users WHERE id = ?1").bind(userId).run();
}

export async function loadLedger(db: D1Database, userId: number): Promise<LedgerRow[]> {
    const result = await db
        .prepare(
            `SELECT key, kind, subject, score_delta, coins_delta, multiplier, imported, occurred_at
               FROM events WHERE user_id = ?1 ORDER BY seq`,
        )
        .bind(userId)
        .all<EventRecord>();
    return result.results.map(toLedgerRow);
}

export async function loadCursor(db: D1Database, userId: number): Promise<Cursor | null> {
    const row = await db
        .prepare("SELECT stage, level, updated_at FROM cursor WHERE user_id = ?1")
        .bind(userId)
        .first<{ stage: string; level: number; updated_at: number }>();
    if (!row) return null;
    return { stage: row.stage, level: row.level, at: new Date(row.updated_at * 1000).toISOString() };
}

export async function loadBests(db: D1Database, userId: number): Promise<Record<string, number>> {
    const result = await db
        .prepare("SELECT game_id, best FROM minigame_best WHERE user_id = ?1")
        .bind(userId)
        .all<{ game_id: string; best: number }>();
    const bests: Record<string, number> = {};
    for (const row of result.results) bests[row.game_id] = row.best;
    return bests;
}

export async function loadStars(db: D1Database, userId: number): Promise<Record<string, number>> {
    const result = await db
        .prepare("SELECT subject, stars FROM level_stars WHERE user_id = ?1")
        .bind(userId)
        .all<{ subject: string; stars: number }>();
    const stars: Record<string, number> = {};
    for (const row of result.results) stars[row.subject] = row.stars;
    return stars;
}

/** Read everything and fold it. One round of reads, ~4 rows read for a typical account. */
export async function loadState(db: D1Database, userId: number): Promise<ServerState> {
    const [ledger, cursor, bests, stars] = await Promise.all([
        loadLedger(db, userId),
        loadCursor(db, userId),
        loadBests(db, userId),
        loadStars(db, userId),
    ]);
    return deriveState(ledger, cursor, bests, new Date(), stars);
}

/**
 * The highest `seq` currently in use. New rows continue from here.
 *
 * `seq` exists only to preserve the order events were accepted in, for when someone asks why an
 * account has the balance it does. Uniqueness and the economy cap come from the primary key, so a
 * gap or a collision in `seq` costs nothing.
 */
export async function maxSeq(db: D1Database, userId: number): Promise<number> {
    const row = await db
        .prepare("SELECT COALESCE(MAX(seq), 0) AS maxSeq FROM events WHERE user_id = ?1")
        .bind(userId)
        .first<{ maxSeq: number }>();
    return row?.maxSeq ?? 0;
}

/** D1 allows 100 bound parameters per statement, so lists of ids go in chunks well under that. */
const ID_CHUNK = 80;

function chunks<T>(items: readonly T[], size: number): T[][] {
    const out: T[][] = [];
    for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
    return out;
}

const OVERALL_SQL = `WITH totals AS MATERIALIZED (
         SELECT user_id,
                SUM(score_delta)        AS score,
                SUM(kind = 'level')     AS levels,
                MAX(accepted_at)        AS last_at
           FROM events
          GROUP BY user_id
         HAVING SUM(score_delta) > 0
     ),
     visible AS (
         SELECT u.id, u.username, u.username_key, t.score, t.levels, t.last_at
           FROM totals t JOIN users u ON u.id = t.user_id
          WHERE u.leaderboard_hidden = 0
     )
     SELECT 'h' AS t, score, COUNT(*) AS n, NULL AS username, 0 AS levels, 0 AS id
       FROM visible GROUP BY score
     UNION ALL
     SELECT 't', score, 0, username, levels, id
       FROM (SELECT id, username, score, levels FROM visible
              ORDER BY score DESC, last_at ASC, username_key ASC
              LIMIT ?1)`;

/**
 * The arcade boards: the best scores per game, the all-games total, and the histograms that rank
 * any score without scanning. One statement over `minigame_best`, a table with at most one row per
 * account per game. A tie goes to whoever set the score first; results from before `achieved_at`
 * existed (0) sort after any dated one.
 */
const ARCADE_SQL = `WITH vis AS (
         SELECT b.game_id, b.user_id, b.best, b.achieved_at, u.username, u.username_key
           FROM minigame_best b JOIN users u ON u.id = b.user_id
          WHERE u.leaderboard_hidden = 0 AND b.best > 0
     ),
     ranked AS (
         SELECT *,
                RANK()       OVER (PARTITION BY game_id ORDER BY best DESC) AS rk,
                ROW_NUMBER() OVER (PARTITION BY game_id
                                   ORDER BY best DESC, achieved_at = 0, achieved_at, username_key) AS rn
           FROM vis
     ),
     sums AS (
         SELECT user_id, username, username_key, SUM(best) AS best, COUNT(*) AS games
           FROM vis GROUP BY user_id
     ),
     sums_ranked AS (
         SELECT *,
                RANK()       OVER (ORDER BY best DESC) AS rk,
                ROW_NUMBER() OVER (ORDER BY best DESC, games DESC, username_key) AS rn
           FROM sums
     )
     SELECT 'g' AS t, game_id AS k, rk, user_id, username, best, 0 AS games, rn
       FROM ranked WHERE rn <= ?1
     UNION ALL
     SELECT 's', '', rk, user_id, username, best, games, rn FROM sums_ranked WHERE rn <= ?1
     UNION ALL
     SELECT 'h', game_id, 0, 0, NULL, best, COUNT(*), 0 FROM vis GROUP BY game_id, best
     UNION ALL
     SELECT 'H', '', 0, 0, NULL, best, COUNT(*), 0 FROM sums GROUP BY best`;

interface ArcadeRecord {
    t: "g" | "s" | "h" | "H";
    k: string;
    rk: number;
    user_id: number;
    username: string | null;
    best: number;
    games: number;
    /** Position within its board, which settles ties. Not part of the public rank. */
    rn: number;
}

function toArcade(records: readonly ArcadeRecord[]): ArcadeData {
    const arcade = emptyArcade();
    const position = new Map<ArcadeRow, number>();
    for (const row of records) {
        if (row.t === "h") {
            (arcade.histograms[row.k] ??= {})[String(row.best)] = row.games;
        } else if (row.t === "H") {
            arcade.totalHistogram[String(row.best)] = row.games;
        } else if (row.username !== null) {
            const entry: ArcadeRow = { id: row.user_id, rank: row.rk, username: row.username, best: row.best };
            position.set(entry, row.rn);
            if (row.t === "s") arcade.total.push({ ...entry, games: row.games });
            else (arcade.games[row.k] ??= []).push(entry);
        }
    }
    // A UNION ALL promises no order, so each board is put back in the order the query ranked it.
    const byPosition = (a: ArcadeRow, b: ArcadeRow) => (position.get(a) ?? 0) - (position.get(b) ?? 0);
    arcade.total.sort(byPosition);
    for (const rows of Object.values(arcade.games)) rows.sort(byPosition);
    return arcade;
}

/**
 * Everything the board shows about the listed accounts, worked out from their own rows.
 *
 * Only the handful of accounts that appear on the board are read, a few thousand rows however many
 * accounts exist, which is why this can run on every refresh without touching the full-table cost.
 */
async function loadProfiles(
    db: D1Database,
    ids: readonly number[],
): Promise<{ profiles: Record<number, Profile>; rowsRead: number }> {
    const profiles: Record<number, Profile> = {};
    let rowsRead = 0;

    for (const chunk of chunks(ids, ID_CHUNK)) {
        const marks = chunk.map((_, i) => `?${i + 1}`).join(", ");
        const [users, events, stars, bests] = await db.batch<Record<string, unknown>>([
            db.prepare(`SELECT id, created_at FROM users WHERE id IN (${marks})`).bind(...chunk),
            db
                .prepare(`SELECT user_id, kind, subject, score_delta FROM events WHERE user_id IN (${marks})`)
                .bind(...chunk),
            db.prepare(`SELECT user_id, subject, stars FROM level_stars WHERE user_id IN (${marks})`).bind(...chunk),
            db.prepare(`SELECT user_id, game_id, best FROM minigame_best WHERE user_id IN (${marks})`).bind(...chunk),
        ]);
        for (const result of [users, events, stars, bests]) rowsRead += result?.meta?.rows_read ?? 0;

        const facts = new Map<
            number,
            {
                levels: Set<string>;
                purchases: Set<string>;
                minigames: number;
                egg: boolean;
                score: number;
                stars: Record<string, number>;
                bests: Record<string, number>;
            }
        >();
        for (const row of (users?.results ?? []) as { id: number; created_at: number }[]) {
            facts.set(row.id, {
                levels: new Set(),
                purchases: new Set(),
                minigames: 0,
                egg: false,
                score: 0,
                stars: {},
                bests: {},
            });
            profiles[row.id] = { since: row.created_at, score: 0, levels: 0, achievements: [], bests: {} };
        }
        for (const row of (events?.results ?? []) as {
            user_id: number;
            kind: string;
            subject: string;
            score_delta: number;
        }[]) {
            const f = facts.get(row.user_id);
            if (!f) continue;
            f.score += row.score_delta;
            if (row.kind === "level") f.levels.add(row.subject);
            else if (row.kind === "purchase") f.purchases.add(row.subject);
            else if (row.kind === "minigame") f.minigames += 1;
            else if (row.kind === "egg") f.egg = true;
        }
        for (const row of (stars?.results ?? []) as { user_id: number; subject: string; stars: number }[]) {
            const f = facts.get(row.user_id);
            if (f) f.stars[row.subject] = row.stars;
        }
        for (const row of (bests?.results ?? []) as { user_id: number; game_id: string; best: number }[]) {
            const f = facts.get(row.user_id);
            if (f) f.bests[row.game_id] = row.best;
        }

        for (const [id, f] of facts) {
            const profile = profiles[id]!;
            profile.score = f.score;
            profile.levels = f.levels.size;
            profile.bests = f.bests;
            profile.achievements = unlockedAchievements({
                levels: f.levels,
                stars: f.stars,
                minigamesCleared: f.minigames,
                purchases: f.purchases,
                eggFound: f.egg,
                score: f.score,
            });
        }
    }

    return { profiles, rowsRead };
}

/**
 * Build the leaderboard snapshot.
 *
 * The expensive part is one pass over the ledger for the overall board; the arcade boards read the
 * small `minigame_best` table; the profiles read only the accounts that made the lists. Read-only
 * throughout: the board adds no written rows to anything.
 *
 * Accounts with a score of zero are excluded, and so are accounts that opted out.
 */
export async function loadSnapshot(db: D1Database): Promise<Snapshot> {
    const [overall, arcade] = await db.batch<Record<string, unknown>>([
        db.prepare(OVERALL_SQL).bind(TOP_COUNT),
        db.prepare(ARCADE_SQL).bind(ARCADE_TOP_COUNT),
    ]);

    const buckets: { score: number; count: number }[] = [];
    const top: AggregateRow[] = [];
    for (const row of (overall?.results ?? []) as {
        t: "h" | "t";
        score: number;
        n: number;
        username: string | null;
        levels: number;
        id: number;
    }[]) {
        if (row.t === "h") buckets.push({ score: row.score, count: row.n });
        else if (row.username !== null) {
            top.push({ id: row.id, username: row.username, score: row.score, levels: row.levels });
        }
    }

    const arcadeData = toArcade((arcade?.results ?? []) as unknown as ArcadeRecord[]);
    const draft = buildSnapshot(buckets, top, new Date(), 0, { arcade: arcadeData });
    const { profiles, rowsRead } = await loadProfiles(db, listedAccountIds(draft));

    return {
        ...draft,
        profiles,
        rowsRead: (overall?.meta?.rows_read ?? 0) + (arcade?.meta?.rows_read ?? 0) + rowsRead,
    };
}

/**
 * Current name and visibility for a handful of accounts, by primary key.
 *
 * Accounts that no longer exist are simply absent from the result.
 */
export async function loadCurrentAccounts(
    db: D1Database,
    ids: readonly number[],
): Promise<Map<number, { username: string; hidden: boolean }>> {
    const out = new Map<number, { username: string; hidden: boolean }>();

    for (const chunk of chunks(ids, ID_CHUNK)) {
        const marks = chunk.map((_, i) => `?${i + 1}`).join(", ");
        const result = await db
            .prepare(`SELECT id, username, leaderboard_hidden AS hidden FROM users WHERE id IN (${marks})`)
            .bind(...chunk)
            .all<{ id: number; username: string; hidden: number }>();
        for (const row of result.results) out.set(row.id, { username: row.username, hidden: row.hidden === 1 });
    }
    return out;
}

/** One account's own total and whether it has hidden itself. Cheap: its rows only. */
export async function loadOwnStanding(
    db: D1Database,
    userId: number,
): Promise<{ score: number; levels: number; hidden: boolean }> {
    const row = await db
        .prepare(
            `SELECT COALESCE(SUM(e.score_delta), 0) AS score,
                    COALESCE(SUM(e.kind = 'level'), 0) AS levels,
                    (SELECT leaderboard_hidden FROM users WHERE id = ?1) AS hidden
               FROM events e WHERE e.user_id = ?1`,
        )
        .bind(userId)
        .first<{ score: number; levels: number; hidden: number }>();
    return { score: row?.score ?? 0, levels: row?.levels ?? 0, hidden: (row?.hidden ?? 0) === 1 };
}

/** The only write the leaderboard ever causes, and only when a player flips the switch. */
export async function setLeaderboardHidden(db: D1Database, userId: number, hidden: boolean): Promise<void> {
    await db
        .prepare("UPDATE users SET leaderboard_hidden = ?2 WHERE id = ?1 AND leaderboard_hidden <> ?2")
        .bind(userId, hidden ? 1 : 0)
        .run();
}

export interface CommitInput {
    userId: number;
    rows: LedgerRow[];
    startSeq: number;
    cursor?: Cursor;
    bests?: Record<string, number>;
    /** Already filtered to levels the catalog knows. */
    stars?: Record<string, number>;
    suspicion: number;
    markEggAwarded: boolean;
}

/**
 * Write an accepted batch atomically.
 *
 * Everything goes into one `batch()`, which D1 runs as a real transaction. That is what closes the
 * double-spend race: two devices flushing the same purchase concurrently cannot both observe an
 * affordable balance and both commit, because the second transaction's insert meets a primary-key
 * conflict and the `WHERE` guard on the balance is re-evaluated against committed state.
 *
 * The affordability guard is repeated here in SQL even though `foldEvents` already checked it in
 * JS. The JS check produces the good error message; this one is the guarantee. A purchase row is
 * inserted only if the balance *as committed* still covers it.
 */
export async function commitBatch(db: D1Database, input: CommitInput): Promise<void> {
    const statements: D1PreparedStatement[] = [];
    let seq = input.startSeq;

    for (const row of input.rows) {
        seq += 1;
        const occurredAt = Math.floor(Date.parse(row.occurredAt) / 1000);

        if (row.coinsDelta < 0) {
            statements.push(
                db
                    .prepare(
                        `INSERT INTO events (user_id, key, seq, kind, subject, score_delta, coins_delta,
                                             multiplier, imported, occurred_at)
                         SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10
                          WHERE (SELECT COALESCE(SUM(coins_delta), 0) FROM events WHERE user_id = ?1) + ?7 >= 0
                         ON CONFLICT(user_id, key) DO NOTHING`,
                    )
                    .bind(
                        input.userId,
                        row.key,
                        seq,
                        row.kind,
                        row.subject,
                        row.scoreDelta,
                        row.coinsDelta,
                        row.multiplier,
                        row.imported ? 1 : 0,
                        occurredAt,
                    ),
            );
        } else {
            statements.push(
                db
                    .prepare(
                        `INSERT INTO events (user_id, key, seq, kind, subject, score_delta, coins_delta,
                                             multiplier, imported, occurred_at)
                         VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10)
                         ON CONFLICT(user_id, key) DO NOTHING`,
                    )
                    .bind(
                        input.userId,
                        row.key,
                        seq,
                        row.kind,
                        row.subject,
                        row.scoreDelta,
                        row.coinsDelta,
                        row.multiplier,
                        row.imported ? 1 : 0,
                        occurredAt,
                    ),
            );
        }
    }

    if (input.cursor) {
        statements.push(
            db
                .prepare(
                    `INSERT INTO cursor (user_id, stage, level, updated_at)
                     VALUES (?1, ?2, ?3, unixepoch())
                     ON CONFLICT(user_id) DO UPDATE SET stage = ?2, level = ?3, updated_at = unixepoch()`,
                )
                .bind(input.userId, input.cursor.stage, input.cursor.level),
        );
    }

    for (const [gameId, best] of Object.entries(input.bests ?? {})) {
        statements.push(
            db
                .prepare(
                    `INSERT INTO minigame_best (user_id, game_id, best, achieved_at) VALUES (?1, ?2, ?3, unixepoch())
                     ON CONFLICT(user_id, game_id) DO UPDATE
                        SET best = excluded.best, achieved_at = unixepoch()
                      WHERE excluded.best > minigame_best.best`,
                )
                .bind(input.userId, gameId, best),
        );
    }

    // The WHERE is what keeps this free when nothing improved: an upsert whose update is filtered
    // out writes no row, so a client that resends results it already has costs reads, not writes.
    for (const [subject, stars] of Object.entries(input.stars ?? {})) {
        statements.push(
            db
                .prepare(
                    `INSERT INTO level_stars (user_id, subject, stars) VALUES (?1, ?2, ?3)
                     ON CONFLICT(user_id, subject) DO UPDATE SET stars = excluded.stars
                      WHERE excluded.stars > level_stars.stars`,
                )
                .bind(input.userId, subject, stars),
        );
    }

    if (input.markEggAwarded) {
        statements.push(
            db
                .prepare("UPDATE users SET egg_awarded_at = unixepoch() WHERE id = ?1 AND egg_awarded_at = 0")
                .bind(input.userId),
        );
    }

    if (input.suspicion > 0) {
        statements.push(
            db.prepare("UPDATE users SET suspicion = suspicion + ?2 WHERE id = ?1").bind(input.userId, input.suspicion),
        );
    }

    if (statements.length > 0) await db.batch(statements);
}

/**
 * Clear the cloud save so the game can be replayed. `egg_awarded_at` deliberately survives.
 *
 * Git only, and it must stay so: the other apps' progress (`app_progress`, `app_cursor`) is reset
 * per app by `resetAppProgress`, and restarting Git must never wipe a SQL course.
 */
export async function resetProgress(db: D1Database, userId: number): Promise<void> {
    await db.batch([
        db.prepare("DELETE FROM events WHERE user_id = ?1").bind(userId),
        db.prepare("DELETE FROM minigame_best WHERE user_id = ?1").bind(userId),
        db.prepare("DELETE FROM level_stars WHERE user_id = ?1").bind(userId),
        db
            .prepare("UPDATE cursor SET stage = 'intro', level = 1, updated_at = unixepoch() WHERE user_id = ?1")
            .bind(userId),
        db.prepare("UPDATE users SET reset_count = reset_count + 1 WHERE id = ?1").bind(userId),
    ]);
}

// ── Other apps ───────────────────────────────────────────────────────────────
//
// Progress of every app but Git, in `app_progress` and `app_cursor` (migration 0006). Every query
// carries both the user and the app, so one app can never read, overwrite or reset another's rows,
// and none of them touches Git's tables. Which app ids exist is decided in `apps.ts`, never here.

interface AppProgressRecord {
    level_id: string;
    stars: number;
    completed_at: number;
}

function appProgressQuery(db: D1Database, userId: number, app: string): D1PreparedStatement {
    return db
        .prepare("SELECT level_id, stars, completed_at FROM app_progress WHERE user_id = ?1 AND app = ?2")
        .bind(userId, app);
}

function appCursorQuery(db: D1Database, userId: number, app: string): D1PreparedStatement {
    return db.prepare("SELECT level_id FROM app_cursor WHERE user_id = ?1 AND app = ?2").bind(userId, app);
}

function toAppState(app: string, progress: AppProgressRecord[], cursor: { level_id: string }[]): AppState {
    const levels: AppState["levels"] = {};
    for (const row of progress) {
        // The column's CHECK keeps stars in range; clamped anyway so the wire type is never a lie.
        const stars = Math.min(3, Math.max(1, row.stars)) as AppStars;
        levels[row.level_id] = { stars, at: new Date(row.completed_at * 1000).toISOString() };
    }
    return { app, levels, cursor: cursor[0]?.level_id ?? null };
}

/** One app's progress for one account. Both reads go in one batch: one round trip, one snapshot. */
export async function loadAppState(db: D1Database, userId: number, app: string): Promise<AppState> {
    const [progress, cursor] = await db.batch([appProgressQuery(db, userId, app), appCursorQuery(db, userId, app)]);
    return toAppState(
        app,
        (progress?.results ?? []) as AppProgressRecord[],
        (cursor?.results ?? []) as { level_id: string }[],
    );
}

export interface AppSyncInput {
    levels: readonly { id: string; stars: AppStars; completedAt: number }[];
    cursor?: string;
}

/**
 * Store an app sync and answer with the state as committed.
 *
 * The writes and the reads that answer them are one `batch()`, which D1 runs as one transaction, so
 * the answer is exactly what the writes left behind, in one round trip.
 *
 * Stars only ever go up and the stored time is the earliest completion any device reported. The
 * WHERE makes an upsert that changes neither a no-op, so a client resending what the server already
 * has costs reads, not writes (as for Git's `level_stars`).
 */
export async function commitAppSync(
    db: D1Database,
    userId: number,
    app: string,
    input: AppSyncInput,
): Promise<AppState> {
    const statements: D1PreparedStatement[] = [];

    for (const level of input.levels) {
        statements.push(
            db
                .prepare(
                    `INSERT INTO app_progress (user_id, app, level_id, stars, completed_at)
                     VALUES (?1, ?2, ?3, ?4, ?5)
                     ON CONFLICT(user_id, app, level_id) DO UPDATE
                        SET stars        = MAX(app_progress.stars, excluded.stars),
                            completed_at = MIN(app_progress.completed_at, excluded.completed_at)
                      WHERE excluded.stars > app_progress.stars
                         OR excluded.completed_at < app_progress.completed_at`,
                )
                .bind(userId, app, level.id, level.stars, level.completedAt),
        );
    }

    if (input.cursor !== undefined) {
        statements.push(
            db
                .prepare(
                    `INSERT INTO app_cursor (user_id, app, level_id, updated_at) VALUES (?1, ?2, ?3, unixepoch())
                     ON CONFLICT(user_id, app) DO UPDATE
                        SET level_id = excluded.level_id, updated_at = excluded.updated_at
                      WHERE app_cursor.level_id <> excluded.level_id`,
                )
                .bind(userId, app, input.cursor),
        );
    }

    const results = await db.batch([...statements, appProgressQuery(db, userId, app), appCursorQuery(db, userId, app)]);
    const progress = results[results.length - 2];
    const cursor = results[results.length - 1];
    return toAppState(
        app,
        (progress?.results ?? []) as AppProgressRecord[],
        (cursor?.results ?? []) as { level_id: string }[],
    );
}

/** Forget one app's progress and bookmark for one account. Git's tables and other apps are untouched. */
export async function resetAppProgress(db: D1Database, userId: number, app: string): Promise<AppState> {
    await db.batch([
        db.prepare("DELETE FROM app_progress WHERE user_id = ?1 AND app = ?2").bind(userId, app),
        db.prepare("DELETE FROM app_cursor WHERE user_id = ?1 AND app = ?2").bind(userId, app),
    ]);
    return { app, levels: {}, cursor: null };
}

// ── Classrooms ───────────────────────────────────────────────────────────────
//
// A class is one row in `classes` plus one row per member in `class_members`. Progress is never
// copied into either: the dashboard reads the members' own ledger and stars, filtered to the
// class's levels, so playing a level costs exactly what it cost before classes existed.

/**
 * Switch an account's role, with the guards inside the statement that makes the switch.
 *
 * The guards are symmetric, because each role only sees its own side of the classroom:
 *
 * - A teacher who still owns classes cannot become a student, or their classes would be left with
 *   an owner the routes no longer treat as a teacher.
 * - A student who is still in a class cannot become a teacher. The teacher's screens list only the
 *   classes they teach, so the classes they had joined would drop out of sight while their
 *   progress kept showing up on someone else's dashboard.
 *
 * Creating and joining a class check the role the same way, inside their own INSERT, so a switch
 * and a create (or a join) arriving together cannot both succeed: D1 runs one statement after the
 * other, and whichever comes second sees the first.
 *
 * Switching to the role an account already has writes nothing.
 */
export async function setRole(
    db: D1Database,
    userId: number,
    role: Role,
): Promise<"ok" | "owns_classes" | "member_of_classes"> {
    // A refused UPDATE does not say why, so a read follows that tells "already that role" from
    // the two guards. If none holds any more, the state moved in between: try once more.
    for (let attempt = 0; attempt < 2; attempt++) {
        const changed = await db
            .prepare(
                `UPDATE users SET role = ?2
                  WHERE id = ?1 AND role <> ?2
                    AND NOT (?2 = 'student' AND EXISTS (SELECT 1 FROM classes WHERE owner_id = ?1))
                    AND NOT (?2 = 'teacher' AND EXISTS (SELECT 1 FROM class_members WHERE user_id = ?1))
                 RETURNING role`,
            )
            .bind(userId, role)
            .first<{ role: Role }>();
        if (changed) return "ok";

        const current = await db
            .prepare(
                `SELECT role,
                        EXISTS (SELECT 1 FROM classes WHERE owner_id = ?1) AS owns,
                        EXISTS (SELECT 1 FROM class_members WHERE user_id = ?1) AS joined
                   FROM users WHERE id = ?1`,
            )
            .bind(userId)
            .first<{ role: Role; owns: number; joined: number }>();
        // No row means the account was deleted mid-request; the next request will find that out.
        if (!current || current.role === role) return "ok";
        if (role === "student" && current.owns === 1) return "owns_classes";
        if (role === "teacher" && current.joined === 1) return "member_of_classes";
    }
    throw new Error("role switch did not settle");
}

interface ClassRecord {
    id: number;
    owner_id: number;
    /** "git" for every class made before classes had an app, and for every class the Git client makes. */
    app: string;
    name: string;
    code: string;
    note: string;
    levels: string;
    sequential: number;
    join_open: number;
    due_at: number;
    graph_visible: number;
    graph_interactive: number;
    visual_mode: number;
    created_at: number;
    updated_at: number;
}

const CLASS_COLUMNS =
    "id, owner_id, app, name, code, note, levels, sequential, join_open, due_at, graph_visible, graph_interactive, visual_mode, created_at, updated_at";

function isoSeconds(seconds: number): string {
    return new Date(seconds * 1000).toISOString();
}

/** `due_at` is 0 for "no deadline", which the API spells null. */
function dueIso(dueAt: number): string | null {
    return dueAt > 0 ? isoSeconds(dueAt) : null;
}

/**
 * The stored level list. Only ever written by this Worker from a validated array, but a row that
 * does not parse reads as a class without levels rather than a 500 on every load of it.
 */
function parseLevels(json: string): string[] {
    try {
        const value = JSON.parse(json) as unknown;
        return Array.isArray(value) ? value.filter((ref): ref is string => typeof ref === "string") : [];
    } catch {
        return [];
    }
}

/**
 * A class of another app says which app it is; a Git class is answered exactly as it was before
 * classes had an app, without the field, so the deployed Git client sees the bytes it always saw.
 */
function tagApp<T extends object>(value: T, app: string): T & { app?: string } {
    return app === "git" ? value : { ...value, app };
}

/** The class's levels as its members follow them: its own list, or its app's default (see `classLevels`). */
function followedLevels(row: { app: string; levels: string }): string[] {
    return [...classLevels(row.app, parseLevels(row.levels))];
}

function toTeacherDetail(row: ClassRecord, members: MemberProgress[]): TeacherClassDetail {
    return tagApp(
        {
            id: row.id,
            name: row.name,
            code: row.code,
            note: row.note,
            levels: followedLevels(row),
            sequential: row.sequential === 1,
            joinOpen: row.join_open === 1,
            dueAt: dueIso(row.due_at),
            graphVisible: row.graph_visible === 1,
            graphInteractive: row.graph_interactive === 1,
            visualMode: row.visual_mode === 1,
            createdAt: isoSeconds(row.created_at),
            updatedAt: isoSeconds(row.updated_at),
            members,
        },
        row.app,
    );
}

interface StudentClassRecord {
    id: number;
    app: string;
    name: string;
    teacher: string;
    note: string;
    levels: string;
    sequential: number;
    due_at: number;
    graph_visible: number;
    graph_interactive: number;
    visual_mode: number;
    joined_at: number;
}

/** What a member sees: the class and its teacher's name, never the code or anyone else in it. */
function toStudentSummary(row: StudentClassRecord): StudentClassSummary {
    return tagApp(
        {
            id: row.id,
            name: row.name,
            teacher: row.teacher,
            note: row.note,
            levels: followedLevels(row),
            sequential: row.sequential === 1,
            dueAt: dueIso(row.due_at),
            graphVisible: row.graph_visible === 1,
            graphInteractive: row.graph_interactive === 1,
            visualMode: row.visual_mode === 1,
            joinedAt: isoSeconds(row.joined_at),
        },
        row.app,
    );
}

/**
 * A class's members, with where each of them is now. Usernames are ASCII by construction (see
 * `moderation/username.ts`), so SQLite's ASCII-only `lower()` is enough to sort them ignoring case.
 */
export const CLASS_MEMBERS_SQL = `SELECT m.user_id, u.username, m.joined_at, cu.stage, cu.level
       FROM class_members m
       JOIN users u ON u.id = m.user_id
       LEFT JOIN cursor cu ON cu.user_id = m.user_id
      WHERE m.class_id = ?1
      ORDER BY lower(u.username), u.id`;

/**
 * Which of the class's levels its members have cleared, when, and with how many stars.
 *
 * The class's levels arrive as one JSON parameter and `json_each` unpacks them, so each member's
 * ledger is probed by primary key once per class level: no scan of anyone's events, no query per
 * member, and never one bound parameter per level (D1 allows 100 per statement). A level with no
 * `level_stars` row was cleared with one star, which completion implies.
 */
export const CLASS_COMPLETIONS_SQL = `SELECT e.user_id, e.subject, e.occurred_at, COALESCE(s.stars, 1) AS stars
       FROM class_members m
       JOIN events e
         ON e.user_id = m.user_id
        AND e.key IN (SELECT 'level:' || replace(value, '/', ':') FROM json_each(?2))
       LEFT JOIN level_stars s
         ON s.user_id = e.user_id AND s.subject = e.subject
      WHERE m.class_id = ?1`;

/**
 * The same two reads for a class of another app: where each member is in that app (`app_cursor`)
 * and which of the class's levels they completed there (`app_progress`). Both tables lead their
 * primary key with the user, so each member is probed once per class level, by key, exactly like
 * Git's ledger above; nothing of another app, Git included, is read.
 */
export const APP_CLASS_MEMBERS_SQL = `SELECT m.user_id, u.username, m.joined_at, ac.level_id
       FROM class_members m
       JOIN users u ON u.id = m.user_id
       LEFT JOIN app_cursor ac ON ac.user_id = m.user_id AND ac.app = ?2
      WHERE m.class_id = ?1
      ORDER BY lower(u.username), u.id`;

export const APP_CLASS_COMPLETIONS_SQL = `SELECT p.user_id, p.level_id, p.completed_at, p.stars
       FROM class_members m
       JOIN app_progress p
         ON p.user_id = m.user_id
        AND p.app = ?2
        AND p.level_id IN (SELECT value FROM json_each(?3))
      WHERE m.class_id = ?1`;

interface MemberRow {
    user_id: number;
    username: string;
    joined_at: number;
    /** Where the member is, as a level ref of the class's app; null when the app has no bookmark. */
    at: string | null;
}

interface CompletionRow {
    user_id: number;
    ref: string;
    occurred_at: number;
    stars: number;
}

/**
 * Members and completions into the dashboard's shape, the same for every app.
 *
 * Where a student is counts only on this class's levels: the join page promises the teacher sees
 * their progress on those and nothing else, and the cursor is the student's bookmark across the
 * whole game (a late evening in another stage included). Last activity is the latest class level
 * cleared and never the cursor's time: that is the time of the last sync, which an arcade game, a
 * purchase, a sign-in or a reset sets just as well, and so would say when the student was online
 * at all.
 */
function toMembers(members: MemberRow[], completions: CompletionRow[], levels: readonly string[]): MemberProgress[] {
    const classLevelSet = new Set(levels);
    const byUser = new Map<number, MemberProgress>();
    const lastActive = new Map<number, number>();
    const ordered: MemberProgress[] = [];
    for (const row of members) {
        const member: MemberProgress = {
            username: row.username,
            joinedAt: isoSeconds(row.joined_at),
            lastActiveAt: null,
            current: row.at !== null && classLevelSet.has(row.at) ? row.at : null,
            completed: {},
        };
        byUser.set(row.user_id, member);
        ordered.push(member);
    }

    for (const row of completions) {
        const member = byUser.get(row.user_id);
        if (!member) continue;
        member.completed[row.ref] = { at: isoSeconds(row.occurred_at), stars: row.stars };
        lastActive.set(row.user_id, Math.max(lastActive.get(row.user_id) ?? 0, row.occurred_at));
    }

    for (const [userId, seconds] of lastActive) {
        const member = byUser.get(userId);
        if (member) member.lastActiveAt = isoSeconds(seconds);
    }

    return ordered;
}

/**
 * Every member of a class and their progress on its levels: one batch of two statements, whatever
 * the number of members or levels. Git's progress is its ledger; every other app's is `app_progress`.
 */
async function loadMembers(
    db: D1Database,
    classId: number,
    app: string,
    levels: readonly string[],
): Promise<MemberProgress[]> {
    if (app !== "git") {
        const [members, completions] = await db.batch<Record<string, unknown>>([
            db.prepare(APP_CLASS_MEMBERS_SQL).bind(classId, app),
            db.prepare(APP_CLASS_COMPLETIONS_SQL).bind(classId, app, JSON.stringify(levels)),
        ]);
        return toMembers(
            (
                (members?.results ?? []) as {
                    user_id: number;
                    username: string;
                    joined_at: number;
                    level_id: string | null;
                }[]
            ).map(row => ({
                user_id: row.user_id,
                username: row.username,
                joined_at: row.joined_at,
                at: row.level_id,
            })),
            (
                (completions?.results ?? []) as {
                    user_id: number;
                    level_id: string;
                    completed_at: number;
                    stars: number;
                }[]
            ).map(row => ({
                user_id: row.user_id,
                ref: row.level_id,
                occurred_at: row.completed_at,
                // The column's CHECK keeps stars in range; clamped anyway, as in `toAppState`.
                stars: Math.min(3, Math.max(1, row.stars)),
            })),
            levels,
        );
    }

    const [members, completions] = await db.batch<Record<string, unknown>>([
        db.prepare(CLASS_MEMBERS_SQL).bind(classId),
        db.prepare(CLASS_COMPLETIONS_SQL).bind(classId, JSON.stringify(levels)),
    ]);
    return toMembers(
        (
            (members?.results ?? []) as {
                user_id: number;
                username: string;
                joined_at: number;
                stage: string | null;
                level: number | null;
            }[]
        ).map(row => ({
            user_id: row.user_id,
            username: row.username,
            joined_at: row.joined_at,
            at: row.stage === null || row.level === null ? null : `${row.stage.toLowerCase()}/${row.level}`,
        })),
        (
            (completions?.results ?? []) as { user_id: number; subject: string; occurred_at: number; stars: number }[]
        ).map(row => ({ user_id: row.user_id, ref: row.subject, occurred_at: row.occurred_at, stars: row.stars })),
        levels,
    );
}

export type CreateClassResult =
    | { ok: true; detail: TeacherClassDetail }
    | { ok: false; error: "not_teacher" | "too_many_classes" };

/**
 * Create a class under a fresh code.
 *
 * Every rule is in the one INSERT: the owner is a teacher, owns fewer classes than the cap, and the
 * code is free. Checked in the handler and then written, two requests arriving together could both
 * count 29 classes and both insert; inside the statement, D1 runs them one after the other and the
 * second counts 30.
 *
 * A refused insert does not say which rule refused it, so one read follows that does. When it is
 * neither the role nor the cap, the code was taken, and another is drawn. With 31^8 codes that is
 * vanishingly rare; `nextCode` is a parameter so the tests can make it happen on purpose.
 *
 * `app` is the app the class teaches. Codes are unique across apps, so a code always names one
 * class, and the cap counts a teacher's classes in every app together.
 */
export async function createClass(
    db: D1Database,
    ownerId: number,
    settings: ClassPatch & { name: string },
    nextCode: () => string = generateCode,
    app = "git",
): Promise<CreateClassResult> {
    for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt++) {
        const row = await db
            .prepare(
                `INSERT INTO classes (owner_id, name, code, note, levels, sequential, join_open, due_at,
                                      graph_visible, graph_interactive, visual_mode, app)
                 SELECT ?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9, ?10, ?11, ?13
                  WHERE (SELECT role FROM users WHERE id = ?1) = 'teacher'
                    AND (SELECT COUNT(*) FROM classes WHERE owner_id = ?1) < ?12
                 ON CONFLICT(code) DO NOTHING
                 RETURNING ${CLASS_COLUMNS}`,
            )
            .bind(
                ownerId,
                settings.name,
                nextCode(),
                settings.note ?? "",
                JSON.stringify(settings.levels ?? []),
                settings.sequential === true ? 1 : 0,
                settings.joinOpen === false ? 0 : 1,
                settings.dueAt ?? 0,
                settings.graphVisible === false ? 0 : 1,
                settings.graphInteractive === false ? 0 : 1,
                settings.visualMode === false ? 0 : 1,
                CLASS_LIMITS.classesPerTeacher,
                app,
            )
            .first<ClassRecord>();
        if (row) return { ok: true, detail: toTeacherDetail(row, []) };

        const owner = await db
            .prepare(
                "SELECT role, (SELECT COUNT(*) FROM classes WHERE owner_id = ?1) AS owned FROM users WHERE id = ?1",
            )
            .bind(ownerId)
            .first<{ role: Role; owned: number }>();
        if (!owner || owner.role !== "teacher") return { ok: false, error: "not_teacher" };
        if (owner.owned >= CLASS_LIMITS.classesPerTeacher) return { ok: false, error: "too_many_classes" };
    }
    throw new Error(`no free class code after ${CODE_ATTEMPTS} attempts`);
}

/**
 * The account's classes: the ones it teaches, newest first, and the ones it has joined, most
 * recently joined first. One batch.
 *
 * Member counts come from a correlated count over `class_members`' primary key, which reads each
 * class's member range and nothing else. Both lists are returned whatever the role. The rules keep
 * one of them empty for every account (only teachers create, only students join, and `setRole`
 * refuses a switch that would strand either list), but the empty one costs a single index probe,
 * and answering both keeps the client from depending on that.
 *
 * Only classes of `app` are listed: Git's list never shows an SQL class, nor the other way round.
 */
export async function listClasses(
    db: D1Database,
    userId: number,
    app: string,
): Promise<{ teaching: TeacherClassSummary[]; joined: StudentClassSummary[] }> {
    const [teaching, joined] = await db.batch<Record<string, unknown>>([
        db
            .prepare(
                `SELECT c.id, c.app, c.name, c.code, json_array_length(c.levels) AS level_count, c.join_open,
                        c.due_at, c.created_at,
                        (SELECT COUNT(*) FROM class_members m WHERE m.class_id = c.id) AS member_count
                   FROM classes c
                  WHERE c.owner_id = ?1 AND c.app = ?2
                  ORDER BY c.created_at DESC, c.id DESC`,
            )
            .bind(userId, app),
        // rowid breaks ties within one second in the order the rows were inserted, i.e. joined.
        db
            .prepare(
                `SELECT c.id, c.app, c.name, u.username AS teacher, c.note, c.levels, c.sequential, c.due_at,
                        c.graph_visible, c.graph_interactive, c.visual_mode, m.joined_at
                   FROM class_members m
                   JOIN classes c ON c.id = m.class_id
                   JOIN users u ON u.id = c.owner_id
                  WHERE m.user_id = ?1 AND c.app = ?2
                  ORDER BY m.joined_at DESC, m.rowid DESC`,
            )
            .bind(userId, app),
    ]);

    return {
        teaching: (
            (teaching?.results ?? []) as {
                id: number;
                app: string;
                name: string;
                code: string;
                level_count: number;
                join_open: number;
                due_at: number;
                created_at: number;
                member_count: number;
            }[]
        ).map(row =>
            tagApp(
                {
                    id: row.id,
                    name: row.name,
                    code: row.code,
                    levelCount: row.level_count > 0 ? row.level_count : classLevels(row.app, []).length,
                    memberCount: row.member_count,
                    joinOpen: row.join_open === 1,
                    dueAt: dueIso(row.due_at),
                    createdAt: isoSeconds(row.created_at),
                },
                row.app,
            ),
        ),
        joined: ((joined?.results ?? []) as unknown as StudentClassRecord[]).map(toStudentSummary),
    };
}

export type ClassView =
    | { view: "teacher"; class: TeacherClassDetail }
    | { view: "student"; class: StudentClassSummary };

/**
 * A class as the caller may see it: the whole dashboard for its owner, the student summary for a
 * member, and nothing at all for anyone else, which the route reports exactly like a class that
 * does not exist. A class of another app than `app` is not there either.
 */
export async function loadClassView(
    db: D1Database,
    classId: number,
    userId: number,
    app: string,
): Promise<ClassView | null> {
    const row = await db
        .prepare(
            `SELECT c.id, c.owner_id, c.app, c.name, c.code, c.note, c.levels, c.sequential, c.join_open, c.due_at,
                    c.graph_visible, c.graph_interactive, c.visual_mode, c.created_at, c.updated_at,
                    u.username AS teacher, m.joined_at
               FROM classes c
               JOIN users u ON u.id = c.owner_id
               LEFT JOIN class_members m ON m.class_id = c.id AND m.user_id = ?2
              WHERE c.id = ?1 AND c.app = ?3`,
        )
        .bind(classId, userId, app)
        .first<ClassRecord & { teacher: string; joined_at: number | null }>();
    if (!row) return null;

    if (row.owner_id === userId) {
        return {
            view: "teacher",
            class: toTeacherDetail(row, await loadMembers(db, row.id, row.app, followedLevels(row))),
        };
    }
    if (row.joined_at !== null) {
        return { view: "student", class: toStudentSummary({ ...row, joined_at: row.joined_at }) };
    }
    return null;
}

/**
 * Apply a teacher's change to their class and return the dashboard as it now is. `null` when the
 * class is not theirs (or does not exist).
 *
 * One fixed statement for every combination of fields: an absent field binds NULL and COALESCE
 * keeps the stored value. An empty change writes nothing and only reads.
 */
export async function updateClass(
    db: D1Database,
    classId: number,
    ownerId: number,
    patch: ClassPatch,
    app: string,
): Promise<TeacherClassDetail | null> {
    let row: ClassRecord | null;
    if (Object.keys(patch).length === 0) {
        row = await db
            .prepare(`SELECT ${CLASS_COLUMNS} FROM classes WHERE id = ?1 AND owner_id = ?2 AND app = ?3`)
            .bind(classId, ownerId, app)
            .first<ClassRecord>();
    } else {
        const flag = (value: boolean | undefined) => (value === undefined ? null : value ? 1 : 0);
        row = await db
            .prepare(
                `UPDATE classes
                    SET name       = COALESCE(?3, name),
                        note       = COALESCE(?4, note),
                        levels     = COALESCE(?5, levels),
                        sequential = COALESCE(?6, sequential),
                        join_open  = COALESCE(?7, join_open),
                        due_at     = COALESCE(?8, due_at),
                        graph_visible     = COALESCE(?9, graph_visible),
                        graph_interactive = COALESCE(?10, graph_interactive),
                        visual_mode       = COALESCE(?11, visual_mode),
                        updated_at = unixepoch()
                  WHERE id = ?1 AND owner_id = ?2 AND app = ?12
                 RETURNING ${CLASS_COLUMNS}`,
            )
            .bind(
                classId,
                ownerId,
                patch.name ?? null,
                patch.note ?? null,
                patch.levels ? JSON.stringify(patch.levels) : null,
                flag(patch.sequential),
                flag(patch.joinOpen),
                patch.dueAt ?? null,
                flag(patch.graphVisible),
                flag(patch.graphInteractive),
                flag(patch.visualMode),
                app,
            )
            .first<ClassRecord>();
    }
    if (!row) return null;
    return toTeacherDetail(row, await loadMembers(db, row.id, row.app, followedLevels(row)));
}

/**
 * Give a class a new code; the old one stops working at once. `null` when the class is not the
 * caller's.
 *
 * `NOT EXISTS` makes a taken code a refused update rather than a constraint error, and the unique
 * index stays the guarantee behind it.
 */
export async function regenerateCode(
    db: D1Database,
    classId: number,
    ownerId: number,
    nextCode: () => string = generateCode,
    app = "git",
): Promise<string | null> {
    for (let attempt = 0; attempt < CODE_ATTEMPTS; attempt++) {
        const row = await db
            .prepare(
                `UPDATE classes SET code = ?3, updated_at = unixepoch()
                  WHERE id = ?1 AND owner_id = ?2 AND app = ?4
                    AND NOT EXISTS (SELECT 1 FROM classes WHERE code = ?3)
                 RETURNING code`,
            )
            .bind(classId, ownerId, nextCode(), app)
            .first<{ code: string }>();
        if (row) return row.code;

        const owned = await db
            .prepare("SELECT 1 AS owned FROM classes WHERE id = ?1 AND owner_id = ?2 AND app = ?3")
            .bind(classId, ownerId, app)
            .first<{ owned: number }>();
        if (!owned) return null;
    }
    throw new Error(`no free class code after ${CODE_ATTEMPTS} attempts`);
}

/** Delete a class the caller owns. Its memberships go with it (ON DELETE CASCADE). */
export async function deleteClass(db: D1Database, classId: number, ownerId: number, app: string): Promise<boolean> {
    const row = await db
        .prepare("DELETE FROM classes WHERE id = ?1 AND owner_id = ?2 AND app = ?3 RETURNING id")
        .bind(classId, ownerId, app)
        .first<{ id: number }>();
    return row !== null;
}

/**
 * What a code leads to, for the invite page: the name, the teacher, how many levels, and no more.
 * Found whatever its app, which the route compares with the app that asked.
 */
export async function findClassPreview(db: D1Database, code: string): Promise<ClassPreview | null> {
    const row = await db
        .prepare(
            `SELECT c.app, c.name, u.username AS teacher, json_array_length(c.levels) AS level_count, c.join_open
               FROM classes c JOIN users u ON u.id = c.owner_id
              WHERE c.code = ?1`,
        )
        .bind(code)
        .first<{ app: string; name: string; teacher: string; level_count: number; join_open: number }>();
    if (!row) return null;
    return tagApp(
        {
            name: row.name,
            teacher: row.teacher,
            levelCount: row.level_count > 0 ? row.level_count : classLevels(row.app, []).length,
            joinOpen: row.join_open === 1,
        },
        row.app,
    );
}

export type JoinResult =
    | { ok: true; classId: number }
    | { ok: false; error: "class_not_found" | "not_student" | "class_closed" | "class_full" | "too_many_classes" }
    /** The code is another app's class. `app` names it, so the client can send the student there. */
    | { ok: false; error: "wrong_app"; app: string };

/**
 * Join the class behind a code.
 *
 * As with creating a class, every rule is inside the INSERT: the class is open, has room, the
 * student is under their own cap, and the account is a student. Two students taking the last seat
 * at once cannot both get it, because the second INSERT counts the first one's row.
 *
 * Joining a class one is already in is a success that writes nothing (`DO NOTHING`), so a double
 * tap or a reopened invite link is harmless, even after the teacher has closed joining.
 *
 * Only a class of `app` can be joined from `app`. A code for another app's class is refused with
 * that app's name rather than joined: the membership would show in neither app's screens where the
 * student is looking (lists are per app), and the teacher's dashboard would show progress from an
 * app the class does not teach. With one account for every app, joining in the right app is a
 * sign-in away.
 */
export async function joinClass(db: D1Database, userId: number, code: string, app = "git"): Promise<JoinResult> {
    // A refused insert is followed by a read that names the reason. If no reason holds any more,
    // something changed in between (a member left), and the join is tried once more.
    for (let attempt = 0; attempt < 2; attempt++) {
        const joined = await db
            .prepare(
                `INSERT INTO class_members (class_id, user_id)
                 SELECT c.id, ?2 FROM classes c
                  WHERE c.code = ?1
                    AND c.app = ?5
                    AND c.join_open = 1
                    AND (SELECT role FROM users WHERE id = ?2) = 'student'
                    AND (SELECT COUNT(*) FROM class_members WHERE class_id = c.id) < ?3
                    AND (SELECT COUNT(*) FROM class_members WHERE user_id = ?2) < ?4
                 ON CONFLICT(class_id, user_id) DO NOTHING
                 RETURNING class_id`,
            )
            .bind(code, userId, CLASS_LIMITS.membersPerClass, CLASS_LIMITS.classesPerStudent, app)
            .first<{ class_id: number }>();
        if (joined) return { ok: true, classId: joined.class_id };

        const state = await db
            .prepare(
                `SELECT c.id, c.app, c.join_open,
                        EXISTS (SELECT 1 FROM class_members WHERE class_id = c.id AND user_id = ?2) AS is_member,
                        (SELECT role FROM users WHERE id = ?2) AS role,
                        (SELECT COUNT(*) FROM class_members WHERE class_id = c.id) AS members,
                        (SELECT COUNT(*) FROM class_members WHERE user_id = ?2) AS joined
                   FROM classes c
                  WHERE c.code = ?1`,
            )
            .bind(code, userId)
            .first<{
                id: number;
                app: string;
                join_open: number;
                is_member: number;
                role: Role | null;
                members: number;
                joined: number;
            }>();
        if (!state) return { ok: false, error: "class_not_found" };
        if (state.app !== app) return { ok: false, error: "wrong_app", app: state.app };
        if (state.is_member === 1) return { ok: true, classId: state.id };
        if (state.role !== "student") return { ok: false, error: "not_student" };
        if (state.join_open !== 1) return { ok: false, error: "class_closed" };
        if (state.members >= CLASS_LIMITS.membersPerClass) return { ok: false, error: "class_full" };
        if (state.joined >= CLASS_LIMITS.classesPerStudent) return { ok: false, error: "too_many_classes" };
    }
    throw new Error("join did not settle");
}

/** One class as a member sees it, or `null` when the caller is not in it. */
export async function loadJoinedClass(
    db: D1Database,
    classId: number,
    userId: number,
): Promise<StudentClassSummary | null> {
    const row = await db
        .prepare(
            `SELECT c.id, c.app, c.name, u.username AS teacher, c.note, c.levels, c.sequential, c.due_at,
                    c.graph_visible, c.graph_interactive, c.visual_mode, m.joined_at
               FROM class_members m
               JOIN classes c ON c.id = m.class_id
               JOIN users u ON u.id = c.owner_id
              WHERE m.class_id = ?1 AND m.user_id = ?2`,
        )
        .bind(classId, userId)
        .first<StudentClassRecord>();
    return row ? toStudentSummary(row) : null;
}

/** Leave a class of `app`. `false` when the caller was not in it. */
export async function leaveClass(db: D1Database, classId: number, userId: number, app: string): Promise<boolean> {
    const row = await db
        .prepare(
            `DELETE FROM class_members
              WHERE class_id = (SELECT id FROM classes WHERE id = ?1 AND app = ?3) AND user_id = ?2
             RETURNING class_id`,
        )
        .bind(classId, userId, app)
        .first<{ class_id: number }>();
    return row !== null;
}

/**
 * Remove a student from a class the caller owns, by the username's folded key, so the match is
 * the same one registration and login make. One statement; a read follows only on a refusal, to
 * tell a class that is not the caller's from a username that is not in it.
 */
export async function removeMember(
    db: D1Database,
    classId: number,
    ownerId: number,
    usernameKey: string,
    app: string,
): Promise<"ok" | "class_not_found" | "member_not_found"> {
    const removed = await db
        .prepare(
            `DELETE FROM class_members
              WHERE class_id = (SELECT id FROM classes WHERE id = ?1 AND owner_id = ?2 AND app = ?4)
                AND user_id = (SELECT id FROM users WHERE username_key = ?3)
             RETURNING user_id`,
        )
        .bind(classId, ownerId, usernameKey, app)
        .first<{ user_id: number }>();
    if (removed) return "ok";

    const owned = await db
        .prepare("SELECT 1 AS owned FROM classes WHERE id = ?1 AND owner_id = ?2 AND app = ?3")
        .bind(classId, ownerId, app)
        .first<{ owned: number }>();
    return owned ? "member_not_found" : "class_not_found";
}

export { nowSeconds };
