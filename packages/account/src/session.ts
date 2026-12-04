import type { Role } from "./client";

/**
 * The signed-in session on this device, per app.
 *
 * Every Mastery app is its own site, and localStorage belongs to one origin, so each app keeps its
 * own session under its own keys (`sql-mastery-token`, ...). The account behind it is the same
 * everywhere: signing in to SQL Mastery with a Git Mastery account works, it just has to be done
 * once per site.
 */

export interface Session {
    token: string;
    username: string;
    /** `null` for a session stored before the server reported a role. */
    role: Role | null;
}

export interface SessionKeys {
    token: string;
    username: string;
    role: string;
}

export interface SessionStore {
    readonly keys: SessionKeys;
    read(): Session | null;
    write(session: Session): void;
    /** Update one field of the stored session, e.g. after a username change. */
    update(changes: Partial<Session>): void;
    clear(): void;
}

export function sessionKeys(app: string): SessionKeys {
    return {
        token: `${app}-mastery-token`,
        username: `${app}-mastery-username`,
        role: `${app}-mastery-role`,
    };
}

function storage(): Storage | null {
    try {
        return typeof window === "undefined" ? null : window.localStorage;
    } catch {
        return null;
    }
}

function get(key: string): string | null {
    try {
        return storage()?.getItem(key) ?? null;
    } catch {
        return null;
    }
}

function set(key: string, value: string | null): void {
    try {
        const store = storage();
        if (!store) return;
        if (value === null) store.removeItem(key);
        else store.setItem(key, value);
    } catch {
        // A browser refusing storage means the session lasts until the tab closes, which is a
        // reasonable outcome and not worth interrupting anyone over.
    }
}

export function asRole(value: unknown): Role | null {
    return value === "teacher" || value === "student" ? value : null;
}

export function createSessionStore(app: string): SessionStore {
    const keys = sessionKeys(app);

    return {
        keys,
        read() {
            const token = get(keys.token);
            const username = get(keys.username);
            if (!token || !username) return null;
            return { token, username, role: asRole(get(keys.role)) };
        },
        write(session) {
            set(keys.token, session.token);
            set(keys.username, session.username);
            set(keys.role, session.role);
        },
        update(changes) {
            if (changes.token !== undefined) set(keys.token, changes.token);
            if (changes.username !== undefined) set(keys.username, changes.username);
            if (changes.role !== undefined) set(keys.role, changes.role);
        },
        clear() {
            set(keys.token, null);
            set(keys.username, null);
            set(keys.role, null);
        },
    };
}
