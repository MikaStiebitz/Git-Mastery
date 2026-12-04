"use client";

import { Blocks, SquareTerminal } from "lucide-react";

import { useI18n } from "~/contexts/LanguageContext";
import type { WriteMode } from "~/lib/builderMode";

/**
 * Console | Builder: how the learner writes SQL. Two cells of one ruled strip, the sheet grammar's
 * segmented switch; the current one is pressed in cobalt and announced.
 */
export function ModeSwitch({
    mode,
    onChange,
    className = "",
}: {
    mode: WriteMode;
    onChange: (mode: WriteMode) => void;
    className?: string;
}) {
    const { t } = useI18n();
    const options = [
        { value: "console", icon: SquareTerminal, label: t("builder.mode.console") },
        { value: "builder", icon: Blocks, label: t("builder.mode.builder") },
    ] as const;
    return (
        <div className={`flex flex-wrap items-center justify-between gap-2 ${className}`}>
            <p id="sql-mode-label" className="text-gm-ink-dim text-sm">
                {t("builder.mode.label")}
            </p>
            <div
                role="group"
                aria-labelledby="sql-mode-label"
                className="border-gm-line bg-gm-gutter flex items-stretch overflow-hidden rounded-[8px] border-2">
                {options.map(({ value, icon: Icon, label }) => {
                    const active = mode === value;
                    return (
                        <button
                            key={value}
                            type="button"
                            aria-pressed={active}
                            onClick={() => onChange(value)}
                            className={`focus-visible:outline-gm-cyan border-gm-line flex min-h-11 cursor-pointer items-center gap-1.5 px-3.5 text-sm font-semibold transition-colors duration-150 ease-[var(--ease-out-expo)] not-first:border-s focus-visible:outline-3 focus-visible:-outline-offset-3 motion-reduce:transition-none ${
                                active
                                    ? "bg-gm-grape text-gm-ink"
                                    : "text-gm-ink-soft hover:bg-gm-deep hover:text-gm-ink active:bg-gm-deep"
                            }`}>
                            <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                            <span>{label}</span>
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
