"use client";

import type { ApiFailure, ApiResult } from "@mastery/account";
import { useOptionalAccount } from "@mastery/account/AuthProvider";
import { useOptionalAccountDialog } from "@mastery/account/AccountDialog";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@mastery/ui/dialog";
import { AlertTriangle, Check, Copy, Loader2, LogIn, RotateCw, School, UserPlus } from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { copyText, errorKey } from "~/lib/classroom";

/** The account, but only in a build that has one. Null means: render no classroom at all. */
export function useClassroomAccount() {
    const account = useOptionalAccount();
    return account?.enabled ? account : null;
}

export type Load<T> =
    | { state: "loading" }
    | { state: "error"; failure: ApiFailure }
    | { state: "ready"; value: T; loadedAt: number };

/**
 * Runs `request` on mount and on `reload`, keeping only the newest answer: a reload pressed twice
 * must not let the older, slower answer win. A reload keeps the current value on screen while it
 * runs, so nothing flickers; `reset` goes back to "loading" first, for a retry after an error.
 */
export function useApiLoad<T>(request: () => Promise<ApiResult<T>>) {
    const [load, setLoad] = useState<Load<T>>({ state: "loading" });
    const latest = useRef(0);

    const reload = useCallback(() => {
        const ticket = ++latest.current;
        void request().then(result => {
            if (ticket !== latest.current) return;
            setLoad(
                result.ok
                    ? { state: "ready", value: result, loadedAt: Date.now() }
                    : { state: "error", failure: result },
            );
        });
    }, [request]);

    useEffect(() => reload(), [reload]);

    const retry = useCallback(() => {
        setLoad({ state: "loading" });
        reload();
    }, [reload]);

    return { load, setLoad, reload, retry };
}

/** The page's title row, with the mono tag the sheets use. */
export function ClassroomHeading({ title, lead, tag }: { title: string; lead?: ReactNode; tag?: string }) {
    const { t } = useI18n();
    return (
        <header className="mb-8 max-w-[44rem]">
            <p className="text-gm-cyan flex items-center gap-2 [font-family:var(--font-code)] text-sm">
                <School className="h-4 w-4" aria-hidden="true" />
                {tag ?? t("classroom.tab")}
            </p>
            <h1 className="font-display text-gm-ink mt-3 text-[clamp(2rem,5vw,3.25rem)] leading-[1.02] [text-wrap:balance] [overflow-wrap:anywhere] sm:[overflow-wrap:normal]">
                {title}
            </h1>
            {lead && <p className="text-gm-ink-soft mt-4 text-base leading-relaxed text-pretty sm:text-lg">{lead}</p>}
        </header>
    );
}

/** Placeholder rows while a list loads. Announced once, politely. */
export function LoadingRows({ rows = 3 }: { rows?: number }) {
    const { t } = useI18n();
    return (
        <div role="status" className="sheet overflow-hidden">
            <span className="sr-only">{t("classroom.loading")}</span>
            <div className="sheet-head" aria-hidden="true" />
            {Array.from({ length: rows }, (_, i) => (
                <div key={i} className="border-gm-rule flex items-center gap-4 border-b px-4 py-4 last:border-b-0">
                    <span className="bg-gm-deep h-4 w-1/3 animate-pulse rounded motion-reduce:animate-none" />
                    <span className="bg-gm-deep ms-auto h-4 w-16 animate-pulse rounded motion-reduce:animate-none" />
                </div>
            ))}
        </div>
    );
}

/** A failed call, said in a sentence, read out when it appears. */
export function ErrorLine({ failure, className = "" }: { failure: Pick<ApiFailure, "code">; className?: string }) {
    const { t } = useI18n();
    return (
        <p role="alert" className={`text-gm-coral flex items-start gap-2 text-sm leading-relaxed ${className}`}>
            <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{t(errorKey(failure))}</span>
        </p>
    );
}

/** A load that failed: the reason and a way to try again. */
export function LoadFailure({ failure, onRetry }: { failure: ApiFailure; onRetry: () => void }) {
    const { t } = useI18n();
    return (
        <div className="gm-inset flex flex-col items-start gap-4 p-5">
            <ErrorLine failure={failure} />
            {failure.code !== "server_outdated" && failure.code !== "unknown_app" && (
                <button type="button" onClick={onRetry} className="btn-arcade btn-arcade-sm btn-arcade-night">
                    <RotateCw className="h-4 w-4" aria-hidden="true" />
                    {t("classroom.retry")}
                </button>
            )}
        </div>
    );
}

/** Signed out: why to sign in, and the two ways to. */
export function SignInActions({ text }: { text: string }) {
    const { t } = useI18n();
    const dialog = useOptionalAccountDialog();
    return (
        <div className="gm-inset space-y-4 p-5">
            <p className="text-gm-ink-soft text-sm leading-relaxed sm:text-base">{text}</p>
            <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
                <button
                    type="button"
                    onClick={() => dialog?.openAccount({ tab: "signIn" })}
                    className="btn-arcade btn-arcade-sm btn-arcade-lime">
                    <LogIn className="h-4 w-4" aria-hidden="true" />
                    {t("classroom.signIn")}
                </button>
                <button
                    type="button"
                    onClick={() => dialog?.openAccount({ tab: "register" })}
                    className="btn-arcade btn-arcade-sm btn-arcade-night">
                    <UserPlus className="h-4 w-4" aria-hidden="true" />
                    {t("classroom.register")}
                </button>
            </div>
            <p className="text-gm-ink-dim text-xs leading-relaxed">{t("classroom.oneAccount")}</p>
        </div>
    );
}

