/** Shared shapes for the account API. */

export interface Env {
    DB: D1Database;
    /** Comma-separated exact origins. No wildcards. */
    ALLOWED_ORIGINS: string;
    SESSION_TTL_DAYS: string;
    /** Seconds a leaderboard snapshot is reused. Optional; see leaderboard.ts for the floor. */
    LEADERBOARD_TTL_SECONDS?: string;
    /** Rows of D1 read quota one isolate may spend a day on the leaderboard. Optional. */
    LEADERBOARD_DAILY_READ_BUDGET?: string;
    /**
     * HMAC key applied to passwords before stretching. Set with `wrangler secret put`, never in
     * config and never with a fallback default in code — a fallback would publish the production
     * key to a public repo the moment one deploy forgot the secret.
     */
    PASSWORD_PEPPER?: string;
    /**
     * Per-location rate limiters. Optional because plan availability is not documented; every
     * call site treats absence as "allow" and leans on the D1 lockout for the real guarantee.
     */
    RL_LOGIN_USER?: RateLimit;
    RL_LOGIN_IP?: RateLimit;
    RL_REGISTER_IP?: RateLimit;
    RL_SYNC_USER?: RateLimit;
    RL_LEADERBOARD_IP?: RateLimit;
    RL_TELEMETRY_IP?: RateLimit;
    /**
     * The anonymous level funnel (`POST /v1/telemetry`), an Analytics Engine dataset rather than D1
     * so it never spends the account database's daily write quota. Optional: without it the
     * endpoint accepts and discards, and the game cannot tell the difference.
     */
    LEVEL_FUNNEL?: AnalyticsEngineDataset;
    /** Joining a class, per account. */
    RL_CLASS_JOIN?: RateLimit;
    /** Previewing a join code, per IP: high enough for a whole class behind one school address. */
    RL_CLASS_PREVIEW?: RateLimit;
    /** Opening a class (the teacher's dashboard reads every member's progress), per account. */
    RL_CLASS_READ?: RateLimit;
    /** A teacher's writes: create, update, new code, delete, remove a member; and role switches. */
    RL_CLASS_WRITE?: RateLimit;
}

/**
 * What a client is allowed to claim.
 *
 * Note what is absent: there is no `key`, no `coins`, no `score`, no `price` and no `multiplier`.
 * The server builds the ledger key itself from the identity fields below and prices it from its
 * own catalog. That absence is the anti-cheat design — a forged coin total has no field to
 * travel in, so it is unrepresentable rather than merely rejected.
 */
export type ClientEvent =
    | { kind: "level"; stage: string; level: number; at: string }
    | { kind: "minigame"; gameId: string; at: string }
    | { kind: "purchase"; itemId: string; at: string }
    | { kind: "egg"; at: string };

export type EventKind = ClientEvent["kind"];

/** Where the player currently is. A bookmark, not progress: unpriced, last-write-wins. */
export interface Cursor {
    stage: string;
    level: number;
    at: string;
}

export interface SyncRequest {
    events: ClientEvent[];
    cursor?: Cursor;
    /** Minigame high scores. Cosmetic, unpriced, clamped. */
    bests?: Record<string, number>;
    /**
     * Level star results, keyed "stage/level". Cosmetic, unpriced and only ever raised. The client
     * sends just the results the server does not have yet, but nothing here depends on that.
     */
    stars?: Record<string, number>;
    /**
     * Set when this batch is a one-time import of progress made before the player had an
     * account. Imported events are always priced at multiplier 1 and their timestamps are
     * floored at the account's creation, so the import path cannot mint a doubled economy.
     */
    imported?: boolean;
}

export type RejectionReason =
    | "already_applied"
    | "unaffordable"
    | "unknown_subject"
    | "malformed"
    | "egg_already_awarded";

export interface SyncResponse {
    state: ServerState;
    accepted: string[];
    rejected: { key: string; reason: RejectionReason }[];
}

/**
 * The authoritative progress the client adopts wholesale.
 *
 * Mirrors the game's `UserProgress` closely enough that the client can map it without
 * interpretation, but `score` and `coins` here are always `SUM(ledger)` — never anything a
 * client said.
 */
export interface ServerState {
    completedLevels: Record<string, number[]>;
    currentStage: string;
    currentLevel: number;
    score: number;
    coins: number;
    purchasedItems: string[];
    completedMinigames: string[];
    minigameScores: Record<string, number>;
    doubleXpUntil: string | null;
    gitGudActivated: boolean;
    /** Two- and three-star results by "stage/level". One star is implied by completion. */
    levelStars: Record<string, number>;
    /** Server clock, so the client can detect a badly skewed local clock. */
    serverTime: string;
}

