"use client";

import Link from "next/link";
import { ArrowLeft, RefreshCw, School, SearchX, UserRound } from "lucide-react";

import { useAccountDialog } from "~/components/account/AccountDialog";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { useLanguage } from "~/contexts/LanguageContext";
import type { ApiFailure } from "~/lib/accountApi";
import { useClassError } from "../useClassError";

/**
 * The quiet states every classroom page shares: loading, failed, not there, signed out. Each one
 * says what happened and offers the next step, so no page ever ends in a dead end.
 */

/** The classroom's own heading: the hub's title, and the frame of the pages that have no other. */
export function ClassroomHeading() {
    const { t } = useLanguage();
    return (
        <h1 className="font-display text-gm-ink flex items-center gap-3 text-2xl sm:text-3xl">
            <School className="text-gm-grape-hi h-7 w-7 shrink-0" aria-hidden="true" />
            <span className="[text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                {t("classroom.hub.title")}
            </span>
        </h1>
    );
}

/** This build has no account API, so there are no classes. Said calmly, like the leaderboard does. */
export function ClassroomUnavailable({ withHeading = false }: { withHeading?: boolean }) {
    const { t } = useLanguage();
    return (
        <>
            {withHeading && <ClassroomHeading />}
            <p className="text-gm-ink-soft mt-3 max-w-2xl text-sm sm:text-base">{t("classroom.disabled")}</p>
        </>
    );
}

/** A request that failed for a reason other than "not found": the reason, and another try. */
export function LoadFailure({ failure, onRetry }: { failure: Pick<ApiFailure, "code">; onRetry: () => void }) {
    const { t } = useLanguage();
    const describe = useClassError();
    return (
        <div className="space-y-3" role="alert">
            <p className="text-gm-coral">{describe(failure)}</p>
            <Button variant="outline" onClick={onRetry}>
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                {t("classroom.retry")}
            </Button>
        </div>
    );
}

/** A class that does not exist, or that this account may not see. The Worker does not say which. */
export function ClassNotFound() {
    const { t } = useLanguage();
    return (
        <section className="gm-panel max-w-xl p-5 sm:p-7" aria-labelledby="class-missing-title">
            <span
                className="border-gm-grape-edge bg-gm-grape text-gm-ink flex h-12 w-12 items-center justify-center rounded-2xl border-2"
                aria-hidden="true">
                <SearchX className="h-6 w-6" />
            </span>
            <h1
                id="class-missing-title"
                className="font-display text-gm-ink mt-5 text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                {t("classroom.missing.title")}
            </h1>
            <p className="text-gm-ink-soft mt-3 max-w-[52ch] text-sm leading-relaxed text-pretty sm:text-base">
                {t("classroom.missing.body")}
            </p>
            <Button asChild variant="outline" className="mt-6">
                <Link href="/classroom">
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    {t("classroom.missing.back")}
                </Link>
            </Button>
        </section>
    );
}

/** Signed out on a page that needs an account: why, and the one button that fixes it. */
export function SignInPrompt({ title, body }: { title: string; body: string }) {
    const { t } = useLanguage();
    const { openAccount } = useAccountDialog();
    return (
        <section className="gm-panel max-w-xl p-5 sm:p-7" aria-labelledby="class-signin-title">
            <h1
                id="class-signin-title"
                className="font-display text-gm-ink text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                {title}
            </h1>
            <p className="text-gm-ink-soft mt-3 max-w-[52ch] text-sm leading-relaxed text-pretty sm:text-base">
                {body}
            </p>
            <Button className="mt-6" onClick={() => openAccount({ tab: "signIn" })}>
                <UserRound className="h-4 w-4" aria-hidden="true" />
                {t("classroom.signIn")}
            </Button>
        </section>
    );
}

/** The shape of a list of class rows, while it loads. */
export function RowsSkeleton({ rows = 3 }: { rows?: number }) {
    const { t } = useLanguage();
    return (
        <div role="status" aria-label={t("classroom.loading")} className="space-y-4">
            <Skeleton className="h-6 w-40" />
            {Array.from({ length: rows }, (_, index) => (
                <Skeleton key={index} className="h-32 w-full rounded-[1.1rem]" />
            ))}
        </div>
    );
}

/** The shape of a class page, while it loads. */
export function ClassSkeleton() {
    const { t } = useLanguage();
    return (
        <div role="status" aria-label={t("classroom.loading")} className="space-y-4">
            <Skeleton className="h-5 w-28" />
            <Skeleton className="h-9 w-3/4 max-w-md" />
            <Skeleton className="h-4 w-60" />
            <Skeleton className="mt-8 h-40 w-full rounded-[1.4rem]" />
            <div className="space-y-3 pt-6">
                {Array.from({ length: 4 }, (_, index) => (
                    <div key={index} className="grid grid-cols-[44px_minmax(0,1fr)] items-center gap-x-3 sm:gap-x-4">
                        <Skeleton className="h-11 w-11 rounded-full" />
                        <Skeleton className="h-16 w-full" />
                    </div>
                ))}
            </div>
        </div>
    );
}
