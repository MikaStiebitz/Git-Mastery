"use client";

import { useId, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Plus } from "lucide-react";

import { Button } from "~/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "~/components/ui/dialog";
import { Input } from "~/components/ui/input";
import { Label } from "~/components/ui/label";
import { useClassError } from "~/components/classroom/useClassError";
import { useReturnFocus } from "~/components/classroom/useReturnFocus";
import { useAuth } from "~/contexts/AuthContext";
import { useLanguage } from "~/contexts/LanguageContext";
import { classHref, courseLevelRefs, levelCatalog, type CourseId } from "~/lib/classroom";
import { CLASS_LIMITS, createClass } from "~/lib/classroomApi";
import { cn } from "~/lib/utils";
import { usePlural } from "./hooks";
import { cleanName } from "./settings";

type Template = "empty" | CourseId;

/**
 * A new class: a name and where its plan starts. Everything else (the exact levels, a note, a
 * deadline) is easier to decide on the class page, so the dialog asks for nothing more and goes
 * straight to the level picker once the class exists.
 */
export function CreateClassDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
    const { t } = useLanguage();
    const plural = usePlural();
    const auth = useAuth();
    const router = useRouter();
    const describe = useClassError();
    const id = useId();

    const [name, setName] = useState("");
    const [template, setTemplate] = useState<Template>("empty");
    const [busy, setBusy] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const returnFocus = useReturnFocus(open);

    const courses = levelCatalog();
    const nameLength = [...name].length;

    const change = (next: boolean) => {
        if (busy) return;
        onOpenChange(next);
        if (!next) {
            setName("");
            setTemplate("empty");
            setError(null);
        }
    };

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        const clean = cleanName(name);
        if (clean.length === 0) {
            setError(t("classroom.error.invalid_name"));
            return;
        }

        setBusy(true);
        setError(null);
        const levels = template === "empty" ? [] : courseLevelRefs(template);
        const result = await auth.authed(token => createClass(token, { name: clean, levels }));
        if (!result.ok) {
            setBusy(false);
            setError(describe(result));
            return;
        }
        // Stay busy: the dialog should not flash back to an empty form while the class page loads.
        router.push(classHref(result.class.id, { tab: "levels" }));
    };

    const options: { value: Template; title: string; detail: string; icons: string }[] = [
        {
            value: "empty",
            title: t("classroom.teacher.create.empty"),
            detail: t("classroom.teacher.create.emptyHint"),
            icons: "",
        },
        ...courses.map(course => ({
            value: course.id as Template,
            title: t(course.nameKey),
            detail: plural("classroom.teacher.create.courseLevels", courseLevelRefs(course.id).length),
            icons: course.stages.map(stage => stage.icon).join(" "),
        })),
    ];

    return (
        <Dialog open={open} onOpenChange={change}>
            <DialogContent className="sm:max-w-lg" onCloseAutoFocus={returnFocus}>
                <DialogHeader>
                    <DialogTitle>{t("classroom.teacher.create.title")}</DialogTitle>
                    <DialogDescription>{t("classroom.teacher.create.description")}</DialogDescription>
                </DialogHeader>

                <form onSubmit={submit} className="mt-5 space-y-6" noValidate>
                    <div className="space-y-2">
                        <div className="flex items-baseline justify-between gap-3">
                            <Label htmlFor={`${id}-name`}>{t("classroom.teacher.field.name")}</Label>
                            <span className="text-gm-ink-dim text-xs tabular-nums" aria-hidden="true">
                                {nameLength}/{CLASS_LIMITS.nameMax}
                            </span>
                        </div>
                        <Input
                            id={`${id}-name`}
                            value={name}
                            onChange={event => setName(event.target.value)}
                            maxLength={CLASS_LIMITS.nameMax}
                            placeholder={t("classroom.teacher.field.namePlaceholder")}
                            autoComplete="off"
                            aria-invalid={error !== null && cleanName(name).length === 0}
                            aria-describedby={error ? `${id}-error` : undefined}
                            autoFocus
                            required
                        />
                    </div>

                    <fieldset>
                        <legend className="text-gm-ink-soft mb-2 text-sm font-semibold">
                            {t("classroom.teacher.create.startFrom")}
                        </legend>
                        <div className="space-y-2">
                            {options.map(option => (
                                <label
                                    key={option.value}
                                    className={cn(
                                        "flex cursor-pointer items-center gap-3 rounded-[0.85rem] border-2 px-3.5 py-3 transition-colors duration-150",
                                        "has-[:focus-visible]:outline-gm-cyan has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2",
                                        template === option.value
                                            ? "border-gm-grape-hi bg-gm-grape/30"
                                            : "border-gm-line bg-gm-void hover:border-gm-grape-hi",
                                    )}>
                                    <input
                                        type="radio"
                                        name={`${id}-template`}
                                        value={option.value}
                                        checked={template === option.value}
                                        onChange={() => setTemplate(option.value)}
                                        className="sr-only"
                                    />
                                    <span
                                        className={cn(
                                            "flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2",
                                            template === option.value ? "border-gm-lime" : "border-gm-line",
                                        )}
                                        aria-hidden="true">
                                        {template === option.value && (
                                            <span className="bg-gm-lime h-2 w-2 rounded-full" />
                                        )}
                                    </span>
                                    <span className="min-w-0 flex-1">
                                        <span className="text-gm-ink block text-sm font-semibold">{option.title}</span>
                                        <span className="text-gm-ink-dim block text-xs">{option.detail}</span>
                                    </span>
                                    {option.icons && (
                                        <span
                                            className="hidden shrink-0 text-sm tracking-widest sm:block"
                                            aria-hidden="true">
                                            {option.icons}
                                        </span>
                                    )}
                                </label>
                            ))}
                        </div>
                    </fieldset>

                    {error && (
                        <p id={`${id}-error`} role="alert" className="text-gm-coral text-sm">
                            {error}
                        </p>
                    )}

                    <DialogFooter className="mt-0">
                        <Button type="button" variant="ghost" onClick={() => change(false)} disabled={busy}>
                            {t("classroom.teacher.cancel")}
                        </Button>
                        <Button type="submit" disabled={busy}>
                            {busy ? (
                                <Loader2
                                    className="h-4 w-4 animate-spin motion-reduce:animate-none"
                                    aria-hidden="true"
                                />
                            ) : (
                                <Plus className="h-4 w-4" aria-hidden="true" />
                            )}
                            {t("classroom.teacher.create.submit")}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
}
