"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, KeyRound, ListOrdered, Loader2, Lock, LogIn, Settings, UserPlus, UserRound } from "lucide-react";

import { useAccountDialog } from "~/components/account/AccountDialog";
import { Button } from "~/components/ui/button";
import { Skeleton } from "~/components/ui/skeleton";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import type { ApiFailure } from "~/lib/accountApi";
import { classHref, formatCode } from "~/lib/classroom";
import { joinClass, previewClass, type ClassPreview } from "~/lib/classroomApi";
import { useClassError } from "../useClassError";
import { LoadFailure } from "./ClassroomStates";
import { usePlural } from "./hooks";
import { JoinCodeForm } from "./JoinCodeForm";
import { forgetPendingJoin, readPendingJoin, rememberPendingJoin } from "./pendingJoin";
import { fillTemplate } from "~/lib/fillTemplate";

type PreviewLoad =
    | { state: "loading" }
    | { state: "ready"; preview: ClassPreview }
    | { state: "error"; failure: ApiFailure };

/** The invite page for a code that looks right: which class it opens, then the way in. */
export function JoinInvite({ code }: { code: string }) {
    const { t } = useLanguage();
    const plural = usePlural();
    const router = useRouter();
    const { authed, signedIn, role, username } = useAuth();
    const { openAccount } = useAccountDialog();
    const describe = useClassError();

    const [load, setLoad] = useState<PreviewLoad>({ state: "loading" });
    const [joining, setJoining] = useState(false);
    const [joinFailure, setJoinFailure] = useState<ApiFailure | null>(null);
    // True while "Create account & join" waits for the dialog to produce a session. It also starts
    // true after a reload in the middle of that, when the code is still kept for this tab. Someone
    // who arrives already signed in clicks "Join class" themselves, so a stale code never joins.
    const [awaiting, setAwaiting] = useState(() => !signedIn && readPendingJoin() === code);
    const autoJoinSent = useRef(false);

    // State changes only once the answer is in: the invite is keyed by code, so the first load
    // starts out "loading", and a retry says so itself before asking again.
    const fetchPreview = useCallback(() => {
        void previewClass(code).then(result => {
            setLoad(
                result.ok
                    ? {
                          state: "ready",
                          preview: {
                              name: result.name,
                              teacher: result.teacher,
                              levelCount: result.levelCount,
                              joinOpen: result.joinOpen,
                          },
                      }
                    : { state: "error", failure: result },
            );
        });
    }, [code]);

    useEffect(() => {
        fetchPreview();
    }, [fetchPreview]);

    const retryPreview = () => {
        setLoad({ state: "loading" });
        fetchPreview();
    };

    /** Joins and, on success, moves on to the class page. Hands back the failure, if any. */
    const attemptJoin = useCallback(async (): Promise<ApiFailure | null> => {
        forgetPendingJoin();
        const result = await authed(token => joinClass(token, code));
        if (!result.ok) return result;
        router.push(classHref(result.class.id));
        return null;
    }, [authed, code, router]);

    const joinNow = async () => {
        setJoining(true);
        setJoinFailure(null);
        const failure = await attemptJoin();
        // On success the button stays busy until the class page replaces this one.
        if (failure) {
            setJoining(false);
            setJoinFailure(failure);
        }
    };

    const preview = load.state === "ready" ? load.preview : null;
    const canAutoJoin = awaiting && signedIn && preview !== null && role !== "teacher";

    // Finish what "Create account & join" (or "Sign in & open") started, the moment the dialog
    // produces a session. The ref makes it one request per visit, whatever re-renders (or a
    // strict-mode replay) follow. A teacher account never gets here, and the page explains why
    // instead. A closed class still gets the request: its members are let back in, and anyone else
    // is told they are not in it.
    useEffect(() => {
        if (!canAutoJoin || autoJoinSent.current) return;
        autoJoinSent.current = true;
        void attemptJoin().then(failure => {
            if (!failure) return;
            setAwaiting(false);
            setJoinFailure(failure);
        });
    }, [canAutoJoin, attemptJoin]);

    const busy = joining || canAutoJoin;

    if (load.state === "loading") return <InviteSkeleton />;

    if (load.state === "error") {
        if (load.failure.code === "class_not_found" || load.failure.code === "invalid_code") {
            return <UnknownCode code={code} onRetry={retryPreview} />;
        }
        return <LoadFailure failure={load.failure} onRetry={retryPreview} />;
    }

    const { name, teacher, levelCount, joinOpen } = load.preview;

    const startAccount = (tab: "register" | "signIn") => {
        rememberPendingJoin(code);
        autoJoinSent.current = false;
        setAwaiting(true);
        setJoinFailure(null);
        openAccount(tab === "register" ? { tab, role: "student" } : { tab });
    };

    return (
        <article
            aria-labelledby="invite-title"
            className="gm-panel p-5 shadow-[8px_8px_0_0_var(--color-gm-grape)] sm:p-8">
            <h1
                id="invite-title"
                className="font-display text-gm-ink text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                {name}
            </h1>
            <p className="text-gm-ink-soft mt-3 max-w-[52ch] text-sm leading-relaxed text-pretty sm:text-base">
                {t("classroom.join.lead")}
            </p>

            <p className="text-gm-ink-soft mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm">
                <span className="inline-flex min-w-0 items-center gap-1.5">
                    <UserRound className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="[overflow-wrap:anywhere]">
                        {fillTemplate(t("classroom.class.teacher"), { name: teacher })}
                    </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <ListOrdered className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="tabular-nums">{plural("classroom.levelCount", levelCount)}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                    <KeyRound className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
                    <span className="sr-only">{t("classroom.join.codeLabel")}: </span>
                    <span dir="ltr" className="[font-family:var(--font-code)] tracking-[0.12em]">
                        {formatCode(code)}
                    </span>
                </span>
            </p>

            {/* Said before joining, not after: what the teacher will be able to see. */}
            <p className="gm-inset text-gm-ink-soft mt-6 flex items-start gap-3 p-4 text-sm leading-relaxed">
                <Eye className="text-gm-grape-hi mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{t("classroom.join.privacy")}</span>
            </p>

            {/* Closed to newcomers only: someone already in the class can still open it from
                here, so the way in stays, and the Worker decides who that is. */}
            {!joinOpen && role !== "teacher" && (
                <p className="text-gm-ink-soft mt-6 flex items-start gap-2 text-sm leading-relaxed" role="status">
                    <Lock className="text-gm-coral mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {t("classroom.join.closedNotice")}
                </p>
            )}

            <div className="mt-8">
                {signedIn && role === "teacher" ? (
                    <div className="border-gm-line border-t-2 pt-6">
                        <h2 className="text-gm-ink text-base font-semibold">{t("classroom.join.teacherTitle")}</h2>
                        <p className="text-gm-ink-soft mt-1 max-w-[52ch] text-sm leading-relaxed">
                            {t("classroom.join.teacherBody")}
                        </p>
                        <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                            <Button variant="outline" onClick={() => openAccount()}>
                                <Settings className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                                {t("classroom.join.accountSettings")}
                            </Button>
                            <Button variant="ghost" asChild>
                                <Link href="/classroom">{t("classroom.join.toClasses")}</Link>
                            </Button>
                        </div>
                    </div>
                ) : signedIn ? (
                    <>
                        <Button
                            size="lg"
                            variant={joinOpen ? "default" : "outline"}
                            onClick={() => void joinNow()}
                            disabled={busy}
                            className="w-full sm:w-auto">
                            {busy ? (
                                <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                            ) : (
                                <LogIn className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                            )}
                            {!joinOpen
                                ? t("classroom.join.openClass")
                                : busy
                                  ? t("classroom.join.joining")
                                  : t("classroom.join.joinClass")}
                        </Button>
                        <p className="text-gm-ink-dim mt-3 text-sm">
                            {fillTemplate(t(joinOpen ? "classroom.join.asUser" : "classroom.join.signedInAs"), {
                                name: username ?? "",
                            })}{" "}
                            <button
                                type="button"
                                onClick={() => openAccount()}
                                className="text-gm-ink-soft hover:text-gm-lime focus-visible:outline-gm-cyan cursor-pointer rounded font-semibold underline underline-offset-4 transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                                {t("classroom.join.notYou")}
                            </button>
                        </p>
                    </>
                ) : !joinOpen ? (
                    <Button size="lg" variant="outline" onClick={() => startAccount("signIn")}>
                        <LogIn className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                        {t("classroom.join.signInOpen")}
                    </Button>
                ) : (
                    <>
                        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                            <Button size="lg" onClick={() => startAccount("register")}>
                                <UserPlus className="h-5 w-5" aria-hidden="true" />
                                {t("classroom.join.register")}
                            </Button>
                            <Button size="lg" variant="outline" onClick={() => startAccount("signIn")}>
                                <LogIn className="h-5 w-5 rtl:rotate-180" aria-hidden="true" />
                                {t("classroom.join.signIn")}
                            </Button>
                        </div>
                        <p className="text-gm-ink-dim mt-4 text-sm leading-relaxed">
                            {t("classroom.join.accountNote")}
                        </p>
                    </>
                )}

                {joinFailure && (
                    <p role="alert" className="text-gm-coral mt-4 text-sm">
                        {/* On a closed class the notice above already says why; what is new is
                            that this account is not one of its members. */}
                        {joinFailure.code === "class_closed" ? t("classroom.join.notMember") : describe(joinFailure)}
                    </p>
                )}
            </div>
        </article>
    );
}

