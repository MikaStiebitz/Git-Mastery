import { sanitizeLevels, type LevelEntry, type LevelMap } from "./levels";

/**
 * The client for the optional account API, for every Mastery app except Git Mastery (which keeps
 * its own client in `apps/git-mastery/src/lib/accountApi.ts`, on the older unscoped routes).
 *
 * Identity is shared: one username and password work in every app, and the account routes are the
 * same for all of them. Progress is not: each app has its own `/v1/apps/:app/...` routes, so SQL
 * Mastery can never write into Git Mastery's save, and resetting one app leaves the others alone.
 *
 * Every function here can fail, and none of them failing is allowed to matter: the account is a
 * convenience layered on top of a game that already works entirely in localStorage. So nothing
 * throws; each call returns a result object, and a network failure is an ordinary outcome.
 */

/** What an account is for. One role for every app: a teacher runs classes in each of them. */
export type Role = "student" | "teacher";

export interface AuthSuccess {
    token: string;
    expiresAt: string;
    username: string;
    /** Absent from Workers deployed before classrooms existed, which only ever had students. */
    role?: Role;
}

/** One app's progress on the server. */
export interface AppState {
    app: string;
    levels: LevelMap;
    /** The level the learner was last at, as this app reported it. */
    cursor: string | null;
}

export interface AppSyncResult extends AppState {
    /** Ids the server does not know for this app. They are not stored and will not become valid by retrying. */
    rejected: string[];
}

export interface AppSyncPayload {
    levels: LevelEntry[];
    cursor?: string | null;
}

/**
 * A failed call, described in terms a caller can act on.
 *
 * `code` is the server's machine-readable reason (`username_taken`, `invalid_credentials`) or one
 * of the transport codes `network_error` and `accounts_disabled`. `retryable` decides whether
 * queued progress is kept for another attempt: a 5xx or a rate limit will succeed later, a 400
 * will not.
 */
export interface ApiFailure {
    ok: false;
    code: string;
    status: number;
    retryable: boolean;
    /** Extra detail some endpoints attach, e.g. which username rule was broken. */
    reason?: string;
    /** On `wrong_app`: the app a class code belongs to, e.g. "git". */
    app?: string;
}

export type ApiResult<T> = ({ ok: true } & T) | ApiFailure;

/** A success that carries nothing but itself. */
export type Empty = Record<never, never>;

/** The largest batch `POST /v1/apps/:app/sync` accepts. Longer queues go up in several requests. */
export const MAX_LEVELS_PER_SYNC = 100;

const DEFAULT_TIMEOUT_MS = 12_000;

/** App ids as the Worker routes them: short, lowercase, URL-safe. */
const APP_ID = /^[a-z][a-z0-9-]{0,31}$/;

export interface RequestOptions {
    method?: "GET" | "POST" | "DELETE";
    body?: unknown;
    token?: string;
}

export interface AccountClientOptions {
    /** The Worker's base URL. Empty means this build has no accounts, and every call says so. */
    baseUrl: string | undefined;
    /** This app's id on the Worker, e.g. "sql". */
    app: string;
    /** Injected in tests. Defaults to the global `fetch`, looked up at call time. */
    fetch?: typeof fetch;
    timeoutMs?: number;
}

export interface AccountClient {
    /** Whether this build has an account API at all. */
    readonly enabled: boolean;
    readonly app: string;
    readonly baseUrl: string;

    register(username: string, password: string, role?: Role): Promise<ApiResult<AuthSuccess>>;
    login(username: string, password: string): Promise<ApiResult<AuthSuccess>>;
    logout(token: string): Promise<ApiResult<Empty>>;
    checkUsername(username: string): Promise<ApiResult<{ available: boolean; reason?: string }>>;
    changePassword(token: string, newPassword: string): Promise<ApiResult<Empty>>;
    changeUsername(token: string, newUsername: string): Promise<ApiResult<{ username: string }>>;
    /** Deletes the account and the progress of every app saved to it. */
    deleteAccount(token: string, password: string): Promise<ApiResult<Empty>>;
    /**
     * Switch between student and teacher. One role for every app. The Worker refuses to make a
     * teacher who still owns classes a student (`owns_classes`) and a student who is still in a
     * class a teacher (`member_of_classes`), in any app.
     */
    setRole(token: string, role: Role): Promise<ApiResult<{ role: Role }>>;

    fetchAppState(token: string): Promise<ApiResult<AppState>>;
    syncApp(token: string, payload: AppSyncPayload): Promise<ApiResult<AppSyncResult>>;
    /** Clears this app's progress on the server. Other apps are not touched. */
    resetApp(token: string): Promise<ApiResult<AppState>>;

    /** The shared transport, for app-specific routes that are not wrapped here yet. */
    call<T>(path: string, options?: RequestOptions): Promise<ApiResult<T>>;
}

/** Trims a configured base URL to the form the client joins paths onto: no trailing slash. */
export function normalizeBaseUrl(raw: string | undefined | null): string {
    return (raw ?? "").trim().replace(/\/+$/, "");
}

function asRole(value: unknown): Role | undefined {
    return value === "teacher" || value === "student" ? value : undefined;
}

/**
 * The register and login answers still carry Git Mastery's whole save for the deployed Git client.
 * Another app has no use for it, so only the session fields are kept.
 */
function toAuthSuccess(payload: Record<string, unknown>): AuthSuccess | null {
    const { token, expiresAt, username, role } = payload;
    if (typeof token !== "string" || token.length === 0 || typeof username !== "string") return null;
    return {
        token,
        expiresAt: typeof expiresAt === "string" ? expiresAt : "",
        username,
        role: asRole(role),
    };
}

