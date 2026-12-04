"use client";

import { useId } from "react";

import { useI18n } from "~/contexts/LanguageContext";
import { setNotation, useLearnState, type Notation } from "~/lib/learn/progress";

/** The current notation for relationship ends, remembered on this device. */
export function useNotation(): Notation {
    return useLearnState().notation;
}

/** Crow's foot or "1 / n": a two-way switch that every diagram on the Basics pages follows. */
export function NotationToggle({ className = "" }: { className?: string }) {
    const { t } = useI18n();
    const notation = useNotation();
    const name = useId();
    const options: { value: Notation; label: string }[] = [
        { value: "crow", label: t("learn.notation.crow") },
        { value: "label", label: t("learn.notation.short") },
    ];
    return (
        <fieldset className={`flex flex-wrap items-center gap-x-3 gap-y-2 ${className}`}>
            <legend className="text-gm-ink-dim float-start me-1 text-xs font-semibold">
                {t("learn.notation.label")}
            </legend>
            <div className="gm-inset flex items-center gap-0.5 rounded-full p-0.5">
                {options.map(option => (
                    <label
                        key={option.value}
                        className={`has-[:focus-visible]:outline-gm-cyan flex h-8 cursor-pointer items-center rounded-full px-3 text-xs font-bold transition-colors duration-150 has-[:focus-visible]:outline-3 has-[:focus-visible]:outline-offset-2 ${
                            notation === option.value ? "bg-gm-grape text-gm-ink" : "text-gm-ink-dim hover:text-gm-ink"
                        }`}>
                        <input
                            type="radio"
                            name={name}
                            value={option.value}
                            checked={notation === option.value}
                            onChange={() => setNotation(option.value)}
                            className="sr-only"
                        />
                        {option.label}
                    </label>
                ))}
            </div>
        </fieldset>
    );
}
