"use client";

import { useId } from "react";

import { cn } from "~/lib/utils";

/**
 * An on/off setting: the same lime switch the leaderboard uses for "show me on the board", with
 * its label and a one-line hint beside it. The whole label is a click target, so the 24px track
 * is never the only thing a finger has to hit.
 */
export function SettingSwitch({
    checked,
    onChange,
    label,
    hint,
    disabled = false,
}: {
    checked: boolean;
    onChange: (checked: boolean) => void;
    label: string;
    hint: string;
    disabled?: boolean;
}) {
    const id = useId();
    const hintId = `${id}-hint`;

    return (
        <div className="flex items-start gap-3">
            <button
                id={id}
                type="button"
                role="switch"
                aria-checked={checked}
                aria-describedby={hintId}
                disabled={disabled}
                onClick={() => onChange(!checked)}
                className={cn(
                    "focus-visible:outline-gm-cyan relative mt-0.5 h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-55",
                    checked ? "border-gm-lime-edge bg-gm-lime" : "border-gm-line bg-gm-void",
                )}>
                <span
                    className={cn(
                        "absolute top-0.5 h-4 w-4 rounded-full transition-[inset-inline-start] duration-200 ease-[var(--ease-out-expo)] motion-reduce:transition-none",
                        checked ? "bg-gm-void start-5" : "bg-gm-ink-soft start-0.5",
                    )}
                    aria-hidden="true"
                />
            </button>
            <span className="min-w-0">
                <label
                    htmlFor={id}
                    className={cn(
                        "block text-sm font-semibold",
                        disabled ? "text-gm-ink-soft cursor-not-allowed" : "text-gm-ink cursor-pointer",
                    )}>
                    {label}
                </label>
                <span id={hintId} className="text-gm-ink-dim mt-0.5 block text-xs leading-relaxed">
                    {hint}
                </span>
            </span>
        </div>
    );
}
