"use client";

import { createContext, useContext, useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";

import { createAccountClient, normalizeBaseUrl } from "./client";
import {
    createAccountEngine,
    SIGNED_OUT,
    type AccountEngine,
    type AccountSnapshot,
    type LevelProgressSource,
} from "./engine";
import type { LevelEntry } from "./levels";
import type { Outbox } from "./outbox";
import { createSessionStore } from "./session";
import { createAccountTranslator, type AccountStringKey, type AccountTranslate } from "./strings";

/**
 * The optional account for a level-based Mastery app.
 *
 * Mount it once near the root. Without a base URL it still provides a context, so nothing has to
 * guard against a missing provider, but `enabled` is false and it makes no requests at all.
 */

export interface AccountContextValue
    extends AccountSnapshot,
        Omit<AccountEngine, "start" | "getSnapshot" | "subscribe"> {
    /** Whether this build has an account API at all. */
    enabled: boolean;
    signedIn: boolean;
    /** The app's name as people know it, e.g. "SQL Mastery". */
    appName: string;
    /** The account UI's strings in the active language. */
    t: AccountTranslate;
}

export interface AuthProviderProps {
    /** The Worker's base URL; empty or missing means no accounts in this build. */
    baseUrl: string | undefined;
    /** This app's id on the Worker, e.g. "sql". */
    app: string;
    appName: string;
    progress: LevelProgressSource;
    outbox: Outbox<LevelEntry>;
    /** The app's active language. The account strings fall back to English for one they lack. */
    language: string;
    messages?: Partial<Record<AccountStringKey, string>>;
    /** Injected in tests. */
    fetch?: typeof fetch;
    debounceMs?: number;
    backoffMs?: readonly number[];
    children: ReactNode;
}

const AccountContext = createContext<AccountContextValue | null>(null);

export function useAccount(): AccountContextValue {
    const context = useContext(AccountContext);
    if (!context) throw new Error("useAccount must be used inside <AuthProvider>");
    return context;
}

/** The account, or null outside `<AuthProvider>`: for UI that may also be rendered without one. */
export function useOptionalAccount(): AccountContextValue | null {
    return useContext(AccountContext);
}

export function AuthProvider({
    baseUrl,
    app,
    appName,
    progress,
    outbox,
    language,
    messages,
    fetch,
    debounceMs,
    backoffMs,
    children,
}: AuthProviderProps) {
    const engine = useMemo(
        () =>
            createAccountEngine({
                client: createAccountClient({ baseUrl, app, fetch }),
                session: createSessionStore(app),
                outbox,
                progress,
                debounceMs,
                backoffMs,
            }),
        [baseUrl, app, fetch, outbox, progress, debounceMs, backoffMs],
    );
    const enabled = normalizeBaseUrl(baseUrl).length > 0;

    // Restored after mount rather than during render: these apps are static exports, so the
    // server-rendered HTML cannot know whether anyone is signed in, and reading localStorage while
    // rendering would produce markup that does not match what hydration expects.
    useEffect(() => engine.start(), [engine]);

    const snapshot = useSyncExternalStore(engine.subscribe, engine.getSnapshot, () => SIGNED_OUT);
    const t = useMemo(() => createAccountTranslator(language, messages), [language, messages]);

    const value = useMemo<AccountContextValue>(
        () => ({
            ...snapshot,
            enabled,
            signedIn: snapshot.username !== null,
            appName,
            t,
            register: engine.register,
            signIn: engine.signIn,
            signOut: engine.signOut,
            syncNow: engine.syncNow,
            checkUsername: engine.checkUsername,
            changePassword: engine.changePassword,
            changeUsername: engine.changeUsername,
            deleteAccount: engine.deleteAccount,
            resetProgress: engine.resetProgress,
            authed: engine.authed,
            setRole: engine.setRole,
            adoptRole: engine.adoptRole,
        }),
        [snapshot, enabled, appName, t, engine],
    );

    return <AccountContext.Provider value={value}>{children}</AccountContext.Provider>;
}
