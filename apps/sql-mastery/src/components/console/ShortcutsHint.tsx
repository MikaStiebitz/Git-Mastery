"use client";

import { Keyboard } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";

import { useI18n } from "~/contexts/LanguageContext";

/**
 * The editor's keys, folded into a small button under the editor instead of a paragraph that took
 * three lines of the footer. A popover opening upwards: Escape or a click elsewhere closes it, and
 * Escape hands focus back to the button. The full sentence stays in the page for screen readers
 * (`console.runHint`, referenced by the editor's aria-describedby), so nothing is lost there.
 */
export function ShortcutsHint({ mod }: { mod: string }) {
    const { t } = useI18n();
    const [open, setOpen] = useState(false);
    const rootRef = useRef<HTMLDivElement>(null);
    const buttonRef = useRef<HTMLButtonElement>(null);
    const panelId = useId();

    useEffect(() => {
        if (!open) return;
        const onPointer = (event: PointerEvent) => {
            if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
        };
        const onKey = (event: KeyboardEvent) => {
            if (event.key !== "Escape") return;
            setOpen(false);
            buttonRef.current?.focus();
        };
        document.addEventListener("pointerdown", onPointer);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("pointerdown", onPointer);
            document.removeEventListener("keydown", onKey);
        };
    }, [open]);

    const rows: Array<[string, string]> = [
        [`${mod}+↵`, t("console.keysRun")],
        ["Tab", t("console.keysTab")],
        [`${mod}+↑/↓`, t("console.keysHistory")],
        ["Esc, Tab", t("console.keysEsc")],
    ];

    return (
        <div ref={rootRef} className="relative hidden shrink-0 sm:block">
            <button
                ref={buttonRef}
                type="button"
                aria-expanded={open}
                aria-controls={panelId}
                onClick={() => setOpen(value => !value)}
                className="text-gm-ink-dim hover:text-gm-ink focus-visible:outline-gm-cyan flex h-8 cursor-pointer items-center gap-1.5 rounded-full px-2 text-xs font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2">
                <Keyboard className="h-4 w-4" aria-hidden="true" />
                {t("console.keys")}
            </button>
            {open && (
                <div
                    id={panelId}
                    role="group"
                    aria-label={t("console.keys")}
                    className="border-gm-line bg-gm-night absolute start-0 bottom-full z-(--z-dropdown) mb-2 w-80 max-w-[calc(100vw-2rem)] rounded-lg border-2 p-3 shadow-lg">
                    <dl className="grid grid-cols-[auto_1fr] items-baseline gap-x-3 gap-y-2 text-xs">
                        {rows.map(([keys, label]) => (
                            <div key={keys} className="contents">
                                <dt>
                                    <kbd className="border-gm-line text-gm-ink rounded-[4px] border px-1.5 py-px [font-family:var(--font-code)] text-[11px] font-semibold whitespace-nowrap">
                                        {keys}
                                    </kbd>
                                </dt>
                                <dd className="text-gm-ink-soft">{label}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            )}
        </div>
    );
}
