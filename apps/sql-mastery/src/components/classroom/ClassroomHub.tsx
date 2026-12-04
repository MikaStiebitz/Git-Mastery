"use client";

import {
    CLASS_LIMITS,
    formatCode,
    type ApiFailure,
    type ClassList,
    type Role,
    type StudentClassSummary,
    type TeacherClassSummary,
} from "@mastery/account";
import { ChevronRight, Loader2, Plus, Presentation, GraduationCap } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useId, useState, type FormEvent } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { classPath, classroomApi, joinPath, ownClassProgress, rememberClasses } from "~/lib/classroom";
import { useHydrated, useProgress } from "~/lib/progress";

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

/** /classroom/: the signed-in account's classes, teacher or learner, and the way into either. */
export function ClassroomHub() {
    const { t } = useI18n();
    const account = useClassroomAccount();
    const hydrated = useHydrated();

    const lead = !account?.signedIn
        ? t("classroom.lead.signedOut")
        : account.role === "teacher"
          ? t("classroom.lead.teacher")
          : t("classroom.lead.student");

    return (
        <PageLayout>
            <section className="container mx-auto px-4 pt-10 pb-24 sm:pt-14">
                <div className="mx-auto max-w-4xl">
                    <ClassroomHeading title={t("classroom.title")} lead={account && hydrated ? lead : undefined} />
                    {!account ? (
                        <ClassroomUnavailable />
                    ) : !hydrated ? (
                        <LoadingRows />
                    ) : !account.signedIn ? (
                        <SignedOut />
                    ) : (
                        // Keyed by account: signing in as someone else starts from a clean load.
                        <SignedInHub key={account.username} />
                    )}
                </div>
            </section>
        </PageLayout>
    );
}

function SignedOut() {
    const { t } = useI18n();
    return (
        <div className="space-y-6">
            <SignInActions text={t("classroom.lead.signedOut")} />
            <Link
                href="/classroom/join/"
                className="text-gm-cyan focus-visible:outline-gm-cyan inline-flex min-h-11 items-center gap-1.5 rounded text-sm font-semibold underline-offset-4 hover:underline focus-visible:outline-3 focus-visible:outline-offset-2">
                {t("classroom.haveCode")}
                <ChevronRight className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
            </Link>
        </div>
    );
}

function SignedInHub() {
    const account = useClassroomAccount()!;
    const { authed, adoptRole, username, role } = account;
    const request = useCallback(() => authed(token => classroomApi.list(token)), [authed]);
    const { load, reload, retry } = useApiLoad<ClassList>(request);

    // The Worker's role wins over the one this device remembered: it may have been switched in Git
    // Mastery or on another device. A learner's classes feed the class bar.
    const ready = load.state === "ready" ? load.value : null;
    useEffect(() => {
        if (!ready) return;
        adoptRole(ready.role);
        if (ready.role === "student" && username) rememberClasses(username, ready.joined);
    }, [ready, adoptRole, username]);

    // A role switched elsewhere on this page (or in another tab) while the list is on screen.
    useEffect(() => {
        if (ready && role && role !== ready.role) reload();
    }, [ready, role, reload]);

    if (load.state === "loading") return <LoadingRows />;
    if (load.state === "error") return <LoadFailure failure={load.failure} onRetry={retry} />;

    const list = load.value;
    return (
        <div className="space-y-12">
            {list.role === "teacher" ? <TeacherHub classes={list.teaching} /> : <StudentHub classes={list.joined} />}
            <RoleSwitch role={list.role} onSwitched={reload} />
        </div>
    );
}

// ── Teacher ──────────────────────────────────────────────────────────────────

