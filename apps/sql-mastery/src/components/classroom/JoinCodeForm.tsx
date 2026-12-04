"use client";

import { CODE_LENGTH, isValidCode, normalizeCode } from "@mastery/account";
import { AlertTriangle, Search } from "lucide-react";
import { useId, useState, type FormEvent } from "react";

import { useI18n } from "~/contexts/LanguageContext";

/**
 * Typing in a class code. Whatever is typed is reduced the way the Worker reduces it (so "abcd efgh"
 * is fine), and only a code that could exist is passed on; anything else says what is wrong with it.
 */
export function JoinCodeForm({ initialCode = "", onCode }: { initialCode?: string; onCode: (code: string) => void }) {
    const { t } = useI18n();
    const id = useId();
    const [value, setValue] = useState(initialCode);
    const [problem, setProblem] = useState<string | null>(null);

    const submit = (event: FormEvent) => {
        event.preventDefault();
        const code = normalizeCode(value);
        if (code.length !== CODE_LENGTH) {
            setProblem(t("classroom.code.incomplete", { count: code.length }));
        } else if (!isValidCode(code)) {
            setProblem(t("classroom.code.invalid"));
        } else {
            setProblem(null);
            onCode(code);
        }
    };

    return (
        <form onSubmit={submit} noValidate className="space-y-2">
            <label htmlFor={`${id}-code`} className="text-gm-ink block text-sm font-semibold">
                {t("classroom.code.label")}
            </label>
            <div className="flex flex-col gap-3 sm:flex-row">
                <input
                    id={`${id}-code`}
                    value={value}
                    onChange={event => {
                        setValue(event.target.value);
                        setProblem(null);
                    }}
                    autoComplete="off"
                    autoCapitalize="characters"
                    spellCheck={false}
                    placeholder="ABCD-EFGH"
                    maxLength={24}
                    aria-invalid={problem ? true : undefined}
                    aria-describedby={`${id}-hint${problem ? ` ${id}-problem` : ""}`}
                    className="gm-field h-12 [font-family:var(--font-code)] text-lg tracking-[0.12em] uppercase sm:max-w-[16rem]"
                />
                <button type="submit" className="btn-arcade btn-arcade-sm btn-arcade-cyan">
                    <Search className="h-4 w-4" aria-hidden="true" />
                    {t("classroom.code.find")}
                </button>
            </div>
            <p id={`${id}-hint`} className="text-gm-ink-dim text-xs leading-relaxed">
                {t("classroom.code.hint")}
            </p>
            {problem && (
                <p id={`${id}-problem`} role="alert" className="text-gm-coral flex items-start gap-1.5 text-sm">
                    <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                    {problem}
                </p>
            )}
        </form>
    );
}
