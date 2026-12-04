"use client";

import { useOptionalAccount } from "@mastery/account/AuthProvider";
import { useOptionalAccountDialog } from "@mastery/account/AccountDialog";
import { AlertTriangle, Check, CloudOff, Loader2, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { useHydrated } from "~/lib/progress";

/** How long the "Saved" confirmation stays after an upload lands. */
export const SAVED_FLASH_MS = 3_000;

const BADGE = {
    synced: { icon: Check, className: "border-gm-lime-edge bg-gm-lime text-gm-void" },
    syncing: { icon: Loader2, className: "border-gm-cyan-edge bg-gm-cyan text-gm-void" },
    offline: { icon: CloudOff, className: "border-gm-gold-edge bg-gm-gold text-gm-void" },
    paused: { icon: AlertTriangle, className: "border-gm-gold-edge bg-gm-gold text-gm-void" },
} as const;

/**
 * The way in to the optional account, in the navbar.
 *
 * Absent entirely when this build has no account API, rather than present and broken. Signed out,
 * it is a person icon (with "Sign in" written out where the bar has room). Signed in, a small badge
 * on the icon says where the progress is: a check once it is saved to the account, a spinner while
 * saving, a cloud when offline. Right after an upload lands, "Saved" shows for a moment and is read
 * out once, so finishing a level visibly ends in the account too.
 */
export function AccountButton() {
    // Optional, so a page rendered without the account root (a test, a sandbox) simply has no button.
    const account = useOptionalAccount();
    const dialog = useOptionalAccountDialog();
    const { t } = useI18n();
    const hydrated = useHydrated();
    const [justSaved, setJustSaved] = useState(false);
    const lastSavedAt = account?.lastSavedAt ?? null;
    const shownSave = useRef(lastSavedAt);

    // Only an upload the server stored counts; pulling the account's progress on load does not.
    useEffect(() => {
        if (lastSavedAt === shownSave.current) return;
        shownSave.current = lastSavedAt;
        if (!lastSavedAt) return;
        setJustSaved(true);
        const timer = setTimeout(() => setJustSaved(false), SAVED_FLASH_MS);
        return () => clearTimeout(timer);
    }, [lastSavedAt]);

    if (!account?.enabled || !dialog) return null;
    // Sessions live in localStorage, so the static HTML cannot know about one: hold the space.
    if (!hydrated) return <span className="block h-10 w-10 shrink-0" aria-hidden="true" />;

    const signedIn = account.signedIn && account.username !== null;
    const statusText = t(`account.nav.status.${account.status}`);
    const badge = signedIn && account.status !== "idle" ? BADGE[account.status] : null;
    const BadgeIcon = badge?.icon;

    return (
        <>
            <button
                type="button"
                onClick={() => dialog.openAccount()}
                title={signedIn ? `${account.username} · ${statusText}` : t("account.nav.signInHint")}
                aria-label={
                    signedIn
                        ? `${t("account.nav.account", { username: account.username! })}. ${statusText}`
                        : t("account.nav.signIn")
                }
                className="border-gm-line bg-gm-night text-gm-ink-soft hover:border-gm-grape-hi hover:text-gm-ink focus-visible:outline-gm-cyan relative flex h-10 min-w-10 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full border-2 px-2.5 text-xs font-bold transition-colors duration-150 after:absolute after:-inset-1 after:content-[''] focus-visible:outline-3 focus-visible:outline-offset-2">
                <span className="relative flex">
                    <UserRound
                        className={`h-4 w-4 shrink-0 ${signedIn ? "text-gm-lime" : "text-gm-ink-dim"}`}
                        aria-hidden="true"
                    />
                    {badge && BadgeIcon && (
                        <span
                            className={`absolute -end-2 -bottom-2 flex h-3.5 w-3.5 items-center justify-center rounded-full border ${badge.className}`}
                            aria-hidden="true">
                            <BadgeIcon
                                className={`h-2.5 w-2.5 ${account.status === "syncing" ? "animate-spin motion-reduce:animate-none" : ""}`}
                                strokeWidth={3.5}
                            />
                        </span>
                    )}
                </span>
                {signedIn && justSaved ? (
                    <span className="text-gm-lime hidden sm:block">{t("account.nav.saved")}</span>
                ) : signedIn ? (
                    <span className="hidden max-w-[12ch] truncate lg:block">{account.username}</span>
                ) : (
                    <span className="hidden xl:block">{t("account.nav.signIn")}</span>
                )}
            </button>
            <span className="sr-only" role="status">
                {justSaved ? t("account.nav.status.synced") : ""}
            </span>
        </>
    );
}