/**
 * A code that opens nothing: say so, keep what was typed, and offer the field to fix it. The
 * same code again simply asks again, since a teacher may have just created the class.
 */
function UnknownCode({ code, onRetry }: { code: string; onRetry: () => void }) {
    const { t } = useLanguage();
    const router = useRouter();
    return (
        <section aria-labelledby="invite-missing-title" className="gm-panel p-5 sm:p-8">
            <h1
                id="invite-missing-title"
                className="font-display text-gm-ink text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] sm:text-3xl sm:[overflow-wrap:normal]">
                {t("classroom.join.unknownTitle")}
            </h1>
            <p className="text-gm-ink-soft mt-3 mb-6 max-w-[52ch] text-sm leading-relaxed text-pretty sm:text-base">
                {t("classroom.error.class_not_found")}
            </p>
            <JoinCodeForm
                initialCode={code}
                submitLabel={t("classroom.join.findClass")}
                onCode={next => (next === code ? onRetry() : router.replace(`/classroom/join/?code=${next}`))}
            />
        </section>
    );
}

function InviteSkeleton() {
    const { t } = useLanguage();
    return (
        <div role="status" aria-label={t("classroom.loading")} className="gm-panel space-y-4 p-5 sm:p-8">
            <Skeleton className="h-9 w-2/3" />
            <Skeleton className="h-4 w-5/6" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-13 w-48" />
        </div>
    );
}
