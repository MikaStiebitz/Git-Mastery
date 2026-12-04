"use client";

import {
    CODE_LENGTH,
    formatCode,
    isValidCode,
    normalizeCode,
    type ApiFailure,
    type ClassPreview,
} from "@mastery/account";
import { ArrowRight, ExternalLink, GitBranch, Loader2, Lock, School } from "lucide-react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { CLASSROOM_PATH, classPath, classroomApi, gitJoinUrl, joinPath, rememberJoined } from "~/lib/classroom";
import { useHydrated } from "~/lib/progress";

import { PageLayout } from "../layout/PageLayout";
import { JoinCodeForm } from "./JoinCodeForm";
import {
    ClassroomHeading,
    ClassroomUnavailable,
    ErrorLine,
    LoadFailure,
    LoadingRows,
    SignInActions,
    useApiLoad,
    useClassroomAccount,
} from "./shared";

/**
 * /classroom/join/?code=…: what a code leads to, and joining it. The code is read in the browser,
 * because the page is one static file for every code. Without a usable code it asks for one.
 */
export function JoinPage() {
    return (
        <PageLayout>
            <section className="container mx-auto px-4 pt-10 pb-24 sm:pt-14">
                <div className="mx-auto max-w-2xl">
                    <Suspense fallback={<LoadingRows />}>
                        <JoinContent />
                    </Suspense>
                </div>
            </section>
        </PageLayout>
    );
}

function JoinContent() {
    const { t } = useI18n();
    const account = useClassroomAccount();
    const hydrated = useHydrated();
    const router = useRouter();
    const raw = useSearchParams().get("code") ?? "";
    const code = normalizeCode(raw);

    if (!account) {
        return (
            <>
                <ClassroomHeading title={t("classroom.join.title")} />
                <ClassroomUnavailable />
            </>
        );
    }
    if (!hydrated) return <LoadingRows rows={2} />;

    if (!isValidCode(code)) {
        return (
            <>
                <ClassroomHeading
                    title={t("classroom.join.title")}
                    lead={raw.trim() ? t("classroom.join.badLink") : t("classroom.join.manualLead")}
                />
                <div className="gm-panel p-5 sm:p-6">
                    <JoinCodeForm
                        key={code}
                        initialCode={code.slice(0, CODE_LENGTH)}
                        onCode={next => router.push(joinPath(next))}
                    />
                </div>
            </>
        );
    }
    return <JoinInvite key={code} code={code} />;
}

function JoinInvite({ code }: { code: string }) {
    const { t } = useI18n();
    const request = useCallback(() => classroomApi.preview(code), [code]);
    const { load, retry } = useApiLoad<ClassPreview>(request);
    const [wrongApp, setWrongApp] = useState<string | null>(null);

    const failure = load.state === "error" ? load.failure : null;
    const app = wrongApp ?? (failure?.code === "wrong_app" ? (failure.app ?? "") : null);

    return (
        <>
            <ClassroomHeading title={t("classroom.join.title")} />
            {app !== null ? (
                <WrongApp app={app} code={code} />
            ) : load.state === "loading" ? (
                <LoadingRows rows={2} />
            ) : failure?.code === "class_not_found" ? (
                <Outcome
                    title={t("classroom.join.notFoundTitle")}
                    text={t("classroom.join.notFoundText")}
                    action={
                        <Link href="/classroom/join/" className="btn-arcade btn-arcade-sm btn-arcade-night">
                            {t("classroom.join.otherCode")}
                        </Link>
                    }
                />
            ) : failure ? (
                <LoadFailure failure={failure} onRetry={retry} />
            ) : load.state === "ready" ? (
                <PreviewCard code={code} preview={load.value} onWrongApp={setWrongApp} />
            ) : null}
        </>
    );
}