/** This build has no accounts, so no classes either. */
export function ClassroomUnavailable() {
    const { t } = useI18n();
    return (
        <div className="gm-inset space-y-4 p-5">
            <p className="text-gm-ink-soft leading-relaxed">{t("classroom.unavailable")}</p>
            <Link href="/" className="btn-arcade btn-arcade-sm btn-arcade-night">
                {t("classroom.home")}
            </Link>
        </div>
    );
}

/** A button that copies `text` and says so for a moment, on screen and to screen readers. */
export function CopyButton({ text, label, className = "" }: { text: string; label: string; className?: string }) {
    const { t } = useI18n();
    const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
    useEffect(() => {
        if (state === "idle") return;
        const timer = setTimeout(() => setState("idle"), 2_500);
        return () => clearTimeout(timer);
    }, [state]);

    // The spoken status sits beside the button, not in it: inside, it would become part of the
    // button's name ("Copy code Copied") instead of being announced.
    return (
        <>
            <button
                type="button"
                onClick={() => void copyText(text).then(ok => setState(ok ? "copied" : "failed"))}
                className={`btn-arcade btn-arcade-sm btn-arcade-night ${className}`}>
                {state === "copied" ? (
                    <Check className="text-gm-lime h-4 w-4" aria-hidden="true" />
                ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span>{label}</span>
                {state !== "idle" && (
                    <span
                        className={`text-xs ${state === "copied" ? "text-gm-lime" : "text-gm-gold"}`}
                        aria-hidden="true">
                        {state === "copied" ? t("classroom.invite.copied") : t("classroom.invite.copyFailed")}
                    </span>
                )}
            </button>
            <span role="status" className="sr-only">
                {state === "copied"
                    ? t("classroom.invite.copied")
                    : state === "failed"
                      ? t("classroom.invite.copyFailed")
                      : ""}
            </span>
        </>
    );
}

export interface ConfirmProps {
    open: boolean;
    title: string;
    text: string;
    confirmLabel: string;
    /** Destructive actions confirm in coral. */
    danger?: boolean;
    onConfirm: () => Promise<ApiFailure | null>;
    onClose: () => void;
    /**
     * Where focus goes once the dialog has closed, instead of the element that opened it. For an
     * action that removes its own button (removing a learner); null keeps the default.
     */
    returnFocus?: () => HTMLElement | null;
}

/**
 * A yes-or-no question before something that cannot simply be taken back. Cancel is the default
 * focus, the action reports its own failure inside the dialog, and success closes it.
 */
export function ConfirmDialog({
    open,
    title,
    text,
    confirmLabel,
    danger,
    onConfirm,
    onClose,
    returnFocus,
}: ConfirmProps) {
    const { t } = useI18n();
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState<ApiFailure | null>(null);
    const cancelRef = useRef<HTMLButtonElement>(null);
    // The element that had focus when the dialog opened. Radix only gives focus back to a
    // `DialogTrigger`, and these dialogs are opened from ordinary buttons, so without this focus
    // would drop to the top of the page on every close.
    const openerRef = useRef<HTMLElement | null>(null);

    useEffect(() => {
        if (open) setFailure(null);
    }, [open]);

    const confirm = async () => {
        setBusy(true);
        const result = await onConfirm();
        setBusy(false);
        if (result) setFailure(result);
        else onClose();
    };

    return (
        <Dialog open={open} onOpenChange={next => !next && !busy && onClose()}>
            <DialogContent
                className="sm:max-w-md"
                closeLabel={t("classroom.cancel")}
                onOpenAutoFocus={event => {
                    // Fired before focus moves, so the opener still has it.
                    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
                    event.preventDefault();
                    cancelRef.current?.focus();
                }}
                onCloseAutoFocus={event => {
                    event.preventDefault();
                    const opener = openerRef.current?.isConnected ? openerRef.current : null;
                    (returnFocus?.() ?? opener)?.focus();
                }}>
                <DialogHeader>
                    <DialogTitle>{title}</DialogTitle>
                    <DialogDescription>{text}</DialogDescription>
                </DialogHeader>
                {failure && <ErrorLine failure={failure} className="mt-4" />}
                <DialogFooter>
                    <button
                        ref={cancelRef}
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        className="btn-arcade btn-arcade-sm btn-arcade-night">
                        {t("classroom.cancel")}
                    </button>
                    <button
                        type="button"
                        onClick={() => void confirm()}
                        disabled={busy}
                        className={`btn-arcade btn-arcade-sm ${danger ? "btn-arcade-coral" : "btn-arcade-cyan"}`}>
                        {busy && (
                            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        )}
                        {confirmLabel}
                    </button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
