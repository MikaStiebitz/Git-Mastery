"use client";

import { useCallback, useSyncExternalStore } from "react";
import {
    INSTALLED_DISPLAY_MODES,
    detectInstallPlatform,
    isRunningInstalled,
    resolveInstallMode,
    type InstallMode,
    type InstallPlatform,
} from "./installPlatform";
import {
    getInstallSnapshot,
    getServerInstallSnapshot,
    promptInstall,
    setIosStepsOpen,
    subscribeInstall,
} from "./installStore";

/**
 * React's view of the browser state the PWA features depend on. Every hook renders the "nothing to
 * offer" state on the server and during hydration, then switches to the real state on the client,
 * so the static HTML never disagrees with the first client render.
 */

function subscribeOnline(listener: () => void) {
    window.addEventListener("online", listener);
    window.addEventListener("offline", listener);
    return () => {
        window.removeEventListener("online", listener);
        window.removeEventListener("offline", listener);
    };
}

/** `navigator.onLine`, kept current. Reports online on the server. */
export function useOnlineStatus(): boolean {
    return useSyncExternalStore(
        subscribeOnline,
        () => navigator.onLine,
        () => true,
    );
}

function subscribeDisplayMode(listener: () => void) {
    const queries = INSTALLED_DISPLAY_MODES.map(query => window.matchMedia(query));
    for (const query of queries) query.addEventListener("change", listener);
    return () => {
        for (const query of queries) query.removeEventListener("change", listener);
    };
}

function readStandalone(): boolean {
    const legacyStandalone = (navigator as Navigator & { standalone?: boolean }).standalone;
    return isRunningInstalled(query => window.matchMedia(query).matches, legacyStandalone);
}

const noSubscription = () => () => undefined;

function readPlatform(): InstallPlatform {
    return detectInstallPlatform({ userAgent: navigator.userAgent, maxTouchPoints: navigator.maxTouchPoints });
}

export interface InstallControls {
    /** What installing means in this browser right now; `null` hides every install entry point. */
    mode: InstallMode;
    /** Opens the browser's install dialog, or the iPhone/iPad instructions. */
    install: () => void;
}

export function useInstall(): InstallControls {
    const { hasPrompt, installed } = useSyncExternalStore(
        subscribeInstall,
        getInstallSnapshot,
        getServerInstallSnapshot,
    );
    const standalone = useSyncExternalStore(subscribeDisplayMode, readStandalone, () => false);
    const platform = useSyncExternalStore(noSubscription, readPlatform, () => "other" as const);
    const mode = resolveInstallMode({ standalone, installed, hasPrompt, platform });

    const install = useCallback(() => {
        if (mode === "prompt") void promptInstall();
        else if (mode === "ios") setIosStepsOpen(true);
    }, [mode]);

    return { mode, install };
}

/** Open state of the iPhone/iPad instructions, shared by every entry point that can open them. */
export function useIosStepsOpen(): [boolean, (open: boolean) => void] {
    const { iosStepsOpen } = useSyncExternalStore(subscribeInstall, getInstallSnapshot, getServerInstallSnapshot);
    return [iosStepsOpen, setIosStepsOpen];
}
