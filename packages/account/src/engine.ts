import {
    MAX_LEVELS_PER_SYNC,
    type AccountClient,
    type ApiFailure,
    type ApiResult,
    type AuthSuccess,
    type Empty,
    type Role,
} from "./client";
import { isLevelEntry, levelsToUpload, mergeLevels, sameLevels, type LevelEntry, type LevelMap } from "./levels";
import type { Outbox } from "./outbox";
import type { SessionStore } from "./session";

/**
 * The account session and its sync loop for a level-based app, as plain TypeScript: the React
 * provider only mirrors its snapshot. Two rules shape it, both taken over from Git Mastery:
 *
 * 1. Gameplay never awaits the network. A completion is written to localStorage and queued in the
 *    outbox synchronously; this engine uploads it afterwards on its own schedule. A dead Worker, a
 *    flight-mode session or no account at all look the same from the learner's side.
 * 2. Nothing is ever destroyed silently. Signing in merges this device's progress with the
 *    account's (every level from either side, the higher stars, the earlier time), signing out
 *    leaves the device's progress as it is, and only an explicit reset or delete removes anything.
 */

/** Where an app keeps its level progress, and how the engine reads and updates it. */
export interface LevelProgressSource {
    read(): LevelMap;
    /** Replace the local levels, e.g. with the merge of this device and the account. */
    write(levels: LevelMap): void;
    /** Called on every local change, including the engine's own writes. Returns an unsubscribe. */
    subscribe(onChange: () => void): () => void;
    /** The level the learner is at, sent along as the cursor. */
    cursor?(): string | null;
}

/**
 * `idle`: signed out. `syncing`: a request is running. `synced`: everything on this device is in
 * the account. `offline`: a request failed and is retried with backoff. `paused`: the server cannot
 * take progress right now (daily quota, or this app's routes are missing); retried later.
 */
export type SyncStatus = "idle" | "syncing" | "synced" | "offline" | "paused";

export interface AccountSnapshot {
    username: string | null;
    role: Role | null;
    status: SyncStatus;
    /** Results waiting to upload. */
    pendingCount: number;
    /** True after the server ended the session (an expiry, a password change elsewhere). */
    sessionExpired: boolean;
    /** The failure behind `offline` or `paused`, for the status line. */
    lastError: string | null;
    /** When this page last uploaded progress the server stored, as ISO time. */
    lastSavedAt: string | null;
}

export interface AccountEngineOptions {
    client: AccountClient;
    session: SessionStore;
    outbox: Outbox<LevelEntry>;
    progress: LevelProgressSource;
    /** Wait after a change before uploading, so a burst of changes becomes one request. */
    debounceMs?: number;
    /** Waits before each retry after a failure; the last one repeats. */
    backoffMs?: readonly number[];
}

export interface AccountEngine {
    /** Restores a stored session and starts listening. Returns the matching stop. */
    start(): () => void;
    getSnapshot(): AccountSnapshot;
    subscribe(listener: () => void): () => void;

    /** `role` is what the person said they are; left out, the Worker makes a learner account. */
    register(username: string, password: string, role?: Role): Promise<ApiResult<AuthSuccess>>;
    signIn(username: string, password: string): Promise<ApiResult<AuthSuccess>>;
    signOut(): Promise<void>;
    /** Pull the account's progress, merge it in, and push what the account is missing. */
    syncNow(): Promise<void>;
    checkUsername(username: string): Promise<ApiResult<{ available: boolean; reason?: string }>>;
    changePassword(newPassword: string): Promise<ApiResult<Empty>>;
    changeUsername(newUsername: string): Promise<ApiResult<{ username: string }>>;
    /** Deletes the account and every app's progress in it. This device's progress stays. */
    deleteAccount(password: string): Promise<ApiResult<Empty>>;
    /** Clears this app's progress in the account and on this device. */
    resetProgress(): Promise<ApiResult<Empty>>;
    /** Runs any authenticated call with this session's token, ending the session on a dead token. */
    authed<T>(call: (token: string) => Promise<ApiResult<T>>): Promise<ApiResult<T>>;
    /** Switch between student and teacher, for every app at once. Remembered on this device on success. */
    setRole(role: Role): Promise<ApiResult<{ role: Role }>>;
    /**
     * Record a role the Worker reported in passing (with the class list, say) without a request. The
     * role may have been switched in another app or on another device since this one stored it.
     */
    adoptRole(role: Role): void;
}

