import type { DifficultyLevel, ExamRecord, UserProgress } from "../types";
import { foldCompletedLevels, toStageId, toStageKey } from "../lib/stageIds";
import { MAX_STARS, starKey } from "../lib/stars";
import { activeEventAt, coinMultiplier, type LiveEvent } from "../lib/seasonalEvents";

/**
 * One thing the player did, queued for an account that may or may not exist yet.
 *
 * Note what an outbox entry does NOT carry: a coin amount, a score, or a price. It states a fact
 * — "intro/3 was cleared", "the golden terminal was bought" — and the server decides what that was
 * worth from its own catalog. Editing a coin total in localStorage therefore has nowhere to go:
 * there is no field on the wire that could carry it.
 */
export type OutboxEvent =
    | { kind: "level"; stage: string; level: number; at: string }
    | { kind: "minigame"; gameId: string; at: string }
    | { kind: "purchase"; itemId: string; at: string }
    | { kind: "egg"; at: string };

/** Identity of an event, used to keep the queue free of duplicates before it is ever sent. */
function outboxKey(event: OutboxEvent): string {
    switch (event.kind) {
        case "level":
            return `level:${event.stage}:${event.level}`;
        case "minigame":
            return `minigame:${event.gameId}`;
        case "purchase":
            return `purchase:${event.itemId}`;
        case "egg":
            return "egg:gitgud";
    }
}

export class ProgressManager {
    private progress: UserProgress;
    private readonly STORAGE_KEY = "git-game-progress";
    private readonly OUTBOX_KEY = "git-game-outbox";

    /**
     * Where "now" comes from. Injectable because rewards depend on it — a seasonal event doubles
     * coins, the Double XP item expires — and a test that read the wall clock would pass in June and
     * fail in December. The same clock stamps every queued fact, so the account Worker, which prices
     * a fact by its timestamp, sees exactly the instant this class priced it at.
     */
    private readonly clock: () => Date;

    constructor(clock: () => Date = () => new Date()) {
        this.clock = clock;
        const savedProgress = this.loadProgress();

        if (savedProgress) {
            this.progress = savedProgress;
        } else {
            this.progress = {
                completedLevels: {},
                currentStage: "Intro",
                currentLevel: 1,
                score: 0,
                coins: 0,
                lastSavedAt: this.now().toISOString(),
                purchasedItems: [],
                completedMinigames: [],
                minigameScores: {},
                doubleXpUntil: null,
                levelStars: {},
                examResults: {},
            };
            this.saveProgress();
        }

        // Migration for existing users who don't have the new properties
        if (!this.progress) {
            console.error("Progress not initialized properly");
            return;
        }

        if (!this.progress.purchasedItems) {
            this.progress.purchasedItems = [];
        }
        if (!this.progress.completedMinigames) {
            this.progress.completedMinigames = [];
        }
        if (!this.progress.minigameScores) {
            this.progress.minigameScores = {};
        }
        if (this.progress.doubleXpUntil === undefined || this.progress.doubleXpUntil === null) {
            this.progress.doubleXpUntil = null;
        }
        if (this.progress.gitGudActivated === undefined) {
            this.progress.gitGudActivated = false;
        }
        if (!this.progress.levelStars) {
            this.progress.levelStars = {};
        }
        if (!this.progress.examResults || typeof this.progress.examResults !== "object") {
            this.progress.examResults = {};
        }
        if (typeof this.progress.coins !== "number" || !Number.isFinite(this.progress.coins)) {
            // Migration: a save from before coins existed gets coins equal to its score. Only a
            // missing field counts: a balance spent down to exactly 0 is real and must stay 0,
            // or every reload after buying something at its full price would mint the score again.
            this.progress.coins = this.progress.score || 0;
        }
    }

    // Get current progress
    public getProgress(): UserProgress {
        return { ...this.progress };
    }

    /** A fresh Date from the injected clock, safe to mutate. */
    private now(): Date {
        return new Date(this.clock().getTime());
    }

