"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { GitGraph, KeyRound, Layers, Loader2, RotateCcw, Save, Trash2, X } from "lucide-react";

import { Button } from "~/components/ui/button";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { Textarea } from "~/components/ui/textarea";
import { useClassError } from "~/components/classroom/useClassError";
import type { DraftUpdate } from "./ClassDashboard";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { formatCode } from "~/lib/classroom";
import { CLASS_LIMITS, deleteClass, regenerateCode, updateClass, type TeacherClassDetail } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { ConfirmDialog } from "./ConfirmDialog";
import { formatDate, endOfLocalDay } from "./format";
import { SettingSwitch } from "./SettingSwitch";
import { cleanName, sameSettings, settingsFromDetail, settingsPatch, type SettingsValues } from "./settings";
import { fillTemplate } from "~/lib/fillTemplate";

type Field = "name" | "note" | "due";

/** Which field a Worker error belongs to, so it is shown (and announced) next to that field. */
const FIELD_ERRORS: Record<string, Field> = { invalid_name: "name", invalid_note: "note", invalid_due: "due" };

/**
 * The Settings tab: the class's name, the note students see, the deadline, the two rules (play in
 * order, accept new students) and how the commit graph behaves, as one form with one Save. Below
 * it, apart and outlined in coral, the two things that cannot be undone: a new join code and
 * deleting the class.
 */
