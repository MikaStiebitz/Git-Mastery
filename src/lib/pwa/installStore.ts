/**
 * The install prompt, held outside React.
 *
 * Chromium fires `beforeinstallprompt` once, early, and often before React has hydrated — a listener
 * added in a component effect regularly misses it, and then the game never learns it is installable.
 * So the listener is attached when this module is first evaluated in the browser (it is imported by
 * the root layout's PwaRoot), and components read the result through useSyncExternalStore.
 *
 * Holding the event also suppresses Chrome's automatic install mini-infobar on Android: the player is
 * offered the install where it fits (the footer, a dismissible card on the home page), not in a bar
 * that slides over the level they are playing.
 */

export interface BeforeInstallPromptEvent extends Event {
    prompt(): Promise<void>;
    readonly userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform?: string }>;
}

export interface InstallSnapshot {
    /** A deferred prompt is waiting; the install button can open the browser's own dialog. */
    hasPrompt: boolean;
    /** The browser reported a finished install during this visit. */
    installed: boolean;
    /** The iPhone/iPad instructions dialog is open. */
    iosStepsOpen: boolean;
}

export type InstallOutcome = "accepted" | "dismissed" | "unavailable";

const SERVER_SNAPSHOT: InstallSnapshot = Object.freeze({ hasPrompt: false, installed: false, iosStepsOpen: false });

let snapshot: InstallSnapshot = SERVER_SNAPSHOT;
let deferredPrompt: BeforeInstallPromptEvent | null = null;
let capturing = false;
const listeners = new Set<() => void>();

function update(patch: Partial<InstallSnapshot>) {
    snapshot = { ...snapshot, ...patch };
    for (const listener of listeners) listener();
}

/** Starts listening for the browser's install events. Safe to call more than once. */
export function captureInstallEvents(target: Window): void {
    if (capturing) return;
    capturing = true;

    target.addEventListener("beforeinstallprompt", event => {
        // Keep the event for the player's own click instead of letting the browser show its bar now.
        event.preventDefault();
        deferredPrompt = event as BeforeInstallPromptEvent;
        update({ hasPrompt: true });
    });

    target.addEventListener("appinstalled", () => {
        deferredPrompt = null;
        update({ hasPrompt: false, installed: true });
    });
}

if (typeof window !== "undefined") {
    captureInstallEvents(window);
}

export function subscribeInstall(listener: () => void): () => void {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

export function getInstallSnapshot(): InstallSnapshot {
    return snapshot;
}

export function getServerInstallSnapshot(): InstallSnapshot {
    return SERVER_SNAPSHOT;
}

/**
 * Opens the browser's install dialog. A prompt event works exactly once, so it is dropped before
 * use; if the player declines, the browser fires a fresh one on a later visit.
 */
export async function promptInstall(): Promise<InstallOutcome> {
    const event = deferredPrompt;
    if (!event) return "unavailable";
    deferredPrompt = null;
    update({ hasPrompt: false });

    try {
        await event.prompt();
        const { outcome } = await event.userChoice;
        if (outcome === "accepted") update({ installed: true });
        return outcome;
    } catch {
        // The browser refused to show it (it can, e.g. when called twice); nothing to recover.
        return "unavailable";
    }
}

export function setIosStepsOpen(open: boolean): void {
    if (snapshot.iosStepsOpen !== open) update({ iosStepsOpen: open });
}