    /**
     * Mark a level as completed.
     *
     * `stars` is the result of this run (see lib/stars.ts). It is optional so callers that clear a
     * level without playing it — the debug tools, a merge — simply leave the level at its implied
     * single star.
     */
    public completeLevel(stage: string, level: number, score = 10, stars?: number): void {
        if (!this.progress.completedLevels[stage]) {
            this.progress.completedLevels[stage] = [];
        }

        if (!this.progress.completedLevels[stage].includes(level)) {
            this.progress.completedLevels[stage].push(level);

            // Score (progress points, never decreases) follows Double XP only. Coins (the shop
            // currency) also follow a seasonal event, which doubles coins and nothing else.
            this.progress.score += score * this.scoreMultiplier();
            this.progress.coins += score * this.getCoinMultiplier();

            this.enqueue({ kind: "level", stage: toStageId(stage), level, at: this.now().toISOString() });
        }

        if (stars !== undefined) this.recordStars(stage, level, stars, false);

        this.progress.lastSavedAt = this.now().toISOString();
        this.saveProgress();
    }

    /**
     * Remember a better star result for a level. Returns true when it improved on what was stored.
     *
     * Only results of two stars or more are kept — a single star is implied by the level being
     * completed — and a result never goes down, so a sloppy replay cannot take stars away.
     */
    public recordStars(stage: string, level: number, stars: number, save = true): boolean {
        const clamped = Math.min(MAX_STARS, Math.floor(stars));
        if (!Number.isFinite(clamped) || clamped < 2) return false;

        const store = (this.progress.levelStars ??= {});
        const key = starKey(stage, level);
        if ((store[key] ?? 1) >= clamped) return false;

        store[key] = clamped;
        if (save) {
            this.progress.lastSavedAt = this.now().toISOString();
            this.saveProgress();
        }
        return true;
    }

    /** Stars earned on one level: 0 if it is not completed, otherwise 1 to 3. */
    public getLevelStars(stage: string, level: number): number {
        if (!this.isLevelCompleted(stage, level) && !this.isLevelCompleted(toStageKey(stage), level)) return 0;
        return this.progress.levelStars?.[starKey(stage, level)] ?? 1;
    }

    /**
     * Forget every star result. For the moments the cloud save is replaced or wiped, where the
     * merge in `applyServerState` would otherwise carry stale stars into a game that no longer has
     * the levels they belong to.
     */
    public clearStars(): void {
        this.progress.levelStars = {};
        this.saveProgress();
    }

    /** Every stored two- and three-star result, keyed "stage/level". */
    public getStoredStars(): Record<string, number> {
        return { ...(this.progress.levelStars ?? {}) };
    }

    // Set current stage and level
    public setCurrentLevel(stage: string, level: number): void {
        this.progress.currentStage = stage;
        this.progress.currentLevel = level;
        this.progress.lastSavedAt = this.now().toISOString();
        this.saveProgress();
    }

    // Check if a level is completed
    public isLevelCompleted(stage: string, level: number): boolean {
        return !!this.progress.completedLevels[stage]?.includes(level);
    }

    /**
     * Wipe local progress.
     *
     * This clears the outbox too. Anything still queued describes progress that no longer exists
     * locally, and uploading it after a reset would resurrect exactly what the player asked to be
     * rid of. It does not touch the cloud save — that is a separate, explicit choice in the
     * account panel, because two different reset buttons already exist in the UI and neither
     * should quietly reach across to another device.
     */
    public resetProgress(): void {
        this.progress = {
            completedLevels: {},
            currentStage: "Intro",
            currentLevel: 1,
            score: 0,
            coins: 0,
            lastSavedAt: this.now().toISOString(),
            purchasedItems: [],
            completedMinigames: [],
            minigameScores: {},
            // Previously omitted, which left the easter egg flag set through a reset: the bonus
            // stayed spent while the discovery it paid for was gone.
            doubleXpUntil: null,
            gitGudActivated: false,
            levelStars: {},
            // An exam pass vouches for levels that a reset just threw away.
            examResults: {},
        };
        this.clearOutbox();
        this.replacingExamResults = true;
        this.saveProgress();
    }