export function SettingsTab({
    detail,
    onDetailChange,
    onDetailPatch = onDetailChange,
    draft,
    onDraftChange,
}: {
    detail: TeacherClassDetail;
    onDetailChange: (detail: TeacherClassDetail) => void;
    /**
     * For a change made here without reading the class again (a removed student, a new join code).
     * The dashboard keeps its load time for these, so the progress shown is not taken for fresh.
     * Defaults to `onDetailChange`.
     */
    onDetailPatch?: (detail: TeacherClassDetail) => void;
    /** Unsaved values, held by the dashboard so they survive a tab switch. `null` = none. */
    draft: SettingsValues | null;
    /** A function gets the live draft, the way `setState` does. */
    onDraftChange: (draft: DraftUpdate<SettingsValues>) => void;
}) {
    const { t, language } = useLanguage();
    const auth = useAuth();
    const router = useRouter();
    const describe = useClassError();
    const id = useId();

    const saved = settingsFromDetail(detail);
    const values = draft ?? saved;
    const dirty = !sameSettings(values, saved);

    const [saving, setSaving] = useState(false);
    const [fieldError, setFieldError] = useState<{ field: Field; message: string } | null>(null);
    const [formError, setFormError] = useState<string | null>(null);
    const [notice, setNotice] = useState("");
    const [confirm, setConfirm] = useState<"code" | "delete" | null>(null);
    const [deleteName, setDeleteName] = useState("");
    const nameInput = useRef<HTMLInputElement>(null);

    const set = <K extends keyof SettingsValues>(key: K, value: SettingsValues[K]) => {
        const next = { ...values, [key]: value };
        onDraftChange(sameSettings(next, saved) ? null : next);
        if (fieldError?.field === key) setFieldError(null);
        setNotice("");
    };

    const save = async (event: FormEvent) => {
        event.preventDefault();
        if (!dirty || saving) return;
        if (cleanName(values.name).length === 0) {
            setFieldError({ field: "name", message: t("classroom.error.invalid_name") });
            nameInput.current?.focus();
            return;
        }
        if (values.due !== "" && endOfLocalDay(values.due) === null) {
            setFieldError({ field: "due", message: t("classroom.error.invalid_due") });
            return;
        }

        setSaving(true);
        setFieldError(null);
        setFormError(null);
        const patch = settingsPatch(values, saved);
        const result = await auth.authed(token => updateClass(token, detail.id, patch));
        setSaving(false);
        if (!result.ok) {
            const field = FIELD_ERRORS[result.code];
            if (field) setFieldError({ field, message: describe(result) });
            else setFormError(describe(result));
            return;
        }
        onDetailChange(result.class);
        // Anything typed while the save was on its way stays a draft against the saved settings.
        // Read from the live draft: this tab may have been swapped for another one meanwhile.
        const answer = settingsFromDetail(result.class);
        onDraftChange(current =>
            current === null || sameSettings(current, values) || sameSettings(current, answer) ? null : current,
        );
        setNotice(t("classroom.teacher.settings.saved"));
    };

    const discard = () => {
        onDraftChange(null);
        setFieldError(null);
        setFormError(null);
        setNotice(t("classroom.teacher.settings.discarded"));
    };

    const errorFor = (field: Field) => (fieldError?.field === field ? fieldError.message : null);
    const describedBy = (field: Field, hint?: string) =>
        [hint, errorFor(field) ? `${id}-${field}-error` : null].filter(Boolean).join(" ") || undefined;

    const dueLabel = values.due ? endOfLocalDay(values.due) : null;
    const deleteMatches = cleanName(deleteName) === cleanName(detail.name);

    return (
        <div className="space-y-8">
            <form onSubmit={save} noValidate className="gm-panel space-y-6 p-5 sm:p-6" aria-labelledby={`${id}-title`}>
                <h2 id={`${id}-title`} className="text-gm-ink text-base font-semibold">
                    {t("classroom.teacher.settings.title")}
                </h2>

                <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-3">
                        <Label htmlFor={`${id}-name`}>{t("classroom.teacher.field.name")}</Label>
                        <Counter value={values.name} max={CLASS_LIMITS.nameMax} />
                    </div>
                    <Input
                        ref={nameInput}
                        id={`${id}-name`}
                        value={values.name}
                        onChange={event => set("name", event.target.value)}
                        maxLength={CLASS_LIMITS.nameMax}
                        autoComplete="off"
                        aria-invalid={errorFor("name") !== null}
                        aria-describedby={describedBy("name")}
                        required
                    />
                    <FieldError id={`${id}-name-error`} message={errorFor("name")} />
                </div>

                <div className="space-y-2">
                    <div className="flex items-baseline justify-between gap-3">
                        <Label htmlFor={`${id}-note`}>{t("classroom.teacher.field.note")}</Label>
                        <Counter value={values.note} max={CLASS_LIMITS.noteMax} />
                    </div>
                    <Textarea
                        id={`${id}-note`}
                        value={values.note}
                        onChange={event => set("note", event.target.value)}
                        maxLength={CLASS_LIMITS.noteMax}
                        rows={4}
                        placeholder={t("classroom.teacher.field.notePlaceholder")}
                        aria-invalid={errorFor("note") !== null}
                        aria-describedby={describedBy("note", `${id}-note-hint`)}
                    />
                    <p id={`${id}-note-hint`} className="text-gm-ink-dim text-xs">
                        {t("classroom.teacher.field.noteHint")}
                    </p>
                    <FieldError id={`${id}-note-error`} message={errorFor("note")} />
                </div>

                <div className="space-y-2">
                    <Label htmlFor={`${id}-due`}>{t("classroom.teacher.field.due")}</Label>
                    <div className="flex flex-wrap items-center gap-2">
                        <Input
                            id={`${id}-due`}
                            type="date"
                            value={values.due}
                            min="2020-01-01"
                            max="2099-12-31"
                            onChange={event => set("due", event.target.value)}
                            aria-invalid={errorFor("due") !== null}
                            aria-describedby={describedBy("due", `${id}-due-hint`)}
                            className="w-auto min-w-[11rem] [color-scheme:dark]"
                        />
                        {values.due && (
                            <Button type="button" variant="ghost" size="sm" onClick={() => set("due", "")}>
                                <X className="h-4 w-4" aria-hidden="true" />
                                {t("classroom.teacher.field.dueClear")}
                            </Button>
                        )}
                    </div>
                    <p id={`${id}-due-hint`} className="text-gm-ink-dim text-xs">
                        {dueLabel
                            ? fillTemplate(t("classroom.teacher.field.dueHintSet"), {
                                  date: formatDate(dueLabel, language, { dateStyle: "full", timeStyle: "short" }),
                              })
                            : t("classroom.teacher.field.dueHint")}
                    </p>
                    <FieldError id={`${id}-due-error`} message={errorFor("due")} />
                </div>

                <div className="border-gm-line space-y-5 border-t-2 pt-6">
                    <SettingSwitch
                        checked={values.sequential}
                        onChange={value => set("sequential", value)}
                        label={t("classroom.teacher.field.sequential")}
                        hint={t("classroom.teacher.field.sequentialHint")}
                    />
                    <SettingSwitch
                        checked={values.joinOpen}
                        onChange={value => set("joinOpen", value)}
                        label={t("classroom.teacher.field.joinOpen")}
                        hint={t("classroom.teacher.field.joinOpenHint")}
                    />
                </div>

                <div
                    role="group"
                    aria-labelledby={`${id}-graph`}
                    aria-describedby={`${id}-graph-lead`}
                    className="border-gm-line space-y-5 border-t-2 pt-6">
                    <div>
                        <h3 id={`${id}-graph`} className="text-gm-ink flex items-center gap-2 text-sm font-semibold">
                            <GitGraph className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
                            {t("classroom.teacher.settings.graphTitle")}
                        </h3>
                        <p
                            id={`${id}-graph-lead`}
                            className="text-gm-ink-soft mt-1 max-w-[62ch] text-sm leading-relaxed">
                            {t("classroom.teacher.settings.graphLead")}
                        </p>
                    </div>
                    <SettingSwitch
                        checked={values.graphVisible}
                        onChange={value => set("graphVisible", value)}
                        label={t("classroom.teacher.settings.graphVisible")}
                        hint={t("classroom.teacher.settings.graphVisibleHint")}
                    />
                    {/* Clicking needs something to click on. While the graph is hidden this shows
                        off and says why; the saved choice is kept for when the graph comes back. */}
                    <SettingSwitch
                        checked={values.graphVisible && values.graphInteractive}
                        onChange={value => set("graphInteractive", value)}
                        disabled={!values.graphVisible}
                        label={t("classroom.teacher.settings.graphInteractive")}
                        hint={t(
                            values.graphVisible
                                ? "classroom.teacher.settings.graphInteractiveHint"
                                : "classroom.teacher.settings.graphInteractiveNeedsGraph",
                        )}
                    />
                </div>

                <div
                    role="group"
                    aria-labelledby={`${id}-visual`}
                    aria-describedby={`${id}-visual-lead`}
                    className="border-gm-line space-y-5 border-t-2 pt-6">
                    <div>
                        <h3 id={`${id}-visual`} className="text-gm-ink flex items-center gap-2 text-sm font-semibold">
                            <Layers className="text-gm-grape-hi h-4 w-4 shrink-0" aria-hidden="true" />
                            {t("classroom.teacher.settings.visualTitle")}
                        </h3>
                        <p
                            id={`${id}-visual-lead`}
                            className="text-gm-ink-soft mt-1 max-w-[62ch] text-sm leading-relaxed">
                            {t("classroom.teacher.settings.visualLead")}
                        </p>
                    </div>
                    {/* The cards board is built around the graph: with the graph hidden there is no
                        visual mode, so this shows off and says why, and keeps the saved choice. */}
                    <SettingSwitch
                        checked={values.graphVisible && values.visualMode}
                        onChange={value => set("visualMode", value)}
                        disabled={!values.graphVisible}
                        label={t("classroom.teacher.settings.visualMode")}
                        hint={t(
                            values.graphVisible
                                ? "classroom.teacher.settings.visualModeHint"
                                : "classroom.teacher.settings.visualModeNeedsGraph",
                        )}
                    />
                </div>

                {formError && (
                    <p role="alert" className="text-gm-coral text-sm">
                        {formError}
                    </p>
                )}

                <div className="border-gm-line flex flex-col-reverse gap-3 border-t-2 pt-6 sm:flex-row sm:items-center sm:justify-end">
                    <p role="status" className="text-gm-ink-soft text-sm sm:me-auto">
                        {notice}
                    </p>
                    {dirty && (
                        <Button type="button" variant="ghost" onClick={discard} disabled={saving}>
                            <RotateCcw className="h-4 w-4" aria-hidden="true" />
                            {t("classroom.teacher.savebar.discard")}
                        </Button>
                    )}
                    <Button type="submit" disabled={!dirty || saving}>
                        {saving ? (
                            <Loader2 className="h-4 w-4 animate-spin motion-reduce:animate-none" aria-hidden="true" />
                        ) : (
                            <Save className="h-4 w-4" aria-hidden="true" />
                        )}
                        {t("classroom.teacher.settings.save")}
                    </Button>
                </div>
            </form>

            <section
                aria-labelledby={`${id}-danger`}
                className="border-gm-coral-edge rounded-[1.4rem] border-2 p-5 sm:p-6">
                <h2 id={`${id}-danger`} className="text-gm-ink text-base font-semibold">
                    {t("classroom.teacher.danger.title")}
                </h2>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
                    <div className="min-w-0 flex-1 basis-64">
                        <p className="text-gm-ink text-sm font-semibold">{t("classroom.teacher.danger.codeTitle")}</p>
                        <p className="text-gm-ink-soft mt-1 text-sm leading-relaxed">
                            {t("classroom.teacher.danger.codeHint")}
                        </p>
                    </div>
                    <Button variant="outline" onClick={() => setConfirm("code")}>
                        <KeyRound className="text-gm-grape-hi h-4 w-4" aria-hidden="true" />
                        {t("classroom.teacher.danger.codeAction")}
                    </Button>
                </div>

                <div className="border-gm-line mt-5 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t-2 pt-5">
                    <div className="min-w-0 flex-1 basis-64">
                        <p className="text-gm-ink text-sm font-semibold">{t("classroom.teacher.danger.deleteTitle")}</p>
                        <p className="text-gm-ink-soft mt-1 text-sm leading-relaxed">
                            {t("classroom.teacher.danger.deleteHint")}
                        </p>
                    </div>
                    <Button variant="destructive" onClick={() => setConfirm("delete")}>
                        <Trash2 className="h-4 w-4" aria-hidden="true" />
                        {t("classroom.teacher.danger.deleteAction")}
                    </Button>
                </div>
            </section>

            <ConfirmDialog
                open={confirm === "code"}
                onOpenChange={open => setConfirm(open ? "code" : null)}
                title={t("classroom.teacher.danger.codeConfirmTitle")}
                description={
                    <p>
                        {fillTemplate(t("classroom.teacher.danger.codeConfirmBody"), { code: formatCode(detail.code) })}
                    </p>
                }
                confirmLabel={t("classroom.teacher.danger.codeConfirm")}
                onConfirm={async () => {
                    const result = await auth.authed(token => regenerateCode(token, detail.id));
                    if (!result.ok) return result;
                    onDetailPatch({ ...detail, code: result.code });
                    setNotice(fillTemplate(t("classroom.teacher.danger.codeDone"), { code: formatCode(result.code) }));
                }}
            />

            <ConfirmDialog
                open={confirm === "delete"}
                onOpenChange={open => {
                    setConfirm(open ? "delete" : null);
                    if (!open) setDeleteName("");
                }}
                title={fillTemplate(t("classroom.teacher.danger.deleteConfirmTitle"), { name: detail.name })}
                description={<p>{t("classroom.teacher.danger.deleteConfirmBody")}</p>}
                confirmLabel={t("classroom.teacher.danger.deleteConfirm")}
                confirmDisabled={!deleteMatches}
                onConfirm={async () => {
                    const result = await auth.authed(token => deleteClass(token, detail.id));
                    // Gone already is what the teacher wanted; either way the class page has nothing left to show.
                    if (!result.ok && result.code !== "class_not_found") return result;
                    router.push("/classroom");
                }}>
                <Label htmlFor={`${id}-delete-name`} className="leading-relaxed">
                    {fillTemplate(t("classroom.teacher.danger.deleteType"), { name: detail.name })}
                </Label>
                <Input
                    id={`${id}-delete-name`}
                    value={deleteName}
                    onChange={event => setDeleteName(event.target.value)}
                    autoComplete="off"
                    spellCheck={false}
                    className="mt-2"
                />
            </ConfirmDialog>
        </div>
    );
}

/** "12/60": how much room is left. It turns coral once the field is full, which is when typing stops working. */
function Counter({ value, max }: { value: string; max: number }) {
    const length = [...value].length;
    return (
        <span
            className={cn("text-xs tabular-nums", length >= max ? "text-gm-coral" : "text-gm-ink-dim")}
            aria-hidden="true">
            {length}/{max}
        </span>
    );
}

function FieldError({ id, message }: { id: string; message: string | null }) {
    if (!message) return null;
    return (
        <p id={id} role="alert" className="text-gm-coral text-sm">
            {message}
        </p>
    );
}
