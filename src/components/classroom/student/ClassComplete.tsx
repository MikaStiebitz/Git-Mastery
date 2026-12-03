"use client";

import { useEffect, useRef, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, Award, Star } from "lucide-react";

import { Button } from "~/components/ui/button";
import { useLanguage } from "~/contexts/LanguageContext";
import { MAX_STARS } from "~/lib/stars";
import { usePlural } from "./hooks";

const EASE_OUT_EXPO = "cubic-bezier(0.16, 1, 0.3, 1)";

function prefersReducedMotion(): boolean {
    return typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Every level of the class cleared: the reward moment, kept calm.
 *
 * One panel in the success colours with a gold award keycap and the star tally, and no
 * confetti. When the player has only just cleared the last level (`justFinished`, from `?done=1`)
 * the panel settles into place and takes focus so a screen reader announces it. The motion only
 * moves things that are already painted, so a paused tab or reduced motion simply shows the
 * finished panel.
 */
export function ClassComplete({
    name,
    total,
    stars,
    justFinished,
    backHref,
    backLabel,
    children,
}: {
    /** The class's name. */
    name: string;
    total: number;
    stars: number;
    justFinished: boolean;
    backHref: string;
    backLabel: string;
    /** Anything the class page adds below the tally, such as the sync note. */
    children?: ReactNode;
}) {
    const { t } = useLanguage();
    const plural = usePlural();
    const panelRef = useRef<HTMLElement>(null);
    const awardRef = useRef<HTMLSpanElement>(null);
    const headingRef = useRef<HTMLHeadingElement>(null);

    useEffect(() => {
        if (!justFinished) return;
        headingRef.current?.focus({ preventScroll: true });
        panelRef.current?.scrollIntoView?.({ block: "nearest" });
        if (prefersReducedMotion()) return;
        panelRef.current?.animate?.(
            [{ transform: "translateY(14px) scale(0.98)" }, { transform: "translateY(0) scale(1)" }],
            { duration: 260, easing: EASE_OUT_EXPO },
        );
        awardRef.current?.animate?.(
            [{ transform: "rotate(-14deg) scale(1.25)" }, { transform: "rotate(0deg) scale(1)" }],
            { duration: 420, delay: 90, easing: EASE_OUT_EXPO, fill: "backwards" },
        );
    }, [justFinished]);

    const maxStars = total * MAX_STARS;

    return (
        <section
            ref={panelRef}
            aria-labelledby="class-complete-title"
            className="border-gm-lime-edge bg-gm-night rounded-[1.4rem] border-2 p-5 shadow-[8px_8px_0_0_var(--color-gm-lime)] sm:p-7">
            <div className="flex items-start gap-4 sm:gap-5">
                <span
                    ref={awardRef}
                    className="border-gm-gold-edge bg-gm-gold text-gm-void flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl border-2 shadow-[0_4px_0_var(--color-gm-gold-edge)]"
                    aria-hidden="true">
                    <Award className="h-7 w-7" />
                </span>
                <div className="min-w-0">
                    <h2
                        id="class-complete-title"
                        ref={headingRef}
                        tabIndex={-1}
                        className="font-display text-gm-ink text-2xl leading-tight [text-wrap:balance] [overflow-wrap:anywhere] outline-none sm:text-3xl sm:[overflow-wrap:normal]">
                        {t("classroom.complete.title")}
                    </h2>
                    <p className="text-gm-ink-soft mt-2 max-w-[52ch] text-sm leading-relaxed text-pretty sm:text-base">
                        {plural("classroom.complete.body", total).replace("{class}", name)}
                    </p>
                    <p className="text-gm-gold mt-3 flex items-center gap-1.5 text-sm font-semibold tabular-nums">
                        <Star className="fill-gm-gold h-4 w-4" aria-hidden="true" />
                        {t("classroom.complete.stars")
                            .replace("{stars}", String(stars))
                            .replace("{max}", String(maxStars))}
                    </p>
                </div>
            </div>

            {children}

            <Button asChild variant="outline" className="mt-6">
                <Link href={backHref}>
                    <ArrowLeft className="h-4 w-4 rtl:rotate-180" aria-hidden="true" />
                    {backLabel}
                </Link>
            </Button>
        </section>
    );
}
