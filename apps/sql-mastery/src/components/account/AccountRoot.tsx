"use client";

import type { LevelProgressSource } from "@mastery/account";
import { AuthProvider } from "@mastery/account/AuthProvider";
import { AccountDialogProvider } from "@mastery/account/AccountDialog";
import type { ReactNode } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { ACCOUNT_API_URL } from "~/env";
import { ACCOUNT_APP, ACCOUNT_APP_NAME, accountOutbox } from "~/lib/accountSync";
import { currentCourse, nextOpenLevel, readProgress, replaceLevels, subscribeProgress } from "~/lib/progress";

/** SQL Mastery's progress as the account sync sees it: level records, and the next open level. */
export const sqlProgressSource: LevelProgressSource = {
    read: () => readProgress().levels,
    write: replaceLevels,
    subscribe: subscribeProgress,
    cursor: () => {
        const progress = readProgress();
        return nextOpenLevel(progress, currentCourse(progress))?.level.id ?? null;
    },
};

/**
 * The optional account around the whole app: the session, the background sync and the one account
 * dialog. Without NEXT_PUBLIC_ACCOUNT_API_URL it renders its children and nothing else.
 */
export function AccountRoot({ children, baseUrl = ACCOUNT_API_URL }: { children: ReactNode; baseUrl?: string }) {
    const { language } = useI18n();
    return (
        <AuthProvider
            baseUrl={baseUrl}
            app={ACCOUNT_APP}
            appName={ACCOUNT_APP_NAME}
            progress={sqlProgressSource}
            outbox={accountOutbox}
            language={language}>
            <AccountDialogProvider>{children}</AccountDialogProvider>
        </AuthProvider>
    );
}