function PreviewCard({
    code,
    preview,
    onWrongApp,
}: {
    code: string;
    preview: ClassPreview;
    onWrongApp: (app: string) => void;
}) {
    const { t } = useI18n();
    const router = useRouter();
    const account = useClassroomAccount()!;
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState<ApiFailure | null>(null);

    const join = async () => {
        setBusy(true);
        setFailure(null);
        const result = await account.authed(token => classroomApi.join(token, code));
        if (result.ok) {
            if (account.username) rememberJoined(account.username, result.class);
            router.push(classPath(result.class.id));
            return;
        }
        setBusy(false);
        if (result.code === "wrong_app") onWrongApp(result.app ?? "");
        // Joining a class one is already in succeeds even while it is closed, so a refusal here
        // means this account is not in it.
        else if (result.code === "class_closed" && !preview.joinOpen)
            setFailure({ ...result, code: "closed_not_member" });
        else setFailure(result);
    };

    return (
        <article aria-labelledby="preview-name" className="sheet overflow-hidden shadow-[0_6px_0_var(--color-gm-line)]">
            <div className="sheet-head">
                <span className="sheet-tab">
                    <School className="h-3.5 w-3.5" aria-hidden="true" />
                    {formatCode(code)}
                </span>
                <span className="sheet-meta ms-auto">{t("classroom.join.levels", { count: preview.levelCount })}</span>
            </div>
            <div className="space-y-5 p-5 sm:p-6">
                <div>
                    <h2
                        id="preview-name"
                        className="font-display text-gm-ink text-2xl leading-tight [overflow-wrap:anywhere] sm:text-3xl">
                        {preview.name}
                    </h2>
                    <p className="text-gm-ink-soft mt-1">{t("classroom.join.teacher", { teacher: preview.teacher })}</p>
                </div>

                {/* A closed class still opens for its members: joining one is already in succeeds
                    whether or not it is open, so a member who reopens the invite link is not stuck. */}
                {!preview.joinOpen && (
                    <p className="text-gm-gold flex items-start gap-2 leading-relaxed">
                        <Lock className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                        {account.signedIn && account.role === "teacher"
                            ? t("classroom.join.closed")
                            : t("classroom.join.closedMember")}
                    </p>
                )}
                {!account.signedIn ? (
                    <SignInActions
                        text={preview.joinOpen ? t("classroom.join.signedOut") : t("classroom.join.signedOutClosed")}
                    />
                ) : account.role === "teacher" ? (
                    <Outcome
                        title={t("classroom.join.teacherTitle")}
                        text={t("classroom.join.teacherText")}
                        action={
                            <Link href={CLASSROOM_PATH} className="btn-arcade btn-arcade-sm btn-arcade-night">
                                {t("classroom.join.toClassroom")}
                            </Link>
                        }
                    />
                ) : (
                    <div className="space-y-3">
                        <p className="text-gm-ink-soft text-sm">
                            {t(preview.joinOpen ? "classroom.join.as" : "classroom.join.signedInAs", {
                                username: account.username ?? "",
                            })}
                        </p>
                        <button
                            type="button"
                            onClick={() => void join()}
                            disabled={busy}
                            className="btn-arcade btn-arcade-lime">
                            {busy ? (
                                <Loader2
                                    className="h-4 w-4 animate-spin motion-reduce:animate-none"
                                    aria-hidden="true"
                                />
                            ) : (
                                <ArrowRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                            )}
                            {busy
                                ? t("classroom.join.busy")
                                : preview.joinOpen
                                  ? t("classroom.join.action")
                                  : t("classroom.join.openClass")}
                        </button>
                        {failure && <ErrorLine failure={failure} />}
                    </div>
                )}
            </div>
        </article>
    );
}

function WrongApp({ app, code }: { app: string; code: string }) {
    const { t } = useI18n();
    const git = app === "git";
    return (
        <Outcome
            title={git ? t("classroom.join.wrongAppTitle") : t("classroom.join.wrongAppOther")}
            text={git ? t("classroom.join.wrongAppText") : ""}
            icon={<GitBranch className="text-gm-grape-hi h-5 w-5" aria-hidden="true" />}
            action={
                git ? (
                    <a href={gitJoinUrl(code)} className="btn-arcade btn-arcade-sm btn-arcade-grape">
                        {t("classroom.join.openGit")}
                        <ExternalLink className="h-4 w-4" aria-hidden="true" />
                    </a>
                ) : null
            }
        />
    );
}

function Outcome({
    title,
    text,
    action,
    icon,
}: {
    title: string;
    text: string;
    action?: React.ReactNode;
    icon?: React.ReactNode;
}) {
    return (
        <div className="gm-inset space-y-3 p-5">
            <h2 className="text-gm-ink flex items-center gap-2 text-lg font-semibold">
                {icon}
                {title}
            </h2>
            {text && <p className="text-gm-ink-soft leading-relaxed">{text}</p>}
            {action && <div className="pt-1">{action}</div>}
        </div>
    );
}
