"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { GitPullRequestArrow, RotateCw, TrainFront } from "lucide-react";
import { Button } from "~/components/ui/button";
import { Toast, ToastViewport } from "~/components/ui/toast";
import { useLanguage } from "~/contexts/LanguageContext";
import { textDirection } from "~/lib/languages";
import { createUpdateApplier, serviceWorkerUrls, watchForUpdates } from "~/lib/pwa/serviceWorkerClient";
// Imported for its side effect too: it starts listening for `beforeinstallprompt` as soon as the
// client bundle runs, before any component has mounted (see installStore.ts).
import "~/lib/pwa/installStore";
import { IosInstallDialog } from "./IosInstallDialog";

/** Remembers that the one-time "ready for offline" notice was shown. */
const OFFLINE_READY_KEY = "gitmastery-offline-ready-shown";

/** A tab left open for hours still learns about a deploy, without asking more often than this. */
const UPDATE_CHECK_INTERVAL_MS = 60 * 60 * 1000;

/** The "ready for offline" notice reads in about three seconds; it stays three times that. */
const OFFLINE_READY_VISIBLE_MS = 9000;

let offlineNoticeShownThisPage = false;

/** Whether this browser has not seen the "ready for offline" notice yet. */
function offlineReadyNoticeDue(): boolean {
    if (offlineNoticeShownThisPage) return false;
    try {
        return localStorage.getItem(OFFLINE_READY_KEY) === null;
    } catch {
        return true;
    }
}

/**
 * Recorded when the notice is actually on screen, not when it is queued: toasts wait while a dialog
 * is open, and a player who reloads during the first-visit welcome has not seen it yet. When storage
 * is unavailable (some private modes) it falls back to once per page load rather than never.
 */
function rememberOfflineReadyNoticeShown() {
    offlineNoticeShownThisPage = true;
    try {
        localStorage.setItem(OFFLINE_READY_KEY, new Date().toISOString());
    } catch {
        // Storage blocked: the module flag above still keeps it to one showing per page load.
    }
}

/**
 * `next dev` must never run behind a service worker: a worker left over from trying the production
 * build on the same port would serve cached chunks and hide every edit. Development removes it.
 */
async function removeWorkersInDevelopment() {
    if (!("serviceWorker" in navigator)) return;
    const registrations = await navigator.serviceWorker.getRegistrations();
    await Promise.all(registrations.map(registration => registration.unregister()));
}

/**
 * Everything the PWA needs at the top of the app, mounted once in the root layout: registers the
 * worker, reports "ready for offline" and "update available", and hosts the iPhone install dialog.
 */
export function PwaRoot() {
    const { t, language } = useLanguage();
    const [updateReady, setUpdateReady] = useState(false);
    const [offlineReady, setOfflineReady] = useState(false);
    const [reloading, setReloading] = useState(false);
    const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
    const applyUpdate = useMemo(() => createUpdateApplier(() => window.location.reload()), []);

    useEffect(() => {
        if (process.env.NODE_ENV !== "production") {
            void removeWorkersInDevelopment().catch(() => undefined);
            return;
        }
        if (!("serviceWorker" in navigator)) return;

        const container = navigator.serviceWorker;
        const { scriptUrl, scope } = serviceWorkerUrls(process.env.NEXT_PUBLIC_BASE_PATH ?? "");
        let disposed = false;
        let stopWatching: () => void = () => undefined;
        let lastUpdateCheck = Date.now();

        const register = async () => {
            try {
                // updateViaCache "none": the browser never answers the update check for sw.js from
                // its HTTP cache (GitHub Pages sends max-age=600), so a deploy is seen immediately.
                const registration = await container.register(scriptUrl, { scope, updateViaCache: "none" });
                if (disposed) return;
                registrationRef.current = registration;
                stopWatching = watchForUpdates(registration, container, () => setUpdateReady(true));
            } catch {
                // No worker (blocked storage, an old browser): the site keeps working online as before.
            }
        };

        // Let the first visit paint and hydrate before the precache starts downloading.
        if (document.readyState === "complete") void register();
        else window.addEventListener("load", () => void register(), { once: true });

        // `ready` resolves once a worker is active, which is after it finished precaching.
        void container.ready.then(() => {
            if (!disposed && offlineReadyNoticeDue()) setOfflineReady(true);
        });

        const checkForUpdate = () => {
            const registration = registrationRef.current;
            if (!registration || document.visibilityState !== "visible" || !navigator.onLine) return;
            if (Date.now() - lastUpdateCheck < UPDATE_CHECK_INTERVAL_MS) return;
            lastUpdateCheck = Date.now();
            registration.update().catch(() => undefined);
        };
        document.addEventListener("visibilitychange", checkForUpdate);

        return () => {
            disposed = true;
            stopWatching();
            document.removeEventListener("visibilitychange", checkForUpdate);
        };
    }, []);

    const reload = useCallback(() => {
        const registration = registrationRef.current;
        if (!registration) {
            window.location.reload();
            return;
        }
        if (applyUpdate(registration, navigator.serviceWorker)) setReloading(true);
    }, [applyUpdate]);

    const closeUpdate = useCallback(() => setUpdateReady(false), []);
    const closeOfflineReady = useCallback(() => setOfflineReady(false), []);

    return (
        <>
            <ToastViewport hotkeyHint={t("pwa.toast.hotkey")}>
                {offlineReady && (
                    <Toast
                        tone="lime"
                        icon={<TrainFront />}
                        title={t("pwa.ready.title")}
                        closeLabel={t("pwa.toast.close")}
                        dir={textDirection(language)}
                        lang={language}
                        onClose={closeOfflineReady}
                        onShown={rememberOfflineReadyNoticeShown}
                        autoCloseMs={OFFLINE_READY_VISIBLE_MS}>
                        {t("pwa.ready.body")}
                    </Toast>
                )}
                {updateReady && (
                    <Toast
                        tone="grape"
                        icon={<GitPullRequestArrow />}
                        title={t("pwa.update.title")}
                        closeLabel={t("pwa.toast.close")}
                        dir={textDirection(language)}
                        lang={language}
                        onClose={closeUpdate}
                        action={
                            <Button onClick={reload} disabled={reloading}>
                                <RotateCw
                                    className={
                                        reloading ? "h-4 w-4 animate-spin motion-reduce:animate-none" : "h-4 w-4"
                                    }
                                    aria-hidden="true"
                                />
                                {t("pwa.update.reload")}
                            </Button>
                        }>
                        {t("pwa.update.body")}
                    </Toast>
                )}
            </ToastViewport>
            <IosInstallDialog />
        </>
    );
}
