"use client";

import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";
import { Loader2 } from "lucide-react";

import { Button } from "~/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { useLanguage } from "~/contexts/LanguageContext";
import type { ApiFailure } from "~/lib/accountApi";
import { useClassError } from "~/components/classroom/useClassError";
import { useReturnFocus } from "~/components/classroom/useReturnFocus";

/**
 * "Are you sure?" for the actions that cannot be taken back: clearing a plan, a new join code,
 * removing a student, deleting a class.
 *
 * The confirm action may be async. While it runs the dialog stays open and busy; a failure is
 * shown inside the dialog, next to the button that caused it, instead of closing and leaving the
 * teacher to wonder whether it worked.
 */
export function ConfirmDialog({
    open,
    onOpenChange,
    title,
    description,
    confirmLabel,
    tone = "danger",
    confirmDisabled = false,
    onConfirm,
    children,
}: {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    title: string;
    description: ReactNode;
    confirmLabel: string;
    tone?: "danger" | "neutral";
    /** E.g. until the class name has been typed. */
    confirmDisabled?: boolean;
    /** Resolve with a failure to keep the dialog open and show it; anything else closes it. */
    onConfirm: () => void | Promise<void | Pick<ApiFailure, "code">>;
    children?: ReactNode;
}) {
    const { t } = useLanguage();
    const describe = useClassError();
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const confirmRef = useRef<HTMLButtonElement>(null);
    const returnFocus = useReturnFocus(open);

    const close = (next: boolean) => {
        if (busy) return;
        if (!next) setError(null);
        onOpenChange(next);
    };

    const confirm = async () => {
        setBusy(true);
        setError(null);
        const failure = await onConfirm();
        if (failure) {
            // The confirm button was disabled while busy, so focus fell out of it. Put it back,
            // next to the error, once the button can take it again.
            flushSync(() => {
                setBusy(false);
                setError(describe(failure));
            });
            confirmRef.current?.focus();
        } else {
            setBusy(false);
            onOpenChange(false);
        }
    };

    return (
        <Dialog open={open} onOpenChange={close}>
            <DialogContent className="sm:max-w-md" onCloseAutoFocus={returnFocus}>
                <DialogHeader>
                    <DialogTitle className="[overflow-wrap:anywhere]">{title}</DialogTitle>
                    <DialogDescription asChild>
                        <div className="space-y-2">{description}</div>
                    </DialogDescription>
                </DialogHeader>

                {children && <div className="mt-5">{children}</div>}

                {error && (
                    <p role="alert" className="text-gm-coral mt-4 text-sm">
                        {error}
                    </p>
                )}

                <DialogFooter>
                    <Button variant="ghost" onClick={() => close(false)} disabled={busy}>
                        {t("classroom.teacher.cancel")}
                    </Button>
                    <Button
                        ref={confirmRef}
                        variant={tone === "danger" ? "destructive" : "default"}
                        onClick={() => void confirm()}
                        disabled={busy || confirmDisabled}>
                        {busy && (
                            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        )}
                        {confirmLabel}
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
}
