/**
 * The time the Git engine stamps on commits, reflog entries, stashes and tags.
 *
 * Normally that is simply the wall clock. The final exam pins it while it runs a player's action,
 * and pins it to the very same instant when it replays that action after a reload. Commit ids are
 * hashed from their timestamps, so this is what makes a replay produce the ids the player saw: a
 * `git revert 3f2a1c9` typed before the reload still names a commit that exists after it.
 */
let pinned: number | null = null;

/** Milliseconds since the epoch, as the engine sees them. */
export function engineNow(): number {
    return pinned ?? Date.now();
}

export function engineDate(): Date {
    return new Date(engineNow());
}

/** Run `fn` with the engine's clock stopped at `ms`. The previous setting is restored afterwards. */
export function atEngineTime<T>(ms: number, fn: () => T): T {
    const previous = pinned;
    pinned = ms;
    try {
        return fn();
    } finally {
        pinned = previous;
    }
}