    // Shop functionality
    public spendPoints(amount: number): boolean {
        if (this.progress.coins >= amount) {
            this.progress.coins -= amount;
            this.progress.lastSavedAt = this.now().toISOString();
            this.saveProgress();
            return true;
        }
        return false;
    }

    /** Pay an earned coin reward, at the current coin multiplier (Double XP or a seasonal event). */
    public addCoins(amount: number): void {
        this.grantCoins(amount * this.getCoinMultiplier());
    }

    /**
     * Hand over exactly `amount` coins: a gift, not something earned, so no multiplier applies. The
     * reflog's coffee egg and the debug panel pay through here, because both print the amount they
     * give, and a December brew paying 100 under a "+50 coins" line would be a broken promise.
     */
    public grantCoins(amount: number): void {
        this.progress.coins += amount;
        this.progress.lastSavedAt = this.now().toISOString();
        this.saveProgress();
    }

    public getCoins(): number {
        return this.progress.coins;
    }

    public purchaseItem(itemId: string): boolean {
        if (!this.progress.purchasedItems.includes(itemId)) {
            this.progress.purchasedItems.push(itemId);
            this.enqueue({ kind: "purchase", itemId, at: this.now().toISOString() });
            this.progress.lastSavedAt = this.now().toISOString();
            this.saveProgress();
            return true;
        }
        return false;
    }

    public isPurchased(itemId: string): boolean {
        return this.progress.purchasedItems.includes(itemId);
    }

    public getPurchasedItems(): string[] {
        return [...this.progress.purchasedItems];
    }

    /**
     * Record a finished minigame. Pays coins once; the high score is cosmetic and updates always.
     *
     * The two numbers used to be one, and that was a real coin leak: callers passed the gameplay
     * score — `score * 2 + timeLeft` in Branch Master — as the coin reward, so a game the arcade
     * advertises as "+10" could pay a hundred or more, and paid differently every run. `coinReward`
     * is now the arcade's advertised figure from the minigame registry, and `gameplayScore` is the
     * number shown on the results screen.
     */
    public completeMinigame(gameId: string, coinReward: number, gameplayScore = coinReward): void {
        if (!this.progress.completedMinigames.includes(gameId)) {
            this.progress.completedMinigames.push(gameId);

            // Minigames only give coins, at the current coin multiplier
            this.addCoins(coinReward);
            this.enqueue({ kind: "minigame", gameId, at: this.now().toISOString() });
        }

        // Update high score if better
        const currentHighScore = this.progress.minigameScores[gameId] ?? 0;
        if (gameplayScore > currentHighScore) {
            this.progress.minigameScores[gameId] = gameplayScore;
        }

        this.progress.lastSavedAt = this.now().toISOString();
        this.saveProgress();
    }

    public isMinigameCompleted(gameId: string): boolean {
        return this.progress.completedMinigames.includes(gameId);
    }

    public getMinigameScore(gameId: string): number {
        return this.progress.minigameScores[gameId] || 0;
    }

    public getCompletedMinigames(): string[] {
        return [...this.progress.completedMinigames];
    }

    /**
     * Fired after every write so UI that isn't re-rendered by React state — the navbar's
     * score and coin readout, for instance — can pick up a purchase or a cleared level.
     * The browser's own `storage` event only fires in *other* tabs, so this is the same
     * signal for the tab that made the change.
     */
    public static readonly CHANGE_EVENT = "gitmastery:progress";

    /** Set for the one save that is meant to throw exam results away (a reset). */
    private replacingExamResults = false;

