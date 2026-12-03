"use client";

import { useEffect, useId, useRef, useState } from "react";
import { Check, Copy, TriangleAlert } from "lucide-react";
import { useLanguage } from "~/contexts/LanguageContext";
import { parseCommand, plainCommand, type CommandPart } from "~/lib/rescue/commands";
import { rescueKeys } from "~/lib/rescue/keys";
import type { RescueDanger, RescueStep } from "~/lib/rescue/types";
import { cn } from "~/lib/utils";
import { RichText } from "./RichText";

async function copyText(text: string): Promise<boolean> {
    try {
        if (navigator.clipboard && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
            return true;
        }
    } catch {
        // Fall through to the selection-based copy below.
    }
    // Selecting the hidden copy moves focus; put it back so a keyboard user keeps their place.
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const area = document.createElement("textarea");
    try {
        area.value = text;
        area.setAttribute("readonly", "");
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.focus({ preventScroll: true });
        area.select();
        return document.execCommand("copy");
    } catch {
        return false;
    } finally {
        area.remove();
        previous?.focus({ preventScroll: true });
    }
}

/** `describedBy` points at the command, so a list of buttons says which one each copies. */
function CopyButton({ text, describedBy }: { text: string; describedBy: string }) {
    const { t } = useLanguage();
    const [state, setState] = useState<"idle" | "copied" | "failed">("idle");
    const timer = useRef<number | undefined>(undefined);

    useEffect(() => () => window.clearTimeout(timer.current), []);

    const onCopy = async () => {
        const ok = await copyText(text);
        setState(ok ? "copied" : "failed");
        window.clearTimeout(timer.current);
        timer.current = window.setTimeout(() => setState("idle"), 1800);
    };

    const label =
        state === "copied" ? t("rescue.copied") : state === "failed" ? t("rescue.copyFailed") : t("rescue.copy");

    return (
        <>
            <button
                type="button"
                onClick={onCopy}
                aria-describedby={describedBy}
                className={cn(
                    "focus-visible:outline-gm-cyan flex h-9 shrink-0 cursor-pointer items-center gap-1.5 rounded-[0.7rem] px-2.5 text-xs font-semibold transition-colors duration-150 focus-visible:outline-3 focus-visible:outline-offset-2",
                    state === "copied"
                        ? "text-gm-lime"
                        : state === "failed"
                          ? "text-gm-coral"
                          : "text-gm-ink-dim hover:bg-gm-deep hover:text-gm-ink",
                )}>
                {state === "copied" ? (
                    <Check className="h-4 w-4" aria-hidden="true" />
                ) : (
                    <Copy className="h-4 w-4" aria-hidden="true" />
                )}
                <span className="sr-only sm:not-sr-only">{label}</span>
            </button>
            {/* Outside the button, so the button's name stays one word and the change is still read out. */}
            <span className="sr-only" aria-live="polite">
                {state === "idle" ? "" : label}
            </span>
        </>
    );
}

/**
 * An example value inside a command: a filled-in slot, so it reads as "yours to change" without
 * borrowing a Git legend colour that already means something else.
 */
const EXAMPLE_SLOT =
    "bg-gm-deep text-gm-ink decoration-gm-grape-hi rounded-[0.3rem] px-1 underline decoration-dashed decoration-[1.5px] underline-offset-[5px]";

/**
 * The command cut into words (runs of non-space text, which may mix plain and example parts).
 * Each word is drawn as one inline block, so a narrow screen wraps between words and never
 * inside `--no-edit`; only a word wider than the whole line breaks inside.
 */
function commandWords(run: string): ({ space: string } | { parts: CommandPart[] })[] {
    const words: ({ space: string } | { parts: CommandPart[] })[] = [];
    let current: CommandPart[] | null = null;
    for (const part of parseCommand(run)) {
        for (const piece of part.text.split(/(\s+)/)) {
            if (!piece) continue;
            if (/^\s+$/.test(piece)) {
                current = null;
                words.push({ space: piece });
            } else {
                if (!current) {
                    current = [];
                    words.push({ parts: current });
                }
                current.push({ text: piece, example: part.example });
            }
        }
    }
    return words;
}

