import {
    createOutbox,
    createSessionStore,
    isLevelEntry,
    mergeEntry,
    type LevelEntry,
    type LevelRecord,
} from "@mastery/account";

import { ACCOUNT_API_URL } from "~/env";

/**
 * SQL Mastery's side of the optional account: its id on the Worker, and the queue of completions
 * waiting to be uploaded. The upload itself runs in `<AccountRoot>`; this module only queues, so
 * finishing a level never waits for the network.
 */

export const ACCOUNT_APP = "sql";
export const ACCOUNT_APP_NAME = "SQL Mastery";
export const OUTBOX_KEY = "sql-mastery-outbox";

export const accountOutbox = createOutbox<LevelEntry>({
    storageKey: OUTBOX_KEY,
    keyOf: entry => entry.id,
    merge: mergeEntry,
    isEntry: isLevelEntry,
});

export const accountSession = createSessionStore(ACCOUNT_APP);

export function accountsEnabled(): boolean {
    return ACCOUNT_API_URL.length > 0;
}

/**
 * Queue a new or improved result for the account. Only while signed in: progress made while signed
 * out is still on this device, and signing in uploads whatever the account is missing.
 */
export function queueForAccount(levelId: string, record: LevelRecord): void {
    if (!accountsEnabled() || !accountSession.read()) return;
    accountOutbox.enqueue({ id: levelId, stars: record.stars, at: record.at });
}