export const FLUSH_DEBOUNCE_MS = 1_500;
export const BACKOFF_MS = [2_000, 8_000, 30_000, 120_000, 600_000] as const;
/** Rounds of one flush. Each sends what is queued now, so changes made during a request go up too. */
const MAX_ROUNDS = 10;

export const SIGNED_OUT: AccountSnapshot = Object.freeze({
    username: null,
    role: null,
    status: "idle",
    pendingCount: 0,
    sessionExpired: false,
    lastError: null,
    lastSavedAt: null,
});

const UNAUTHORIZED: ApiFailure = { ok: false, code: "unauthorized", status: 401, retryable: false };

function isDeadSession(result: ApiFailure): boolean {
    // A wrong password on delete is also a 401, but it says invalid_credentials, not that the
    // session is over.
    return result.status === 401 && result.code === "unauthorized";
}

export function createAccountEngine(options: AccountEngineOptions): AccountEngine {
    const { client, session, outbox, progress } = options;
    const debounceMs = options.debounceMs ?? FLUSH_DEBOUNCE_MS;
    const backoffMs = options.backoffMs ?? BACKOFF_MS;

    let snapshot: AccountSnapshot = SIGNED_OUT;
    const listeners = new Set<() => void>();
    let token: string | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let busy = false;
    let rerun = false;
    /** The sync run in progress, so a reset can wait for it to land before clearing anything. */
    let inflight: Promise<void> | null = null;
    /** True while a reset is on its way: nothing is uploaded that the reset would then have to undo. */
    let resetting = false;
    /** Bumped whenever the session is replaced or ended, so a slow request knows it is stale. */
    let generation = 0;
    /** The token a password change is revoking: its 401s are expected and do not end the session. */
    let retiring: string | null = null;
    let failures = 0;
    /** Pull the account's progress before the next upload: after a sign-in, a restore or a failed pull. */
    let needsPull = false;
    /** Ids the server does not know for this app. Not queued again during this page's life. */
    const rejected = new Set<string>();
    let running = 0;

    const set = (changes: Partial<AccountSnapshot>) => {
        const next = { ...snapshot, ...changes };
        const keys = Object.keys(changes) as (keyof AccountSnapshot)[];
        if (keys.every(key => next[key] === snapshot[key])) return;
        snapshot = next;
        for (const listener of listeners) listener();
    };

    const countPending = () => set({ pendingCount: token ? outbox.size() : 0 });

    const clearTimer = () => {
        if (timer) clearTimeout(timer);
        timer = null;
    };

    const forgetSession = (expired: boolean) => {
        clearTimer();
        generation += 1;
        token = null;
        failures = 0;
        needsPull = false;
        session.clear();
        set({ ...SIGNED_OUT, sessionExpired: expired });
    };

    const adoptSession = (next: { token: string; username: string; role: Role | null }) => {
        generation += 1;
        token = next.token;
        failures = 0;
        needsPull = true;
        set({
            username: next.username,
            role: next.role,
            sessionExpired: false,
            lastError: null,
            pendingCount: outbox.size(),
        });
    };

    /** Bring the account's levels into this device's save, if they add anything. */
    const mergeDown = (server: LevelMap) => {
        const local = progress.read();
        const merged = mergeLevels(local, server);
        if (!sameLevels(merged, local)) progress.write(merged);
    };

    const schedule = (delay?: number) => {
        if (!token || running === 0) return;
        clearTimer();
        const wait = delay ?? (failures === 0 ? debounceMs : backoffMs[Math.min(failures - 1, backoffMs.length - 1)]!);
        timer = setTimeout(() => {
            timer = null;
            void sync();
        }, wait);
    };

    /** Records a failed request. Returns nothing; the caller stops its run. */
    const fail = (result: ApiFailure, sentWith: string) => {
        if (token !== sentWith) return;
        if (isDeadSession(result)) {
            if (sentWith === retiring) return;
            // The queue stays: it still describes real progress, and it uploads after the next sign-in.
            forgetSession(true);
            return;
        }
        failures += 1;
        const quota = result.code === "storage_quota_exhausted";
        set({
            status: result.retryable && !quota ? "offline" : "paused",
            lastError: result.code,
        });
        // A request the server refused as such (a 400, a 404 from a Worker without this app's
        // routes) will fail the same way again, so it waits for the next change or "Sync now".
        if (result.retryable) schedule();
    };

    const pull = async (current: string): Promise<boolean> => {
        const state = await client.fetchAppState(current);
        if (token !== current) return false;
        if (!state.ok) {
            fail(state, current);
            return false;
        }
        needsPull = false;
        mergeDown(state.levels);
        // Whatever the account lacks goes up, however it got lost: a first sign-in, a queue that
        // was cleared, or a level the server did not know yet when it was first sent.
        const missing = levelsToUpload(progress.read(), state.levels).filter(entry => !rejected.has(entry.id));
        outbox.enqueueAll(missing);
        return true;
    };

    const push = async (current: string): Promise<boolean> => {
        let saved = false;
        for (let round = 0; round < MAX_ROUNDS; round++) {
            const queue = outbox.list().filter(entry => isLevelEntry(entry) && !rejected.has(entry.id));
            if (queue.length === 0) break;
            const batch = queue.slice(0, MAX_LEVELS_PER_SYNC);
            const result = await client.syncApp(current, {
                levels: batch,
                ...(progress.cursor ? { cursor: progress.cursor() } : {}),
            });
            if (token !== current) return false;
            if (!result.ok) {
                if (result.status === 400) {
                    // The server will refuse this batch however often it is sent. It leaves the
                    // queue so the rest can go up; the levels stay on this device, and the next
                    // pull (a reload, "Sync now") offers them again.
                    for (const entry of batch) rejected.add(entry.id);
                    outbox.settle(batch);
                }
                fail(result, current);
                return false;
            }
            // Stored, or refused for good (not in this app's catalog): either way it leaves the queue.
            outbox.settle(batch);
            for (const id of result.rejected) rejected.add(id);
            saved ||= batch.some(entry => !result.rejected.includes(entry.id));
            mergeDown(result.levels);
            countPending();
        }
        if (saved) set({ lastSavedAt: new Date().toISOString() });
        // Rejected and malformed leftovers are not "waiting": they cannot be saved as they are.
        outbox.settle(outbox.list().filter(entry => !isLevelEntry(entry) || rejected.has(entry.id)));
        return true;
    };

    /** One sync run: pull if needed, then push the queue. Never two at once. */
    const sync = async (): Promise<void> => {
        const current = token;
        if (!client.enabled || !current || resetting) return;
        if (busy) {
            rerun = true;
            return;
        }
        clearTimer();
        if (!needsPull && !outbox.list().some(entry => isLevelEntry(entry) && !rejected.has(entry.id))) {
            // Nothing to send: no request, and no flicker of "saving" for a change that came down.
            set({ status: "synced", lastError: null });
            return;
        }
        busy = true;
        set({ status: "syncing" });
        const run = (async () => {
            try {
                const ok = (!needsPull || (await pull(current))) && (await push(current));
                if (ok && token === current) {
                    failures = 0;
                    set({ status: "synced", lastError: null });
                }
            } finally {
                busy = false;
                inflight = null;
                countPending();
                // A session that replaced this one mid-run (a password change, a sign-in in another
                // tab) gets its own run: this one's answers were dropped, and "syncing" must not stay.
                if (rerun || (token !== null && token !== current)) {
                    rerun = false;
                    schedule(0);
                }
            }
        })();
        inflight = run;
        return run;
    };

    const accept = (auth: AuthSuccess) => {
        session.write({ token: auth.token, username: auth.username, role: auth.role ?? "student" });
        adoptSession({ token: auth.token, username: auth.username, role: auth.role ?? "student" });
        void sync();
    };

    const adoptRole = (role: Role) => {
        if (!token || snapshot.role === role) return;
        session.update({ role });
        set({ role });
    };

    const authed = async <T>(call: (token: string) => Promise<ApiResult<T>>): Promise<ApiResult<T>> => {
        const current = token;
        if (!current) return UNAUTHORIZED;
        const result = await call(current);
        // Only if this is still the session the call was made with: a sign-in that raced the
        // request must not be thrown away because the old token expired.
        if (!result.ok && isDeadSession(result) && token === current && current !== retiring) forgetSession(true);
        return result;
    };

    const onStorage = (event: StorageEvent) => {
        if (event.key !== null && event.key !== session.keys.token && event.key !== session.keys.username) return;
        // Another tab of this app signed in, out, or renamed the account.
        const stored = session.read();
        if (!stored) {
            if (token) forgetSession(false);
        } else if (stored.token !== token) {
            adoptSession(stored);
            schedule();
        } else if (stored.username !== snapshot.username) {
            set({ username: stored.username });
        }
    };

    return {
        start() {
            running += 1;
            if (client.enabled && running === 1) {
                const stored = session.read();
                if (stored) {
                    adoptSession(stored);
                    void sync();
                }
            }
            const onChange = () => {
                countPending();
                schedule();
            };
            const onOnline = () => {
                failures = 0;
                void sync();
            };
            const onVisibility = () => {
                // Leaving the page is the last chance to save this session's progress, so it does
                // not wait for the debounce.
                if (document.visibilityState === "hidden" && token && outbox.size() > 0) void sync();
            };
            const unsubscribe = client.enabled ? progress.subscribe(onChange) : () => {};
            if (client.enabled) {
                window.addEventListener("online", onOnline);
                window.addEventListener("storage", onStorage);
                document.addEventListener("visibilitychange", onVisibility);
            }
            return () => {
                running -= 1;
                unsubscribe();
                window.removeEventListener("online", onOnline);
                window.removeEventListener("storage", onStorage);
                document.removeEventListener("visibilitychange", onVisibility);
                if (running === 0) clearTimer();
            };
        },
        getSnapshot: () => snapshot,
        subscribe(listener) {
            listeners.add(listener);
            return () => listeners.delete(listener);
        },

        async register(username, password, role) {
            const result = await client.register(username.trim(), password, role);
            if (result.ok) accept(result);
            return result;
        },
        async signIn(username, password) {
            const result = await client.login(username.trim(), password);
            if (result.ok) accept(result);
            return result;
        },
        async signOut() {
            const current = token;
            // Local progress deliberately stays exactly as it is. Signing out is not a reset.
            forgetSession(false);
            if (current) await client.logout(current);
        },
        syncNow() {
            failures = 0;
            needsPull = true;
            return sync();
        },
        checkUsername: username => client.checkUsername(username.trim()),
        async changePassword(newPassword) {
            const current = token;
            const username = snapshot.username;
            if (!current || !username) return UNAUTHORIZED;
            // The server revokes every session, including this one, so the client signs itself
            // straight back in with the new password rather than dropping the learner out. Until
            // then, an upload in flight with the old token answers 401, and that must not end the
            // session the sign-in below is about to replace.
            retiring = current;
            try {
                const result = await client.changePassword(current, newPassword);
                if (token !== current) return result;
                if (!result.ok) {
                    if (isDeadSession(result)) forgetSession(true);
                    // An upload whose 401 was set aside above gets another go with the kept token.
                    else schedule();
                    return result;
                }
                clearTimer();
                token = null;
                const before = generation;
                const again = await client.login(username, newPassword);
                // Signed out, or signed in in another tab, while this was running.
                if (generation !== before) return result;
                if (again.ok) {
                    token = again.token;
                    session.update({ token: again.token });
                    void sync();
                } else {
                    forgetSession(true);
                }
                return result;
            } finally {
                retiring = null;
            }
        },
        async changeUsername(newUsername) {
            const result = await authed(current => client.changeUsername(current, newUsername.trim()));
            if (result.ok) {
                session.update({ username: result.username });
                set({ username: result.username });
            }
            return result;
        },
        async deleteAccount(password) {
            const current = token;
            if (!current) return UNAUTHORIZED;
            const result = await client.deleteAccount(current, password);
            if (token !== current) return result;
            if (result.ok) {
                // The account is gone from the server; the game on this device is not.
                outbox.clear();
                forgetSession(false);
            } else if (isDeadSession(result)) {
                forgetSession(true);
            }
            return result;
        },
        async resetProgress() {
            // An upload that lands after the reset would put the levels straight back, on the
            // server or (through its answer) on this device. So: let the one in flight finish, and
            // start none until the reset has answered.
            clearTimer();
            resetting = true;
            let result: ApiResult<unknown>;
            try {
                if (inflight) await inflight;
                result = await authed(current => client.resetApp(current));
            } finally {
                resetting = false;
            }
            if (!result.ok) {
                schedule();
                return result;
            }
            outbox.clear();
            rejected.clear();
            needsPull = false;
            progress.write({});
            clearTimer();
            set({ status: "synced", lastError: null, pendingCount: 0 });
            return { ok: true };
        },
        authed,
        async setRole(role) {
            const result = await authed(current => client.setRole(current, role));
            if (result.ok) adoptRole(result.role);
            return result;
        },
        adoptRole,
    };
}