    // Save progress to localStorage
    private saveProgress(): void {
        if (typeof window !== "undefined") {
            try {
                // Exam results exist nowhere but here, so a tab that loaded before an exam was passed
                // in another one must not write them away with its older copy.
                if (this.replacingExamResults) this.replacingExamResults = false;
                else this.syncExamResults();
                localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.progress));
                window.dispatchEvent(new Event(ProgressManager.CHANGE_EVENT));
            } catch (error) {
                // Handle localStorage quota exceeded or other errors
                if (error instanceof Error) {
                    if (error.name === "QuotaExceededError" || error.name === "NS_ERROR_DOM_QUOTA_REACHED") {
                        console.warn("localStorage quota exceeded. Game progress may not persist.", error);
                    } else if (error.name === "SecurityError") {
                        console.warn(
                            "localStorage access denied (possibly private browsing). Game progress will not persist.",
                            error,
                        );
                    } else {
                        console.error("Failed to save progress:", error);
                    }
                }
            }
        }
    }

    // Load progress from localStorage
    private loadProgress(): UserProgress | null {
        if (typeof window !== "undefined") {
            try {
                const savedData = localStorage.getItem(this.STORAGE_KEY);
                if (savedData) {
                    return JSON.parse(savedData) as UserProgress;
                }
            } catch (error) {
                // Handle both parse errors and access errors
                if (error instanceof Error) {
                    if (error.name === "SyntaxError") {
                        console.error("Failed to parse saved progress (corrupted data)", error);
                    } else if (error.name === "SecurityError") {
                        console.warn("localStorage access denied (possibly private browsing).");
                    } else {
                        console.error("Failed to load progress:", error);
                    }
                }
            }
        }
        return null;
    }

    // Check if double XP is currently active
    public isDoubleXpActive(): boolean {
        if (!this.progress.doubleXpUntil) return false;

        const expiryDate = new Date(this.progress.doubleXpUntil);
        const now = this.now();

        return now < expiryDate;
    }

    /** The seasonal event running right now, if any, by this manager's clock. */
    public getActiveSeasonalEvent(): LiveEvent | null {
        return activeEventAt(this.now().getTime());
    }

    /**
     * What an earned coin is worth right now: 2 under Double XP or during a seasonal event, never
     * more. The two do not stack — see `coinMultiplier` — and the account Worker prices a synced
     * fact with the same rule, so an ordinary sync leaves a signed-in balance where it was (the
     * exceptions are spelled out next to `coinMultiplierAt` in `worker/src/ledger.ts`).
     */
    public getCoinMultiplier(): 1 | 2 {
        return coinMultiplier(this.isDoubleXpActive(), this.getActiveSeasonalEvent() !== null);
    }

    /** Score only ever follows Double XP. An event leaves it alone: XP is what the leaderboard ranks. */
    private scoreMultiplier(): 1 | 2 {
        return this.isDoubleXpActive() ? 2 : 1;
    }

    // Activate double XP for 7 days
    public activateDoubleXp(): void {
        const expiryDate = this.now();
        expiryDate.setDate(expiryDate.getDate() + 7); // 7 days from now

        this.progress.doubleXpUntil = expiryDate.toISOString();
        this.saveProgress();
    }

    // Get remaining double XP time in hours
    public getDoubleXpRemainingHours(): number {
        if (!this.isDoubleXpActive()) return 0;

        const expiryDate = new Date(this.progress.doubleXpUntil!);
        const now = this.now();
        const diffMs = expiryDate.getTime() - now.getTime();

        return Math.max(0, Math.ceil(diffMs / (1000 * 60 * 60))); // Convert to hours
    }

    // Git Gud Easter Egg functionality
    public hasActivatedGitGud(): boolean {
        return this.progress.gitGudActivated || false;
    }

    /**
     * What the `git gud` egg pays if it is found right now. Score and coins can differ: a seasonal
     * event doubles the coins only. The command prints this, so the box never promises one number
     * and pays another.
     */
    public eggReward(): { score: number; coins: number } {
        const bonus = 50;
        return { score: bonus * this.scoreMultiplier(), coins: bonus * this.getCoinMultiplier() };
    }

    public activateGitGud(): boolean {
        if (this.progress.gitGudActivated) {
            return false; // Already activated
        }

        this.progress.gitGudActivated = true;

        // Secret bonus: score + coins!
        const reward = this.eggReward();
        this.progress.score += reward.score;
        this.progress.coins += reward.coins;

        this.enqueue({ kind: "egg", at: this.now().toISOString() });
        this.progress.lastSavedAt = this.now().toISOString();
        this.saveProgress();
        return true; // First time activation
    }

    // ===== Cloud sync =====
    //
    // Everything below exists only for players who chose to make an account. With no account the
    // outbox simply accumulates and is never read, which costs a few kilobytes and changes
    // nothing about how the game plays.

    /**
     * A safety valve, not a real limit.
     *
     * The game has one distinct event per level, minigame, shop item and egg (well under a
     * hundred) and the queue is deduplicated by key, so this ceiling is unreachable in normal play.
     * It is here so that a bug elsewhere cannot grow localStorage without bound.
     */
    private readonly MAX_OUTBOX = 300;

    /**
     * Queue a fact for upload.
     *
     * Synchronous and local: it writes to localStorage in the same tick as the mutation that
     * caused it and returns. Nothing about finishing a level ever waits on the network, so a slow
     * or missing server cannot make the game feel slow or lose a completion.
     */
    private enqueue(event: OutboxEvent): void {
        if (typeof window === "undefined") return;

        try {
            const queue = this.getOutbox();
            const key = outboxKey(event);
            if (queue.some(existing => outboxKey(existing) === key)) return;
            if (queue.length >= this.MAX_OUTBOX) return;

            queue.push(event);
            localStorage.setItem(this.OUTBOX_KEY, JSON.stringify(queue));
        } catch {
            // A full or unavailable localStorage must not break gameplay. The progress blob
            // itself is what matters, and it is written separately.
        }
    }

    /**
     * Queue facts that already happened, for the one-time import when a player with local progress
     * first signs in. Deduplicated the same way as live events, so importing twice is harmless.
     */
    public enqueueAll(events: OutboxEvent[]): void {
        for (const event of events) this.enqueue(event);
    }

    /** Everything waiting to be uploaded, oldest first. */
    public getOutbox(): OutboxEvent[] {
        if (typeof window === "undefined") return [];
        try {
            const raw = localStorage.getItem(this.OUTBOX_KEY);
            if (!raw) return [];
            const parsed: unknown = JSON.parse(raw);
            return Array.isArray(parsed) ? (parsed as OutboxEvent[]) : [];
        } catch {
            return [];
        }
    }

    /**
     * Drop events the server has finished with.
     *
     * Called with the keys the server accepted *and* the ones it recognised as already applied —
     * both mean "this fact is safely recorded", so both leave the queue. Anything else stays and
     * is retried, which is what makes a dead server or a flight-mode session lossless.
     */
    public pruneOutbox(settledKeys: string[]): void {
        if (typeof window === "undefined") return;
        const settled = new Set(settledKeys);
        try {
            const remaining = this.getOutbox().filter(event => !settled.has(outboxKey(event)));
            localStorage.setItem(this.OUTBOX_KEY, JSON.stringify(remaining));
        } catch {
            // Leaving the queue as it is only means those events are retried.
        }
    }

    public clearOutbox(): void {
        if (typeof window === "undefined") return;
        try {
            localStorage.removeItem(this.OUTBOX_KEY);
        } catch {
            // Nothing to do; an unreadable outbox is already effectively cleared.
        }
    }

    /**
     * Every fact this device knows about, as events.
     *
     * Used once, when a player with existing local progress signs in for the first time. Level
     * keys are folded to one spelling per stage first, because saved progress in the wild can hold
     * both "Intro" and "intro" and the server would treat those as different stages.
     */
    public snapshotForMerge(): OutboxEvent[] {
        const at = this.progress.lastSavedAt || this.now().toISOString();
        const events: OutboxEvent[] = [];

        for (const [stage, levels] of Object.entries(foldCompletedLevels(this.progress.completedLevels))) {
            for (const level of levels) {
                events.push({ kind: "level", stage: toStageId(stage), level, at });
            }
        }
        for (const gameId of this.progress.completedMinigames) {
            events.push({ kind: "minigame", gameId, at });
        }
        for (const itemId of this.progress.purchasedItems) {
            events.push({ kind: "purchase", itemId, at });
        }
        if (this.progress.gitGudActivated) {
            events.push({ kind: "egg", at });
        }

        return events;
    }

    /**
     * Adopt the server's version of the truth.
     *
     * `score` and `coins` are taken wholesale, never merged, because on the server they are sums
     * over a ledger the client cannot write to. This is the moment a cheated local balance
     * disappears — not because it was detected, but because it was never represented.
     *
     * Everything the server does not own is left alone: language, difficulty, advanced mode and
     * the rest are device preferences, not progress.
     */
    public applyServerState(state: {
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
        levelStars?: Record<string, number>;
    }): void {
        this.progress.completedLevels = foldCompletedLevels(state.completedLevels);
        this.progress.currentStage = toStageKey(state.currentStage);
        this.progress.currentLevel = state.currentLevel;
        this.progress.score = state.score;
        this.progress.coins = state.coins;
        this.progress.purchasedItems = [...state.purchasedItems];
        this.progress.completedMinigames = [...state.completedMinigames];
        this.progress.minigameScores = { ...state.minigameScores };
        this.progress.doubleXpUntil = state.doubleXpUntil;
        this.progress.gitGudActivated = state.gitGudActivated;
        // Stars only ever go up, so the better of the two sides wins. Anything better that exists
        // only here is uploaded by the next sync; replacing wholesale would throw it away.
        const merged = { ...(state.levelStars ?? {}) };
        for (const [key, value] of Object.entries(this.progress.levelStars ?? {})) {
            if (value > (merged[key] ?? 1)) merged[key] = value;
        }
        this.progress.levelStars = merged;
        this.progress.lastSavedAt = this.now().toISOString();
        this.saveProgress();
    }

    /**
     * Keep a copy of local progress before the cloud overwrites it.
     *
     * Nothing in the account flow destroys a save without leaving one of these behind, so a player
     * who picks the wrong option in the merge dialog has not lost a week of play — it is one
     * localStorage key away.
     */
    public backupLocal(): string {
        const key = `${this.STORAGE_KEY}.backup.${this.now().toISOString()}`;
        if (typeof window !== "undefined") {
            try {
                localStorage.setItem(key, JSON.stringify(this.progress));
            } catch {
                // A backup that cannot be written must not block the sign-in it precedes.
            }
        }
        return key;
    }

    // =============================================================================================
    // Final exam
    // =============================================================================================

    /**
     * Record a finished exam attempt and return the course's updated record.
     *
     * A pass is permanent and keeps the date it first happened; the best score and the fastest pass
     * only ever improve. Exam results stay on this device for now: they are not part of the account
     * sync (the server could not verify them any more than it can verify a level's stars), and the
     * certificate gate also requires every level of the course, so a stale record grants nothing on
     * its own.
     */
    public recordExamResult(result: {
        course: DifficultyLevel;
        solved: number;
        total: number;
        passed: boolean;
        durationMs: number;
        finishedAt: number;
        taskIds: string[];
    }): ExamRecord {
        this.syncExamResults();
        const results = (this.progress.examResults ??= {});
        const previous = results[result.course];
        const passedAt = previous?.passedAt ?? (result.passed ? new Date(result.finishedAt).toISOString() : null);
        const bestPass =
            result.passed && (previous?.bestPassDurationMs == null || result.durationMs < previous.bestPassDurationMs)
                ? result.durationMs
                : (previous?.bestPassDurationMs ?? null);

        const record: ExamRecord = {
            passed: Boolean(previous?.passed) || result.passed,
            passedAt,
            bestSolved: Math.max(previous?.bestSolved ?? 0, result.solved),
            total: result.total,
            bestPassDurationMs: bestPass,
            attempts: (previous?.attempts ?? 0) + 1,
            lastTaskIds: [...result.taskIds],
            lastSolved: result.solved,
            lastPassed: result.passed,
        };
        results[result.course] = record;
        this.saveProgress();
        return { ...record, lastTaskIds: [...record.lastTaskIds] };
    }

    /**
     * Take in exam results another tab saved since this one loaded. They only ever improve, so
     * combining the two copies loses nothing either tab recorded.
     */
    public syncExamResults(): void {
        if (typeof window === "undefined") return;
        try {
            const raw = localStorage.getItem(this.STORAGE_KEY);
            const stored = raw ? (JSON.parse(raw) as Partial<UserProgress>).examResults : undefined;
            if (!stored || typeof stored !== "object") return;
            const mine = (this.progress.examResults ??= {});
            for (const [course, record] of Object.entries(stored) as [DifficultyLevel, unknown][]) {
                if (!isExamRecord(record)) continue;
                mine[course] = mergeExamRecords(mine[course], record);
            }
        } catch {
            // Unreadable storage: keep what this tab has.
        }
    }

    /** Forget every exam result, here and in storage (a reset of the progress the exams vouch for). */
    public clearExamResults(): void {
        this.progress.examResults = {};
        this.replacingExamResults = true;
        this.saveProgress();
    }

    /** The course's exam record, or null if it was never taken. A copy: changing it changes nothing. */
    public getExamRecord(course: DifficultyLevel): ExamRecord | null {
        const record = this.progress.examResults?.[course];
        return record ? { ...record, lastTaskIds: [...record.lastTaskIds] } : null;
    }

    public hasPassedExam(course: DifficultyLevel): boolean {
        return this.progress.examResults?.[course]?.passed === true;
    }

    /** True when nothing has been played yet, so signing in can adopt the cloud save silently. */
    public isUntouched(): boolean {
        return (
            this.progress.score === 0 &&
            this.progress.coins === 0 &&
            Object.values(this.progress.completedLevels).every(levels => levels.length === 0) &&
            this.progress.purchasedItems.length === 0 &&
            this.progress.completedMinigames.length === 0 &&
            !this.progress.gitGudActivated
        );
    }
}

