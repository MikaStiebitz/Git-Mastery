/**
 * The other Mastery apps: which ones this Worker stores progress for, and what a sync from one of
 * them may claim.
 *
 * One account serves every app. Identity (users, sessions, the role) is shared, and Git keeps its
 * ledger exactly as it was. Every other app's progress is a level id, one to three stars and the
 * time of the first completion, stored in `app_progress` under the app's id (migration 0006).
 *
 * Pure on purpose, like `validate.ts`: no database and no request, so every rule here is
 * unit-tested directly. The routes are in `appRoutes.ts`, the SQL in `db.ts`.
 */

import { SQL_LEVEL_IDS } from "./catalogs/sql";
import { isKnownLevelRef } from "./classroom";
import type { AppStars } from "./types";
import { isPlainRecord, parseTimestamp } from "./validate";

export interface AppDefinition {
    /** The id in the URL and in the `app` column. */
    readonly id: string;
    /** Every level id a sync may store. Anything else is answered in `rejected`. */
    readonly levelIds: ReadonlySet<string>;
    /** The same ids in the order the app teaches them, which is the order a class shows them in. */
    readonly levels: readonly string[];
}

/**
 * The registry. Adding an app is an entry here and a catalog file, and no migration: `app` has no
 * CHECK in the schema precisely so that this list, not a table rebuild, decides.
 *
 * Git is absent on purpose and must stay so. Its progress is the ledger behind `/v1/sync`, which
 * prices levels, runs the economy and feeds the leaderboard; a Git level written here would be a
 * second, unpriced copy that nothing reads.
 */
const APPS: ReadonlyMap<string, AppDefinition> = new Map([
    ["sql", { id: "sql", levelIds: new Set(SQL_LEVEL_IDS), levels: SQL_LEVEL_IDS }],
]);

/** The app with this id, or null for Git and for anything unknown. A Map, so `__proto__` is just unknown. */
export function findApp(id: string): AppDefinition | null {
    return APPS.get(id) ?? null;
}

// ── Classes ──────────────────────────────────────────────────────────────────

/**
 * What a class needs to know about the app it teaches.
 *
 * Every class belongs to exactly one app (`classes.app`, migration 0006): Git's classes are what
 * they always were, and a class created from SQL Mastery is an SQL class. The class routes take the
 * app from `?app=`, absent meaning Git, so the deployed Git client keeps its exact contract.
 */
export interface ClassAppDefinition {
    readonly id: string;
    /** Whether a level ref may be put in this app's classes: "intro/3" for Git, "select-all" for SQL. */
    isKnownLevel(ref: string): boolean;
    /**
     * The levels a class of this app follows when its teacher picked none, in teaching order; empty
     * when such a class simply has no levels. Git's teachers always pick, so Git's is empty. An SQL
     * class follows the whole SQL catalog unless told otherwise, and so grows with it.
     */
    readonly defaultLevels: readonly string[];
}

export const GIT_CLASSES: ClassAppDefinition = Object.freeze({
    id: "git",
    isKnownLevel: isKnownLevelRef,
    defaultLevels: [],
});

/**
 * The app a class route was asked about, from its `?app=` value. Absent (or "git") is Git, which is
 * every request the Git client has ever sent; anything outside the registry is null, and the route
 * answers 404 `unknown_app` like `/v1/apps/:app` does.
 */
export function findClassApp(id: string | null): ClassAppDefinition | null {
    if (id === null || id === "git") return GIT_CLASSES;
    const app = findApp(id);
    if (!app) return null;
    return { id: app.id, isKnownLevel: ref => app.levelIds.has(ref), defaultLevels: app.levels };
}

/** The levels a class actually follows: its own list, or the app's default when it has none. */
export function classLevels(app: string, stored: readonly string[]): readonly string[] {
    if (stored.length > 0) return stored;
    return findClassApp(app)?.defaultLevels ?? [];
}

/** More than any app has levels, so a full first sync of local progress fits in one request. */
export const MAX_APP_LEVELS_PER_SYNC = 100;

/** The spelling every app's level ids share: lowercase words joined by single dashes. */
const LEVEL_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_LEVEL_ID_LENGTH = 64;

/**
 * The earliest completion time stored. Before any Mastery app existed, so only a broken or forged
 * clock lands here; clamped rather than refused, because the completion itself is real.
 */
export const EARLIEST_COMPLETION_MS = Date.UTC(2024, 0, 1);

export interface AppLevelClaim {
    id: string;
    stars: AppStars;
    /** Unix seconds, clamped to the past and floored to whole seconds as stored. */
    completedAt: number;
}

export interface AppSyncRequest {
    /** Catalog levels only, one entry per id: the most stars and the earliest time sent for it. */
    levels: AppLevelClaim[];
    /** A catalog level to move the bookmark to, or undefined to leave it where it is. */
    cursor?: string;
    /** Well-formed ids that are not in the catalog, each once, in the order first sent. */
    rejected: string[];
}

function isLevelId(value: unknown): value is string {
    return typeof value === "string" && value.length <= MAX_LEVEL_ID_LENGTH && LEVEL_ID.test(value);
}

function isStars(value: unknown): value is AppStars {
    return value === 1 || value === 2 || value === 3;
}

/**
 * Parse and validate `POST /v1/apps/:app/sync`'s body against the app's catalog.
 *
 * Null means the body is malformed, and the whole request is refused with a 400: an entry with a
 * misspelled id, four stars or an unreadable time is a broken client, and storing the rest while
 * dropping it would hide the bug. A well-formed id the catalog does not know is different: it is
 * what a level looks like that the site shipped before this Worker was told about it, so it is
 * answered in `rejected`, nothing is stored for it, and the rest of the request still applies.
 *
 * `cursor` may be absent or null, both meaning "leave the bookmark alone": a device that has no
 * position yet must not erase the one another device saved. A well-formed cursor outside the
 * catalog is ignored for the same reason an unknown level is not stored.
 */
export function validateAppSync(raw: unknown, app: AppDefinition, nowMs: number): AppSyncRequest | null {
    if (!isPlainRecord(raw)) return null;
    if (!Array.isArray(raw.levels) || raw.levels.length > MAX_APP_LEVELS_PER_SYNC) return null;

    const nowSeconds = Math.floor(nowMs / 1000);
    const byId = new Map<string, AppLevelClaim>();
    const rejected = new Set<string>();

    for (const entry of raw.levels as unknown[]) {
        if (!isPlainRecord(entry)) return null;
        const { id, stars, at } = entry;
        if (!isLevelId(id) || !isStars(stars)) return null;
        const ms = parseTimestamp(at);
        if (ms === null) return null;

        if (!app.levelIds.has(id)) {
            rejected.add(id);
            continue;
        }

        // A time from the future is a skewed clock: the level was completed by now at the latest.
        const completedAt = Math.min(nowSeconds, Math.floor(Math.max(ms, EARLIEST_COMPLETION_MS) / 1000));
        const previous = byId.get(id);
        byId.set(id, {
            id,
            stars: previous && previous.stars > stars ? previous.stars : stars,
            completedAt: previous ? Math.min(previous.completedAt, completedAt) : completedAt,
        });
    }

    const request: AppSyncRequest = { levels: [...byId.values()], rejected: [...rejected] };

    if (raw.cursor !== undefined && raw.cursor !== null) {
        if (!isLevelId(raw.cursor)) return null;
        if (app.levelIds.has(raw.cursor)) request.cursor = raw.cursor;
    }

    return request;
}