/** One accepted, priced, immutable ledger row. */
export interface LedgerRow {
    key: string;
    kind: EventKind;
    subject: string;
    scoreDelta: number;
    coinsDelta: number;
    /**
     * The coin multiplier in effect at `occurredAt`: Double XP or a seasonal event, whichever is
     * larger. It is what `coinsDelta` was priced at for a level, minigame or egg; on a purchase it is
     * a record only, because prices are never multiplied. Score can be priced lower — an event
     * doubles coins only — and needs no separate column because `scoreDelta` is stored as paid.
     */
    multiplier: 1 | 2;
    occurredAt: string;
    imported: boolean;
}

export interface PublicUser {
    id: string;
    username: string;
    createdAt: string;
}

// ── Classrooms ───────────────────────────────────────────────────────────────
//
// The response shapes of the /v1/classes routes. `apps/git-mastery/src/lib/classroomApi.ts` holds
// the client's copy; change both together. `packages/account/src/classes.ts` holds the copy for the
// other apps, whose classes carry `app`.
//
// Every class belongs to one app. A Git class is answered exactly as before classes had an app, so
// `app` is absent on it; every other app's class carries its id (`app: "sql"`).

/** Present on every class that is not a Git class. */
interface ClassApp {
    /** The app the class teaches, e.g. "sql". Absent means Git. */
    app?: string;
}

/** What an account is for. Stated at registration, switchable later in the account settings. */
export type Role = "student" | "teacher";

export interface ClassSettings {
    name: string;
    /** "" when there is none. */
    note: string;
    /** Ordered level refs ("intro/3"), mixed from any stage. */
    levels: string[];
    sequential: boolean;
    joinOpen: boolean;
    /** ISO timestamp, or null for no deadline. */
    dueAt: string | null;
    /** Students see the commit graph while they play the class's levels. */
    graphVisible: boolean;
    /** Students may click and drag on the graph to run commands; off, it is a picture to read. */
    graphInteractive: boolean;
    /** Students may play the class's levels with the cards board (visual mode); off, in the terminal. */
    visualMode: boolean;
}

export interface TeacherClassSummary extends ClassApp {
    id: number;
    name: string;
    code: string;
    levelCount: number;
    memberCount: number;
    joinOpen: boolean;
    dueAt: string | null;
    createdAt: string;
}

export interface StudentClassSummary extends ClassApp {
    id: number;
    name: string;
    /** The teacher's current username. */
    teacher: string;
    note: string;
    levels: string[];
    sequential: boolean;
    dueAt: string | null;
    /** As in `ClassSettings`: the member's browser applies them on the class's levels. */
    graphVisible: boolean;
    graphInteractive: boolean;
    visualMode: boolean;
    joinedAt: string;
}

export interface MemberProgress {
    username: string;
    joinedAt: string;
    /**
     * The student's last activity on this class's levels: when they last cleared one. Null when
     * they have cleared none yet. Never a sync time, which would tell when they were online at all.
     */
    lastActiveAt: string | null;
    /** The cursor as a level ref, but only while it is on one of the class's levels; null otherwise. */
    current: string | null;
    /** Only levels that are in the class. One star is implied by completion; level_stars upgrades it. */
    completed: Record<string, { at: string; stars: number }>;
}

export interface TeacherClassDetail extends ClassSettings, ClassApp {
    id: number;
    code: string;
    createdAt: string;
    updatedAt: string;
    /** Ordered by username, ignoring case. */
    members: MemberProgress[];
}

export interface ClassPreview extends ClassApp {
    name: string;
    teacher: string;
    levelCount: number;
    joinOpen: boolean;
}

// ── Other apps ───────────────────────────────────────────────────────────────

/** Stars for a level in another app. Unlike Git's `levelStars`, one star is stored too. */
export type AppStars = 1 | 2 | 3;

/**
 * One app's progress, answered by `GET /v1/apps/:app/state` and the other two app routes.
 *
 * Deliberately not `ServerState`: another app has no ledger, no coins and no score, only levels done
 * and how well. A client adopts it by taking, per level, the higher stars and the earlier time.
 */
export interface AppState {
    app: string;
    /** Every level the account has completed in this app, by the app's level id. */
    levels: Record<string, { stars: AppStars; at: string }>;
    /** The level the player was last on, or null if this app has never been told one. */
    cursor: string | null;
}

export interface AppSyncResponse extends AppState {
    /** Ids the request named that are not in this app's catalog. Not stored. */
    rejected: string[];
}