function isExamRecord(value: unknown): value is ExamRecord {
    if (!value || typeof value !== "object") return false;
    const record = value as Partial<ExamRecord>;
    return (
        typeof record.passed === "boolean" &&
        typeof record.bestSolved === "number" &&
        typeof record.total === "number" &&
        typeof record.attempts === "number" &&
        Array.isArray(record.lastTaskIds)
    );
}

/**
 * Two copies of a course's exam record combined: a pass, its first date, the best score and the
 * fastest pass only ever improve; the last attempt is taken from the copy that has seen more of them.
 */
export function mergeExamRecords(mine: ExamRecord | undefined, theirs: ExamRecord): ExamRecord {
    if (!mine) return { ...theirs, lastTaskIds: [...theirs.lastTaskIds] };
    const latest = theirs.attempts > mine.attempts ? theirs : mine;
    const passedAt = [mine.passedAt, theirs.passedAt].filter((date): date is string => Boolean(date)).sort()[0];
    const passTimes = [mine.bestPassDurationMs, theirs.bestPassDurationMs].filter(
        (ms): ms is number => typeof ms === "number",
    );
    return {
        passed: mine.passed || theirs.passed,
        passedAt: passedAt ?? null,
        bestSolved: Math.max(mine.bestSolved, theirs.bestSolved),
        total: latest.total,
        bestPassDurationMs: passTimes.length > 0 ? Math.min(...passTimes) : null,
        attempts: Math.max(mine.attempts, theirs.attempts),
        lastTaskIds: [...latest.lastTaskIds],
        lastSolved: latest.lastSolved,
        lastPassed: latest.lastPassed,
    };
}
