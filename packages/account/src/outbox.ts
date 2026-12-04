/**
 * A queue of facts waiting to be uploaded, kept in localStorage so that progress made offline, in a
 * tab that was closed mid-request, or before the server answered is never lost.
 *
 * Writing to it is synchronous and local, in the same tick as the change that caused it: nothing
 * about finishing a level ever waits on the network. Entries are deduplicated by key, and a second
 * entry for the same key is merged into the queued one, so the queue holds at most one entry per
 * level however often it is replayed. The ceiling only guards against a bug elsewhere growing
 * localStorage without bound.
 */

export interface Outbox<E> {
    /** Everything waiting, oldest first. */
    list(): E[];
    size(): number;
    /** Queue one entry. False when it could not be queued (the queue is full). */
    enqueue(entry: E): boolean;
    enqueueAll(entries: readonly E[]): void;
    /**
     * Remove entries the server has finished with: exactly the ones sent. An entry that changed
     * while the request was in flight (a replay with more stars) stays and goes up next time.
     */
    settle(sent: readonly E[]): void;
    clear(): void;
}

export interface OutboxOptions<E> {
    storageKey: string;
    keyOf: (entry: E) => string;
    /** Combine a queued entry with a new one for the same key. Defaults to keeping the new one. */
    merge?: (queued: E, incoming: E) => E;
    /** Drops anything in storage that is not a valid entry (an old format, a manual edit). */
    isEntry?: (value: unknown) => value is E;
    max?: number;
}

export const DEFAULT_MAX_OUTBOX = 300;

function storage(): Storage | null {
    try {
        return typeof window === "undefined" ? null : window.localStorage;
    } catch {
        return null;
    }
}

export function createOutbox<E>(options: OutboxOptions<E>): Outbox<E> {
    const { storageKey, keyOf, isEntry } = options;
    const merge = options.merge ?? ((_queued: E, incoming: E) => incoming);
    const max = options.max ?? DEFAULT_MAX_OUTBOX;
    // Used only when localStorage refuses: the queue then lasts as long as the page, like progress.
    let memory: E[] | null = null;

    const read = (): E[] => {
        if (memory) return [...memory];
        try {
            const raw = storage()?.getItem(storageKey);
            if (!raw) return [];
            const parsed: unknown = JSON.parse(raw);
            if (!Array.isArray(parsed)) return [];
            return isEntry ? parsed.filter(isEntry) : (parsed as E[]);
        } catch {
            return [];
        }
    };

    const write = (queue: E[]) => {
        const store = storage();
        try {
            if (!store) throw new Error("no storage");
            if (queue.length === 0) store.removeItem(storageKey);
            else store.setItem(storageKey, JSON.stringify(queue));
            memory = null;
        } catch {
            memory = queue;
        }
    };

    const add = (queue: E[], entry: E): boolean => {
        const key = keyOf(entry);
        const index = queue.findIndex(existing => keyOf(existing) === key);
        if (index >= 0) {
            queue[index] = merge(queue[index]!, entry);
            return true;
        }
        if (queue.length >= max) return false;
        queue.push(entry);
        return true;
    };

    return {
        list: read,
        size: () => read().length,
        enqueue(entry) {
            const queue = read();
            const added = add(queue, entry);
            if (added) write(queue);
            return added;
        },
        enqueueAll(entries) {
            if (entries.length === 0) return;
            const queue = read();
            for (const entry of entries) add(queue, entry);
            write(queue);
        },
        settle(sent) {
            if (sent.length === 0) return;
            const done = new Set(sent.map(entry => JSON.stringify(entry)));
            const queue = read();
            const remaining = queue.filter(entry => !done.has(JSON.stringify(entry)));
            if (remaining.length !== queue.length) write(remaining);
        },
        clear() {
            write([]);
        },
    };
}
