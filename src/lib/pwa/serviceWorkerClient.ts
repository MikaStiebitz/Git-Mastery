import { normaliseBasePath } from "~/config/basePath.js";

/**
 * The page's half of the service-worker lifecycle: where the worker lives, how an update is noticed,
 * and how it is applied. The worker's half is scripts/pwa/sw-template.js; the two meet in one message
 * (SKIP_WAITING) and one event (`controllerchange`).
 *
 * Written against small structural types instead of the DOM classes, so the update flow — the part
 * that can trap a player in a reload loop if it is wrong — is unit-tested with plain EventTargets.
 */

/** The message the worker waits for before an update takes over. Mirrors the worker's handler. */
export const SKIP_WAITING_MESSAGE = { type: "SKIP_WAITING" } as const;

/** If the new worker has not taken over this long after the player asked, reload anyway. */
export const UPDATE_FALLBACK_MS = 4000;

/**
 * The worker script and its scope. Both carry the basePath: a worker registered at `/sw.js` on a
 * project page would sit outside the site and control nothing (or, worse, a neighbour's pages).
 */
export function serviceWorkerUrls(basePath: string): { scriptUrl: string; scope: string } {
    const base = normaliseBasePath(basePath);
    return { scriptUrl: `${base}/sw.js`, scope: `${base}/` };
}

type Listening = Pick<EventTarget, "addEventListener" | "removeEventListener">;

export interface WorkerLike extends Listening {
    readonly state: string;
    postMessage(message: unknown): void;
}

export interface RegistrationLike extends Listening {
    readonly installing: WorkerLike | null;
    readonly waiting: WorkerLike | null;
}

export interface ContainerLike extends Listening {
    /** The worker controlling this page; `null` on a first visit and after a hard reload. */
    readonly controller: object | null;
}

/**
 * Calls `onUpdateReady` when a new version has finished installing next to the one running this page.
 *
 * "Next to the one running this page" is the whole condition: on a first visit nothing controls the
 * page yet, and a worker finishing its install there is the game becoming offline-ready, not an
 * update. A worker already waiting from an earlier visit (the player closed the notice and came back)
 * counts too. Returns a function that stops watching.
 */
export function watchForUpdates(
    registration: RegistrationLike,
    container: ContainerLike,
    onUpdateReady: () => void,
): () => void {
    const tracked = new Map<WorkerLike, () => void>();

    const check = (worker: WorkerLike) => {
        if (worker.state === "installed" && container.controller) onUpdateReady();
    };

    const track = (worker: WorkerLike | null) => {
        if (!worker || tracked.has(worker)) return;
        const onStateChange = () => check(worker);
        worker.addEventListener("statechange", onStateChange);
        tracked.set(worker, onStateChange);
        check(worker);
    };

    if (registration.waiting && container.controller) onUpdateReady();
    track(registration.installing);

    const onUpdateFound = () => track(registration.installing);
    registration.addEventListener("updatefound", onUpdateFound);

    return () => {
        registration.removeEventListener("updatefound", onUpdateFound);
        for (const [worker, listener] of tracked) worker.removeEventListener("statechange", listener);
        tracked.clear();
    };
}

/**
 * Applies a waiting update: asks the new worker to take over and reloads this page exactly once
 * when it has.
 *
 * The reload is tied to this call, never to `controllerchange` in general. A first install also
 * fires `controllerchange` (the new worker claims the open page), and reloading on that would throw
 * away a level the player just started; an unguarded listener is also the classic reload loop. If
 * another tab already applied the update there is nothing waiting, and a plain reload picks up the
 * new version. If the worker never takes over, the fallback reload keeps the button from doing
 * nothing.
 *
 * @returns `false` when an update from an earlier call is already under way.
 */
export function createUpdateApplier(reload: () => void, fallbackMs = UPDATE_FALLBACK_MS) {
    let applying = false;

    return function applyUpdate(registration: RegistrationLike, container: ContainerLike): boolean {
        if (applying) return false;
        applying = true;

        let reloaded = false;
        const reloadOnce = () => {
            if (reloaded) return;
            reloaded = true;
            container.removeEventListener("controllerchange", reloadOnce);
            reload();
        };

        const waiting = registration.waiting;
        if (!waiting) {
            reloadOnce();
            return true;
        }

        container.addEventListener("controllerchange", reloadOnce);
        waiting.postMessage(SKIP_WAITING_MESSAGE);
        setTimeout(reloadOnce, fallbackMs);
        return true;
    };
}