function toAppState(payload: Record<string, unknown>, app: string): AppState {
    return {
        app: typeof payload.app === "string" ? payload.app : app,
        levels: sanitizeLevels(payload.levels),
        cursor: typeof payload.cursor === "string" ? payload.cursor : null,
    };
}

const BAD_RESPONSE: ApiFailure = { ok: false, code: "bad_response", status: 200, retryable: true };

export function createAccountClient(options: AccountClientOptions): AccountClient {
    const baseUrl = normalizeBaseUrl(options.baseUrl);
    const enabled = baseUrl.length > 0;
    const { app } = options;
    const timeoutMs = options.timeoutMs ?? DEFAULT_TIMEOUT_MS;

    // Git Mastery's progress lives on the older routes and must never be reached through these.
    if (!APP_ID.test(app) || app === "git") throw new Error(`createAccountClient: unsupported app id "${app}"`);
    const appPath = `/v1/apps/${encodeURIComponent(app)}`;

    async function call<T>(path: string, request: RequestOptions = {}): Promise<ApiResult<T>> {
        if (!enabled) return { ok: false, code: "accounts_disabled", status: 0, retryable: false };

        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), timeoutMs);
        const doFetch = options.fetch ?? globalThis.fetch;

        try {
            const response = await doFetch(`${baseUrl}${path}`, {
                method: request.method ?? "GET",
                headers: {
                    ...(request.body === undefined ? {} : { "Content-Type": "application/json" }),
                    ...(request.token ? { Authorization: `Bearer ${request.token}` } : {}),
                },
                body: request.body === undefined ? undefined : JSON.stringify(request.body),
                signal: controller.signal,
            });

            if (response.status === 204) return { ok: true } as ApiResult<T>;

            const parsed: unknown = await response.json().catch(() => ({}));
            const payload = (parsed && typeof parsed === "object" ? parsed : {}) as Record<string, unknown>;

            if (!response.ok) {
                return {
                    ok: false,
                    code: typeof payload.error === "string" ? payload.error : "http_error",
                    status: response.status,
                    // A 5xx or a rate limit will succeed later; a 400 or a 409 will not, and retrying
                    // one forever would wedge the queue behind something that can never be accepted.
                    retryable: response.status >= 500 || response.status === 429,
                    reason: typeof payload.reason === "string" ? payload.reason : undefined,
                    ...(typeof payload.app === "string" ? { app: payload.app } : {}),
                };
            }

            return { ok: true, ...payload } as ApiResult<T>;
        } catch {
            // Offline, DNS failure, CORS rejection, or the timeout. All of them mean "try again later".
            return { ok: false, code: "network_error", status: 0, retryable: true };
        } finally {
            clearTimeout(timeout);
        }
    }

    async function auth(path: string, body: unknown): Promise<ApiResult<AuthSuccess>> {
        const result = await call<Record<string, unknown>>(path, { method: "POST", body });
        if (!result.ok) return result;
        const session = toAuthSuccess(result);
        return session ? { ok: true, ...session } : BAD_RESPONSE;
    }

    async function appState(path: string, request: RequestOptions): Promise<ApiResult<AppState>> {
        const result = await call<Record<string, unknown>>(path, request);
        return result.ok ? { ok: true, ...toAppState(result, app) } : result;
    }

    return {
        enabled,
        app,
        baseUrl,
        call,

        register: (username, password, role) =>
            auth("/v1/auth/register", role ? { username, password, role } : { username, password }),
        login: (username, password) => auth("/v1/auth/login", { username, password }),
        logout: token => call<Empty>("/v1/auth/logout", { method: "POST", token }),
        checkUsername: username => call("/v1/auth/check-username", { method: "POST", body: { username } }),
        changePassword: (token, newPassword) =>
            call<Empty>("/v1/account/password", { method: "POST", token, body: { newPassword } }),
        async changeUsername(token, newUsername) {
            const result = await call<{ username?: unknown }>("/v1/account/username", {
                method: "POST",
                token,
                body: { newUsername },
            });
            if (!result.ok) return result;
            return typeof result.username === "string" ? { ok: true, username: result.username } : BAD_RESPONSE;
        },
        deleteAccount: (token, password) => call<Empty>("/v1/account", { method: "DELETE", token, body: { password } }),
        async setRole(token, role) {
            const result = await call<{ role?: unknown }>("/v1/account/role", {
                method: "POST",
                token,
                body: { role },
            });
            if (!result.ok) return result;
            const next = asRole(result.role);
            return next ? { ok: true, role: next } : BAD_RESPONSE;
        },

        fetchAppState: token => appState(`${appPath}/state`, { token }),
        async syncApp(token, payload) {
            if (payload.levels.length > MAX_LEVELS_PER_SYNC) {
                throw new Error(`syncApp: at most ${MAX_LEVELS_PER_SYNC} levels per request`);
            }
            const body = payload.cursor === undefined ? { levels: payload.levels } : payload;
            const result = await call<Record<string, unknown>>(`${appPath}/sync`, { method: "POST", token, body });
            if (!result.ok) return result;
            const rejected = Array.isArray(result.rejected)
                ? result.rejected.filter((id): id is string => typeof id === "string")
                : [];
            return { ok: true, ...toAppState(result, app), rejected };
        },
        resetApp: token => appState(`${appPath}/reset`, { method: "POST", token }),
    };
}
