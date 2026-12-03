"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Check, Loader2, Star, UserMinus } from "lucide-react";

import { Button } from "~/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { useClassError } from "~/components/classroom/useClassError";
import { useReturnFocus } from "~/components/classroom/useReturnFocus";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { catalogLevel, memberDoneCount } from "~/lib/classroom";
import { removeMember, type LevelRef, type MemberProgress } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { formatDate, relativeTime } from "./format";
import { fillTemplate } from "~/lib/fillTemplate";

/** Completion implies one star; the ledger can only add to that, up to three. */
function starsFor(completed: { stars: number } | undefined): number {
    return completed ? Math.min(3, Math.max(1, completed.stars)) : 0;
}

/**
 * One student up close: every class level with when it was cleared and how well, where they are
 * playing right now, and, behind a second click, removing them from the class.
 */
export function StudentDialog({
    member,
    levels,
    classId,
    className,
    now,
    onClose,
    onRemoved,
    returnFocusFallback,
}: {
    member: MemberProgress | null;
    /** Known refs only, in class order. */
    levels: readonly LevelRef[];
    classId: number;
    className: string;
    now: number;
    onClose: () => void;
    onRemoved: (username: string) => void;
    /** Where focus goes on close when the cell that opened the dialog is gone with its student. */
    returnFocusFallback?: () => HTMLElement | null | undefined;
}) {
    const returnFocus = useReturnFocus(member !== null, returnFocusFallback);
    return (
        <Dialog open={member !== null} onOpenChange={open => !open && onClose()}>
            <DialogContent className="sm:max-w-xl" onCloseAutoFocus={returnFocus}>
                {member && (
                    <StudentDetail
                        // A fresh confirm step for every student the dialog shows.
                        key={member.username}
                        member={member}
                        levels={levels}
                        classId={classId}
                        className={className}
                        now={now}
                        onClose={onClose}
                        onRemoved={onRemoved}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
}

function StudentDetail({
    member,
    levels,
    classId,
    className,
    now,
    onClose,
    onRemoved,
}: {
    member: MemberProgress;
    levels: readonly LevelRef[];
    classId: number;
    className: string;
    now: number;
    onClose: () => void;
    onRemoved: (username: string) => void;
}) {
    const { t, language } = useLanguage();
    const auth = useAuth();
    const describe = useClassError();
    const [confirming, setConfirming] = useState(false);
    const [busy, setBusy] = useState(false);
    const removeButton = useRef<HTMLButtonElement>(null);
    const [error, setError] = useState<string | null>(null);

    const done = memberDoneCount(member, levels);
    const stars = levels.reduce((sum, ref) => sum + starsFor(member.completed[ref]), 0);
    const current = member.current ? catalogLevel(member.current) : null;

    const remove = async () => {
        setBusy(true);
        setError(null);
        const result = await auth.authed(token => removeMember(token, classId, member.username));
        // Already gone is the outcome the teacher asked for, so it counts as done.
        if (result.ok || result.code === "member_not_found") {
            setBusy(false);
            onRemoved(member.username);
            return;
        }
        // The button was disabled while busy, so focus fell out of it. Commit first, then put focus
        // back on it, next to the error.
        flushSync(() => {
            setBusy(false);
            setError(describe(result));
        });
        removeButton.current?.focus();
    };

    return (
        <>
            <DialogHeader>
                <DialogTitle className="[overflow-wrap:anywhere]">{member.username}</DialogTitle>
                <DialogDescription>
                    {fillTemplate(t("classroom.teacher.student.joined"), {
                        date: formatDate(member.joinedAt, language),
                    })}
                    {" · "}
                    {member.lastActiveAt
                        ? fillTemplate(t("classroom.teacher.matrix.active"), {
                              time: relativeTime(member.lastActiveAt, now, language),
                          })
                        : t("classroom.teacher.matrix.neverActive")}
                </DialogDescription>
            </DialogHeader>

            <div className="mt-5 grid grid-cols-[minmax(0,1fr)_auto] items-end gap-x-4 gap-y-2">
                <p className="text-gm-ink text-sm font-semibold">
                    {fillTemplate(t("classroom.teacher.student.done"), { done, total: levels.length }, language)}
                </p>
                <p className="text-gm-gold flex items-center gap-1 text-sm font-semibold tabular-nums">
                    <Star className="fill-gm-gold h-4 w-4" aria-hidden="true" />
                    {fillTemplate(t("classroom.teacher.student.stars"), { stars, max: levels.length * 3 }, language)}
                </p>
                <div
                    className="bg-gm-void col-span-2 h-2 overflow-hidden rounded-full"
                    role="progressbar"
                    aria-valuemin={0}
                    aria-valuemax={levels.length}
                    aria-valuenow={done}
                    aria-label={t("classroom.teacher.student.progressLabel")}>
                    <div
                        className="bg-gm-lime h-full rounded-full"
                        style={{ width: `${levels.length === 0 ? 0 : (done / levels.length) * 100}%` }}
                    />
                </div>
            </div>

            {member.current && (
                <p className="text-gm-ink-soft mt-4 flex flex-wrap items-center gap-2 text-sm">
                    <span className="bg-gm-lime text-gm-void rounded-md px-1.5 py-0.5 [font-family:var(--font-code)] text-[11px] leading-none font-bold">
                        HEAD
                    </span>
                    <span>
                        {fillTemplate(t("classroom.teacher.student.current"), {
                            level: current ? `${current.icon} ${t(current.nameKey)}` : member.current,
                        })}
                    </span>
                    <span dir="ltr" className="text-gm-ink-dim [font-family:var(--font-code)] text-xs">
                        {member.current}
                    </span>
                </p>
            )}

            <ol className="mt-5 space-y-1.5" aria-label={t("classroom.teacher.student.listLabel")}>
                {levels.map((ref, index) => {
                    const level = catalogLevel(ref);
                    const completed = member.completed[ref];
                    const levelStars = starsFor(completed);
                    return (
                        <li
                            key={ref}
                            className={cn(
                                "gm-inset grid grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 px-3 py-2.5",
                                member.current === ref && "border-gm-lime",
                            )}>
                            <span
                                className={cn(
                                    "flex h-8 w-8 items-center justify-center rounded-full border-2 [font-family:var(--font-code)] text-xs tabular-nums",
                                    completed
                                        ? "border-gm-lime-edge bg-gm-lime text-gm-void"
                                        : "border-gm-line text-gm-ink-soft",
                                )}
                                aria-hidden="true">
                                {completed ? (
                                    <Check className="h-4 w-4" strokeWidth={3} />
                                ) : (
                                    String(index + 1).padStart(2, "0")
                                )}
                            </span>
                            <span className="min-w-0">
                                <span className="text-gm-ink block truncate text-sm font-semibold">
                                    <span aria-hidden="true">{level?.icon} </span>
                                    {level ? t(level.nameKey) : ref}
                                </span>
                                <span
                                    dir="ltr"
                                    className="text-gm-ink-dim block [font-family:var(--font-code)] text-xs">
                                    {ref}
                                </span>
                            </span>
                            <span className="text-end text-xs">
                                {completed ? (
                                    <>
                                        <span className="text-gm-ink-soft block">
                                            {formatDate(completed.at, language, { day: "numeric", month: "short" })}
                                        </span>
                                        <span className="mt-1 flex justify-end gap-px" aria-hidden="true">
                                            {[1, 2, 3].map(n => (
                                                <Star
                                                    key={n}
                                                    className={cn(
                                                        "h-3 w-3",
                                                        n <= levelStars
                                                            ? "fill-gm-gold text-gm-gold"
                                                            : "text-gm-ink-dim",
                                                    )}
                                                />
                                            ))}
                                        </span>
                                        <span className="sr-only">
                                            {fillTemplate(t("classroom.teacher.matrix.cellDone"), {
                                                date: formatDate(completed.at, language),
                                                stars: fillTemplate(t("stars.count"), { count: levelStars }, language),
                                            })}
                                        </span>
                                    </>
                                ) : (
                                    <span className="text-gm-ink-dim">{t("classroom.teacher.matrix.cellOpen")}</span>
                                )}
                            </span>
                        </li>
                    );
                })}
            </ol>

            {error && (
                <p role="alert" className="text-gm-coral mt-4 text-sm">
                    {error}
                </p>
            )}

            {confirming ? (
                <div className="border-gm-coral-edge mt-6 rounded-2xl border-2 p-4">
                    <p className="text-gm-ink text-sm font-semibold [overflow-wrap:anywhere]">
                        {fillTemplate(t("classroom.teacher.student.removeQuestion"), {
                            name: member.username,
                            class: className,
                        })}
                    </p>
                    <p className="text-gm-ink-soft mt-1 text-sm leading-relaxed">
                        {t("classroom.teacher.student.removeHint")}
                    </p>
                    <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
                        <Button
                            variant="ghost"
                            autoFocus
                            disabled={busy}
                            onClick={() => {
                                setConfirming(false);
                                // The button that opened this step comes back; put focus where it was.
                                requestAnimationFrame(() => removeButton.current?.focus());
                            }}>
                            {t("classroom.teacher.cancel")}
                        </Button>
                        <Button ref={removeButton} variant="destructive" onClick={() => void remove()} disabled={busy}>
                            {busy ? (
                                <Loader2
                                    className="h-4 w-4 animate-spin motion-reduce:animate-none"
                                    aria-hidden="true"
                                />
                            ) : (
                                <UserMinus className="h-4 w-4" aria-hidden="true" />
                            )}
                            {t("classroom.teacher.student.removeConfirm")}
                        </Button>
                    </div>
                </div>
            ) : (
                <DialogFooter className="sm:justify-between">
                    <Button ref={removeButton} variant="outline" onClick={() => setConfirming(true)}>
                        <UserMinus className="text-gm-coral h-4 w-4" aria-hidden="true" />
                        {t("classroom.teacher.student.remove")}
                    </Button>
                    <Button variant="ghost" onClick={onClose}>
                        {t("classroom.teacher.close")}
                    </Button>
                </DialogFooter>
            )}
        </>
    );
}
