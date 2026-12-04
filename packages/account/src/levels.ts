/**
 * Level progress as the app-scoped account routes see it: per level, the best star result and the
 * time of the first completion. That is the whole save of a level-based app, which is what makes
 * merging two of them lossless: a union that keeps the higher stars and the earlier time never
 * throws away anything either side earned.
 */

export type Stars = 1 | 2 | 3;

export interface LevelRecord {
    stars: Stars;
    /** ISO 8601 time of the first completion. */
    at: string;
}

export type LevelMap = Readonly<Record<string, LevelRecord>>;

/** One level on the wire and in the outbox. */
export interface LevelEntry extends LevelRecord {
    id: string;
}

/**
 * Level ids are lowercase slugs ("select-all"), as every app's catalog on the Worker uses them. The
 * Worker refuses a whole sync request over one id of another shape, so such an id (a hand-edited
 * save, an old format) never leaves the device instead of blocking every other level in its batch.
 */
const LEVEL_ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_ID_LENGTH = 64;

export function isStars(value: unknown): value is Stars {
    return value === 1 || value === 2 || value === 3;
}

export function isLevelId(value: unknown): value is string {
    return typeof value === "string" && value.length <= MAX_ID_LENGTH && LEVEL_ID.test(value);
}

function isTime(value: unknown): value is string {
    return typeof value === "string" && value.length <= 40 && !Number.isNaN(Date.parse(value));
}

export function isLevelEntry(value: unknown): value is LevelEntry {
    if (!value || typeof value !== "object") return false;
    const { id, stars, at } = value as Partial<LevelEntry>;
    return isLevelId(id) && isStars(stars) && isTime(at);
}

/** Reads a level map from anywhere (the server, localStorage), dropping what is malformed. */
export function sanitizeLevels(value: unknown): LevelMap {
    if (!value || typeof value !== "object" || Array.isArray(value)) return {};
    const levels: Record<string, LevelRecord> = {};
    for (const [id, record] of Object.entries(value as Record<string, unknown>)) {
        if (!record || typeof record !== "object") continue;
        const { stars, at } = record as Partial<LevelRecord>;
        if (isLevelId(id) && isStars(stars) && isTime(at)) levels[id] = { stars, at };
    }
    return levels;
}

function earlier(a: string, b: string): string {
    return Date.parse(b) < Date.parse(a) ? b : a;
}

/** The better of two results for one level: the higher stars, the earlier first completion. */
export function mergeRecord(a: LevelRecord | undefined, b: LevelRecord | undefined): LevelRecord | undefined {
    if (!a) return b && { stars: b.stars, at: b.at };
    if (!b) return { stars: a.stars, at: a.at };
    return { stars: a.stars >= b.stars ? a.stars : b.stars, at: earlier(a.at, b.at) };
}

/** Two saves as one: every level from either side, each with its best result. */
export function mergeLevels(a: LevelMap, b: LevelMap): LevelMap {
    const merged: Record<string, LevelRecord> = {};
    for (const id of new Set([...Object.keys(a), ...Object.keys(b)])) {
        merged[id] = mergeRecord(a[id], b[id])!;
    }
    return merged;
}

export function sameLevels(a: LevelMap, b: LevelMap): boolean {
    const ids = Object.keys(a);
    if (ids.length !== Object.keys(b).length) return false;
    return ids.every(id => {
        const other = b[id];
        return other !== undefined && other.stars === a[id]!.stars && other.at === a[id]!.at;
    });
}

/**
 * What the server is missing from this device: levels it does not have, and levels this device has
 * with more stars. An earlier time alone is not worth a request; the server keeps the time of the
 * first completion it saw and never moves it.
 */
export function levelsToUpload(local: LevelMap, server: LevelMap): LevelEntry[] {
    const entries: LevelEntry[] = [];
    for (const [id, record] of Object.entries(local)) {
        if (!isLevelEntry({ id, ...record })) continue;
        const known = server[id];
        if (!known || record.stars > known.stars) entries.push({ id, stars: record.stars, at: record.at });
    }
    return entries.sort((a, b) => Date.parse(a.at) - Date.parse(b.at));
}

/** The outbox merge for two queued results of the same level. */
export function mergeEntry(queued: LevelEntry, incoming: LevelEntry): LevelEntry {
    return { id: queued.id, ...mergeRecord(queued, incoming)! };
}
