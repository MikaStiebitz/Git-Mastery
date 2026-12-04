"use client";

import { parseClassId, type ApiFailure, type ClassView, type StudentClassSummary } from "@mastery/account";
import { ArrowLeft, ArrowRight, LogOut } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { levelPath } from "~/content";
import { CLASSROOM_PATH, classroomApi, forgetClass, ownClassProgress } from "~/lib/classroom";
import { useHydrated, useProgress } from "~/lib/progress";

import { PageLayout } from "../layout/PageLayout";
import { ClassDashboard } from "./ClassDashboard";
import {
    ClassroomUnavailable,
    ConfirmDialog,
    LoadFailure,
    LoadingRows,
    SignInActions,
    useApiLoad,
    useClassroomAccount,
} from "./shared";

/** /classroom/class/?id=…: the dashboard for the class's teacher, the class page for a member. */
export function ClassPage() {
    return (
        <PageLayout>
            <section className="container mx-auto px-4 pt-8 pb-24 sm:pt-12">
                <Suspense fallback={<LoadingRows />}>
                    <ClassPageContent />
                </Suspense>
            </section>
        </PageLayout>
    );
}

function ClassPageContent() {
    const { t } = useI18n();
    const account = useClassroomAccount();
    const hydrated = useHydrated();
    const searchParams = useSearchParams();
    const id = parseClassId(searchParams.get("id"));

    if (!account)
        return (
            <Narrow>
                <ClassroomUnavailable />
            </Narrow>
        );
    if (!hydrated)
        return (
            <Narrow>
                <LoadingRows />
            </Narrow>
        );
    if (id === null)
        return (
            <Narrow>
                <NotFound />
            </Narrow>
        );
    if (!account.signedIn)
        return (
            <Narrow>
                <SignInActions text={t("classroom.class.signedOut")} />
            </Narrow>
        );
    // Keyed by account and class, so another sign-in or another class starts a clean load.
    return <ClassLoader key={`${account.username}:${id}`} id={id} />;
}

function Narrow({ children }: { children: React.ReactNode }) {
    return <div className="mx-auto max-w-3xl">{children}</div>;
}

function NotFound() {
    const { t } = useI18n();
    return (
        <div className="gm-inset space-y-4 p-5">
            <p className="text-gm-ink-soft leading-relaxed">{t("classroom.class.notFound")}</p>
            <Link href={CLASSROOM_PATH} className="btn-arcade btn-arcade-sm btn-arcade-night">
                <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                {t("classroom.class.back")}
            </Link>
        </div>
    );
}

function ClassLoader({ id }: { id: number }) {
    const { authed } = useClassroomAccount()!;
    const request = useCallback(() => authed(token => classroomApi.get(token, id)), [authed, id]);
    const { load, setLoad, reload, retry } = useApiLoad<ClassView>(request);

    // A class that is gone, or no longer this account's, stops showing in the class bar too.
    const missing = load.state === "error" && load.failure.code === "class_not_found";
    useEffect(() => {
        if (missing) forgetClass(id);
    }, [missing, id]);

    if (load.state === "loading")
        return (
            <Narrow>
                <LoadingRows rows={4} />
            </Narrow>
        );
    if (missing)
        return (
            <Narrow>
                <NotFound />
            </Narrow>
        );
    if (load.state === "error")
        return (
            <Narrow>
                <LoadFailure failure={load.failure} onRetry={retry} />
            </Narrow>
        );

    const view = load.value;
    if (view.view === "student")
        return (
            <Narrow>
                <StudentClassView summary={view.class} />
            </Narrow>
        );

    return (
        <div className="mx-auto max-w-6xl">
            <ClassDashboard
                detail={view.class}
                loadedAt={load.loadedAt}
                onReload={reload}
                // A change made on the page keeps the time the progress was read.
                onChange={next =>
                    setLoad(current => ({
                        state: "ready",
                        value: { view: "teacher", class: next },
                        loadedAt: current.state === "ready" ? current.loadedAt : Date.now(),
                    }))
                }
            />
        </div>
    );
}