function CommandLine({ run }: { run: string }) {
    const id = useId();
    return (
        <div className="gm-inset flex min-w-0 items-center gap-2 py-1.5 ps-3.5 pe-1.5">
            <code
                id={id}
                dir="ltr"
                className="min-w-0 flex-1 py-1 text-start [font-family:var(--font-code)] text-[0.8125rem] leading-relaxed [overflow-wrap:anywhere] whitespace-pre-wrap sm:text-[0.875rem]">
                <span className="text-gm-lime select-none" aria-hidden="true">
                    ${" "}
                </span>
                {commandWords(run).map((word, i) =>
                    "space" in word ? (
                        word.space
                    ) : (
                        <span key={i} className="inline-block max-w-full">
                            {word.parts.map((part, j) =>
                                part.example ? (
                                    <span key={j} className={EXAMPLE_SLOT}>
                                        {part.text}
                                    </span>
                                ) : (
                                    <span key={j} className="text-gm-ink">
                                        {part.text}
                                    </span>
                                ),
                            )}
                        </span>
                    ),
                )}
            </code>
            <CopyButton text={plainCommand(run)} describedBy={id} />
        </div>
    );
}

function Keys({ keys }: { keys: string[] }) {
    return (
        <div dir="ltr" className="flex flex-wrap items-center gap-1.5">
            {keys.map((key, i) => (
                <kbd
                    key={`${key}-${i}`}
                    className="border-gm-line bg-gm-void text-gm-ink inline-flex h-9 min-w-9 items-center justify-center rounded-[0.6rem] border-2 px-2.5 [font-family:var(--font-code)] text-sm font-semibold shadow-[0_3px_0_var(--color-gm-line)]">
                    {key}
                </kbd>
            ))}
        </div>
    );
}

function DangerChip({ danger }: { danger: RescueDanger }) {
    const { t } = useLanguage();
    return (
        <span className="gm-chip bg-gm-coral text-gm-void">
            <TriangleAlert className="h-3.5 w-3.5" aria-hidden="true" />
            {t(`rescue.danger.${danger}`)}
        </span>
    );
}

/**
 * The fix as a numbered sequence. Numbers are earned here: the order is the instruction.
 * Commands sit on the darker inset (they are what you type), notes below them in reading ink.
 */
export function RescueSteps({ slug, variant, steps }: { slug: string; variant: string; steps: RescueStep[] }) {
    const { t } = useLanguage();
    // The hint names a value from this very fix, so it points at something the reader can see.
    const example = steps
        .flatMap(step => (step.kind === "command" ? parseCommand(step.run) : []))
        .find(part => part.example)?.text;

    return (
        <div>
            <ol className="flex flex-col gap-6">
                {steps.map((step, i) => (
                    <li key={i} className="grid grid-cols-[auto_minmax(0,1fr)] gap-x-3.5 sm:gap-x-4">
                        <span
                            aria-hidden="true"
                            className="border-gm-line bg-gm-deep text-gm-ink mt-1.5 flex h-8 w-8 items-center justify-center rounded-[0.6rem] border-2 [font-family:var(--font-code)] text-sm font-bold">
                            {i + 1}
                        </span>
                        <div className="flex min-w-0 flex-col gap-2.5">
                            {step.kind === "command" ? <CommandLine run={step.run} /> : null}
                            {step.kind === "keys" ? <Keys keys={step.keys} /> : null}
                            <p
                                className={cn(
                                    "max-w-[62ch] leading-relaxed text-pretty",
                                    step.kind === "action" ? "text-gm-ink mt-1.5 font-semibold" : "text-gm-ink-soft",
                                )}>
                                <RichText text={t(rescueKeys.step(slug, variant, i))} />
                            </p>
                            {step.kind === "command" && step.danger ? (
                                <div>
                                    <DangerChip danger={step.danger} />
                                </div>
                            ) : null}
                        </div>
                    </li>
                ))}
            </ol>
            {example ? (
                <p className="text-gm-ink-dim mt-6 text-sm">
                    <span dir="ltr" className={cn(EXAMPLE_SLOT, "[font-family:var(--font-code)]")}>
                        {example}
                    </span>{" "}
                    {t("rescue.examplesHint")}
                </p>
            ) : null}
        </div>
    );
}
