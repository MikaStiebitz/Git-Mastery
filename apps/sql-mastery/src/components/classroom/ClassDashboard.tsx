"use client";

import { CLASS_LIMITS, formatCode, type ApiFailure, type TeacherClassDetail } from "@mastery/account";
import { ArrowLeft, KeyRound, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { CLASSROOM_PATH, classroomApi, joinUrl } from "~/lib/classroom";

import { Roster } from "./Roster";
import { ConfirmDialog, CopyButton, ErrorLine, useClassroomAccount } from "./shared";

export interface DashboardProps {
    detail: TeacherClassDetail;
    loadedAt: number;
    /** A change made here, already confirmed by the Worker. */
    onChange: (next: TeacherClassDetail) => void;
    onReload: () => void;
}

/** A class as its teacher sees it: the invite, every learner's progress, and the settings. */
export function ClassDashboard({ detail, loadedAt, onChange, onReload }: DashboardProps) {
    const { t } = useI18n();

    return (
        <div className="space-y-10">
            <div>
                <Link
                    href={CLASSROOM_PATH}
                    className="text-gm-ink-soft hover:text-gm-ink focus-visible:outline-gm-cyan inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold focus-visible:outline-3 focus-visible:outline-offset-2">
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    {t("classroom.class.back")}
                </Link>
                <h1 className="font-display text-gm-ink mt-3 text-[clamp(1.9rem,5vw,3rem)] leading-[1.05] [text-wrap:balance] [overflow-wrap:anywhere]">
                    {detail.name}
                </h1>
                {detail.note && (
                    <p className="text-gm-ink-soft mt-3 max-w-[65ch] leading-relaxed whitespace-pre-line">
                        {detail.note}
                    </p>
                )}
            </div>

            <InvitePanel detail={detail} onChange={onChange} />

            <Roster
                detail={detail}
                loadedAt={loadedAt}
                onReload={onReload}
                onRemoved={username =>
                    onChange({ ...detail, members: detail.members.filter(member => member.username !== username) })
                }
            />

            <ClassSettings detail={detail} onChange={onChange} />
        </div>
    );
}

function InvitePanel({ detail, onChange }: Pick<DashboardProps, "detail" | "onChange">) {
    const { t } = useI18n();
    const id = useId();
    const { authed } = useClassroomAccount()!;
    const [confirmOpen, setConfirmOpen] = useState(false);
    const [toggling, setToggling] = useState(false);
    const [failure, setFailure] = useState<ApiFailure | null>(null);
    const link = joinUrl(detail.code);

    const newCode = async (): Promise<ApiFailure | null> => {
        const result = await authed(token => classroomApi.newCode(token, detail.id));
        if (!result.ok) return result;
        onChange({ ...detail, code: result.code });
        return null;
    };

    const toggleJoin = async (joinOpen: boolean) => {
        setToggling(true);
        setFailure(null);
        const result = await authed(token => classroomApi.update(token, detail.id, { joinOpen }));
        setToggling(false);
        if (result.ok) onChange(result.class);
        else setFailure(result);
    };

    return (
        <section aria-labelledby={`${id}-title`} className="gm-panel overflow-hidden">
            <div className="grid gap-6 p-5 sm:p-6 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-start">
                <div className="min-w-0">
                    <h2 id={`${id}-title`} className="font-display text-gm-ink text-xl">
                        {t("classroom.invite.title")}
                    </h2>
                    <p className="text-gm-ink-soft mt-2 max-w-[55ch] text-sm leading-relaxed">
                        {t("classroom.invite.text")}
                    </p>
                    <p className="text-gm-ink-dim mt-4 [font-family:var(--font-code)] text-xs break-all">{link}</p>
                </div>
                <div className="gm-inset flex flex-col items-start gap-1 p-4 lg:min-w-[17rem]">
                    <span className="text-gm-ink-dim [font-family:var(--font-code)] text-xs">
                        {t("classroom.invite.code")}
                    </span>
                    <span
                        className={`[font-family:var(--font-code)] text-[clamp(1.75rem,7vw,2.5rem)] leading-none font-semibold tracking-[0.08em] ${detail.joinOpen ? "text-gm-cyan" : "text-gm-ink-dim line-through"}`}>
                        {formatCode(detail.code)}
                    </span>
                </div>
            </div>
            <div className="border-gm-line bg-gm-deep/40 flex flex-wrap items-center gap-3 border-t-2 px-5 py-4 sm:px-6">
                <CopyButton text={formatCode(detail.code)} label={t("classroom.invite.copyCode")} />
                <CopyButton text={link} label={t("classroom.invite.copyLink")} />
                <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="btn-arcade btn-arcade-sm btn-arcade-night">
                    <KeyRound className="h-4 w-4" aria-hidden="true" />
                    {t("classroom.invite.newCode")}
                </button>
                <label className="text-gm-ink flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold sm:ms-auto">
                    <input
                        type="checkbox"
                        role="switch"
                        checked={detail.joinOpen}
                        disabled={toggling}
                        onChange={event => void toggleJoin(event.target.checked)}
                        aria-describedby={detail.joinOpen ? undefined : `${id}-closed`}
                        className="peer sr-only"
                    />
                    <span
                        aria-hidden="true"
                        className="border-gm-line bg-gm-void peer-checked:border-gm-lime-edge peer-checked:bg-gm-lime peer-focus-visible:outline-gm-cyan after:bg-gm-ink-dim peer-checked:after:bg-gm-void relative h-7 w-12 shrink-0 rounded-full border-2 transition-colors duration-150 peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 after:absolute after:start-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:transition-transform after:duration-150 peer-checked:after:translate-x-5 motion-reduce:after:transition-none rtl:peer-checked:after:-translate-x-5"
                    />
                    {toggling && (
                        <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                    )}
                    {t("classroom.invite.joinOpen")}
                </label>
            </div>
            {!detail.joinOpen && (
                <p id={`${id}-closed`} className="text-gm-gold border-gm-line border-t-2 px-5 py-3 text-sm sm:px-6">
                    {t("classroom.invite.joinClosedHint")}
                </p>
            )}
            {failure && <ErrorLine failure={failure} className="border-gm-line border-t-2 px-5 py-3 sm:px-6" />}
            <ConfirmDialog
                open={confirmOpen}
                title={t("classroom.invite.newCodeTitle")}
                text={t("classroom.invite.newCodeText")}
                confirmLabel={t("classroom.invite.newCodeConfirm")}
                onConfirm={newCode}
                onClose={() => setConfirmOpen(false)}
            />
        </section>
    );
}

function ClassSettings({ detail, onChange }: Pick<DashboardProps, "detail" | "onChange">) {
    const { t } = useI18n();
    const id = useId();
    const router = useRouter();
    const { authed } = useClassroomAccount()!;
    const [name, setName] = useState(detail.name);
    const [note, setNote] = useState(detail.note);
    const [busy, setBusy] = useState(false);
    const [saved, setSaved] = useState(false);
    const [failure, setFailure] = useState<ApiFailure | null>(null);
    const [deleteOpen, setDeleteOpen] = useState(false);
    const changed = name !== detail.name || note !== detail.note;

    const save = async (event: FormEvent) => {
        event.preventDefault();
        setBusy(true);
        setSaved(false);
        setFailure(null);
        const result = await authed(token => classroomApi.update(token, detail.id, { name, note }));
        setBusy(false);
        if (!result.ok) {
            setFailure(result);
            return;
        }
        // The Worker cleans what it stores (spaces, invisible characters); show what it kept.
        setName(result.class.name);
        setNote(result.class.note);
        setSaved(true);
        onChange(result.class);
    };

    const remove = async (): Promise<ApiFailure | null> => {
        const result = await authed(token => classroomApi.remove(token, detail.id));
        if (!result.ok && result.code !== "class_not_found") return result;
        router.push(CLASSROOM_PATH);
        return null;
    };

    return (
        <section aria-labelledby={`${id}-title`} className="border-gm-line border-t-2 pt-8">
            <h2 id={`${id}-title`} className="font-display text-gm-ink text-xl">
                {t("classroom.settings.title")}
            </h2>
            <form onSubmit={event => void save(event)} className="mt-5 max-w-2xl space-y-5">
                <div className="space-y-2">
                    <label htmlFor={`${id}-name`} className="text-gm-ink block text-sm font-semibold">
                        {t("classroom.create.name")}
                    </label>
                    <input
                        id={`${id}-name`}
                        value={name}
                        onChange={event => {
                            setName(event.target.value);
                            setSaved(false);
                        }}
                        maxLength={CLASS_LIMITS.nameMax * 2}
                        autoComplete="off"
                        className="gm-field h-11"
                    />
                </div>
                <div className="space-y-2">
                    <label htmlFor={`${id}-note`} className="text-gm-ink block text-sm font-semibold">
                        {t("classroom.create.note")}
                    </label>
                    <textarea
                        id={`${id}-note`}
                        value={note}
                        onChange={event => {
                            setNote(event.target.value);
                            setSaved(false);
                        }}
                        rows={3}
                        aria-describedby={`${id}-note-hint`}
                        className="gm-field gm-scroll min-h-24 resize-y"
                    />
                    <p id={`${id}-note-hint`} className="text-gm-ink-dim text-xs">
                        {t("classroom.create.noteHint")}
                    </p>
                </div>
                {failure && <ErrorLine failure={failure} />}
                <div className="flex flex-wrap items-center gap-4">
                    <button
                        type="submit"
                        disabled={busy || !changed}
                        className="btn-arcade btn-arcade-sm btn-arcade-cyan">
                        {busy && (
                            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        )}
                        {busy ? t("classroom.settings.saving") : t("classroom.settings.save")}
                    </button>
                    <span role="status" className="text-gm-lime text-sm">
                        {saved ? t("classroom.settings.saved") : ""}
                    </span>
                </div>
            </form>

            <button
                type="button"
                onClick={() => setDeleteOpen(true)}
                className="btn-arcade btn-arcade-sm btn-arcade-night mt-10 [--btn-ink:var(--color-gm-coral)]">
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                {t("classroom.settings.delete")}
            </button>
            <ConfirmDialog
                open={deleteOpen}
                title={t("classroom.settings.deleteTitle", { name: detail.name })}
                text={t("classroom.settings.deleteText")}
                confirmLabel={t("classroom.settings.deleteConfirm")}
                danger
                onConfirm={remove}
                onClose={() => setDeleteOpen(false)}
            />
        </section>
    );
}