function TeacherHub({ classes }: { classes: TeacherClassSummary[] }) {
    const { t } = useI18n();
    const [creating, setCreating] = useState(false);

    return (
        <div className="space-y-6">
            {creating ? (
                <CreateClassForm onCancel={() => setCreating(false)} />
            ) : (
                <button
                    type="button"
                    onClick={() => setCreating(true)}
                    className="btn-arcade btn-arcade-sm btn-arcade-lime">
                    <Plus className="h-4 w-4" aria-hidden="true" />
                    {t("classroom.teacher.new")}
                </button>
            )}

            <section
                aria-labelledby="teacher-classes"
                className="sheet overflow-hidden shadow-[0_6px_0_var(--color-gm-line)]">
                <div className="sheet-head">
                    <span className="sheet-tab">{t("classroom.sheet.classes")}</span>
                    <h2 id="teacher-classes" className="sheet-title">
                        {t("classroom.teacher.classes")}
                    </h2>
                    <span className="sheet-meta">
                        {classes.length === 1
                            ? t("classroom.teacher.countOne")
                            : t("classroom.teacher.count", { count: classes.length })}
                    </span>
                </div>
                {classes.length === 0 ? (
                    <p className="text-gm-ink-soft p-5 leading-relaxed">{t("classroom.teacher.empty")}</p>
                ) : (
                    <>
                        <div
                            className="bg-gm-deep/50 border-gm-line text-gm-ink-dim hidden grid-cols-[minmax(0,1fr)_8rem_6rem_7rem_2.5rem] border-b-2 text-xs font-semibold sm:grid"
                            aria-hidden="true">
                            <span className="px-4 py-2">{t("classroom.teacher.colName")}</span>
                            <span className="border-gm-rule border-s px-4 py-2">{t("classroom.teacher.colCode")}</span>
                            <span className="border-gm-rule border-s px-4 py-2 text-end">
                                {t("classroom.teacher.colMembers")}
                            </span>
                            <span className="border-gm-rule border-s px-4 py-2">{t("classroom.teacher.colJoin")}</span>
                            <span />
                        </div>
                        <ul>
                            {classes.map(item => (
                                <li key={item.id} className="border-gm-rule border-b last:border-b-0">
                                    <Link
                                        href={classPath(item.id)}
                                        className="group hover:bg-gm-deep/50 focus-visible:outline-gm-cyan grid grid-cols-[minmax(0,1fr)_2.5rem] items-center transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-3 sm:grid-cols-[minmax(0,1fr)_8rem_6rem_7rem_2.5rem]">
                                        <span className="min-w-0 px-4 py-4">
                                            <span className="text-gm-ink block truncate font-semibold">
                                                {item.name}
                                            </span>
                                            {/* On a phone the other columns fold into one line under the name. */}
                                            <span className="text-gm-ink-dim mt-1 block [font-family:var(--font-code)] text-xs sm:hidden">
                                                {formatCode(item.code)} · {item.memberCount}{" "}
                                                {t("classroom.teacher.colMembers")} ·{" "}
                                                {item.joinOpen
                                                    ? t("classroom.teacher.open")
                                                    : t("classroom.teacher.closed")}
                                            </span>
                                        </span>
                                        <span className="border-gm-rule text-gm-cyan hidden self-stretch border-s px-4 py-4 [font-family:var(--font-code)] text-sm sm:block">
                                            {formatCode(item.code)}
                                        </span>
                                        <span className="border-gm-rule text-gm-ink hidden self-stretch border-s px-4 py-4 text-end tabular-nums sm:block">
                                            {item.memberCount}
                                        </span>
                                        <span
                                            className={`border-gm-rule hidden self-stretch border-s px-4 py-4 text-sm sm:block ${item.joinOpen ? "text-gm-lime" : "text-gm-ink-dim"}`}>
                                            {item.joinOpen
                                                ? t("classroom.teacher.open")
                                                : t("classroom.teacher.closed")}
                                        </span>
                                        <ChevronRight
                                            className="text-gm-ink-dim group-hover:text-gm-cyan mx-auto h-4 w-4 rtl:rotate-180"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </>
                )}
            </section>
        </div>
    );
}

function CreateClassForm({ onCancel }: { onCancel: () => void }) {
    const { t } = useI18n();
    const id = useId();
    const router = useRouter();
    const { authed } = useClassroomAccount()!;
    const [name, setName] = useState("");
    const [note, setNote] = useState("");
    const [busy, setBusy] = useState(false);
    const [nameMissing, setNameMissing] = useState(false);
    const [failure, setFailure] = useState<ApiFailure | null>(null);

    const nameLength = [...name.trim()].length;
    const noteLength = [...note.trim()].length;

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (nameLength === 0) {
            setNameMissing(true);
            return;
        }
        setBusy(true);
        setFailure(null);
        const result = await authed(token => classroomApi.create(token, { name, note }));
        if (result.ok) {
            router.push(classPath(result.class.id));
            return;
        }
        setBusy(false);
        setFailure(result);
    };

    return (
        <form
            onSubmit={event => void submit(event)}
            noValidate
            aria-labelledby={`${id}-title`}
            className="gm-panel space-y-5 p-5 sm:p-6">
            <h2 id={`${id}-title`} className="font-display text-gm-ink text-xl">
                {t("classroom.create.title")}
            </h2>
            <div className="space-y-2">
                <label htmlFor={`${id}-name`} className="text-gm-ink block text-sm font-semibold">
                    {t("classroom.create.name")}
                </label>
                <input
                    id={`${id}-name`}
                    value={name}
                    onChange={event => {
                        setName(event.target.value);
                        setNameMissing(false);
                    }}
                    autoFocus
                    autoComplete="off"
                    aria-invalid={nameMissing || nameLength > CLASS_LIMITS.nameMax ? true : undefined}
                    aria-describedby={`${id}-name-hint`}
                    className="gm-field h-11"
                />
                <p id={`${id}-name-hint`} className="text-gm-ink-dim flex flex-wrap justify-between gap-x-4 text-xs">
                    <span>{t("classroom.create.nameHint")}</span>
                    {nameLength > CLASS_LIMITS.nameMax - 10 && (
                        <span className={nameLength > CLASS_LIMITS.nameMax ? "text-gm-coral" : ""}>
                            {t("classroom.create.tooLong", { count: nameLength, max: CLASS_LIMITS.nameMax })}
                        </span>
                    )}
                </p>
                {nameMissing && (
                    <p role="alert" className="text-gm-coral text-sm">
                        {t("classroom.create.nameMissing")}
                    </p>
                )}
            </div>
            <div className="space-y-2">
                <label htmlFor={`${id}-note`} className="text-gm-ink block text-sm font-semibold">
                    {t("classroom.create.note")}
                </label>
                <textarea
                    id={`${id}-note`}
                    value={note}
                    onChange={event => setNote(event.target.value)}
                    rows={3}
                    aria-describedby={`${id}-note-hint`}
                    aria-invalid={noteLength > CLASS_LIMITS.noteMax ? true : undefined}
                    className="gm-field gm-scroll min-h-24 resize-y"
                />
                <p id={`${id}-note-hint`} className="text-gm-ink-dim flex flex-wrap justify-between gap-x-4 text-xs">
                    <span>{t("classroom.create.noteHint")}</span>
                    {noteLength > CLASS_LIMITS.noteMax - 50 && (
                        <span className={noteLength > CLASS_LIMITS.noteMax ? "text-gm-coral" : ""}>
                            {t("classroom.create.tooLong", { count: noteLength, max: CLASS_LIMITS.noteMax })}
                        </span>
                    )}
                </p>
            </div>
            {failure && <ErrorLine failure={failure} />}
            <div className="flex flex-col-reverse gap-3 sm:flex-row">
                <button type="button" onClick={onCancel} className="btn-arcade btn-arcade-sm btn-arcade-night">
                    {t("classroom.create.cancel")}
                </button>
                <button type="submit" disabled={busy} className="btn-arcade btn-arcade-sm btn-arcade-lime">
                    {busy && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                    {busy ? t("classroom.create.busy") : t("classroom.create.submit")}
                </button>
            </div>
        </form>
    );
}

// ── Learner ──────────────────────────────────────────────────────────────────

function StudentHub({ classes }: { classes: StudentClassSummary[] }) {
    const { t } = useI18n();
    const router = useRouter();
    const progress = useProgress();

    return (
        <div className="space-y-10">
            <section aria-labelledby="join-a-class" className="gm-panel p-5 sm:p-6">
                <h2 id="join-a-class" className="font-display text-gm-ink mb-4 text-xl">
                    {t("classroom.student.join")}
                </h2>
                <JoinCodeForm onCode={code => router.push(joinPath(code))} />
            </section>

            <section
                aria-labelledby="joined-classes"
                className="sheet overflow-hidden shadow-[0_6px_0_var(--color-gm-line)]">
                <div className="sheet-head">
                    <span className="sheet-tab">{t("classroom.sheet.classes")}</span>
                    <h2 id="joined-classes" className="sheet-title">
                        {t("classroom.student.classes")}
                    </h2>
                </div>
                {classes.length === 0 ? (
                    <p className="text-gm-ink-soft p-5">{t("classroom.student.empty")}</p>
                ) : (
                    <ul>
                        {classes.map(item => {
                            const own = ownClassProgress(item.levels, progress);
                            return (
                                <li key={item.id} className="border-gm-rule border-b last:border-b-0">
                                    <Link
                                        href={classPath(item.id)}
                                        className="group hover:bg-gm-deep/50 focus-visible:outline-gm-cyan flex items-center gap-4 px-4 py-4 transition-colors duration-150 focus-visible:outline-3 focus-visible:-outline-offset-3">
                                        <span className="min-w-0 flex-1">
                                            <span className="text-gm-ink block truncate font-semibold">
                                                {item.name}
                                            </span>
                                            <span className="text-gm-ink-dim block text-sm">
                                                {t("classroom.student.with", { teacher: item.teacher })}
                                            </span>
                                        </span>
                                        <span className="text-gm-ink-soft shrink-0 [font-family:var(--font-code)] text-xs tabular-nums">
                                            {t("classroom.student.progress", { done: own.done, total: own.total })}
                                        </span>
                                        <ChevronRight
                                            className="text-gm-ink-dim group-hover:text-gm-cyan h-4 w-4 shrink-0 rtl:rotate-180"
                                            aria-hidden="true"
                                        />
                                    </Link>
                                </li>
                            );
                        })}
                    </ul>
                )}
            </section>
        </div>
    );
}

// ── Account type ─────────────────────────────────────────────────────────────

/**
 * Teacher mode, as in Git Mastery: the account's type, and the switch to the other one. One role for
 * every app, so the text says that it counts in Git Mastery too. The Worker refuses a switch that
 * would strand classes, and the refusal is shown as it comes.
 */
export function RoleSwitch({ role, onSwitched }: { role: Role; onSwitched: () => void }) {
    const { t } = useI18n();
    const { setRole } = useClassroomAccount()!;
    const [busy, setBusy] = useState(false);
    const [failure, setFailure] = useState<ApiFailure | null>(null);
    const [switched, setSwitched] = useState<Role | null>(null);
    const other: Role = role === "teacher" ? "student" : "teacher";
    const Icon = role === "teacher" ? Presentation : GraduationCap;

    const roleName = (value: Role) => t(value === "teacher" ? "classroom.role.teacher" : "classroom.role.student");

    const toggle = async () => {
        setBusy(true);
        setFailure(null);
        const result = await setRole(other);
        setBusy(false);
        if (result.ok) {
            setSwitched(result.role);
            onSwitched();
        } else {
            setFailure(result);
        }
    };

    return (
        <section aria-labelledby="account-type" className="border-gm-line border-t-2 pt-8">
            <h2
                id="account-type"
                className="text-gm-ink-dim [font-family:var(--font-code)] text-xs tracking-wide uppercase">
                {t("classroom.role.title")}
            </h2>
            <p className="text-gm-ink mt-3 flex items-center gap-2 font-semibold">
                <Icon className="text-gm-cyan h-4 w-4" aria-hidden="true" />
                {roleName(role)}
            </p>
            <p className="text-gm-ink-soft mt-2 max-w-[60ch] text-sm leading-relaxed">
                {role === "teacher" ? t("classroom.role.teacherText") : t("classroom.role.studentText")}
            </p>
            <button
                type="button"
                onClick={() => void toggle()}
                disabled={busy}
                className="btn-arcade btn-arcade-sm btn-arcade-night mt-4">
                {busy && <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />}
                {busy
                    ? t("classroom.role.switching")
                    : role === "teacher"
                      ? t("classroom.role.toStudent")
                      : t("classroom.role.toTeacher")}
            </button>
            <p role="status" className="text-gm-lime mt-3 text-sm empty:hidden">
                {switched ? t("classroom.role.switched", { role: roleName(switched) }) : ""}
            </p>
            {failure && <ErrorLine failure={failure} className="mt-3 max-w-[60ch]" />}
        </section>
    );
}