/** A member's page of their class: who teaches it, the note, their own progress, and leaving. */
function StudentClassView({ summary }: { summary: StudentClassSummary }) {
    const { t, pick } = useI18n();
    const router = useRouter();
    const progress = useProgress();
    const { authed } = useClassroomAccount()!;
    const [leaveOpen, setLeaveOpen] = useState(false);
    const own = ownClassProgress(summary.levels, progress);

    const leave = async (): Promise<ApiFailure | null> => {
        const result = await authed(token => classroomApi.leave(token, summary.id));
        if (!result.ok && result.code !== "class_not_found") return result;
        forgetClass(summary.id);
        router.push(CLASSROOM_PATH);
        return null;
    };

    return (
        <div className="space-y-8">
            <div>
                <Link
                    href={CLASSROOM_PATH}
                    className="text-gm-ink-soft hover:text-gm-ink focus-visible:outline-gm-cyan inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2">
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    {t("classroom.class.back")}
                </Link>
                <p className="text-gm-cyan mt-3 [font-family:var(--font-code)] text-sm">{t("classroom.mine.title")}</p>
                <h1 className="font-display text-gm-ink mt-2 text-[clamp(1.9rem,5vw,3rem)] leading-[1.05] [text-wrap:balance] [overflow-wrap:anywhere]">
                    {summary.name}
                </h1>
                <p className="text-gm-ink-soft mt-2">{t("classroom.join.teacher", { teacher: summary.teacher })}</p>
            </div>

            {summary.note && (
                <section aria-label={t("classroom.mine.note", { teacher: summary.teacher })} className="gm-inset p-5">
                    <p className="text-gm-ink-dim [font-family:var(--font-code)] text-xs">
                        {t("classroom.mine.note", { teacher: summary.teacher })}
                    </p>
                    <p className="text-gm-ink mt-2 leading-relaxed whitespace-pre-line">{summary.note}</p>
                </section>
            )}

            <section
                aria-labelledby="mine-progress"
                className="sheet overflow-hidden shadow-[0_6px_0_var(--color-gm-line)]">
                <div className="sheet-head">
                    <span className="sheet-tab">{t("classroom.sheet.progress")}</span>
                    <h2 id="mine-progress" className="sheet-title">
                        {t("classroom.mine.progress")}
                    </h2>
                    <span className="sheet-meta">
                        {own.done}/{own.total}
                    </span>
                </div>
                <ul>
                    {own.groups.map(group => {
                        const done = group.entries.filter(entry => progress.levels[entry.level.id]).length;
                        const ratio = group.entries.length ? done / group.entries.length : 0;
                        return (
                            <li key={group.course.id} className="border-gm-rule border-b px-4 py-4 last:border-b-0">
                                <div className="flex items-baseline justify-between gap-4">
                                    <span className="text-gm-ink font-semibold">{pick(group.course.title)}</span>
                                    <span className="text-gm-ink-soft [font-family:var(--font-code)] text-xs tabular-nums">
                                        {t("classroom.student.progress", { done, total: group.entries.length })}
                                    </span>
                                </div>
                                <span
                                    className="bg-gm-void mt-3 block h-2 overflow-hidden rounded-full"
                                    aria-hidden="true">
                                    <span
                                        className="bg-gm-lime block h-full rounded-full"
                                        style={{ width: `${Math.round(ratio * 100)}%` }}
                                    />
                                </span>
                            </li>
                        );
                    })}
                </ul>
            </section>

            {own.next ? (
                <Link href={levelPath(own.next.level.id)} className="btn-arcade btn-arcade-lime">
                    {t("classroom.mine.continue", { level: pick(own.next.level.title) })}
                    <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                </Link>
            ) : (
                <p className="text-gm-lime font-semibold">{t("classroom.mine.allDone")}</p>
            )}

            <p className="text-gm-ink-dim max-w-[60ch] text-sm leading-relaxed">
                {t("classroom.mine.privacy", { teacher: summary.teacher })}
            </p>

            <div className="border-gm-line border-t-2 pt-6">
                <button
                    type="button"
                    onClick={() => setLeaveOpen(true)}
                    className="btn-arcade btn-arcade-sm btn-arcade-night [--btn-ink:var(--color-gm-coral)]">
                    <LogOut className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    {t("classroom.mine.leave")}
                </button>
            </div>
            <ConfirmDialog
                open={leaveOpen}
                title={t("classroom.mine.leaveTitle", { name: summary.name })}
                text={t("classroom.mine.leaveText")}
                confirmLabel={t("classroom.mine.leaveConfirm")}
                danger
                onConfirm={leave}
                onClose={() => setLeaveOpen(false)}
            />
        </div>
    );
}
