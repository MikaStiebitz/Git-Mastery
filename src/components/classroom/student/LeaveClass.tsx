"use client";

import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { useRouter } from "next/navigation";
import { Loader2, LogOut } from "lucide-react";

import { Button } from "~/components/ui/button";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { getActiveClass, setActiveClass } from "~/lib/classroom";
import { leaveClass } from "~/lib/classroomApi";
import { useClassError } from "../useClassError";
import { fillTemplate } from "~/lib/fillTemplate";

/**
 * Leaving a class: a quiet button at the foot of the page that asks once before acting.
 *
 * It says what leaving does and what it does not (the student's own progress stays theirs, and
 * the code still works to come back), because "leave" can sound like "lose everything".
 */
export function LeaveClass({ classId, name }: { classId: number; name: string }) {
    const { t } = useLanguage();
    const auth = useAuth();
    const router = useRouter();
    const describe = useClassError();

    const [confirming, setConfirming] = useState(false);
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const toggleRef = useRef<HTMLButtonElement>(null);
    const confirmRef = useRef<HTMLButtonElement>(null);

    useEffect(() => {
        if (confirming) confirmRef.current?.focus();
    }, [confirming]);

    const leave = async () => {
        setBusy(true);
        setError(null);
        const result = await auth.authed(token => leaveClass(token, classId));
        if (!result.ok) {
            // The button was disabled while the request ran, which dropped focus to the page. Give
            // it back next to the error, once the button is enabled again.
            flushSync(() => {
                setBusy(false);
                setError(describe(result));
            });
            confirmRef.current?.focus();
            return;
        }
        // The level page must stop presenting levels as part of a class the student left.
        if (getActiveClass()?.id === classId) setActiveClass(null);
        router.push("/classroom");
    };

    return (
        <section aria-label={t("classroom.leave.label")} className="border-gm-line mt-12 border-t-2 pt-6">
            <Button
                ref={toggleRef}
                variant="ghost"
                size="sm"
                aria-expanded={confirming}
                aria-controls="leave-class-confirm"
                onClick={() => {
                    setError(null);
                    setConfirming(open => !open);
                }}
                className="text-gm-ink-dim hover:text-gm-coral -ms-3">
                <LogOut className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                {t("classroom.leave.action")}
            </Button>

            {confirming && (
                <div id="leave-class-confirm" className="gm-inset mt-3 max-w-xl space-y-3 p-4">
                    <p className="text-gm-ink text-sm font-semibold [overflow-wrap:anywhere]">
                        {fillTemplate(t("classroom.leave.title"), { class: name })}
                    </p>
                    <p className="text-gm-ink-soft text-sm leading-relaxed">{t("classroom.leave.body")}</p>
                    <div className="flex flex-wrap gap-2">
                        <Button
                            ref={confirmRef}
                            variant="destructive"
                            size="sm"
                            disabled={busy}
                            onClick={() => void leave()}>
                            {busy && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
                            {t("classroom.leave.confirm")}
                        </Button>
                        <Button
                            variant="ghost"
                            size="sm"
                            disabled={busy}
                            onClick={() => {
                                setConfirming(false);
                                toggleRef.current?.focus();
                            }}>
                            {t("classroom.leave.stay")}
                        </Button>
                    </div>
                    {error && (
                        <p role="alert" className="text-gm-coral text-sm">
                            {error}
                        </p>
                    )}
                </div>
            )}
        </section>
    );
}
