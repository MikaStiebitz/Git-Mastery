"use client";

import { Fragment } from "react";
import { useLanguage } from "~/contexts/LanguageContext";
import { cn } from "~/lib/utils";

/** Git's own colour roles, read off the line: the scary part, the hint, and everything else. */
export function lineTone(line: string): "error" | "hint" | "plain" {
    const trimmed = line.trimStart();
    if (
        /^(error|fatal|CONFLICT)\b|^! \[(rejected|remote rejected)\]|^\*\*\* Please tell me|^Automatic merge failed/.test(
            trimmed,
        )
    ) {
        return "error";
    }
    if (/^hint:/.test(trimmed)) return "hint";
    return "plain";
}

/**
 * What Git printed, in a terminal frame with the same title bar as the game's terminal. The LED is
 * coral instead of lime: this is the session where something went wrong. The coral sticker
 * shadow is the page's one loud element.
 */
export function GitSays({ command, output, className }: { command?: string; output: string; className?: string }) {
    const { t } = useLanguage();
    const lines = output.split("\n");

    return (
        <figure
            className={cn(
                "gm-panel m-0 overflow-hidden shadow-[6px_6px_0_0_var(--color-gm-coral)] sm:shadow-[10px_10px_0_0_var(--color-gm-coral)]",
                className,
            )}>
            <figcaption className="border-gm-line bg-gm-deep flex items-center gap-2 border-b-2 px-4 py-2.5">
                <span className="relative flex h-2.5 w-2.5 shrink-0" aria-hidden="true">
                    <span className="bg-gm-coral absolute inset-0 animate-pulse rounded-full opacity-35 motion-reduce:animate-none"></span>
                    <span className="bg-gm-coral absolute inset-[3px] rounded-full"></span>
                </span>
                <span className="text-gm-ink-soft text-xs font-semibold">{t("rescue.gitSays")}</span>
                <span dir="ltr" className="text-gm-ink-dim ms-auto truncate [font-family:var(--font-code)] text-xs">
                    ~/my-app
                </span>
            </figcaption>
            <pre
                dir="ltr"
                className="m-0 px-4 py-3.5 text-start [font-family:var(--font-code)] text-[12.5px] leading-[1.65] [overflow-wrap:anywhere] whitespace-pre-wrap sm:text-[13px]">
                {/* Real newlines between the lines, not block boxes, so the text reads right without CSS too. */}
                {command ? (
                    <>
                        <span className="text-gm-lime select-none" aria-hidden="true">
                            {"$ "}
                        </span>
                        <span className="text-gm-ink">{command}</span>
                        {"\n"}
                    </>
                ) : null}
                {lines.map((line, i) => {
                    const tone = lineTone(line);
                    return (
                        <Fragment key={i}>
                            <span
                                className={
                                    tone === "error"
                                        ? "text-gm-coral"
                                        : tone === "hint"
                                          ? "text-gm-ink-dim"
                                          : "text-gm-ink-soft"
                                }>
                                {line}
                            </span>
                            {i < lines.length - 1 ? "\n" : null}
                        </Fragment>
                    );
                })}
            </pre>
        </figure>
    );
}
